import requests, base64

invoke_url = "https://ai.api.nvidia.com/v1/genai/nvidia/consistory"
headers = {
    "Authorization": "Bearer $API_KEY_REQUIRED_IF_EXECUTING_OUTSIDE_NGC",
    "Accept": "application/json",
}

payload = {
    "mode": 'init',
    "subject_prompt": "an old woman wearing a dress",
    "subject_tokens": ["woman","dress"],
    "subject_seed": 43,
    "style_prompt": "A photo of",
    "scene_prompt1": "walking in the garden",
    "scene_prompt2": "feeding birds in the square",
    "negative_prompt": "",
    "cfg_scale": 5,
    "same_initial_noise": False
}

response = requests.post(invoke_url, headers=headers, json=payload)
response.raise_for_status()

data = response.json()

for idx, img_data in enumerate(data['artifacts']):
  img_base64 = img_data["base64"]
  img_bytes = base64.b64decode(img_base64)
  with open(f'{idx}.jpg', "wb") as f:
      f.write(img_bytes)
