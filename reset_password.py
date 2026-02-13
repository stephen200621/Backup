from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend import models, auth_utils
from backend.database import SessionLocal

def reset_password(email, new_password):
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == email).first()
    if user:
        user.hashed_password = auth_utils.get_password_hash(new_password)
        db.commit()
        print(f"Password for {email} has been reset to: {new_password}")
    else:
        print(f"User with email {email} not found.")
    db.close()

if __name__ == "__main__":
    reset_password("AshaS@gmail.com", "password123")
