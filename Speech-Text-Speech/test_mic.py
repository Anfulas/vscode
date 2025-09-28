import argparse
import pyaudio
import numpy as np
import torch
from parakeet_ctc_asr import ASRModel  # 假设你有 parakeet-ctc 的 ASR 模块

# 配置参数
CHUNK = 1024  # 每次读取的音频块大小
FORMAT = pyaudio.paInt16  # 音频格式
CHANNELS = 1  # 单声道
RATE = 16000  # 采样率

def load_model(model_path):
    # 加载语音识别模型
    model = ASRModel.from_pretrained(model_path)
    model.eval()
    return model

def process_audio(model, audio_buffer):
    # 将音频缓冲区转为模型输入
    audio_data = np.frombuffer(audio_buffer, dtype=np.int16).astype(np.float32) / 32768.0
    audio_tensor = torch.tensor(audio_data).unsqueeze(0)  # (batch_size, seq_len)
    
    # 推理
    with torch.no_grad():
        text = model.infer(audio_tensor)
    return text

def main(args):
    # 加载模型
    model = load_model(args.model_path)
    print("模型已加载，准备开始测试...")

    # 初始化 PyAudio
    p = pyaudio.PyAudio()
    stream = p.open(format=FORMAT,
                    channels=CHANNELS,
                    rate=RATE,
                    input=True,
                    frames_per_buffer=CHUNK)
    
    print("开始录音，按 Ctrl+C 停止...")
    
    try:
        while True:
            audio_buffer = stream.read(CHUNK, exception_on_overflow=False)
            text = process_audio(model, audio_buffer)
            print(f"识别结果: {text}")
    except KeyboardInterrupt:
        print("测试结束。")
    finally:
        stream.stop_stream()
        stream.close()
        p.terminate()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test microphone with ASR model.")
    parser.add_argument("--model_path", type=str, required=True, help="Path to the pretrained ASR model.")
    args = parser.parse_args()
    main(args)
