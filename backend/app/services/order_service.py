from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.order_line import OrderLine
from app.services.stock_service import apply_stock_adjustment

VALID_TRANSITIONS: dict[str, set[str]] = {
    "PENDING": {"PICKING", "CANCELLED"},
    "PICKING": {"READY", "CANCELLED"},
    "READY": {"DISPATCHED"},
    "DISPATCHED": {"DELIVERED"},
    "DELIVERED": set(),
    "CANCELLED": set(),
}


def validate_transition(current: str, next_status: str) -> None:
    if next_status not in VALID_TRANSITIONS.get(current, set()):
        raise HTTPException(
            status_code=422,
            detail=f"Cannot transition order from {current} to {next_status}",
        )


def advance_order_status(
    db: Session,
    order: Order,
    next_status: str,
    actor_id: int,
    runner_id: int | None = None,
    delivery_note: str | None = None,
    fulfilled_lines: list[dict] | None = None,
) -> Order:
    validate_transition(order.status, next_status)

    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if next_status == "PICKING":
        order.picked_at = now

    elif next_status == "READY":
        order.ready_at = now
        # Apply fulfilled quantities and deduct stock
        if fulfilled_lines:
            line_map = {line.id: line for line in order.lines}
            for fl in fulfilled_lines:
                line = line_map.get(fl["line_id"])
                if line:
                    line.fulfilled_qty = fl["fulfilled_qty"]
                    apply_stock_adjustment(
                        db=db,
                        item_id=line.item_id,
                        delta=-fl["fulfilled_qty"],
                        reason="order_fulfilled",
                        adjusted_by=actor_id,
                        order_id=order.id,
                        note=f"Order #{order.id} fulfillment",
                    )

    elif next_status == "DISPATCHED":
        if runner_id:
            order.assigned_runner_id = runner_id
        order.dispatched_at = now

    elif next_status == "DELIVERED":
        order.delivered_at = now
        if delivery_note:
            order.delivery_note = delivery_note

    elif next_status == "CANCELLED":
        order.cancelled_at = now

    order.status = next_status
    order.updated_at = now
    db.commit()
    db.refresh(order)
    return order
