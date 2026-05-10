from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import User
from app.schemas.schemas import UserOut
from app.services.auth import decode_token

router = APIRouter(prefix="/api/users", tags=["admin"])

def get_current_admin(token: str, db: Session = Depends(get_db)) -> User:
    """Проверка, что текущий пользователь - администратор"""
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user_id = int(payload.get("sub"))
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user or "admin" not in [r.role.role_name for r in user.roles]:
        raise HTTPException(status_code=403, detail="Admin rights required")
    return user

@router.get("/", response_model=List[UserOut])
def get_all_users(token: str, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    """Получить список всех пользователей (только для админов)"""
    users = db.query(User).all()
    result = []
    for u in users:
        roles = [r.role.role_name for r in u.roles]
        result.append(UserOut(
            user_id=u.user_id,
            username=u.username,
            email=u.email,
            phone=u.phone,
            registration_date=u.registration_date,
            is_active=u.is_active,
            roles=roles
        ))
    return result

@router.put("/{user_id}/status")
def update_user_status(user_id: int, is_active: bool, token: str, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    """Блокировка/разблокировка пользователя (только для админов)"""
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # Нельзя забанить самого себя
    if user.user_id == admin.user_id:
        raise HTTPException(status_code=400, detail="Cannot ban yourself")
    user.is_active = is_active
    db.commit()
    return {"message": "Status updated"}