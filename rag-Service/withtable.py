import os
import fitz  # PyMuPDF
import pandas as pd
import xlsxwriter
import camelot

# 指定 PDF 文件所在的目录
directory = r"C:\Users\pl027\Desktop\PPT"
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

def extract_tables(pdf_path, page_num, tables_folder):
    """使用Camelot提取文本表格"""
    try:
        # 使用Camelot提取表格
        tables = camelot.read_pdf(pdf_path, pages=str(page_num + 1), flavor='lattice')
        table_paths = []
        for i, table in enumerate(tables):
            # 生成表格文件名
            filename = f"page_{page_num + 1}_table_{i}.xlsx"
            save_path = os.path.join(tables_folder, filename)
            
            # 将表格数据保存为Excel文件
            table.df.to_excel(save_path, index=False, engine='xlsxwriter')  # 使用pandas的to_excel方法
            table_paths.append(save_path)
        return table_paths
    except Exception as e:
        print(f"表格提取失败: {e}")
        return []

# 遍历所有 PDF 文件
for pdf_num, pdf_path in enumerate(pdf_files):
    pdf_name = pdf_names[pdf_num]
    print(f"正在处理 PDF 文件: {pdf_name}")

    # 创建输出文件夹结构
    pdf_dir = os.path.dirname(pdf_path)
    folder_name = pdf_name.replace('.pdf', '')
    output_folder = os.path.join(pdf_dir, folder_name)
    images_folder = os.path.join(output_folder, 'images')
    tables_folder = os.path.join(output_folder, 'tables')
    os.makedirs(images_folder, exist_ok=True)
    os.makedirs(tables_folder, exist_ok=True)

    # 打开 PDF 文件
    pdf = fitz.open(pdf_path)
    
    # 存储数据结构
    pages_text = []
    page_images = {}
    page_tables = {}

    for pagenum in range(len(pdf)):
        page = pdf[pagenum]
        
        # ----------------------------
        # 改进的图片提取逻辑
        # ----------------------------
        image_list = page.get_images(full=True)
        image_paths = []
        
        # 提取所有图片对象（包括XObject）
        for img_index, img in enumerate(image_list):
            xref = img[0]
            try:
                base_image = pdf.extract_image(xref)
                if base_image:  # 验证是否有效图片
                    image_ext = base_image["ext"]
                    image_name = f"page_{pagenum + 1}_img_{img_index}.{image_ext}"
                    image_path = os.path.join(images_folder, image_name)
                    with open(image_path, "wb") as img_file:
                        img_file.write(base_image["image"])
                    image_paths.append(image_path)
            except Exception as e:
                print(f"图片提取失败: {e}")
        
        page_images[pagenum + 1] = image_paths
        
        # ----------------------------
        # 表格提取逻辑
        # ----------------------------
        # 提取文本表格
        text_tables = extract_tables(pdf_path, pagenum, tables_folder)
        
        # 存储表格信息
        page_tables[pagenum + 1] = text_tables

        # ----------------------------
        # 文本提取逻辑（原有）
        # ----------------------------
        blocks = page.get_text("dict")["blocks"]
        page_text = ""
        for block in blocks:
            if 'lines' in block:
                for line in block['lines']:
                    line_text = ""
                    if 'spans' in line:
                        for span in line['spans']:
                            if 'text' in span:
                                line_text += span['text'].strip() + " "
                    if line_text:
                        page_text += line_text + "\n"
        pages_text.append(page_text.strip())

    pdf.close()

    # ----------------------------
    # 分割文本为 chunk（按段落分割，并限制最大长度为 300 字符）
    # ----------------------------
    a_new = []  # 存储每个 chunk 的文本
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

    # ----------------------------
    # 构造数据并保存到 Excel
    # ----------------------------
    data = []
    for i in range(len(a_new)):
        format_pdf_num = f"{pdf_num:04d}"
        format_index_num = f"{i:03d}"
        id1 = f"myproject_{format_pdf_num}_{format_index_num}"
        doc_name1 = f"myproject_{format_pdf_num}"
        index1 = i
        page_no1 = b_new[i]
        text_long1 = a_new[i]
        tables1 = ";".join(page_tables.get(page_no1, []))  # 表格路径
        images1 = ";".join(page_images.get(page_no1, []))  # 图片路径
        text1 = a_new[i]

        data.append([id1, doc_name1, index1, page_no1, text_long1, tables1, images1, text1])

    # 保存到 Excel
    excel_file = os.path.join(output_folder, 'rag.xlsx')
    df = pd.DataFrame(data, columns=["id1", "doc_name1", "index1", "page_no1", "text_long1", "tables1", "images1", "text1"])
    df.to_excel(excel_file, index=False, engine='xlsxwriter')

    print(f"已处理 {pdf_name}，生成文件夹 {folder_name} 在 {pdf_dir}，包含 {len(data)} 条记录")

print("所有 PDF 文件处理完成！")