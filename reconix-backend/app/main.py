from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI(
    title="Reconix API",
    description="Real-time Razorpay reconciliation engine",
    version="0.1.0",
)


@app.get("/")
def root():
    return JSONResponse(
        content={
            "status": "coming_soon",
            "app": "Reconix",
            "message": "Payments reconciled. Automatically.",
            "version": "0.1.0",
        }
    )