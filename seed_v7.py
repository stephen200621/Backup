import sys
import os

# Ensure backend module is importable
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import models, schemas, crud, auth_utils
from backend.database import SessionLocal, engine

# Create tables
models.Base.metadata.create_all(bind=engine)

def seed():
    db = SessionLocal()
    try:
        user_email = "AshaS@gmail.com"
        user = crud.get_user_by_email(db, email=user_email)
        if not user:
            print(f"Creating user {user_email}...")
            hashed_password = auth_utils.get_password_hash("password123")
            new_user = models.User(
                email=user_email,
                hashed_password=hashed_password,
                name="Asha",
                role="user"
            )
            db.add(new_user)
            db.commit()
            print("User created successfully!")
        else:
            print(f"User {user_email} already exists. Updating password...")
            user.hashed_password = auth_utils.get_password_hash("password123")
            db.commit()
            print("Password updated successfully!")
            
    except Exception as e:
        print(f"Error seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
