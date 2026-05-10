from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
import hashlib
import base64
from pydantic import BaseModel

from app.database import get_db
from app.models.models import User, UserRole, Role

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Добавляем модели Pydantic для запросов
class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    phone: str = None
    first_name: str = None
    last_name: str = None


def hash_password(password: str) -> str:
    """Простое хэширование пароля"""
    salt = "fixed_salt_for_testing"
    hash_obj = hashlib.sha256(f"{password}{salt}".encode())
    return base64.b64encode(hash_obj.digest()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return hash_password(plain) == hashed


def create_access_token(data: dict) -> str:
    import json
    token_data = {
        "sub": data.get("sub"),
        "email": data.get("email"),
        "exp": datetime.utcnow().timestamp() + 3600
    }
    token_str = json.dumps(token_data)
    return base64.b64encode(token_str.encode()).decode()


@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    try:
        print(f"🔐 Login attempt: {request.email}")
        
        user = db.query(User).filter(User.email == request.email).first()
        
        if not user:
            print(f"❌ User not found: {request.email}")
            raise HTTPException(status_code=401, detail="Неверный email или пароль")
        
        if not verify_password(request.password, user.password_hash):
            print(f"❌ Wrong password for: {request.email}")
            raise HTTPException(status_code=401, detail="Неверный email или пароль")
        
        # Получаем роли
        roles = []
        for ur in user.roles:
            role = db.query(Role).filter(Role.role_id == ur.role_id).first()
            if role:
                roles.append(role.role_name)
        
        token = create_access_token({"sub": str(user.user_id), "email": user.email})
        
        print(f"✅ Login successful: {request.email}, roles: {roles}")
        
        return {
            "access_token": token,
            "token_type": "bearer",
            "user_id": user.user_id,
            "email": user.email,
            "roles": roles
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"🔥 Login error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    try:
        print(f"📝 Register attempt: {request.email}")
        
        # Проверяем существует ли пользователь
        existing = db.query(User).filter(User.email == request.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Создаем пользователя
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
        if role:
            user_role = UserRole(user_id=user.user_id, role_id=role.role_id)
            db.add(user_role)
        
        db.commit()
        
        token = create_access_token({"sub": str(user.user_id), "email": user.email})
        
        print(f"✅ Register successful: {request.email}")
        
        return {
            "access_token": token,
            "token_type": "bearer",
            "user_id": user.user_id,
            "email": user.email,
            "roles": ["tenant"]
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"🔥 Register error: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))