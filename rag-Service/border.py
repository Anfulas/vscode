import os
import fitz  # PyMuPDF
import pandas as pd
import xlsxwriter
import re

# 指定 PDF 文件所在的目录
directory = r"C:\Users\pl027\Desktop\PPT\ppt1"
pdf_files = []
pdf_names = []
try:
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(".pdf"):
                pdf_files.append(os.path.join(root, file))
                pdf_names.append(file)
    print(f"找到 {len(pdf_files)} 个 PDF 文件")
except Exception as e:
    print(f"遍历 PDF 文件时出错: {e}")

# 定义最大 chunk 长度（字符数）
MAX_CHUNK_LENGTH = 300

def draw_annotations(page, elements, output_folder, pagenum):
    # 创建新PDF
    annot_pdf_path = os.path.join(output_folder, f"annotated_page_{pagenum+1}.pdf")
    annot_img_path = os.path.join(output_folder, "images", f"annotated_page_{pagenum+1}.png")
    
    # 在原始页面上绘制框
    for element in elements:
        bbox = element["bbox"]
        if element["type"] == "image":
            color = (1, 0, 0)  # 红色
        elif element["type"] == "table":
            color = (0, 1, 0)  # 绿色
        else:
            color = (0, 0, 1)  # 蓝色
        
        # 绘制矩形框
        rect = fitz.Rect(bbox)
        page.draw_rect(rect, color=color, width=1.5)
    
    # 保存标注后的PDF单页
    doc = fitz.open()
    doc.insert_pdf(fitz.open(pdf_path), from_page=pagenum, to_page=pagenum)
    page = doc[0]
    doc.save(annot_pdf_path)
    doc.close()
    
    # 生成标注后的图片
    pix = page.get_pixmap()
    pix.save(annot_img_path)

# 辅助函数：解析文本块为表格数据，使用边界信息
def parse_table_blocks(blocks, table_title):
    """
    尝试从文本块中解析纯文本表格数据，使用边界信息检测表格结构
    """
    if not blocks or not table_title:
        return None
    
    table_data = []
    in_table = False
    current_rows = {}  # 按 y 坐标分组的行
    header = None
    
    for block in blocks:
        if 'lines' in block:
            for line in block['lines']:
                line_text = ""
                bbox = line['bbox']  # 获取边界框
                y_mid = (bbox[1] + bbox[3]) / 2  # 行的中间 y 坐标
                if 'spans' in line:
                    for span in line['spans']:
                        if 'text' in span:
                            line_text += span['text'].strip() + " "
                if not line_text:
                    continue
                
                if re.search(r"Table\s+\d+:", line_text) and not in_table:
                    in_table = True
                    continue
                if in_table:
                    if y_mid not in current_rows:
                        current_rows[y_mid] = []
                    # 按 x 坐标排序文本（假设按左边界 x0 排序）
                    current_rows[y_mid].append((bbox[0], line_text))
    
    if not current_rows:
        return None
    
    # 按 y 坐标排序，生成行
    sorted_y_keys = sorted(current_rows.keys())
    for y in sorted_y_keys:
        # 按 x 坐标排序，生成列
        sorted_lines = sorted(current_rows[y], key=lambda x: x[0])  # 按 x0 排序
        row = [line[1] for line in sorted_lines]  # 提取文本
        if not header:
            header = [col.strip() for col in " ".join(row).split() if col.strip()]  # 第一个非空行为表头
            if header:
                table_data.append(header)
        else:
            # 解析数据行，确保列数与表头一致
            columns = [col.strip() for col in " ".join(row).split() if col.strip()]
            if len(columns) > len(header):
                columns = columns[:len(header)]  # 截断多余列
            elif len(columns) < len(header):
                columns.extend([""] * (len(header) - len(columns)))  # 填充空列
            if columns:
                table_data.append(columns)
    
    if not table_data or len(table_data) < 2:  # 至少需要表头和一行数据
        return None
    
    return table_data

