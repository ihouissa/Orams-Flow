from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, role_required
from app.models.order import Order
from app.models.user import User
from app.schemas.order import OrderOut
from app.schemas.user import RunnerOut

router = APIRouter(prefix="/runners", tags=["runners"])


@router.get("", response_model=list[RunnerOut])
def list_runners(
    db: Session = Depends(get_db),
    _: User = Depends(role_required("store_employee", "supervisor")),
):
    runners = db.query(User).filter(User.role == "runner", User.is_active == True).all()
    result = []
    for r in runners:
        active_count = (
            db.query(Order)
            .filter(Order.assigned_runner_id == r.id, Order.status == "DISPATCHED")
            .count()
        )
        result.append(RunnerOut(id=r.id, display_name=r.display_name, active_deliveries_count=active_count))
    return result


@router.get("/{runner_id}/orders", response_model=list[OrderOut])
def runner_orders(
    runner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "runner" and current_user.id != runner_id:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Runners can only view their own orders")
    orders = db.query(Order).filter(Order.assigned_runner_id == runner_id).order_by(Order.dispatched_at.desc()).all()
    return orders
