from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import os
import torch
from PIL import Image
import io

from app.schemas.ocr import OCRResponse, OCRResultItem
from app.services.clova_handler import call_clova_ocr
from app.core.ocr_model import BusinessCardClassifier
from app.core.ocr_preprocessor import DataPreprocessor
from app.core.ocr_postprocessor import DataCleaner, heuristic_refiner, merge_address_fragments

router = APIRouter()



# Model Singleton
MODEL = None
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
# BASE_DIR calculation based on file location: app/api/v1/ocr.py
# 1. os.path.dirname(...) -> app/api/v1
# 2. os.path.dirname(...) -> app/api
# 3. os.path.dirname(...) -> app (inner app folder)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WEIGHT_PATH = os.path.join(BASE_DIR, "models", "business_card_final_pro.pth")

LABEL_MAP = {
    0: "company", 1: "name", 2: "position", 3: "mobile",
    4: "tel", 5: "email", 6: "website", 7: "address", 8: "department",
    9: "etc", 10: "etc"
}

def load_model():
    global MODEL
    if MODEL is None:
        if not os.path.exists(WEIGHT_PATH):
            print(f"[Warning] Model weight not found at {WEIGHT_PATH}")
            return None
            
        print(f"Loading OCR Model from {WEIGHT_PATH} on {DEVICE}...")
        model = BusinessCardClassifier(num_classes=11).to(DEVICE)
        model.load_state_dict(torch.load(WEIGHT_PATH, map_location=DEVICE))
        model.eval()
        MODEL = model
    return MODEL

@router.post("/analyze", response_model=OCRResponse)
async def analyze_business_card(file: UploadFile = File(...)):
    # 1. Env Check
    api_url = os.getenv("CLOVA_OCR_URL")
    secret_key = os.getenv("CLOVA_OCR_KEY")
    if not api_url or not secret_key:
        raise HTTPException(status_code=500, detail="Server OCR Configuration Missing")

    # 2. Read Image
    contents = await file.read()
    image = Image.open(io.BytesIO(contents)).convert("RGB")
    
    # Reset cursor for Clova (requests needs bytes)
    # But clova_handler takes bytes, so we can pass 'contents' directly.

    # 3. Call Clova OCR
    file_fmt = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    ocr_results = call_clova_ocr(contents, file_fmt, api_url, secret_key)
    
    if not ocr_results:
        return OCRResponse(status="failed", results=[])

    # 4. Prepare for PyTorch Model
    model = load_model()
    if model is None:
        raise HTTPException(status_code=500, detail="OCR Model not available")

    # Preprocess
    preprocessor = DataPreprocessor()
    img_tensor, spatial_tensor = preprocessor.process_for_model(image, ocr_results)
    
    # Batch dimension
    img_tensor = img_tensor.unsqueeze(0).to(DEVICE)
    spatial_tensor = spatial_tensor.unsqueeze(0).to(DEVICE)

    # 5. Inference
    results = []
    with torch.no_grad():
        outputs = model(img_tensor, spatial_tensor)
        probs = torch.softmax(outputs, dim=2)
        confs, preds = torch.max(probs, dim=2)
        
        # 6. Map results
        # preds shape: [1, num_boxes]
        pred_indices = preds[0].cpu().numpy()
        conf_values = confs[0].cpu().numpy()
        
        for i, idx in enumerate(pred_indices):
            raw_id = int(idx)
            text = ocr_results[i]['text']
            confidence_score = float(conf_values[i] * 100)
            
            # [Step 1] Heuristic Refinement (규칙 기반 오답 수정)
            refined_label, final_id = heuristic_refiner(raw_id, text, confidence_score)
            
            # [Step 2] Label Mapping
            label_str = refined_label if refined_label else LABEL_MAP.get(final_id, "etc")
            
            # [Step 3] Data Cleaning (텍스트 정제)
            clean_text = DataCleaner.clean(label_str, text)
            
            # Filter 'etc' or low confidence if needed
            results.append(OCRResultItem(
                label=label_str,
                text=clean_text,
                confidence=confidence_score
            ))

    # [Step 4] Merge fragmented addresses
    final_results = merge_address_fragments(results)

    return OCRResponse(status="success", results=final_results)
