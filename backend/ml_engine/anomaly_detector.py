import pandas as pd
from sklearn.ensemble import IsolationForest

class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(contamination=0.05) # 5% anomalies
    
    def train(self, transactions_df):
        # transactions_df: ['amount', 'category_encoded', 'day_of_week', etc.]
        X = transactions_df[['amount']] # Simplified: only amount for now
        self.model.fit(X)
        
    def detect(self, transaction_amount):
        # Returns -1 for anomaly, 1 for normal
        prediction = self.model.predict([[transaction_amount]])
        return prediction[0]
