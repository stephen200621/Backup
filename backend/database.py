from sqlalchemy import create_engine
print("DB: Imported create_engine")
from sqlalchemy.orm import sessionmaker, declarative_base
print("DB: Imported sessionmaker")
import os
from dotenv import load_dotenv
print("DB: Imported dotenv")

load_dotenv()
print("DB: Loaded dotenv")

# Use SQLite for development if PostgreSQL is not available
SQLALCHEMY_DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./sql_app_final.db"
)

# engine parameters vary slightly for SQLite vs PostgreSQL
connect_args = {"check_same_thread": False} if "sqlite" in SQLALCHEMY_DATABASE_URL else {}

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args=connect_args
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
