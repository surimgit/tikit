import os
import json
import random
from PIL import Image, ImageDraw, ImageFont

# 1. 데이터 풀
DATA = {
    "NAMES": {
        "KOR": ["홍길동", "김철수", "양윤희", "이영희", "박지민", "최민수", "정지우", "강현우", "조예슬", "윤도현", "장서윤", "임재범", "한소희", "오세훈", "서주현", "황정민", "권유리", "안재현", "송혜교", "배수지"],
        "ENG": ["John Doe", "Jane Smith", "Michael Jordan", "Alice Wong", "Robert Downey", "Emma Watson", "Steve Jobs", "Elon Musk", "Bill Gates", "Mark Zuckerberg", "Tim Cook"],
        "HAN": ["洪吉童", "金鐵秀", "梁允熙", "朴志珉", "崔敏洙", "鄭智宇", "姜賢宇", "趙藝瑟", "尹度玹", "張瑞允", "林宰範", "韓韶禧", "吳세훈", "徐珠賢", "權侑莉", "安宰賢", "宋慧喬", "裵秀智"]
    },
    "DEPTS": {
        "KOR": ["인사팀", "개발부", "파이롯트전장제어개발팀", "영업기획파트", "재무관리팀", "전략기획실", "마케팅본부", "고객지원팀", "품질보증부", "R&D센터", "디자인팀", "법무지원팀"],
        "ENG": ["R&D Center", "Sales Team", "Marketing Dept.", "Human Resources", "Finance Division"]
    },
    "TITLES": {
        "KOR": ["팀장", "연구원", "수석연구원", "전임연구원", "책임매니저", "과장", "차장", "부장", "이사", "상무", "전무", "대표이사", "CEO", "CTO", "본부장", "실장", "파트장", "대리", "사원"],
        "ENG": ["Manager", "Senior Engineer", "Lead Designer", "Director", "CEO", "CTO", "President"]
    },
    "ORGS": {
        "KOR": ["현대자동차그룹", "에이아이테크", "(주)클라우드웍스", "삼성전자", "LG에너지솔루션", "SK하이닉스", "카카오", "네이버", "당근마켓", "토스", "우아한형제들", "쿠팡", "라인프렌즈", "넷마블"],
        "ENG": ["Hyundai Motor Group", "AI Engine Inc.", "Samsung Electronics", "Google Korea", "Microsoft", "OpenAI"],
        "HAN": ["現代自動車", "三星電子", "株式會社", "LG에너지솔루션", "SK하이닉스", "大韓航空", "韓華", "樂天", "現代重工業", "浦項製鐵", "新세계", "第一制糖", "技術硏究所", "中央銀行"]
    },
    "ADDRESSES": {
        "KOR": ["경기도 화성시 남양읍 현대연구소로 150", "서울시 강남구 테헤란로 123", "서울시 서초구 서초대로 74", "경기도 성남시 분당구 판교역로 166", "인천광역시 연수구 컨벤시아대로 165", "부산광역시 해운대구 센텀동로 45", "대구광역시 수성구 달구벌대로 2500", "대전광역시 유성구 대덕대로 512"]
    },
    "WEBS": ["www.hyundai.com", "https://blog.naver.com/ai_tech", "www.work.go.kr", "www.samsung.com", "www.kakao.com", "www.naver.com", "https://toss.im", "www.coupang.com"]
}

PREFIXES = {
    "휴대폰 번호": ["M. ", "Mobile. ", "Cell ", "010-", "M ", "H.P", "HP", "HP: ", ""],
    "유선 번호": ["TEL : ", "TEL.", "T. ", "Office", "02-", "031-", ""],
    "FAX 주소": ["FAX : ", "FAX. ", "F. ", "Fax ", "FAX : ", ""],
    "이메일": ["e-mail ", "Email ", "E. ", "email ", "e-mail : ", ""],
    "웹 주소": ["Web ", "W. ", ""],
    "주소": ["본사: ", "지사: ", ""],
    "회사명": ["(주)", "주식회사 ", ""],
}

SUFFIXES = {
    "회사명": [" Inc.", " Corp.", " Co.", " Ltd.", " 주식회사", ""],
    "소속": ["팀", "연구소", "본부", "센터", ""],
    "주소": [" 빌딩", " 층", ""],
    "웹 주소": [".co.kr", ".net", ""],
}

# [폰트 설정] 한자 지원을 위해 두 가지 경로 설정
FONT_PATH_KOR = "NanumGothic-Regular.ttf" 
FONT_PATH_HAN = "batang.ttf" # 본인의 환경에 맞는 한자 지원 폰트 파일명으로 수정하세요.

