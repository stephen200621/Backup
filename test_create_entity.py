import sys
import os

# Ensure backend package is importable
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import database, models, schemas, crud

def test_db():
    print("Initializing DB...")
    try:
        models.Base.metadata.create_all(bind=database.engine)
        print("Tables created.")
    except Exception as e:
        print(f"FAILED to create tables: {e}")
        return

    db = database.SessionLocal()
    try:
        print("Creating user...")
        user_in = schemas.UserCreate(
            email="test_internal_user@example.com",
            password="password",
            name="Internal Test User"
        )
        
        # Check if exists (cleanup from prev runs)
        existing = crud.get_user_by_email(db, user_in.email)
        if existing:
            print("User already exists, skipping create.")
            return

        user = crud.create_user(db, user_in)
        print(f"User created: {user.id}, {user.email}")
        
    except Exception as e:
        print("FAILED to create user:")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_db()
