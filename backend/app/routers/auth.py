from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from pydantic import BaseModel

from app.database import get_db
from app.models.models import User, UserRole, Role
from app.services.auth import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    phone: str = None
    first_name: str = None
    last_name: str = None


@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный email или пароль"
        )
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Аккаунт деактивирован")
    
    # Обновляем дату последнего входа
    user.last_login_date = datetime.utcnow()
    db.commit()
    
    # Получаем роли
    roles = [ur.role.role_name for ur in user.roles]
    
    # Создаем токен
    token = create_access_token({"sub": str(user.user_id), "email": user.email})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user.user_id,
        "email": user.email,
        "roles": roles
    }


@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    # Проверяем существует ли пользователь
    existing = db.query(User).filter(User.email == request.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email уже зарегистрирован")
    
    # Создаем пользователя с хэшированным паролем
    user = User(
        email=request.email,
        password_hash=hash_password(request.password),
        phone=request.phone,
        is_active=True,
        registration_date=datetime.utcnow()
    )
    db.add(user)
    db.flush()
    
    # Назначаем роль "tenant" по умолчанию
    role = db.query(Role).filter(Role.role_name == "tenant").first()
    if not role:
        role = Role(role_name="tenant")
        db.add(role)
        db.flush()
    
    user_role = UserRole(user_id=user.user_id, role_id=role.role_id)
    db.add(user_role)
    
    db.commit()
    
    # Создаем токен
    token = create_access_token({"sub": str(user.user_id), "email": user.email})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user.user_id,
        "email": user.email,
        "roles": ["tenant"]
    }


@router.get("/me")
def get_me(token: str, db: Session = Depends(get_db)):
    from app.services.auth import decode_token
    
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Неверный токен")
    
    user_id = int(payload.get("sub"))
    user = db.query(User).filter(User.user_id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    
    roles = [ur.role.role_name for ur in user.roles]
    
    return {
        "user_id": user.user_id,
        "email": user.email,
        "phone": user.phone,
        "registration_date": user.registration_date,
        "is_active": user.is_active,
        "roles": roles
    }