from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, properties, blog
from app.database import engine, Base, SessionLocal
from app.routers import auth, properties, blog, users
from app.models.models import (
    Role, User, UserRole, AdminProfile, LandlordProfile, TenantProfile,
    PropertyStatus, Property, PaymentStatus, RequestStatus,
)
from app.routers import auth, properties
from app.services.auth import hash_password
from sqlalchemy import select

def seed_data():
    """Синхронное заполнение базы начальными данными"""
    db = SessionLocal()
    try:
        # Проверяем, есть ли уже роли
        existing = db.execute(select(Role)).first()
        if existing:
            return

        # --- Создание ролей ---
        roles = [Role(role_name="admin"), Role(role_name="landlord"), Role(role_name="tenant")]
        for role in roles: db.add(role)
        db.flush()

        # --- Создание статусов ---
        prop_statuses = [PropertyStatus(status_name="На модерации"), PropertyStatus(status_name="Активно"), PropertyStatus(status_name="Отклонено"), PropertyStatus(status_name="Архив")]
        for status in prop_statuses: db.add(status)

        payment_statuses = [PaymentStatus(status_name="Ожидает оплаты"), PaymentStatus(status_name="Оплачено"), PaymentStatus(status_name="Просрочено")]
        for status in payment_statuses: db.add(status)

        request_statuses = [RequestStatus(status_name="Новая"), RequestStatus(status_name="Подтверждена"), RequestStatus(status_name="Отклонена"), RequestStatus(status_name="Завершена")]
        for status in request_statuses: db.add(status)
        db.flush()

        # --- Создание пользователей ---
        admin = User(email="admin@example.com", password_hash=hash_password("admin123"), phone="+79001234567")
        landlord = User(email="realtor@example.com", password_hash=hash_password("realtor123"), phone="+79001234568")
        tenant = User(email="client@example.com", password_hash=hash_password("client123"), phone="+79001234569")
        db.add_all([admin, landlord, tenant])
        db.flush()

        # --- Назначение ролей ---
        db.add_all([UserRole(user_id=admin.user_id, role_id=roles[0].role_id), UserRole(user_id=landlord.user_id, role_id=roles[1].role_id), UserRole(user_id=tenant.user_id, role_id=roles[2].role_id)])

        # --- Заполнение профилей ---
        db.add(AdminProfile(admin_id=admin.user_id, full_name="Администратор Системы"))
        db.add(LandlordProfile(landlord_id=landlord.user_id, company_name="РиэлтПро", contact_person="Иван Иванов", inn="1234567890"))
        db.add(TenantProfile(tenant_id=tenant.user_id, first_name="Пётр", last_name="Петров"))

        db.flush()
        active_status = db.query(PropertyStatus).filter(PropertyStatus.status_name == "Активно").first()

        # --- Создание тестовых объявлений ---
        sample_properties = [
            Property(landlord_id=landlord.user_id, title="Уютная 2-комнатная квартира в центре", description="Светлая квартира...", address="ул. Пушкина, д. 10, кв. 25", city="Москва", district="Центральный", property_type="Квартира", area=65.5, rooms=2, floor=5, total_floors=9, price=85000, is_active=True, status_id=active_status.status_id),
            Property(landlord_id=landlord.user_id, title="Просторная студия с панорамным видом", description="Новая студия...", address="пр. Ленина, д. 45, кв. 120", city="Москва", district="Северный", property_type="Студия", area=38.0, rooms=1, floor=15, total_floors=25, price=55000, is_active=True, status_id=active_status.status_id),
            Property(landlord_id=landlord.user_id, title="1-комнатная квартира рядом с метро", description="Чистая квартира...", address="ул. Советская, д. 33, кв. 14", city="Москва", district="Восточный", property_type="Квартира", area=42.0, rooms=1, floor=7, total_floors=16, price=45000, is_active=True, status_id=active_status.status_id)
        ]
        for prop in sample_properties: db.add(prop)

        db.commit()
        print("✅ База данных успешно заполнена тестовыми данными")
    except Exception as e:
        print(f"❌ Ошибка при заполнении БД: {e}")
        db.rollback()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Создаём таблицы (синхронно)
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Таблицы успешно созданы")
        seed_data()
    except Exception as e:
        print(f"⚠️ Критическая ошибка при инициализации БД: {e}")
    yield
    engine.dispose()

app = FastAPI(title="Недвижимость.РФ API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(properties.router)
app.include_router(blog.router)
app.include_router(users.router)

@app.get("/api/health")
async def health():
    return {"status": "ok"}