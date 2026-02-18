from datetime import datetime
from pydantic import BaseModel
from app.schemas.auth import UserOut
from app.schemas.item import ItemOut


class OrderLineCreate(BaseModel):
    item_id: int
    requested_qty: float
    line_note: str | None = None


class OrderLineOut(BaseModel):
    id: int
    item_id: int
    item: ItemOut
    requested_qty: float
    fulfilled_qty: float | None
    line_note: str | None

    model_config = {"from_attributes": True}


class FulfilledLine(BaseModel):
    line_id: int
    fulfilled_qty: float


class OrderCreate(BaseModel):
    painter_note: str | None = None
    lines: list[OrderLineCreate]


class OrderStatusUpdate(BaseModel):
    status: str
    runner_id: int | None = None
    delivery_note: str | None = None
    fulfilled_lines: list[FulfilledLine] | None = None


class OrderOut(BaseModel):
    id: int
    status: str
    painter_note: str | None
    delivery_note: str | None
    submitted_at: datetime
    picked_at: datetime | None
    ready_at: datetime | None
    dispatched_at: datetime | None
    delivered_at: datetime | None
    cancelled_at: datetime | None
    painter: UserOut
    runner: UserOut | None
    lines: list[OrderLineOut]

    model_config = {"from_attributes": True}


class OrderSummary(BaseModel):
    id: int
    status: str
    painter_note: str | None
    submitted_at: datetime
    painter: UserOut
    runner: UserOut | None
    line_count: int

    model_config = {"from_attributes": True}


class OrderListResponse(BaseModel):
    orders: list[OrderSummary]
    total: int
