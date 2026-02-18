from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, role_required
from app.models.item import Item
from app.models.order import Order
from app.models.order_line import OrderLine
from app.models.user import User
from app.schemas.order import OrderCreate, OrderListResponse, OrderOut, OrderStatusUpdate, OrderSummary
from app.services.order_service import advance_order_status

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderOut, status_code=201)
def create_order(
    body: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required("painter")),
):
    if not body.lines:
        raise HTTPException(status_code=422, detail="Order must have at least one line")

    order = Order(submitted_by=current_user.id, painter_note=body.painter_note)
    db.add(order)
    db.flush()  # Get order.id before adding lines

    for line_data in body.lines:
        item = db.get(Item, line_data.item_id)
        if not item or not item.is_active:
            raise HTTPException(status_code=404, detail=f"Item {line_data.item_id} not found")
        line = OrderLine(
            order_id=order.id,
            item_id=line_data.item_id,
            requested_qty=line_data.requested_qty,
            line_note=line_data.line_note,
        )
        db.add(line)

    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=OrderListResponse)
def list_orders(
    order_status: str | None = None,
    submitted_by: int | None = None,
    runner_id: int | None = None,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Order)

    # Painters can only see their own orders
    if current_user.role == "painter":
        query = query.filter(Order.submitted_by == current_user.id)
    elif current_user.role == "runner":
        query = query.filter(Order.assigned_runner_id == current_user.id)
    else:
        if submitted_by:
            query = query.filter(Order.submitted_by == submitted_by)
        if runner_id:
            query = query.filter(Order.assigned_runner_id == runner_id)

    if order_status:
        query = query.filter(Order.status == order_status.upper())

    total = query.count()
    orders = query.order_by(Order.submitted_at.desc()).offset((page - 1) * limit).limit(limit).all()

    summaries = [
        OrderSummary(
            id=o.id,
            status=o.status,
            painter_note=o.painter_note,
            submitted_at=o.submitted_at,
            painter=o.painter,
            runner=o.runner,
            line_count=len(o.lines),
        )
        for o in orders
    ]
    return OrderListResponse(orders=summaries, total=total)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Painters can only see their own
    if current_user.role == "painter" and order.submitted_by != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return order


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    body: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Role-based permission per target status
    allowed = {
        "store_employee": {"PICKING", "READY", "DISPATCHED", "CANCELLED"},
        "runner": {"DELIVERED"},
        "supervisor": {"PICKING", "READY", "DISPATCHED", "DELIVERED", "CANCELLED"},
        "painter": {"CANCELLED"},
    }
    permitted = allowed.get(current_user.role, set())
    if body.status.upper() not in permitted:
        raise HTTPException(status_code=403, detail=f"Role '{current_user.role}' cannot set status to {body.status}")

    # Painters can only cancel their own orders
    if current_user.role == "painter" and order.submitted_by != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    fulfilled = None
    if body.fulfilled_lines:
        fulfilled = [{"line_id": fl.line_id, "fulfilled_qty": fl.fulfilled_qty} for fl in body.fulfilled_lines]

    updated = advance_order_status(
        db=db,
        order=order,
        next_status=body.status.upper(),
        actor_id=current_user.id,
        runner_id=body.runner_id,
        delivery_note=body.delivery_note,
        fulfilled_lines=fulfilled,
    )
    return updated


@router.delete("/{order_id}", status_code=204)
def delete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.role == "painter":
        if order.submitted_by != current_user.id or order.status != "PENDING":
            raise HTTPException(status_code=403, detail="Painters can only delete their own PENDING orders")
    elif current_user.role not in ("store_employee", "supervisor"):
        raise HTTPException(status_code=403, detail="Access denied")

    db.delete(order)
    db.commit()
