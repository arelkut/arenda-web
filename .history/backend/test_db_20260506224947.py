import pyodbc

# Используем Windows авторизацию вместо sa
conn_str = (
    "DRIVER={ODBC Driver 18 for SQL Server};"
    "SERVER=localhost;"
    "DATABASE=RpmDb;"
    "Trusted_Connection=yes;"
    "TrustServerCertificate=yes"
)

try:
    conn = pyodbc.connect(conn_str)
    print("✅ Подключение успешно с Windows аутентификацией!")
    conn.close()
except Exception as e:
    print(f"❌ Ошибка: {e}")