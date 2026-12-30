from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ColorOption(BaseModel):
    name: str
    hex: str


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=140)
    category: str = Field(..., min_length=2, max_length=60)
    price: int = Field(..., gt=0)
    compare_price: Optional[int] = None
    stock: int = Field(default=5, ge=0)
    is_featured: bool = False
    made_to_order: bool = True
    making_days: str = "3-5 days"
    yarn_type: str = "100% Combed Cotton"
    care_note: str = "Gentle hand wash in cold water. Dry flat in shade."
    description: str = Field(..., min_length=5)
    image_key: str = "bag_granny_tote"
    image_url: Optional[str] = None
    colors: List[ColorOption] = []
    sizes: List[str] = ["Standard"]


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[int] = Field(default=None, gt=0)
    stock: Optional[int] = Field(default=None, ge=0)
    is_featured: Optional[bool] = None
    description: Optional[str] = None


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    price: int
    compare_price: Optional[int] = None
    rating: float
    review_count: int
    stock: int
    is_featured: bool
    made_to_order: bool
    making_days: str
    yarn_type: str
    care_note: str
    description: str
    image_key: str
    image_url: Optional[str] = None
    colors: List[ColorOption]
    sizes: List[str]
    created_at: datetime


class CartAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=20)
    selected_color: str = "Cream"
    selected_size: str = "Standard"


class CartUpdate(BaseModel):
    quantity: int = Field(..., ge=1, le=20)


class CartItemOut(BaseModel):
    id: int
    product_id: int
    product_name: str
    category: str
    price: int
    image_key: str
    image_url: Optional[str] = None
    making_days: str
    quantity: int
    selected_color: str
    selected_size: str
    line_total: int


class WishlistToggle(BaseModel):
    product_id: int


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=8, max_length=30)
    address: str = Field(..., min_length=5)
    city: str = Field(..., min_length=2, max_length=80)
    pincode: str = Field(..., min_length=4, max_length=20)
    payment_method: str = "UPI"
    promo_code: Optional[str] = None
    notes: Optional[str] = ""


class OrderStatusUpdate(BaseModel):
    status: str


class OrderItemOut(BaseModel):
    id: int
    product_id: Optional[int] = None
    product_name: str
    image_key: str
    selected_color: str
    selected_size: str
    unit_price: int
    quantity: int


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    phone: str
    address: str
    city: str
    pincode: str
    payment_method: str
    promo_code: Optional[str] = None
    subtotal: int
    discount: int
    delivery_fee: int
    total: int
    status: str
    notes: str
    created_at: datetime
    items: List[OrderItemOut]


class CustomOrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=8, max_length=30)
    item_type: str = Field(..., min_length=2, max_length=60)
    yarn_type: str = "Cotton"
    colors: List[str] = []
    size_details: str = "Standard"
    budget: int = Field(default=1200, ge=100)
    needed_by: str = "Flexible"
    notes: str = ""


class CustomOrderStatusUpdate(BaseModel):
    status: str


class CustomOrderOut(BaseModel):
    id: int
    request_code: str
    customer_name: str
    phone: str
    item_type: str
    yarn_type: str
    colors: List[str]
    size_details: str
    budget: int
    needed_by: str
    notes: str
    status: str
    created_at: datetime


class SellerSummaryOut(BaseModel):
    total_revenue: int
    total_orders: int
    active_orders: int
    custom_requests: int
    total_products: int
    low_stock_count: int
