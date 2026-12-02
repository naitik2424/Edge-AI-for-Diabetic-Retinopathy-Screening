from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.core.config import UPLOAD_DIR
from backend.database.database import init_db
from backend.routes.screenings import router as screenings_router

app = FastAPI(
    title="Edge AI for Diabetic Retinopathy Screening",
    description="Research & educational edge AI screening system for retinal fundus images based on APTOS 2019 dataset.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows local React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploaded images directory for thumbnail/preview serving
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Include API routes
app.include_router(screenings_router)

@app.on_event("startup")
def on_startup():
    init_db()
    print("[SYSTEM] SQLite database initialized and tables verified.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)

