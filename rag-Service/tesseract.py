import pytesseract
import cv2
import numpy as np
import os

def extract_text_from_image(image_path):
    try:
        # 读取图片
        img = cv2.imread(image_path)
        
        # 转换为 HSV 颜色空间
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # 提取蓝色区域（10）
        lower_blue = np.array([100, 50, 50])
        upper_blue = np.array([130, 255, 255])
        blue_mask = cv2.inRange(hsv, lower_blue, upper_blue)
        blue_result = cv2.bitwise_and(img, img, mask=blue_mask)
        
        # 提取绿色区域（=）
        lower_green = np.array([40, 50, 50])
        upper_green = np.array([80, 255, 255])
        green_mask = cv2.inRange(hsv, lower_green, upper_green)
        green_result = cv2.bitwise_and(img, img, mask=green_mask)
        
        # 提取红色区域（3 和 ?）
        lower_red1 = np.array([0,100, 100])  # 优化红色范围
        upper_red1 = np.array([10, 255, 255])
        lower_red2 = np.array([170, 100, 100])
        upper_red2 = np.array([180, 255, 255])
        red_mask1 = cv2.inRange(hsv, lower_red1, upper_red1)
        red_mask2 = cv2.inRange(hsv, lower_red2, upper_red2)
        red_mask = cv2.bitwise_or(red_mask1, red_mask2)
        red_result = cv2.bitwise_and(img, img, mask=red_mask)
        
        # 将所有结果合并
        result = cv2.bitwise_or(blue_result, green_result)
        result = cv2.bitwise_or(result, red_result)
        
        # 转换为灰度图
        gray = cv2.cvtColor(result, cv2.COLOR_BGR2GRAY)
        
        # 添加高斯模糊去噪
        gray = cv2.GaussianBlur(gray, (5, 5), 0)#5,5该3，3
        
        
        # 应用阈值处理
        thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
        #kernel = np.ones((3, 3), np.uint8)
        # thresh = cv2.erode(thresh, kernel, iterations=1)
        # thresh = cv2.dilate(thresh, kernel, iterations=1)
        
        # 使用 Tesseract 识别（仅数字和特定符号）
        text = pytesseract.image_to_string(thresh, config='--psm 6 --oem 3 -c tessedit_char_whitelist=0123456789-=?3')#可增加白名单-c tessedit_char_whitelist=0123456789-=?
        
        return text.strip()
    
    except Exception as e:
        return f"发生错误: {str(e)}"
def main():
    # 图片路径
    image_path = r"C:\\Users\\pl027\\Desktop\\vscode\\whatso-AI-rag-Service\\1.png"
    
    # 检查文件是否存在
    if not os.path.exists(image_path):
        print("图片文件不存在！")
        return
    
    # 提取文字
    result = extract_text_from_image(image_path)
    
    # 输出结果
    print("\n识别出的文字:")
    print("-" * 50)
    print(result)
    print("-" * 50)

if __name__ == "__main__":
    main()