from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(140), nullable=False, index=True)
    slug = Column(String(160), unique=True, nullable=False, index=True)
    category = Column(String(60), nullable=False, index=True)
    price = Column(Integer, nullable=False)  # INR
    compare_price = Column(Integer, nullable=True)
    rating = Column(Float, default=4.8)
    review_count = Column(Integer, default=0)
    stock = Column(Integer, default=5)
    is_featured = Column(Boolean, default=False)
    made_to_order = Column(Boolean, default=True)
    making_days = Column(String(40), default="3-5 days")
    yarn_type = Column(String(80), default="100% Combed Cotton")
    care_note = Column(String(220), default="Gentle hand wash in cold water. Dry flat in shade.")
    description = Column(Text, nullable=False)
    image_key = Column(String(80), nullable=False, default="bag_granny_tote")
    image_url = Column(String(400), nullable=True)
    colors_json = Column(Text, nullable=False, default="[]")  # JSON list of {name, hex}
    sizes_json = Column(Text, nullable=False, default="[]")   # JSON list of strings
    created_at = Column(DateTime, default=utc_now)


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    selected_color = Column(String(60), default="Cream")
    selected_size = Column(String(40), default="Standard")
    created_at = Column(DateTime, default=utc_now)

    product = relationship("Product")


class WishlistItem(Base):
    __tablename__ = "wishlist_items"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), unique=True, nullable=False)
    created_at = Column(DateTime, default=utc_now)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_code = Column(String(32), unique=True, nullable=False, index=True)
    customer_name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=False)
    address = Column(Text, nullable=False)
    city = Column(String(80), nullable=False)
    pincode = Column(String(20), nullable=False)
    payment_method = Column(String(40), default="UPI")
    promo_code = Column(String(40), nullable=True)
    subtotal = Column(Integer, nullable=False)
    discount = Column(Integer, default=0)
    delivery_fee = Column(Integer, default=0)
    total = Column(Integer, nullable=False)
    status = Column(String(40), default="Placed")  # Placed, Stitching, Quality Check, Shipped, Delivered
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=utc_now)

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    product_name = Column(String(140), nullable=False)
    image_key = Column(String(80), default="bag_granny_tote")
    selected_color = Column(String(60), default="Cream")
    selected_size = Column(String(40), default="Standard")
    unit_price = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")


class CustomOrderRequest(Base):
    __tablename__ = "custom_orders"

    id = Column(Integer, primary_key=True, index=True)
    request_code = Column(String(32), unique=True, nullable=False, index=True)
    customer_name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=False)
    item_type = Column(String(60), nullable=False)
    yarn_type = Column(String(60), default="Cotton")
    colors_json = Column(Text, default="[]")
    size_details = Column(String(120), default="Standard")
    budget = Column(Integer, default=1200)
    needed_by = Column(String(60), default="Flexible")
    notes = Column(Text, default="")
    status = Column(String(40), default="Pending Review")  # Pending Review, Quoted, Accepted, In Progress
    created_at = Column(DateTime, default=utc_now)
