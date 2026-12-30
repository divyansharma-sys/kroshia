import json
import random
import re
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import List, Optional

from fastapi import Depends, FastAPI, File, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import desc
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from models import (
    CartItem,
    CustomOrderRequest,
    Order,
    OrderItem,
    Product,
    WishlistItem,
)
from schemas import (
    CartAdd,
    CartItemOut,
    CartUpdate,
    CustomOrderCreate,
    CustomOrderOut,
    CustomOrderStatusUpdate,
    OrderCreate,
    OrderOut,
    OrderStatusUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    SellerSummaryOut,
    WishlistToggle,
)
from seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Kroshia Handmade Crochet API",
    description="Python FastAPI backend powering the Kroshia Expo mobile app.",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow Expo Go / LAN devices / web previews during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

FREE_DELIVERY_THRESHOLD = 999
DELIVERY_FEE = 79
VALID_PROMOS = {"STITCH10": 0.10, "CROSIA15": 0.15}
ORDER_STATUSES = ["Placed", "Stitching", "Quality Check", "Shipped", "Delivered"]
CUSTOM_STATUSES = ["Pending Review", "Quoted", "Accepted", "In Progress", "Completed"]


def slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return f"{base}-{random.randint(100, 999)}"


def serialize_product(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        name=p.name,
        slug=p.slug,
        category=p.category,
        price=p.price,
        compare_price=p.compare_price,
        rating=p.rating,
        review_count=p.review_count,
        stock=p.stock,
        is_featured=p.is_featured,
        made_to_order=p.made_to_order,
        making_days=p.making_days,
        yarn_type=p.yarn_type,
        care_note=p.care_note,
        description=p.description,
        image_key=p.image_key,
        image_url=p.image_url,
        colors=json.loads(p.colors_json or "[]"),
        sizes=json.loads(p.sizes_json or "[]"),
        created_at=p.created_at,
    )


def serialize_order(o: Order) -> OrderOut:
    return OrderOut(
        id=o.id,
        order_code=o.order_code,
        customer_name=o.customer_name,
        phone=o.phone,
        address=o.address,
        city=o.city,
        pincode=o.pincode,
        payment_method=o.payment_method,
        promo_code=o.promo_code,
        subtotal=o.subtotal,
        discount=o.discount,
        delivery_fee=o.delivery_fee,
        total=o.total,
        status=o.status,
        notes=o.notes or "",
        created_at=o.created_at,
        items=[
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product_name,
                "image_key": item.image_key,
                "selected_color": item.selected_color,
                "selected_size": item.selected_size,
                "unit_price": item.unit_price,
                "quantity": item.quantity,
            }
            for item in o.items
        ],
    )


def serialize_custom(c: CustomOrderRequest) -> CustomOrderOut:
    return CustomOrderOut(
        id=c.id,
        request_code=c.request_code,
        customer_name=c.customer_name,
        phone=c.phone,
        item_type=c.item_type,
        yarn_type=c.yarn_type,
        colors=json.loads(c.colors_json or "[]"),
        size_details=c.size_details,
        budget=c.budget,
        needed_by=c.needed_by,
        notes=c.notes or "",
        status=c.status,
        created_at=c.created_at,
    )


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "kroshia-api", "version": "1.0.0"}


@app.post("/api/upload")
async def upload_product_image(request: Request, file: UploadFile = File(...)):
    allowed = {"image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic"}
    if file.content_type and file.content_type.lower() not in allowed:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, or WEBP images allowed.")

    ext = Path(file.filename or "photo.jpg").suffix.lower() or ".jpg"
    if ext not in {".jpg", ".jpeg", ".png", ".webp", ".heic"}:
        ext = ".jpg"

    filename = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / filename
    data = await file.read()
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large (max 8 MB).")

    dest.write_bytes(data)
    base = str(request.base_url).rstrip("/")
    return {"image_url": f"{base}/uploads/{filename}", "filename": filename}


@app.get("/api/categories")
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(Product.category).distinct().all()
    categories = sorted([r[0] for r in rows if r[0]])
    return {"categories": ["All", *categories]}


