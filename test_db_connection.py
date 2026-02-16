import sys
print("Starting database test...")
try:
    from backend.database import engine, Base
    print("Database module imported.")
    print(f"Connecting to database: {engine.url}")
    with engine.connect() as conn:
        print("Connected successfully!")
        result = conn.execute("SELECT 1").fetchone()
        print(f"Test query result: {result}")
except Exception as e:
    print(f"Failed to connect: {e}")
    import traceback
    traceback.print_exc()
print("Done.")
