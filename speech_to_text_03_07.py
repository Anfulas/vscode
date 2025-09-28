import pyaudio
import numpy as np
from riva.client import ASRService, TTSService, Auth
from openai import OpenAI

# 配置（请替换为实际值）
API_KEY = "your-api-key"  # 替换为您的 NVIDIA API 密钥
ASR_FUNCTION_ID = "1598d209-5e27-4d3c-8079-4751568b1081"  # ASR 函数 ID
TTS_FUNCTION_ID = "5e607c81-7aa6-44ce-a11d-9e08f0a3fe49"  # TTS 函数 ID
SERVER = "grpc.nvcf.nvidia.com:443"
TTS_VOICE = "English-US-RadTTS.Female-1"

# OpenAI 客户端配置（用于 DeepSeek 模型）
client = OpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=API_KEY
)

# 音频设置
SAMPLE_RATE = 16000
CHANNELS = 1
FORMAT = pyaudio.paInt16
CHUNK = 1024

# 语音活动检测 (VAD) 设置
SILENCE_THRESHOLD = 100  # 静音检测的 RMS 阈值
MAX_SILENT_CHUNKS = 20  # 静音块数达到此值时停止录音

def record_audio():
    """从麦克风录制音频，直到检测到静音"""
    p = pyaudio.PyAudio()
    stream = p.open(format=FORMAT, channels=CHANNELS, rate=SAMPLE_RATE, input=True, frames_per_buffer=CHUNK)
    
    print("请说话...")
    frames = []
    silent_chunks = 0
    
    while True:
        data = stream.read(CHUNK)
        frames.append(data)
        audio_data = np.frombuffer(data, dtype=np.int16)
        rms = np.sqrt(np.mean(audio_data**2))
        if rms < SILENCE_THRESHOLD:
            silent_chunks += 1
            if silent_chunks > MAX_SILENT_CHUNKS:
                break
        else:
            silent_chunks = 0
    
    stream.stop_stream()
    stream.close()
    p.terminate()
    
    return b''.join(frames)

def play_audio(audio_data):
    """播放音频数据"""
    p = pyaudio.PyAudio()
    stream = p.open(format=FORMAT, channels=CHANNELS, rate=SAMPLE_RATE, output=True)
    stream.write(audio_data)
    stream.stop_stream()
    stream.close()
    p.terminate()

def transcribe_audio(asr_service, audio_data):
    """使用 ASR 服务将音频转录为文本"""
    request = {
        "audio": audio_data,
        "function_id": ASR_FUNCTION_ID,
        "language_code": "en-US"
    }
    response = asr_service.transcribe(request)
    return response['text']

def query_llm(text):
    """将文本发送到 DeepSeek 模型并获取回复"""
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

def generate_tts(tts_service, text):
    """使用 TTS 服务将文本转换为音频"""
    request = {
        "text": text,
        "voice": TTS_VOICE,
        "function_id": TTS_FUNCTION_ID
    }
    response = tts_service.synthesize(request)
    return response['audio']

def main():
    # 配置认证
    auth = Auth(ssl_cert=None, use_ssl=True, metadata=[("authorization", f"Bearer {API_KEY}")])
    
    # 初始化 ASR 和 TTS 服务
    asr_service = ASRService(auth, SERVER)
    tts_service = TTSService(auth, SERVER)
    
    while True:
        try:
            # 第一步：录制音频
            audio_data = record_audio()
            
            # 第二步：ASR 转录
            text = transcribe_audio(asr_service, audio_data)
            print(f"您说：{text}")
            
            # 第三步：查询语言模型
            response = query_llm(text)
            print(f"助手回复：{response}")
            
            # 第四步：TTS 生成音频
            tts_audio = generate_tts(tts_service, response)
            
            # 第五步：播放音频
            play_audio(tts_audio)
        
        except Exception as e:
            print(f"发生错误：{e}")

if __name__ == "__main__":
    main()