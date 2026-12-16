
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.capture.manager import capture_manager


router = APIRouter(
    prefix="/api/network",
    tags=["Network Monitoring"]
)


class StartCaptureRequest(BaseModel):
    interface: str = Field(min_length=1, max_length=512)


@router.get("/interfaces")
def get_network_interfaces():
    try:
        interfaces = capture_manager.get_interfaces()

        return {
            "success": True,
            "count": len(interfaces),
            "interfaces": interfaces
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve interfaces: {str(error)}"
        )


@router.post("/start")
def start_network_capture(request: StartCaptureRequest):
    try:
        return capture_manager.start(request.interface)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Packet capture failed: {str(error)}"
        )


@router.post("/stop")
def stop_network_capture():
    try:
        return capture_manager.stop()

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to stop capture: {str(error)}"
        )


@router.get("/stats")
def get_network_statistics():
    return capture_manager.get_stats()
