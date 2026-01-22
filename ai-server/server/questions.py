RAW_DATA = [
    (1, "트랜잭션(Transaction)이란 무엇인가요?", "논리적 작업 단위, ACID", "작업의 완전성을 보장해주는 논리적 단위입니다.", None),
    (2, "트랜잭션의 4가지 특성(ACID)에 대해 설명해주세요.", "원자성, 일관성", "원자성, 일관성, 격리성, 지속성입니다.", 1),
    (3, "트랜잭션 격리 수준(Isolation Level)에 대해 아시나요?", "Read Committed", "트랜잭션끼리 서로 영향을 미치는 수준입니다.", 1),
    (5, "인덱스(Index)란 무엇이고 왜 사용하나요?", "검색 속도, B-Tree", "검색 성능을 높이기 위한 자료구조입니다.", None),
    (6, "인덱스로 해시 테이블보다 B-Tree를 선호하는 이유는?", "범위 검색 (Range Scan)", "범위 검색에 유리하기 때문입니다.", 5),
]

QUESTIONS_DB = {}
for q in RAW_DATA:
    q_id, text, keywords, answer, parent_id = q
    QUESTIONS_DB[q_id] = {
        "id": q_id,
        "text": text,
        "keywords": keywords,
        "answer": answer,
        "parent_id": parent_id,
        "children": [],
    }
for q_id, data in QUESTIONS_DB.items():
    if data["parent_id"]:
        parent = QUESTIONS_DB.get(data["parent_id"])
        if parent:
            parent["children"].append(data["text"])

TEXT_TO_ID = {data[1]: data[0] for data in RAW_DATA}
