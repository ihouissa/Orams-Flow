from sqlalchemy.orm import Session

from app.models.item import Item
from app.models.stock_adjustment import StockAdjustment


def apply_stock_adjustment(
    db: Session,
    item_id: int,
    delta: float,
    reason: str,
    adjusted_by: int,
    order_id: int | None = None,
    note: str | None = None,
) -> Item:
    item = db.get(Item, item_id)
    if not item:
        raise ValueError(f"Item {item_id} not found")

    item.stock_qty = max(0.0, item.stock_qty + delta)

    adjustment = StockAdjustment(
        item_id=item_id,
        adjusted_by=adjusted_by,
        delta=delta,
        reason=reason,
        order_id=order_id,
        note=note,
    )
    db.add(adjustment)
    return item
