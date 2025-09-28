import sounddevice as sd
import numpy as np
import wave
import requests
import json

# Audio recording parameters
SAMPLE_RATE = 16000
DURATION = 5  # seconds
ASR_URL = "http://parakeet-ctc-0.6b-asr:50051/asr"
MAXKB_URL = "http://maxkb:5000/ask"  # MaxKB API endpoint for Q&A
TTS_URL = "http://fastpitch-hifigan-tts:50051/tts"

def record_audio():
    print("Recording audio...")
    audio_data = sd.rec(int(SAMPLE_RATE * DURATION), samplerate=SAMPLE_RATE, channels=1, dtype=np.int16)
    sd.wait()
    print("Recording completed.")
    return audio_data.flatten()

def save_audio_to_file(audio_data, filename):
    with wave.open(filename, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(audio_data.tobytes())
    print(f"Audio saved to {filename}")

def transcribe_audio(audio_file):
    print("Transcribing audio...")
    with open(audio_file, 'rb') as f:
        response = requests.post(ASR_URL, files={'audio': f})
    response.raise_for_status()
    transcription = response.json().get('text', '')
    print(f"Transcription: {transcription}")
    return transcription

def query_maxkb(question):
    print("Querying MaxKB...")
    response = requests.post(MAXKB_URL, json={'question': question})
    response.raise_for_status()
    answer = response.json().get('answer', '')
    print(f"MaxKB Answer: {answer}")
    return answer

def synthesize_speech(text):
    print("Synthesizing speech...")
    response = requests.post(TTS_URL, json={'text': text})
    response.raise_for_status()
    audio_data = response.content
    output_file = 'output.wav'
    with open(output_file, 'wb') as f:
        f.write(audio_data)
    print(f"Speech synthesized and saved to {output_file}")
    return output_file

if __name__ == "__main__":
    # Record audio
    audio_data = record_audio()
    audio_file = 'input.wav'
    save_audio_to_file(audio_data, audio_file)

    # Speech-to-text
    transcription = transcribe_audio(audio_file)

    # Query MaxKB
    answer = query_maxkb(transcription)

    # Text-to-speech
    synthesize_speech(answer)
