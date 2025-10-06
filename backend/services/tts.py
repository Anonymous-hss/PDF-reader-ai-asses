# Note: This endpoint now returns a message to use browser's Speech Synthesis API
import os

async def generate_speech(text: str, voice: str = "alloy") -> bytes:
    """
    Placeholder for TTS - Gemini doesn't have built-in TTS.
    
    Options:
    1. Use Google Cloud Text-to-Speech (requires separate API key and setup)
    2. Use browser's Speech Synthesis API (recommended for this project)
    3. Use a third-party service like ElevenLabs
    
    For now, we recommend using the browser's Speech Synthesis API on the frontend.
    """
    raise NotImplementedError(
        "TTS is handled by the browser's Speech Synthesis API. "
        "This endpoint is not needed when using Gemini API."
    )
