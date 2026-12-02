# Turns the client's master reviews spreadsheet into data/reviews/master.json.
# Re-run (openpyxl is not installed globally, so use uv):
#   uv run --with openpyxl python3 scripts/import_reviews.py /path/to/Alleviate_Master_Reviews.xlsx
# Only the fields the site needs are exported. Personal columns (age, gender,
# relationship) are deliberately left out. Review text is copied verbatim.
import datetime
import json
import sys
from pathlib import Path

import openpyxl

# 0-based column indexes in sheet "MASTER REVIEWS"
ID, BRANCH, NAME, DATE, RATING, TEXT, STRENGTH = 0, 1, 2, 3, 4, 5, 8
PRIMARY, SECONDARY, BODY_PART, PRP, REGEN, SUITABLE = 14, 15, 17, 29, 30, 63

OUT = Path(__file__).resolve().parent.parent / "data" / "reviews" / "master.json"


def clean(v):
    return v.strip() if isinstance(v, str) and v.strip() else None


def main(path: str) -> None:
    ws = openpyxl.load_workbook(path, read_only=True)["MASTER REVIEWS"]
    out, seen = [], set()
    for row in list(ws.iter_rows(values_only=True))[1:]:
        # Text is verbatim: only skip rows that are empty, never strip/alter.
        text, rating = row[TEXT], row[RATING]
        if not isinstance(text, str) or not text.strip() or rating is None:
            continue
        rid = int(row[ID])
        assert rid not in seen, f"duplicate review id {rid}"
        seen.add(rid)
        date = datetime.datetime.strptime(row[DATE], "%d %b %Y").date().isoformat() if row[DATE] else None
        out.append({
            "id": rid,
            "branch": clean(row[BRANCH]),
            "name": clean(row[NAME]),
            "date": date,
            "rating": int(rating),
            "text": text,
            "strength": clean(row[STRENGTH]),
            "primaryCondition": clean(row[PRIMARY]),
            "secondaryCondition": clean(row[SECONDARY]),
            "bodyPart": clean(row[BODY_PART]),
            "prp": row[PRP] == "Yes",
            "regenerative": row[REGEN] == "Yes",
            "suitableForWebsite": clean(row[SUITABLE]),
        })
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {len(out)} reviews to {OUT}")


if __name__ == "__main__":
    main(sys.argv[1])
