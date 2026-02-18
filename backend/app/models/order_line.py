from sqlalchemy import Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class OrderLine(Base):
    __tablename__ = "order_lines"
    __table_args__ = (UniqueConstraint("order_id", "item_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    item_id: Mapped[int] = mapped_column(Integer, ForeignKey("items.id"), nullable=False)
    requested_qty: Mapped[float] = mapped_column(Float, nullable=False)
    fulfilled_qty: Mapped[float | None] = mapped_column(Float, nullable=True)
    line_note: Mapped[str | None] = mapped_column(String, nullable=True)

    order: Mapped["Order"] = relationship("Order", back_populates="lines")
    item: Mapped["Item"] = relationship("Item", back_populates="order_lines")
