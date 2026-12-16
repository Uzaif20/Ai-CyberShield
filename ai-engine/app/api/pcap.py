
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.analysis.pcap_analyzer import analyze_pcap_file


router = APIRouter(
    prefix="/api/pcap",
    tags=["PCAP Analyzer"]
)

MAX_FILE_SIZE = 25 * 1024 * 1024

VALID_EXTENSIONS = {".pcap", ".pcapng"}

VALID_MAGICS = {
    b"\xd4\xc3\xb2\xa1",
    b"\xa1\xb2\xc3\xd4",
    b"\x4d\x3c\xb2\xa1",
    b"\xa1\xb2\x3c\x4d",
    b"\x0a\x0d\x0d\x0a"
}


@router.post("/analyze")
def analyze_uploaded_pcap(
    file: UploadFile = File(...)
):
    try:
        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="Filename is required."
            )

        filename = Path(
            file.filename.replace("\\", "/")
        ).name

        extension = Path(filename).suffix.lower()

        if extension not in VALID_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Only .pcap and .pcapng files are supported."
            )

        file.file.seek(0, 2)
        file_size = file.file.tell()
        file.file.seek(0)

        if file_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Maximum PCAP upload size is 25 MB."
            )

        magic = file.file.read(4)
        file.file.seek(0)

        if magic not in VALID_MAGICS:
            raise HTTPException(
                status_code=415,
                detail="File content is not a supported PCAP or PCAPNG format."
            )

        result = analyze_pcap_file(
            file_object=file.file,
            filename=filename,
            file_size=file_size
        )

        return result

    except HTTPException:
        raise

    except Exception as error:
        print("PCAP analysis error:", repr(error))

        raise HTTPException(
            status_code=422,
            detail="Unable to parse this capture file. It may be corrupted or unsupported."
        )

    finally:
        file.file.close()
