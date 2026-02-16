from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers import auth, transactions, analytics, budgets, goals

app = FastAPI(
    title="Personal Finance API",
    description="API for managing personal finances with AI insights",
    version="1.0.0"
)

# Create database tables
from .database import engine, Base
from . import models
models.Base.metadata.create_all(bind=engine)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.56.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

import traceback

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    with open("backend_error.log", "a") as f:
        f.write(f"ERROR: {str(exc)}\n")
        f.write(traceback.format_exc())
        f.write("\n" + "="*50 + "\n")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error", "error": str(exc)},
    )

from fastapi.exceptions import RequestValidationError, ResponseValidationError
from fastapi.responses import JSONResponse

@app.exception_handler(ResponseValidationError)
async def validation_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc), "body": str(exc.body)},
    )

@app.get("/")
def read_root():
    return {"message": "Welcome to the Personal Finance API"}

# Include routers here
app.include_router(auth.router)
app.include_router(transactions.router)
app.include_router(analytics.router)
app.include_router(budgets.router)
app.include_router(goals.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
