import pyodbc

# Для SQL Server Express
conn_str = (
    "DRIVER={ODBC Driver 18 for SQL Server};"
    "SERVER=localhost\\SQLEXPRESS;"
"DATABASE=RpmDb;"
    "Trusted_Connection=yes;"
    "TrustServerCertificate=yes"
)

try:
    conn = pyodbc.connect(conn_str)
    print("✅ Подключение успешно!")
    conn.close()
except Exception as e:
    print(f"❌ Ошибка: {e}")