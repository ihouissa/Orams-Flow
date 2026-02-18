from pydantic import BaseModel
from app.schemas.category import CategoryOut


class ItemCreate(BaseModel):
    name: str
    category_id: int
    sku: str | None = None
    description: str | None = None
    unit: str = "each"
    stock_qty: float = 0.0
    low_stock_threshold: float = 5.0


class ItemUpdate(BaseModel):
    name: str | None = None
    category_id: int | None = None
    sku: str | None = None
    description: str | None = None
    unit: str | None = None
    low_stock_threshold: float | None = None
    is_active: bool | None = None


class StockAdjustRequest(BaseModel):
    delta: float
    reason: str
    note: str | None = None


class ItemOut(BaseModel):
    id: int
    sku: str | None
    name: str
    description: str | None
    unit: str
    stock_qty: float
    low_stock_threshold: float
    is_low_stock: bool
    is_active: bool
    category: CategoryOut

    model_config = {"from_attributes": True}


class ItemListResponse(BaseModel):
    items: list[ItemOut]
    total: int
    page: int
    limit: int
