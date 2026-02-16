import sqlite3
import os

databases = ["sql_app_v5.db", "backend/sql_app_v5.db"]

def add_column(db_path):
    if not os.path.exists(db_path):
        print(f"Database not found: {db_path}")
        return

    print(f"Checking database: {db_path}")
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check if column exists
        cursor.execute("PRAGMA table_info(users)")
        columns = [info[1] for info in cursor.fetchall()]
        
        if "profile_picture" in columns:
            print(f"  Column 'profile_picture' already exists in {db_path}")
        else:
            print(f"  Adding 'profile_picture' column to {db_path}...")
            cursor.execute("ALTER TABLE users ADD COLUMN profile_picture TEXT")
            conn.commit()
            print("  Column added and committed.")
            
        conn.close()
    except Exception as e:
        print(f"  Error accessing {db_path}: {e}")

if __name__ == "__main__":
    for db in databases:
        add_column(db)
