from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import datetime

from app.database import get_db
from app.models.models import User, UserRole, Role, TenantProfile, LandlordProfile, AdminProfile
from app.schemas.schemas import UserCreate, UserLogin, TokenOut, UserOut
from app.services.auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_token,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()


def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.user_id == user_id).first()


@router.post("/register", response_model=TokenOut)
def register(data: UserCreate, db: Session = Depends(get_db)):
    # Проверяем email
    existing = get_user_by_email(db, data.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Проверяем username (если есть поле username)
    if hasattr(data, 'username') and data.username:
        existing_username = get_user_by_username(db, data.username)
        if existing_username:
            raise HTTPException(status_code=400, detail="Username already taken")

    # Создаем пользователя
    user = User(
        email=data.email,
        password_hash=hash_password(data.password),
        phone=data.phone,
    )
    
    # Добавляем username если есть
    if hasattr(data, 'username') and data.username:
        user.username = data.username
    
    db.add(user)
    db.flush()

    # Получаем или создаем роль
    role = db.query(Role).filter(Role.role_name == data.role).first()
    if not role:
        role = Role(role_name=data.role)
        db.add(role)
        db.flush()

    # Назначаем роль
    user_role = UserRole(user_id=user.user_id, role_id=role.role_id)
    db.add(user_role)

    # Создаем профиль для tenant
    if data.role == "tenant" and data.first_name and data.last_name:
        profile = TenantProfile(
            tenant_id=user.user_id,
            first_name=data.first_name,
            last_name=data.last_name,
        )
        db.add(profile)
    
    # Создаем профиль для landlord
    if data.role == "landlord" and data.first_name and data.last_name:
        profile = LandlordProfile(
            landlord_id=user.user_id,
            contact_person=f"{data.first_name} {data.last_name}",
            company_name=data.first_name,  # временное значение
        )
        db.add(profile)

    db.commit()

    # Создаем токен
    token = create_access_token({"sub": str(user.user_id), "email": user.email})
    
    return TokenOut(
        access_token=token,
        token_type="bearer",
        user_id=user.user_id,
        email=user.email,
        roles=[data.role],
    )


@router.post("/login", response_model=TokenOut)
def login(data: UserLogin, db: Session = Depends(get_db)):
    # Поддержка входа как по email, так и по username
    user = None
    
    # Пробуем найти по email
    if '@' in data.email:
        user = get_user_by_email(db, data.email)
    else:
        # Пробуем найти по username (если есть поле username)
        if hasattr(User, 'username'):
            user = db.query(User).filter(User.username == data.email).first()
        # Если не нашли по username, пробуем по email
        if not user:
            user = get_user_by_email(db, data.email)
    
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль"
        )
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account deactivated")

    # Получаем роли пользователя
    roles = [ur.role.role_name for ur in user.roles]
    
    # Обновляем дату последнего входа
    user.last_login_date = datetime.utcnow()
    db.commit()

    # Создаем токен
    token = create_access_token({"sub": str(user.user_id), "email": user.email})
    
    return TokenOut(
        access_token=token,
        token_type="bearer",
        user_id=user.user_id,
        email=user.email,
        roles=roles,
    )


@router.get("/me", response_model=UserOut)
def get_me(token: str, db: Session = Depends(get_db)):
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    try:
        user_id = int(payload.get("sub"))
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    roles = [ur.role.role_name for ur in user.roles]
    
    return UserOut(
        user_id=user.user_id,
        email=user.email,
        phone=user.phone,
        registration_date=user.registration_date,
        is_active=user.is_active,
        roles=roles,
    )