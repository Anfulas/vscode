import os
import queue
import sounddevice as sd
import numpy as np
import subprocess
import tempfile
import wave

# 全局配置
SAMPLE_RATE = 16000  # Riva ASR 推荐采样率
CHUNK_DURATION_MS = 1000  # 每次录制的时长 (ms)
CHUNK_SIZE = int(SAMPLE_RATE * CHUNK_DURATION_MS / 1000)  # 每次录制的样本数
CHANNELS = 1  # 单声道
API_KEY = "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"

# 缓存队列
audio_queue = queue.Queue()

# 录制音频回调函数
def audio_callback(indata, frames, time, status):
    """将音频数据存入队列"""
    if status:
        print(f"Recording status: {status}")
    audio_queue.put(indata.copy())

# 保存音频文件
def save_audio_to_file(filename, audio_data):
    """将 NumPy 音频数据保存为 WAV 文件"""
    with wave.open(filename, 'wb') as wf:
        wf.setnchannels(CHANNELS)
        wf.setsampwidth(2)  # 每个样本 2 字节
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(audio_data.tobytes())

# 使用 Riva ASR 进行实时语音识别
def transcribe_audio_riva(audio_path):
    server = "grpc.nvcf.nvidia.com:443"
    api_key = API_KEY
    language_code = "en-US"
    function_id = "d8dd4e9b-fbf5-4fb0-9dba-8cf436c8d965"

    if not api_key:
        raise EnvironmentError("API_KEY is not set.")

    command = [
        "python", "python-clients/scripts/asr/transcribe_file.py",
        "--server", server, "--use-ssl",
        "--metadata", f"function-id {function_id}",
        "--metadata", f"authorization Bearer {api_key}",
        "--language-code", language_code,
        "--input-file", audio_path
    ]

    try:
        result = subprocess.run(command, check=True, capture_output=True, text=True)
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(f"Error in ASR transcription: {e.stderr}")
        raise

# 使用 Riva TTS 将答案转换为语音
def synthesize_speech_riva(answer_text):
    server = "grpc.nvcf.nvidia.com:443"
    api_key = API_KEY
    voice = "English-US.Female-1"
    output_path = "output_audio.wav"

    if not api_key:
        raise EnvironmentError("API_KEY is not set.")

    command = [
        "python", "python-clients/scripts/tts/talk.py",
        "--server", server, "--use-ssl",
        "--metadata", f"function-id 0149dedb-2be8-4195-b9a0-e57e0e14f972",
        "--metadata", f"authorization Bearer {api_key}",
        "--text", answer_text,
        "--voice", voice,
        "--output", output_path
    ]

    try:
        subprocess.run(command, check=True)
        return output_path
    except subprocess.CalledProcessError as e:
        print(f"Error in TTS synthesis: {e.stderr}")
        raise

# 主流程
def main():
    print("Starting real-time speech-to-text and text-to-speech...")
    
    with tempfile.TemporaryDirectory() as temp_dir:
        try:
            # 设置麦克风录制
            with sd.InputStream(samplerate=SAMPLE_RATE, channels=CHANNELS, callback=audio_callback):
                print("Listening... Press Ctrl+C to stop.")
                while True:
                    # 从队列中获取音频数据
                    audio_data = audio_queue.get()
                    
                    # 保存到临时文件
                    temp_audio_path = os.path.join(temp_dir, "input_audio.wav")
                    save_audio_to_file(temp_audio_path, audio_data)

                    # 使用 Riva ASR 转录音频
                    transcription = transcribe_audio_riva(temp_audio_path)
                    print("Transcribed Text:", transcription)

                    # 模拟调用 Llama3 获取答案
                    answer = f"Answer based on: {transcription}"
                    print("Generated Answer:", answer)

                    # 使用 Riva TTS 将答案转换为语音
                    output_audio_path = synthesize_speech_riva(answer)
                    print(f"Generated Speech at: {output_audio_path}")

                    # 播放生成的语音
                    os.system(f"start {output_audio_path}")  # Windows 下播放语音
        except KeyboardInterrupt:
            print("\nExiting...")
        except Exception as e:
            print(f"Error occurred: {e}")

if __name__ == "__main__":
    main()
