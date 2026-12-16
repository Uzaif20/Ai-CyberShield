
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.network import router as network_router
from app.capture.manager import capture_manager
from app.api.pcap import router as pcap_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("AI CyberShield AI Engine starting...")

    yield

    try:
        capture_manager.stop()
    except Exception as error:
        print("Capture shutdown warning:", error)

    print("AI CyberShield AI Engine stopped.")


app = FastAPI(
    title="AI CyberShield",
    description=(
        "AI-Based Cyber Threat Detection "
        "and Security Monitoring System"
    ),
    version="1.0.0",
    lifespan=lifespan
)


app.include_router(network_router)
app.include_router(pcap_router)

@app.get("/")
def home():
    return {
        "success": True,
        "message": "AI CyberShield AI Engine is running!"
    }


@app.get("/api/health")
def health():
    return {
        "success": True,
        "service": "AI Engine",
        "status": "Healthy"
    }


@app.get("/api/detection/status")
def detection_status():
    return {
        "success": True,
        "message": "Threat detection engine initialized",
        "model_loaded": False
    }
