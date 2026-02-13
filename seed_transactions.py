from backend import database, models, crud, schemas
from datetime import datetime

def seed_transactions():
    db = database.SessionLocal()
    try:
        # Get first user
        user = db.query(models.User).first()
        if not user:
            print("No users found. Please register first.")
            return
        
        print(f"Seeding transactions for user: {user.email}")
        
        sample_transactions = [
            {
                "amount": 1200.50,
                "type": "expense",
                "category": "Rent",
                "note": "January Rent",
                "date": datetime(2026, 1, 1)
            },
            {
                "amount": 5000.00,
                "type": "income",
                "category": "Salary",
                "note": "Monthly Pay",
                "date": datetime(2026, 1, 15)
            },
            {
                "amount": 45.20,
                "type": "expense",
                "category": "Food",
                "note": "Lunch at Cafe",
                "date": datetime(2026, 1, 20)
            }
        ]
        
        for t_data in sample_transactions:
            t_schema = schemas.TransactionCreate(**t_data)
            crud.create_transaction(db, transaction=t_schema, user_id=user.id)
            
        print("Done seeding.")
    finally:
        db.close()

if __name__ == "__main__":
    seed_transactions()
