from fastapi import APIRouter, UploadFile, File, HTTPException
from schemas.responses import STTResponse
from services.stt import transcribe_audio
import aiofiles
import os

router = APIRouter()

@router.post("/stt", response_model=STTResponse)
async def speech_to_text(file: UploadFile = File(...)):
    # Save audio file temporarily
    temp_path = f"/tmp/{file.filename}"
    
    try:
        async with aiofiles.open(temp_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        # Transcribe
        text = await transcribe_audio(temp_path)
        
        return STTResponse(text=text)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        # Clean up
        if os.path.exists(temp_path):
            os.remove(temp_path)