# 遍历所有 PDF 文件
for pdf_num, pdf_path in enumerate(pdf_files):
    pdf_name = pdf_names[pdf_num]
    print(f"正在处理 PDF 文件: {pdf_name}")

    # 创建输出文件夹结构
    pdf_dir = os.path.dirname(pdf_path)
    folder_name = pdf_name.replace('.pdf', '')
    output_folder = os.path.join(pdf_dir, folder_name)
    os.makedirs(output_folder, exist_ok=True)
    
    # 创建子文件夹
    images_folder = os.path.join(output_folder, 'images')
    tables_folder = os.path.join(output_folder, 'tables')
    annot_folder = os.path.join(output_folder, 'annotations')
    os.makedirs(images_folder, exist_ok=True)
    os.makedirs(tables_folder, exist_ok=True)
    os.makedirs(annot_folder, exist_ok=True)

    # 初始化Excel文件
    excel_file = os.path.join(output_folder, 'rag.xlsx')
    
    # 打开PDF文件
    pdf = fitz.open(pdf_path)
    
    # 初始化数据存储
    pages_text = []
    page_images = {}
    page_tables = {}
    
    # 逐页处理
    for pagenum in range(len(pdf)):
        page = pdf[pagenum]
        elements = []  # 存储本页所有需要标注的元素
        blocks = page.get_text("dict")["blocks"]
        
        # ========== 图片处理 ==========
        images = page.get_images(full=True)
        image_paths = []
        for img_index, img in enumerate(images):
            # 提取图片
            xref = img[0]
            base_image = pdf.extract_image(xref)
            image_bytes = base_image["image"]
            image_ext = base_image["ext"]
            image_name = f"table_or_image_{pagenum + 1}_img_{img_index}.{image_ext}"
            image_path = os.path.join(images_folder, image_name)
            with open(image_path, "wb") as img_file:
                img_file.write(image_bytes)
            image_paths.append(image_path)
            
            # 记录图片边界
            img_rects = page.get_image_rects(xref)
            for rect in img_rects:
                elements.append({
                    "type": "image",
                    "bbox": rect.irect,
                    "color": (1, 0, 0)  # 红色
                })
        
        if image_paths:
            page_images[pagenum + 1] = image_paths

        # ========== 文本处理 ==========
        page_text = ""
        for block in blocks:
            if block['type'] == 0:  # 文本块
                # 记录文本边界（蓝色框）
                elements.append({
                    "type": "text",
                    "bbox": block["bbox"],
                    "color": (0, 0, 1)  # 蓝色
                })
                
                # 提取文本内容
                if 'lines' in block:
                    for line in block['lines']:
                        line_text = ""
                        if 'spans' in line:
                            for span in line['spans']:
                                line_text += span['text'].strip() + " "
                        page_text += line_text + "\n"
        pages_text.append(page_text.strip())

        # ========== 表格处理 ==========
        table_bbox = None
        for block in blocks:
            if 'lines' in block:
                for line in block['lines']:
                    line_text = ""
                    if 'spans' in line:
                        for span in line['spans']:
                            line_text += span['text'].strip() + " "
                    if line_text and re.search(r"Table\s+\d+:", line_text):
                        # 检测表格边界（使用前后块的相对位置）
                        table_blocks = []
                        current_y = block["bbox"][1]
                        for b in blocks[blocks.index(block):]:
                            if abs(b["bbox"][1] - current_y) < 20:  # 垂直位置相近
                                table_blocks.append(b)
                                current_y = b["bbox"][3]
                            else:
                                break
                        
                        # 计算表格整体边界
                        if table_blocks:
                            x0 = min([b["bbox"][0] for b in table_blocks])
                            y0 = table_blocks[0]["bbox"][1]
                            x1 = max([b["bbox"][2] for b in table_blocks])
                            y1 = table_blocks[-1]["bbox"][3]
                            table_bbox = (x0, y0, x1, y1)
                            
                            # 记录表格边界（绿色框）
                            elements.append({
                                "type": "table",
                                "bbox": table_bbox,
                                "color": (0, 1, 0)  # 绿色
                            })
                        break

        # ========== 绘制标注 ==========
        # 创建标注页面副本
        annot_page = fitz.open()
        annot_page.insert_pdf(pdf, from_page=pagenum, to_page=pagenum)
        annot_page = annot_page[0]
        
        # 绘制所有边界框
        for element in elements:
            rect = fitz.Rect(element["bbox"])
            annot_page.draw_rect(rect, color=element["color"], width=1.5)
        
        # 保存标注结果
        # 保存为PDF
        annot_pdf_path = os.path.join(annot_folder, f"page_{pagenum+1}_annotated.pdf")
        annot_page.parent.save(annot_pdf_path)
        
        # 保存为图片
        zoom = 2  # 放大倍数
        mat = fitz.Matrix(zoom, zoom)
        pix = annot_page.get_pixmap(matrix=mat)
        annot_img_path = os.path.join(annot_folder, f"page_{pagenum+1}_annotated.png")
        pix.save(annot_img_path)
        
        annot_page.parent.close()

    # ========== 后续处理 ==========
    # ...（原有文本分块和Excel保存逻辑保持不变）...
    
    pdf.close()
    print(f"已处理 {pdf_name}，标注文件保存在 {annot_folder}")

    a_new = []
    b_new = []  # 存储每个 chunk 的页面编号
    for page_idx, page_text in enumerate(pages_text):
        if not page_text:
            continue
        paragraphs = page_text.split("\n")  # 按换行符分割为段落
        current_chunk = ""
        page_no = page_idx + 1

        for paragraph in paragraphs:
            paragraph = paragraph.strip()
            if not paragraph:
                continue

            # 如果当前 chunk 加上新段落不超过 300 字符，则添加
            if len(current_chunk) + len(paragraph) + 1 <= MAX_CHUNK_LENGTH:
                if current_chunk:
                    current_chunk += " " + paragraph
                else:
                    current_chunk = paragraph
            else:
                # 如果当前 chunk 不为空，保存它
                if current_chunk:
                    a_new.append(current_chunk)
                    b_new.append(page_no)
                # 开始新的 chunk
                current_chunk = paragraph
                # 如果新段落本身超过 300 字符，强制分割
                while len(current_chunk) > MAX_CHUNK_LENGTH:
                    a_new.append(current_chunk[:MAX_CHUNK_LENGTH])
                    b_new.append(page_no)
                    current_chunk = current_chunk[MAX_CHUNK_LENGTH:].strip()

        # 保存最后一个 chunk
        if current_chunk:
            a_new.append(current_chunk)
            b_new.append(page_no)

    # 构造数据
    data = []
    for i in range(len(a_new)):
        format_pdf_num = f"{pdf_num:04d}"
        format_index_num = f"{i:03d}"
        id1 = f"myproject_{format_pdf_num}_{format_index_num}"
        doc_name1 = f"myproject_{format_pdf_num}"
        index1 = i
        page_no1 = b_new[i]
        text_long1 = a_new[i]
        tables1 = ";".join(page_tables.get(page_no1, [])) if page_tables else ""  # 完整纯文本表格路径
        images1 = ";".join(page_images.get(page_no1, []))  # 完整图片路径
        text1 = a_new[i]

        data.append([id1, doc_name1, index1, page_no1, text_long1, tables1, images1, text1])

    # 保存到 Excel
    df = pd.DataFrame(data, columns=["id1", "doc_name1", "index1", "page_no1", "text_long1", "tables1", "images1", "text1"])
    df.to_excel(excel_file, index=False, engine='xlsxwriter')

    print(f"已处理 {pdf_name}，生成文件夹 {folder_name} 在 {pdf_dir}，包含 {len(data)} 条记录")

print("所有 PDF 文件处理完成！")