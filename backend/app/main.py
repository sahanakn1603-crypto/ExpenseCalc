
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.routes.expenses import router as expenses_router
from app.database import engine
from app.api.routes.auth import router as auth_router
from app.api.routes.users import router as users_router
from app.api.routes.groups import router as groups_router
app = FastAPI(
    title="Expense Splitter API",
    description="Backend API for Expense Splitter",
    version="1.0.0"
)


# 1. Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","https://expensecalc-0zxy.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 2. Register authentication routes
app.include_router(auth_router)
app.include_router(groups_router)
app.include_router(expenses_router)
app.include_router(users_router)
# 3. Homepage
@app.get("/")
def home():
    return {
        "message": "Expense Splitter Backend is running!",
        "status": "success"
    }


# 4. Backend health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# 5. Database health check
@app.get("/health/db")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "database": "connected"
        }

    except Exception as error:
        return {
            "status": "error",
            "database": "disconnected",
            "detail": "Database connection failed"
        }
