import io
from fastapi import HTTPException
from pypdf import PdfReader
from docx import Document

def extract_text_from_bytes(file_content: bytes, filename: str) -> str:
    """
    파일의 바이너리 데이터(bytes)와 파일명(str)을 받아
    순수한 텍스트 문자열로 변환합니다.
    (S3 URL 다운로드 데이터 처리에 최적화)
    """
    filename = filename.lower()
    text = ""

    try:
        # 1. PDF 처리
        if filename.endswith('.pdf'):
            pdf_file = io.BytesIO(file_content)
            reader = PdfReader(pdf_file)
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"

        # 2. Word (DOCX) 처리
        elif filename.endswith('.docx'):
            docx_file = io.BytesIO(file_content)
            doc = Document(docx_file)
            for para in doc.paragraphs:
                text += para.text + "\n"

        # 3. 텍스트 파일 처리
        elif filename.endswith(('.txt', '.md')):
            text = file_content.decode('utf-8')

        else:
            raise HTTPException(status_code=400, detail="지원하지 않는 파일 형식입니다. (PDF, DOCX, TXT만 가능)")

    except Exception as e:
        print(f"❌ 파일 파싱 에러: {e}")
        raise HTTPException(status_code=500, detail="파일 내용을 읽는 중 오류가 발생했습니다.")

    # 4. 빈 파일 체크
    if not text.strip():
        raise HTTPException(
            status_code=400, 
            detail="파일에서 텍스트를 추출할 수 없습니다. 스캔본이나 이미지 PDF가 아닌, 텍스트 선택이 가능한 파일을 업로드해 주세요."
        )

    # 5. 토큰 제한 고려 (약 15,000자 제한)
    return text[:15000]