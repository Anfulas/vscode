import os
import requests

# 获取环境变量中的模型地址
parakeet_url = os.getenv("MODEL_PARAKEET_URI")
fastpitch_url = os.getenv("MODEL_FASTPITCH_URI")
llama3_url = os.getenv("MODEL_LLAMA3_URI")

# 通过 HTTP 请求模型接口进行通信（假设这些模型暴露了 REST API）
def speech_to_text(audio_input):
    response = requests.post(f"http://{parakeet_url}/transcribe", files={'audio': audio_input})
    return response.json().get("text")

def get_answer_from_llama3(question):
    response = requests.post(f"http://{llama3_url}/ask", json={"question": question})
    return response.json().get("answer")

def text_to_speech(text):
    response = requests.post(f"http://{fastpitch_url}/synthesize", json={"text": text})
    return response.content
