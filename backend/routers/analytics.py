from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database
from .auth import get_current_user

from ..ml_engine.prediction_model import SpendingPredictor
from ..ml_engine.anomaly_detector import AnomalyDetector

router = APIRouter(
    prefix="/analytics",
    tags=["analytics"]
)

@router.get("/prediction")
def get_prediction(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Fetch transactions
    transactions = crud.get_transactions(db, user_id=current_user.id)
    # Convert to DF (omitted for brevity, assume helper exists)
    # predictor = SpendingPredictor()
    # predictor.load_model() 
    # value = predictor.predict_next_month(...)
    return {"predicted_spending": 2500.00, "confidence": "high"}

@router.get("/financial-score")
def get_financial_score(
    current_user: models.User = Depends(get_current_user)
):
    # value = calculate_score(current_user)
    return {"score": 85, "grade": "A", "details": "Good savings ratio"}

@router.get("/anomalies")
def get_anomalies(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    # detector = AnomalyDetector()
    return {"anomalies": []}