@app.get("/api/products", response_model=List[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    sort: Optional[str] = Query(default="popular"),
    db: Session = Depends(get_db),
):
    query = db.query(Product)

    if category and category.lower() != "all":
        query = query.filter(Product.category == category)

    if featured is not None:
        query = query.filter(Product.is_featured == featured)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (Product.name.ilike(term))
            | (Product.category.ilike(term))
            | (Product.description.ilike(term))
        )

    if sort == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort == "newest":
        query = query.order_by(desc(Product.created_at))
    else:
        query = query.order_by(desc(Product.rating), desc(Product.review_count))

    return [serialize_product(p) for p in query.all()]


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_product(product)


@app.post("/api/products", response_model=ProductOut, status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    colors = [c.model_dump() for c in payload.colors] or [
        {"name": "Oat Cream", "hex": "#E9DCC9"},
        {"name": "Terracotta", "hex": "#C86D51"},
    ]
    product = Product(
        name=payload.name.strip(),
        slug=slugify(payload.name),
        category=payload.category.strip(),
        price=payload.price,
        compare_price=payload.compare_price,
        stock=payload.stock,
        is_featured=payload.is_featured,
        made_to_order=payload.made_to_order,
        making_days=payload.making_days,
        yarn_type=payload.yarn_type,
        care_note=payload.care_note,
        description=payload.description.strip(),
        image_key=payload.image_key,
        image_url=payload.image_url,
        colors_json=json.dumps(colors),
        sizes_json=json.dumps(payload.sizes or ["Standard"]),
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return serialize_product(product)


@app.patch("/api/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return serialize_product(product)


@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"deleted": True, "id": product_id}


# --- Cart ---
@app.get("/api/cart", response_model=List[CartItemOut])
def get_cart(db: Session = Depends(get_db)):
    items = db.query(CartItem).order_by(desc(CartItem.created_at)).all()
    results = []
    for item in items:
        if not item.product:
            continue
        results.append(
            CartItemOut(
                id=item.id,
                product_id=item.product_id,
                product_name=item.product.name,
                category=item.product.category,
                price=item.product.price,
                image_key=item.product.image_key,
                image_url=item.product.image_url,
                making_days=item.product.making_days,
                quantity=item.quantity,
                selected_color=item.selected_color,
                selected_size=item.selected_size,
                line_total=item.product.price * item.quantity,
            )
        )
    return results


@app.post("/api/cart", response_model=CartItemOut, status_code=201)
def add_to_cart(payload: CartAdd, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = (
        db.query(CartItem)
        .filter(
            CartItem.product_id == payload.product_id,
            CartItem.selected_color == payload.selected_color,
            CartItem.selected_size == payload.selected_size,
        )
        .first()
    )

    if existing:
        existing.quantity = min(20, existing.quantity + payload.quantity)
        db.commit()
        db.refresh(existing)
        item = existing
    else:
        item = CartItem(
            product_id=payload.product_id,
            quantity=payload.quantity,
            selected_color=payload.selected_color,
            selected_size=payload.selected_size,
        )
        db.add(item)
        db.commit()
        db.refresh(item)

    return CartItemOut(
        id=item.id,
        product_id=item.product_id,
        product_name=product.name,
        category=product.category,
        price=product.price,
        image_key=product.image_key,
        image_url=product.image_url,
        making_days=product.making_days,
        quantity=item.quantity,
        selected_color=item.selected_color,
        selected_size=item.selected_size,
        line_total=product.price * item.quantity,
    )


@app.patch("/api/cart/{item_id}")
def update_cart_item(item_id: int, payload: CartUpdate, db: Session = Depends(get_db)):
    item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    item.quantity = payload.quantity
    db.commit()
    return {"id": item.id, "quantity": item.quantity}


@app.delete("/api/cart/{item_id}")
def remove_cart_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@app.delete("/api/cart")
def clear_cart(db: Session = Depends(get_db)):
    db.query(CartItem).delete()
    db.commit()
    return {"cleared": True}


# --- Wishlist ---
@app.get("/api/wishlist")
def get_wishlist(db: Session = Depends(get_db)):
    ids = [w.product_id for w in db.query(WishlistItem).all()]
    return {"product_ids": ids}


@app.post("/api/wishlist/toggle")
def toggle_wishlist(payload: WishlistToggle, db: Session = Depends(get_db)):
    existing = (
        db.query(WishlistItem)
        .filter(WishlistItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        saved = False
    else:
        db.add(WishlistItem(product_id=payload.product_id))
        db.commit()
        saved = True
    ids = [w.product_id for w in db.query(WishlistItem).all()]
    return {"saved": saved, "product_ids": ids}


# --- Orders ---
@app.get("/api/orders", response_model=List[OrderOut])
def list_orders(db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(desc(Order.created_at)).all()
    return [serialize_order(o) for o in orders]


@app.post("/api/orders", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    cart_items = db.query(CartItem).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Your shopping bag is empty.")

    subtotal = sum(ci.product.price * ci.quantity for ci in cart_items if ci.product)
    promo = (payload.promo_code or "").strip().upper()
    discount = 0
    if promo in VALID_PROMOS:
        discount = round(subtotal * VALID_PROMOS[promo])
    else:
        promo = None

    after_discount = max(0, subtotal - discount)
    delivery_fee = 0 if after_discount >= FREE_DELIVERY_THRESHOLD else DELIVERY_FEE
    total = after_discount + delivery_fee

    order = Order(
        order_code=f"KR-{random.randint(1050, 9999)}",
        customer_name=payload.customer_name.strip(),
        phone=payload.phone.strip(),
        address=payload.address.strip(),
        city=payload.city.strip(),
        pincode=payload.pincode.strip(),
        payment_method=payload.payment_method,
        promo_code=promo,
        subtotal=subtotal,
        discount=discount,
        delivery_fee=delivery_fee,
        total=total,
        status="Placed",
        notes=(payload.notes or "").strip(),
    )
    db.add(order)
    db.flush()

    for ci in cart_items:
        if not ci.product:
            continue
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=ci.product_id,
                product_name=ci.product.name,
                image_key=ci.product.image_key,
                selected_color=ci.selected_color,
                selected_size=ci.selected_size,
                unit_price=ci.product.price,
                quantity=ci.quantity,
            )
        )
        if ci.product.stock > 0:
            ci.product.stock = max(0, ci.product.stock - ci.quantity)

    db.query(CartItem).delete()
    db.commit()
    db.refresh(order)
    return serialize_order(order)


@app.patch("/api/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
):
    if payload.status not in ORDER_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Use one of: {', '.join(ORDER_STATUSES)}",
        )
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return serialize_order(order)


# --- Custom Orders ---
@app.get("/api/custom-orders", response_model=List[CustomOrderOut])
def list_custom_orders(db: Session = Depends(get_db)):
    items = db.query(CustomOrderRequest).order_by(desc(CustomOrderRequest.created_at)).all()
    return [serialize_custom(c) for c in items]


@app.post("/api/custom-orders", response_model=CustomOrderOut, status_code=201)
def create_custom_order(payload: CustomOrderCreate, db: Session = Depends(get_db)):
    req = CustomOrderRequest(
        request_code=f"CR-{random.randint(210, 999)}",
        customer_name=payload.customer_name.strip(),
        phone=payload.phone.strip(),
        item_type=payload.item_type.strip(),
        yarn_type=payload.yarn_type.strip(),
        colors_json=json.dumps(payload.colors),
        size_details=payload.size_details.strip(),
        budget=payload.budget,
        needed_by=payload.needed_by.strip(),
        notes=payload.notes.strip(),
        status="Pending Review",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return serialize_custom(req)


@app.patch("/api/custom-orders/{request_id}/status", response_model=CustomOrderOut)
def update_custom_order_status(
    request_id: int,
    payload: CustomOrderStatusUpdate,
    db: Session = Depends(get_db),
):
    if payload.status not in CUSTOM_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Use one of: {', '.join(CUSTOM_STATUSES)}",
        )
    req = db.query(CustomOrderRequest).filter(CustomOrderRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Custom order request not found")
    req.status = payload.status
    db.commit()
    db.refresh(req)
    return serialize_custom(req)


# --- Seller Summary ---
@app.get("/api/seller/summary", response_model=SellerSummaryOut)
def seller_summary(db: Session = Depends(get_db)):
    orders = db.query(Order).all()
    total_revenue = sum(o.total for o in orders)
    active_orders = sum(1 for o in orders if o.status != "Delivered")
    custom_requests = db.query(CustomOrderRequest).count()
    products = db.query(Product).all()
    low_stock_count = sum(1 for p in products if p.stock <= 3)

    return SellerSummaryOut(
        total_revenue=total_revenue,
        total_orders=len(orders),
        active_orders=active_orders,
        custom_requests=custom_requests,
        total_products=len(products),
        low_stock_count=low_stock_count,
    )
