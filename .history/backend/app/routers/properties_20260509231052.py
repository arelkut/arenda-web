from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from datetime import datetime

from app.database import get_db
from app.models.models import Property, PropertyMedia, PropertyStatus
from app.schemas.schemas import PropertyCreate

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
            "media": media_list
        })

    return {
        "items": result_items,
        "total": total,
        "page": page,
        "size": size
    }


@router.get("/admin/all")
def get_all_properties_for_admin(
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    # Без фильтра по is_active - показывает все объявления для админа
    query = db.query(Property).options(joinedload(Property.media))
    
    total = query.count()
    items = query.order_by(Property.created_date.desc()).offset((page - 1) * size).limit(size).all()
    
    result_items = []
    for p in items:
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
            "media": media_list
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


@router.post("", status_code=status.HTTP_201_CREATED)
def create_property(
    property_data: PropertyCreate,
    db: Session = Depends(get_db),
):
    # Получаем статус "На модерации"
    moderation_status = db.query(PropertyStatus).filter(PropertyStatus.status_name == "На модерации").first()
    if not moderation_status:
        moderation_status = PropertyStatus(status_name="На модерации")
        db.add(moderation_status)
        db.flush()
    
    # TODO: брать landlord_id из токена авторизации (пока используем 2 - realtor)
    landlord_id = 2
    
    # Создаем новое объявление
    new_property = Property(
        landlord_id=landlord_id,
        title=property_data.title,
        description=property_data.description,
        address=property_data.address,
        city=property_data.city,
        district=property_data.district,
        property_type=property_data.property_type,
        area=property_data.area,
        rooms=property_data.rooms,
        floor=property_data.floor,
        total_floors=property_data.total_floors,
        price=property_data.price,
        is_active=False,
        created_date=datetime.utcnow(),
        status_id=moderation_status.status_id
    )
    
    db.add(new_property)
    db.commit()
    db.refresh(new_property)
    
    return {
        "property_id": new_property.property_id,
        "landlord_id": new_property.landlord_id,
        "title": new_property.title,
        "description": new_property.description,
        "address": new_property.address,
        "city": new_property.city,
        "district": new_property.district,
        "property_type": new_property.property_type,
        "area": float(new_property.area),
        "rooms": new_property.rooms,
        "floor": new_property.floor,
        "total_floors": new_property.total_floors,
        "price": float(new_property.price),
        "is_active": new_property.is_active,
        "created_date": new_property.created_date.isoformat() if new_property.created_date else None,
        "status_id": new_property.status_id,
        "media": []
    }


@router.put("/{property_id}")
def update_property_status(
    property_id: int,
    status_id: int,
    db: Session = Depends(get_db),
):
    property_to_update = db.query(Property).filter(Property.property_id == property_id).first()
    if not property_to_update:
        raise HTTPException(status_code=404, detail="Property not found")
    
    property_to_update.status_id = status_id
    property_to_update.is_active = (status_id == 2)  # Активно только если статус одобрен
    db.commit()
    db.refresh(property_to_update)
    
    return {"message": "Property status updated"}


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
):
    property_to_delete = db.query(Property).filter(Property.property_id == property_id).first()
    if not property_to_delete:
        raise HTTPException(status_code=404, detail="Property not found")
    
    db.delete(property_to_delete)
    db.commit()
    
    return None