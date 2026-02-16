import sqlite3
import datetime

db_path = "sql_app_v6.db"
email = "AshaS@gmail.com"
name = "Asha"
hashed_password = "$2b$12$1BAxtaKRp/BYxBFvngjo8u91mGfU9axw1hldzUmPbTd4sko3pgV9"
role = "user"
created_at = datetime.datetime.utcnow()

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if users table exists
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users';")
table_exists = cursor.fetchone()

if not table_exists:
    print("Users table DOES NOT exist! Creating it manually (although backend should have done this).")
    cursor.execute('''
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR,
            email VARCHAR UNIQUE,
            hashed_password VARCHAR,
            created_at DATETIME,
            role VARCHAR,
            profile_picture VARCHAR
        )
    ''')
    conn.commit()

# Check user
cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
user_exists = cursor.fetchone()

if user_exists:
    print(f"User {email} already exists (ID: {user_exists[0]}). Updating password.")
    cursor.execute("UPDATE users SET hashed_password = ? WHERE email = ?", (hashed_password, email))
else:
    print(f"User {email} not found. Inserting...")
    cursor.execute(
        "INSERT INTO users (name, email, hashed_password, created_at, role) VALUES (?, ?, ?, ?, ?)",
        (name, email, hashed_password, created_at, role)
    )

conn.commit()
print("User seeded successfully.")
conn.close()
