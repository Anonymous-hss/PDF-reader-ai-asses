# Note: This endpoint now returns a message to use browser's Web Speech API
import os

async def transcribe_audio(audio_path: str) -> str:
    """
    Placeholder for STT - Gemini doesn't have built-in STT.
    
    Options:
    1. Use Google Cloud Speech-to-Text (requires separate API key and setup)
    2. Use browser's Web Speech API (recommended for this project)
    3. Use a third-party service like AssemblyAI
    
    For now, we recommend using the browser's Web Speech API on the frontend.
    """
    raise NotImplementedError(
        "STT is handled by the browser's Web Speech API. "
        "This endpoint is not needed when using Gemini API."
    )
