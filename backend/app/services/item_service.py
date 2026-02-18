from rapidfuzz import fuzz, process
from sqlalchemy.orm import Session

from app.models.item import Item


def search_items(
    db: Session,
    q: str | None = None,
    category_id: int | None = None,
    low_stock: bool = False,
    page: int = 1,
    limit: int = 50,
) -> tuple[list[Item], int]:
    query = db.query(Item).filter(Item.is_active == True)

    if category_id is not None:
        query = query.filter(Item.category_id == category_id)

    if low_stock:
        # Use Python-side filtering after loading since stock comparison is dynamic
        all_items = query.all()
        items = [i for i in all_items if i.stock_qty <= i.low_stock_threshold]
    else:
        items = query.all()

    if q and q.strip():
        q_lower = q.strip().lower()
        # Score each item by best match between name and sku (case-insensitive)
        scored = []
        for item in items:
            name_score = fuzz.token_set_ratio(q_lower, item.name.lower())
            sku_score = fuzz.ratio(q_lower, (item.sku or "").lower())
            scored.append((item, max(name_score, sku_score)))

        # Filter out poor matches and sort by score descending
        items = [item for item, score in sorted(scored, key=lambda x: x[1], reverse=True) if score >= 40]

    total = len(items)
    offset = (page - 1) * limit
    return items[offset : offset + limit], total
