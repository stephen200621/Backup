import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import LabelEncoder
import joblib

class SpendingPredictor:
    def __init__(self):
        self.model = LinearRegression()
        self.le = LabelEncoder()
    
    def train(self, transactions_df):
        # transactions_df expected columns: ['date', 'amount', 'category']
        # Feature Engineering
        df = transactions_df.copy()
        df['date'] = pd.to_datetime(df['date'])
        df['month_index'] = df['date'].dt.year * 12 + df['date'].dt.month
        
        # Simple aggregation for monthly spending
        monthly_spending = df.groupby('month_index')['amount'].sum().reset_index()
        
        X = monthly_spending[['month_index']]
        y = monthly_spending['amount']
        
        self.model.fit(X, y)
        
    def predict_next_month(self, last_month_index):
        next_month_index = np.array([[last_month_index + 1]])
        prediction = self.model.predict(next_month_index)
        return prediction[0]

    def save_model(self, path="spending_model.pkl"):
        joblib.dump(self.model, path)
    
    def load_model(self, path="spending_model.pkl"):
        self.model = joblib.load(path)
