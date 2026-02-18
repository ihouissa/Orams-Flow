from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, role_required
from app.models.category import Category
from app.models.item import Item
from app.models.user import User
from app.schemas.item import ItemCreate, ItemListResponse, ItemOut, ItemUpdate, StockAdjustRequest
from app.services.item_service import search_items
from app.services.stock_service import apply_stock_adjustment

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", response_model=ItemListResponse)
def list_items(
    q: str | None = None,
    category_id: int | None = None,
    low_stock: bool = False,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    items, total = search_items(db, q=q, category_id=category_id, low_stock=low_stock, page=page, limit=limit)
    return ItemListResponse(items=items, total=total, page=page, limit=limit)


@router.get("/{item_id}", response_model=ItemOut)
def get_item(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.post("", response_model=ItemOut, status_code=201)
def create_item(
    body: ItemCreate,
    db: Session = Depends(get_db),
    _: User = Depends(role_required("store_employee", "supervisor")),
):
    if not db.get(Category, body.category_id):
        raise HTTPException(status_code=404, detail="Category not found")
    item = Item(**body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{item_id}", response_model=ItemOut)
def update_item(
    item_id: int,
    body: ItemUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(role_required("store_employee", "supervisor")),
):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


@router.post("/{item_id}/adjust-stock")
def adjust_stock(
    item_id: int,
    body: StockAdjustRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required("store_employee", "supervisor")),
):
    item = apply_stock_adjustment(
        db=db,
        item_id=item_id,
        delta=body.delta,
        reason=body.reason,
        adjusted_by=current_user.id,
        note=body.note,
    )
    db.commit()
    return {"item_id": item_id, "new_stock_qty": item.stock_qty}
