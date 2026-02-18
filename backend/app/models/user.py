from datetime import datetime
from sqlalchemy import Boolean, DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

ROLES = ("painter", "store_employee", "runner", "supervisor")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[str] = mapped_column(String, nullable=False)
    display_name: Mapped[str] = mapped_column(String, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )

    submitted_orders: Mapped[list["Order"]] = relationship(
        "Order", foreign_keys="Order.submitted_by", back_populates="painter"
    )
    assigned_deliveries: Mapped[list["Order"]] = relationship(
        "Order", foreign_keys="Order.assigned_runner_id", back_populates="runner"
    )
    stock_adjustments: Mapped[list["StockAdjustment"]] = relationship(
        "StockAdjustment", back_populates="adjusted_by_user"
    )
