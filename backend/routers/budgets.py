from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database
from .auth import get_current_user
import pandas as pd
from typing import List

router = APIRouter(
    prefix="/budgets",
    tags=["budgets"]
)

@router.get("/", response_model=List[schemas.Budget])
def read_budgets(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_budgets(db, user_id=current_user.id)

@router.post("/", response_model=schemas.Budget)
def create_budget(
    budget: schemas.BudgetCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.create_budget(db, budget=budget, user_id=current_user.id)

@router.delete("/{budget_id}")
def delete_budget(
    budget_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    success = crud.delete_budget(db, budget_id=budget_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Budget not found")
    return {"message": "Budget deleted"}

@router.get("/ai-suggestions")
def get_ai_suggestions(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Fetch all transactions to analyze spending patterns
    transactions = crud.get_transactions(db, user_id=current_user.id)
    if not transactions:
        return []

    # Convert to DataFrame
    df = pd.DataFrame([
        {"category": t.category, "amount": t.amount, "type": t.type, "date": t.date}
        for t in transactions
    ])
    
    # Filter for expenses only
    expenses = df[df['type'] == 'expense']
    if expenses.empty:
        return []
    
    # Group by category and month to see trends
    expenses['month'] = pd.to_datetime(expenses['date']).dt.to_period('M')
    monthly_cat_spending = expenses.groupby(['category', 'month'])['amount'].sum().reset_index()
    
    # Calculate average monthly spending per category
    suggestions = []
    for category in monthly_cat_spending['category'].unique():
        cat_data = monthly_cat_spending[monthly_cat_spending['category'] == category]
        avg_spending = cat_data['amount'].mean()
        
        # Suggest a budget: Average + 10% buffer, rounded
        suggested_limit = round(avg_spending * 1.10, -1) # round to nearest 10
        if suggested_limit < 10: suggested_limit = 10
        
        suggestions.append({
            "category": category,
            "suggested_limit": float(suggested_limit),
            "reason": f"Based on your average monthly spending of ${avg_spending:.2f}"
        })
        
    return suggestions
