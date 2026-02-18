from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import role_required
from app.models.item import Item
from app.models.order import Order
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    _: User = Depends(role_required("supervisor", "store_employee")),
):
    statuses = ["PENDING", "PICKING", "READY", "DISPATCHED", "DELIVERED", "CANCELLED"]
    orders_by_status = {
        s: db.query(Order).filter(Order.status == s).count() for s in statuses
    }

    all_items = db.query(Item).filter(Item.is_active == True).all()
    low_stock_count = sum(1 for i in all_items if i.stock_qty <= i.low_stock_threshold)

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=None)
    deliveries_today = (
        db.query(Order)
        .filter(Order.status == "DELIVERED", Order.delivered_at >= today_start)
        .count()
    )

    return {
        "orders_by_status": orders_by_status,
        "low_stock_items_count": low_stock_count,
        "deliveries_today": deliveries_today,
    }


@router.get("/activity")
def dashboard_activity(
    limit: int = 20,
    db: Session = Depends(get_db),
    _: User = Depends(role_required("supervisor", "store_employee")),
):
    orders = (
        db.query(Order)
        .order_by(Order.updated_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "order_id": o.id,
            "status": o.status,
            "painter": o.painter.display_name,
            "updated_at": o.updated_at,
        }
        for o in orders
    ]
