"""Speech service layer — ready for Gemini / OpenAI / Whisper integration."""

from abc import ABC, abstractmethod


class SpeechToTextProvider(ABC):
    @abstractmethod
    async def transcribe(self, audio_data: bytes, language: str = "en") -> str:
        pass


class TextToSpeechProvider(ABC):
    @abstractmethod
    async def synthesize(self, text: str, voice: str = "default") -> bytes:
        pass


class BrowserSpeechProvider:
    """Client-side Web Speech API is used in the MVP.
    This stub documents the server-side upgrade path."""

    async def transcribe(self, audio_data: bytes, language: str = "en") -> str:
        raise NotImplementedError("Use browser SpeechRecognition in MVP. Connect Whisper API here later.")

    async def synthesize(self, text: str, voice: str = "default") -> bytes:
        raise NotImplementedError("Use browser speechSynthesis in MVP. Connect Gemini/OpenAI TTS here later.")


def get_stt_provider() -> SpeechToTextProvider:
    return BrowserSpeechProvider()


def get_tts_provider() -> TextToSpeechProvider:
    return BrowserSpeechProvider()
