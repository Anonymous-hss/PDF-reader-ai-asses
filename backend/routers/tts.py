from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from schemas.requests import TTSRequest
from services.tts import generate_speech
import io

router = APIRouter()

@router.post("/tts")
async def text_to_speech(request: TTSRequest):
    try:
        audio_data = await generate_speech(request.text, request.voice)
        
        return StreamingResponse(
            io.BytesIO(audio_data),
            media_type="audio/mpeg"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
