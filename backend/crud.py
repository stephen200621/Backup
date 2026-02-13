from sqlalchemy.orm import Session
from . import models, schemas, auth_utils
from datetime import datetime

from sqlalchemy import func

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(func.lower(models.User.email) == func.lower(email)).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = auth_utils.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        name=user.name,
        created_at=datetime.utcnow()
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_transactions(db: Session, user_id: int):
    return db.query(models.Transaction).filter(models.Transaction.user_id == user_id).all()

def create_transaction(db: Session, transaction: schemas.TransactionCreate, user_id: int):
    # Check if this transaction exceeds budget
    if transaction.type == "expense":
        # simple check: sum of expenses for this category this month
        # In a real app, we'd handle dates more carefully
        current_month_str = transaction.date.strftime("%Y-%m")
        budget = db.query(models.Budget).filter(
            models.Budget.user_id == user_id,
            models.Budget.category == transaction.category
        ).first() # Simplify: assume budget is global for category, or has month field matching
        
        if budget:
            # sum existing expenses
            # This is a bit complex for a simple crud function, usually belongs in service layer
            pass 

    db_transaction = models.Transaction(**transaction.dict(), user_id=user_id)
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

def delete_transaction(db: Session, transaction_id: int, user_id: int):
    db_transaction = db.query(models.Transaction).filter(
        models.Transaction.id == transaction_id,
        models.Transaction.user_id == user_id
    ).first()
    if db_transaction:
        db.delete(db_transaction)
        db.commit()
        return True
    return False

# Budget CRUD
def get_budgets(db: Session, user_id: int):
    return db.query(models.Budget).filter(models.Budget.user_id == user_id).all()

def create_budget(db: Session, budget: schemas.BudgetCreate, user_id: int):
    # Check if budget for this category already exists
    db_budget = db.query(models.Budget).filter(
        models.Budget.user_id == user_id,
        models.Budget.category == budget.category
    ).first()
    
    if db_budget:
        db_budget.monthly_limit = budget.monthly_limit
        db_budget.month = budget.month
    else:
        db_budget = models.Budget(**budget.dict(), user_id=user_id)
        db.add(db_budget)
    
    db.commit()
    db.refresh(db_budget)
    return db_budget

def delete_budget(db: Session, budget_id: int, user_id: int):
    db_budget = db.query(models.Budget).filter(
        models.Budget.id == budget_id,
        models.Budget.user_id == user_id
    ).first()
    if db_budget:
        db.delete(db_budget)
        db.commit()
        return True
    return False

# Goal CRUD
def get_goals(db: Session, user_id: int):
    return db.query(models.Goal).filter(models.Goal.user_id == user_id).all()

def create_goal(db: Session, goal: schemas.GoalCreate, user_id: int):
    db_goal = models.Goal(**goal.dict(), user_id=user_id)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

def update_goal_progress(db: Session, goal_id: int, saved_amount: float, user_id: int):
    db_goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user_id
    ).first()
    if db_goal:
        db_goal.saved_amount = saved_amount
        db.commit()
        db.refresh(db_goal)
        return db_goal
    return None

def delete_goal(db: Session, goal_id: int, user_id: int):
    db_goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user_id
    ).first()
    if db_goal:
        db.delete(db_goal)
        db.commit()
        return True
    return False
