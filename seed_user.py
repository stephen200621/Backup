from sqlalchemy.orm import Session
from backend import models, schemas, crud, database
from backend.database import SessionLocal, engine

# Create tables if they don't exist (this happens on app startup usually, but good to force here)
models.Base.metadata.create_all(bind=engine)

def seed_user():
    db = SessionLocal()
    try:
        user_email = "AshaS@gmail.com"
        existing_user = crud.get_user_by_email(db, email=user_email)
        
        if existing_user:
            print(f"User {user_email} already exists.")
            # Verify password hash match if possible, or just reset it
            from backend import auth_utils
            password = "password123"
            if not auth_utils.verify_password(password, existing_user.hashed_password):
                print("Updating password...")
                existing_user.hashed_password = auth_utils.get_password_hash(password)
                db.commit()
                print("Password updated to 'password123'.")
        else:
            print(f"Creating user {user_email}...")
            user_in = schemas.UserCreate(
                email=user_email,
                name="Asha",
                password="password123",
                role="admin" 
            )
            crud.create_user(db=db, user=user_in)
            print(f"User {user_email} created with password 'password123'.")
            
    except Exception as e:
        print(f"Error seeding user: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_user()