class CardGeneratorV4:
    def __init__(self, output_dir="dataset"):
        self.output_dir = output_dir
        self.img_dir = os.path.join(output_dir, "images")
        os.makedirs(self.img_dir, exist_ok=True)
        self.metadata = []

    def create_full_text(self, label, content):
        if not content: return ""
        prefix = random.choice(PREFIXES.get(label, [""]))
        suffix = random.choice(SUFFIXES.get(label, [""]))
        if ("(주)" in prefix or "주식회사" in prefix) and ("Inc" in suffix or "Corp" in suffix or "주식회사" in suffix):
            if random.random() < 0.9: suffix = "" 
        return f"{prefix}{content}{suffix}".strip()

    def draw_logo(self, image):
        draw = ImageDraw.Draw(image)
        lx, ly = random.randint(40, 65), random.randint(40, 65)
        ls = random.randint(45, 55)
        color = (random.randint(50, 150), random.randint(50, 150), random.randint(50, 150))
        draw.rectangle([lx, ly, lx+ls, ly+ls], fill=color)

    def generate(self, count=3000):
        generated_count = 0
        font_scale = 0.80 

        while generated_count < count:
            is_vertical = random.random() < 0.07
            width, height = (600, 1000) if is_vertical else (1000, 600)
            image = Image.new('RGB', (width, height), color=(255, 255, 255))
            draw = ImageDraw.Draw(image)

            self.draw_logo(image) 

            align_mode = random.choice(["LEFT", "CENTER", "RIGHT"])
            lang = random.choices(["KOR", "HAN", "ENG"], weights=[0.7, 0.2, 0.1])[0]
            
            mandatory_items = ["이름", "회사명", "휴대폰 번호"]
            placed_labels = []
            card_info = []

            items_to_place = [
                ("회사명", 34), ("이름", 52), ("소속", 26), ("직함/직책", 26),
                ("휴대폰 번호", 24), ("유선 번호", 24), ("이메일", 24), ("웹 주소", 24), ("주소", 22)
            ]

            base_x = 75 if align_mode == "LEFT" else (width // 2 if align_mode == "CENTER" else width - 75)
            curr_y = 80
            success = True

            for label_name, size in items_to_place:
                is_mandatory = label_name in mandatory_items
                if not is_mandatory and random.random() < 0.15: continue

                if label_name == "이름": content = random.choice(DATA["NAMES"][lang])
                elif label_name == "회사명": content = random.choice(DATA["ORGS"][random.choice(["KOR", "HAN", "ENG"])])
                elif label_name == "소속": content = random.choice(DATA["DEPTS"]["KOR"])
                elif label_name == "직함/직책": content = random.choice(DATA["TITLES"]["KOR"])
                elif label_name == "주소": content = random.choice(DATA["ADDRESSES"]["KOR"])
                elif label_name == "웹 주소": content = random.choice(DATA["WEBS"])
                elif label_name == "휴대폰 번호": content = f"010-{random.randint(1000,9999)}-{random.randint(1000,9999)}"
                elif label_name == "유선 번호": content = f"0{random.randint(2,63)}-{random.randint(200,999)}-{random.randint(1000,9999)}"
                elif label_name == "이메일": content = f"user{random.randint(1,99)}@company.com"

                full_text = self.create_full_text(label_name, content)
                real_size = int(size * font_scale)
                
                # [복구 및 개선 핵심] 한자 데이터인 경우 전용 폰트로 교체
                current_font_path = FONT_PATH_HAN if lang == "HAN" else FONT_PATH_KOR
                
                try: 
                    font = ImageFont.truetype(current_font_path, real_size)
                except: 
                    # 한자 폰트가 없을 경우를 대비한 2차 방어
                    try: font = ImageFont.truetype(FONT_PATH_KOR, real_size)
                    except: font = ImageFont.load_default()

                bbox = draw.textbbox((0, 0), full_text, font=font)
                tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

                tx = base_x if align_mode == "LEFT" else (base_x - (tw // 2) if align_mode == "CENTER" else base_x - tw)

                if tx < 20 or (tx + tw) > width - 20 or (curr_y + th) > height - 40:
                    if is_mandatory: success = False; break
                    continue

                draw.text((tx, curr_y), full_text, fill=(40, 40, 40), font=font)
                card_info.append({
                    "text": full_text, 
                    "vertices": [{"x": tx, "y": curr_y}, {"x": tx+tw, "y": curr_y}, {"x": tx+tw, "y": curr_y+th}, {"x": tx, "y": curr_y+th}]
                })
                placed_labels.append(label_name)
                
                curr_y += th + (10 if height - curr_y < 350 else 18)

            if success and all(m in placed_labels for m in mandatory_items):
                for _ in range(random.randint(0, 2)):
                    x1, y1 = random.randint(0, width), random.randint(0, height)
                    x2, y2 = random.randint(0, width), random.randint(0, height)
                    draw.line((x1, y1, x2, y2), fill=(235, 235, 235), width=1)

                img_name = f"v4_{generated_count:04d}.jpg"
                image.save(os.path.join(self.img_dir, img_name))
                self.metadata.append({"image_name": img_name, "ocr_info": card_info, "labels": placed_labels})
                generated_count += 1
                if generated_count % 100 == 0:
                    print(f"[*] {generated_count} / {count} 생성 완료")

        with open(os.path.join(self.output_dir, "train_data.json"), "w", encoding="utf-8") as f:
            json.dump(self.metadata, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    gen = CardGeneratorV4()
    gen.generate(3000)
    print("축하합니다! 한자 지원과 로직이 완벽한 3,000장의 데이터셋이 생성되었습니다.")