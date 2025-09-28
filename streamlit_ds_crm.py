import streamlit as st
import requests

# DeepSeek 和 CRM 配置
DEEPSEEK_URL = "http://localhost:8000/v1/chat/completions"
CRM_URL = "http://crm.example.com/api/customer"

# 获取 CRM 数据
def get_customer_data(customer_id):
    try:
        response = requests.get(f"{CRM_URL}?customer_id={customer_id}")
        return response.json() if response.status_code == 200 else None
    except:
        return None

# 调用 DeepSeek
def ask_deepseek(prompt):
    payload = {
        "model": "deepseek-v3",
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 200,
        "temperature": 0.5
    }
    response = requests.post(DEEPSEEK_URL, json=payload)
    return response.json()["choices"][0]["message"]["content"] if response.status_code == 200 else "抱歉，无法处理您的问题。"

# Streamlit UI
st.title("智能客服")

# 客户 ID 输入
customer_id = st.text_input("请输入您的客户 ID", value="12345")

# 问题输入
question = st.text_input("请输入您的问题", placeholder="例如：我的账户余额是多少？")

# 提交按钮
if st.button("提问"):
    if question:
        with st.spinner("正在处理..."):
            # 根据问题调用 CRM 或直接提问
            if "余额" in question:
                customer_data = get_customer_data(customer_id)
                balance = customer_data["balance"] if customer_data else None
                prompt = f"客户问：‘我的账户余额是多少？’，已知余额为 {balance} 元，请生成回答。" if balance else "客户问：‘我的账户余额是多少？’，无法获取余额，请生成礼貌回复。"
            else:
                prompt = f"客户问：‘{question}’，请生成自然语言回答。"
            
            # 获取回答并显示
            answer = ask_deepseek(prompt)
            st.write("回答：", answer)
    else:
        st.warning("请先输入问题！")

# 运行：streamlit run this_file.py