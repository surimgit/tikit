from pydantic import BaseModel
from typing import List, Optional

class OCRResultItem(BaseModel):
    label: str       # e.g., "name", "email"
    text: str        # Extracted text
    confidence: float # Model confidence (0-100)

class OCRResponse(BaseModel):
    status: str
    results: List[OCRResultItem]
