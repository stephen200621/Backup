import sqlite3

def check_db():
    try:
        conn = sqlite3.connect('sql_app_final.db')
        cursor = conn.cursor()
        cursor.execute("PRAGMA table_info(users)")
        columns = cursor.fetchall()
        print("Columns in 'users' table:")
        column_names = [col[1] for col in columns]
        print(", ".join(column_names))
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_db()
