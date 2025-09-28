import pyaudio
import wave
import subprocess
import tempfile
import os
from openai import OpenAI

# 配置（请替换为实际值）
API_KEY = "your-api-key"  # 替换为你的API密钥
ASR_FUNCTION_ID = "1598d209-5e27-4d3c-8079-4751568b1081"  # ASR函数ID
TTS_FUNCTION_ID = "5e607c81-7aa6-44ce-a11d-9e08f0a3fe49"  # TTS函数ID
ASR_SERVER = "grpc.nvcf.nvidia.com:443"
TTS_SERVER = "grpc.nvcf.nvidia.com:443"
TTS_VOICE = "English-US-RadTTS.Female-1"

# OpenAI客户端配置
client = OpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=API_KEY
)

# 音频设置
SAMPLE_RATE = 16000
CHANNELS = 1
FORMAT = pyaudio.paInt16
CHUNK = 1024

def record_audio():
    """录制用户语音并保存为临时WAV文件"""
    p = pyaudio.PyAudio()
    stream = p.open(format=FORMAT, channels=CHANNELS, rate=SAMPLE_RATE, input=True, frames_per_buffer=CHUNK)
    print("请说话...")
    frames = []
    # 录制5秒音频（可根据需要调整）
    for _ in range(0, int(SAMPLE_RATE / CHUNK * 5)):
        data = stream.read(CHUNK)
        frames.append(data)
    stream.stop_stream()
    stream.close()
    p.terminate()
    # 保存到临时文件
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
        wf = wave.open(temp_audio.name, 'wb')
        wf.setnchannels(CHANNELS)
        wf.setsampwidth(p.get_sample_size(FORMAT))
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(b''.join(frames))
        wf.close()
        return temp_audio.name

def transcribe_audio(audio_file):
    """使用ASR服务将音频文件转录为文本"""
    cmd = [
        "python", "python-clients/scripts/asr/transcribe_file.py",
        "--server", ASR_SERVER,
        "--use-ssl",
        "--metadata", f"function-id \"{ASR_FUNCTION_ID}\"",
        "--metadata", f"authorization \"Bearer {API_KEY}\"",
        "--language-code", "en-US",
        "--input-file", audio_file
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise Exception(f"ASR失败: {result.stderr}")
    # 假设输出格式为 "Transcription: <text>"，根据实际输出调整
    transcription = result.stdout.split("Transcription: ")[1].strip()
    return transcription

def query_llm(text):
    """将文本发送到DeepSeek模型并获取回复"""
    completion = client.chat.completions.create(
        model="deepseek-ai/deepseek-r1-distill-qwen-7b",
        messages=[{"role": "user", "content": text}],
        temperature=0.6,
        top_p=0.7,
        max_tokens=4096,
        stream=True
    )
    response = ""
    for chunk in completion:
        if chunk.choices[0].delta.content is not None:
            response += chunk.choices[0].delta.content
    return response

def generate_tts(text):
    """使用TTS服务将文本转换为音频文件"""
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
        output_file = temp_audio.name
    cmd = [
        "python", "python-clients/scripts/tts/talk.py",
        "--server", TTS_SERVER,
        "--use-ssl",
        "--metadata", f"function-id \"{TTS_FUNCTION_ID}\"",
        "--metadata", f"authorization \"Bearer {API_KEY}\"",
        "--text", text,
        "--voice", TTS_VOICE,
        "--output", output_file
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise Exception(f"TTS失败: {result.stderr}")
    return output_file

def play_audio(audio_file):
    """播放WAV音频文件"""
    wf = wave.open(audio_file, 'rb')
    p = pyaudio.PyAudio()
    stream = p.open(format=p.get_format_from_width(wf.getsampwidth()),
                    channels=wf.getnchannels(),
                    rate=wf.getframerate(),
                    output=True)
    data = wf.readframes(CHUNK)
    while data:
        stream.write(data)
        data = wf.readframes(CHUNK)
    stream.stop_stream()
    stream.close()
    p.terminate()

def main():
    """主循环：录制、转录、查询、生成语音并播放"""
    while True:
        # 录制音频
        audio_file = record_audio()
        try:
            # ASR转录
            text = transcribe_audio(audio_file)
            print(f"您说：{text}")
            # LLM查询
            response = query_llm(text)
            print(f"助手回复：{response}")
            # TTS生成
            tts_audio = generate_tts(response)
            # 播放音频
            play_audio(tts_audio)
        except Exception as e:
            print(f"发生错误：{e}")
        finally:
            # 删除临时文件
            if os.path.exists(audio_file):
                os.remove(audio_file)
            if 'tts_audio' in locals() and os.path.exists(tts_audio):
                os.remove(tts_audio)

if __name__ == "__main__":
    main()