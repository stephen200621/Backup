from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database
from .auth import get_current_user
from typing import List

router = APIRouter(
    prefix="/goals",
    tags=["goals"]
)

@router.get("/", response_model=List[schemas.Goal])
def read_goals(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_goals(db, user_id=current_user.id)

@router.post("/", response_model=schemas.Goal)
def create_goal(
    goal: schemas.GoalCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.create_goal(db, goal=goal, user_id=current_user.id)

@router.patch("/{goal_id}", response_model=schemas.Goal)
def update_goal_progress(
    goal_id: int,
    saved_amount: float,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    goal = crud.update_goal_progress(db, goal_id=goal_id, saved_amount=saved_amount, user_id=current_user.id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal

@router.delete("/{goal_id}")
def delete_goal(
    goal_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    success = crud.delete_goal(db, goal_id=goal_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal deleted"}
