from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from app.database import get_db
from app.models.models import Property, PropertyMedia

router = APIRouter(prefix="/api/properties", tags=["properties"])

@router.get("")
def list_properties(
    page: int = Query(1, ge=1),
    size: int = Query(12, ge=1, le=50),
    city: Optional[str] = None,
    property_type: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    rooms: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    # Загружаем вместе с объявлениями их медиа
    query = db.query(Property).options(joinedload(Property.media)).filter(Property.is_active == True)

    if city:
        query = query.filter(Property.city.ilike(f"%{city}%"))
    if property_type:
        query = query.filter(Property.property_type == property_type)
    if min_price is not None:
        query = query.filter(Property.price >= min_price)
    if max_price is not None:
        query = query.filter(Property.price <= max_price)
    if rooms is not None:
        query = query.filter(Property.rooms == rooms)
    if search:
        query = query.filter(
            Property.title.ilike(f"%{search}%") | Property.address.ilike(f"%{search}%")
        )

    total = query.count()
    items = query.order_by(Property.created_date.desc()).offset((page - 1) * size).limit(size).all()

    # Преобразуем данные для JSON (Decimal → float)
    result_items = []
    for p in items:
        # Формируем список медиа для каждого объявления
        media_list = []
        for m in p.media:
            media_list.append({
                "media_id": m.media_id,
                "media_type": m.media_type,
                "file_path": m.file_path,
                "is_main": m.is_main
            })
        
        result_items.append({
            "property_id": p.property_id,
            "landlord_id": p.landlord_id,
            "title": p.title,
            "description": p.description,
            "address": p.address,
            "city": p.city,
            "district": p.district,
            "property_type": p.property_type,
            "area": float(p.area),
            "rooms": p.rooms,
            "floor": p.floor,
            "total_floors": p.total_floors,
            "price": float(p.price),
            "is_active": p.is_active,
            "created_date": p.created_date.isoformat() if p.created_date else None,
            "status_id": p.status_id,
            "media": media_list  # Теперь здесь будут реальные фото
        })

    return {
        "items": result_items,
        "total": total,
        "page": page,
        "size": size
    }


@router.get("/{property_id}")
def get_property(property_id: int, db: Session = Depends(get_db)):
    prop = db.query(Property).options(joinedload(Property.media)).filter(Property.property_id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Формируем список медиа
    media_list = []
    for m in prop.media:
        media_list.append({
            "media_id": m.media_id,
            "media_type": m.media_type,
            "file_path": m.file_path,
            "is_main": m.is_main
        })
    
    return {
        "property_id": prop.property_id,
        "landlord_id": prop.landlord_id,
        "title": prop.title,
        "description": prop.description,
        "address": prop.address,
        "city": prop.city,
        "district": prop.district,
        "property_type": prop.property_type,
        "area": float(prop.area),
        "rooms": prop.rooms,
        "floor": prop.floor,
        "total_floors": prop.total_floors,
        "price": float(prop.price),
        "is_active": prop.is_active,
        "created_date": prop.created_date.isoformat() if prop.created_date else None,
        "status_id": prop.status_id,
        "media": media_list
    }