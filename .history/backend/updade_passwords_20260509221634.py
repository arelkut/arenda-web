import bcrypt
from app.database import SessionLocal
from app.models.models import User

db = SessionLocal()

# Список пользователей и их новых паролей
users = [
    ("admin@example.com", "admin1"),
    ("realtor@example.com", "rieltor1"),
    ("client@example.com", "guest1"),
]

for email, password in users:
    user = db.query(User).filter(User.email == email).first()
    if user:
        new_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        user.password_hash = new_hash.decode('utf-8')
        print(f"✅ Обновлен пароль для {email}")
    else:
        print(f"❌ Пользователь {email} не найден")

db.commit()
db.close()
print("Готово!")