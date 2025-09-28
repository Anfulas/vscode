import os
import fitz
import pandas as pd
import xlsxwriter

directory = r"C:\Users\pl027\Desktop\PPT"
pdf_files = []
pdf_names = []
for root, dirs, files in os.walk(directory):
    for file in files:
        if file.endswith(".pdf"):
            pdf_files.append(os.path.join(root, file))
            pdf_names.append(file)
print(len(pdf_files))
txtfile = []

# 定义一个变量pdf_num，表示pdf文件的编号
pdf_num = 0
level_control = 3
pdf_files[pdf_num]

# 将pdf_names列表中的第pdf_num个元素（即pdf文件名）替换为.txt格式，并赋值给txt_name变量
txt_name = pdf_names[pdf_num].replace('.pdf', '.txt')
txt_name

# 打开pdf文件
pdf = fitz.open(pdf_files[pdf_num])
# 遍历pdf的每一页
for pagenum in range(len(pdf)):
    # 获取当前页面的文本块
    blocks = pdf[pagenum].get_text("dict")["blocks"]
    # 获取指定页码的文本块
    for i in range(len(blocks)):
        # 遍历每个文本块
        if 'line' in blocks[i]:
            # 如果文本块中有行
            for j in range(len(blocks[i]['lines'])):
                # 遍历每一行
                linetext = ''
                # 初始化行文本
                if 'spans' in blocks[i]['lines'][j]:
                    # 如果行中有span
                    for k in range(len(blocks[i]['lines'][j]['spans'])):
                        # 遍历每个span
                        if 'text' in blocks[i]['lines'][j]['spans'][k]:
                            # 如果span中有文本
                            if linetext == '':
                                # 如果行文本为空
                                font1 = blocks[i]['lines'][j]['spans'][k]['font']
                                size1 = round(blocks[i]['lines'][j]['spans'][k]['size'], 2)
                                linetext = font1 + str(size1) + '>>>>>'
                                ttt = blocks[i]['lines'][j]['spans'][k]['text'].strip()
                                linetext += ttt
                            else:
                                ttt = blocks[i]['lines'][j]['spans'][k]['text'].strip()
                                linetext += ttt + ' '

                with open(txtfile, 'a', encoding='utf-8') as f:
                    # 打开txt文件，以追加方式写入
                    f.write(linetext + '\n---------------\n')
                f.close()

    with open(txtfile, 'a', encoding='utf-8') as f:
        f.write('\n----------------pagenum:' + str(pagenum) + '----------------\n')
    f.close()
pdf.close()

with open(txtfile, 'a', encoding='utf-8') as f:
    a = f.readlines()
f.close()

pos_of_contents = 0
pos_of_last_dot = 0
for i in range(len(a)):
    if '>>>>>' in a[i]:
        ax = a[i].split('>>>>>')
        if ax.strip() == 'CONTENTS':
            pos_of_contents = i
        if '.....' in ax:
            pos_of_last_dot = i
print(pos_of_contents, pos_of_last_dot)
a[743]

txtfile2 = txtfile.replace('.txt', '_2.txt')
txtfile2

# 定义一个空列表b
b = []
write_flag = True
# 遍历列表a的长度
for i in range(len(a)):
    # 如果i等于pos_of_contents，则将write_flag设置为False
    if i == pos_of_contents:
        write_flag = False
    # 如果write_flag为True，则将a[i]添加到列表b中
    if write_flag == True:
        b.append(a[i])
    # 如果i等于pos_of_last_dot，则将write_flag设置为True
    if i == pos_of_last_dot:
        write_flag = True

for b1 in b:
    with open(txtfile2, 'a', encoding='utf-8') as f:
        f.write(b1)
    f.close()

with open(txtfile2, 'a', encoding='utf-8') as f:
    a = f.readlines()
f.close()
r = []
rlvl1 = []
fontsize_lvl = ['', '', '']
previous_digit = -1
last_i = 0
proces_start = False
# 遍历列表a中的每个元素
for i in range(len(a)):
    if '>>>>>' in a[i]:
        # 如果a[i]中包含'>>>>>'，则将a[i]以'>>>>>'分割，取分割后的第二部分
        ax = a[i].split('>>>>>')[1]
        # 将ax以'>>>>>'分割，取分割后的第一部分
        ay = ax[1].split('>>>>>')[0]
    else:
        # 如果a[i]中不包含'>>>>>'，则将a[i]赋值给ax
        ax = a[i]

    # 将ax以'.'分割，取分割后的所有部分
    aa = ax.split('.')
    # 如果aa的第一部分是数字
    if aa[0].isdigit() == True:
        # 如果aa的第一部分是1
        if int(aa[0]) == 1:
            # 将proces_start设置为True
            proces_start = True
        # 如果proces_start为True
        if proces_start == True:
            # 如果aa的长度大于等于2
            if len(aa) >= 2:
                # 如果aa的第二部分是数字
                if aa[1].isdigit() == True:
                    # 如果aa的长度大于等于3
                    if len(aa) >= 3:
                        # 如果aa的第三部分是数字
                        if aa[2].isdigit() == True:
                            # 如果fontsize_lvl的第三部分为空
                            if fontsize_lvl[2] == '':
                                # 如果fontsize_lvl[2]为空，则将a[i]的值添加到r中，并将last_i赋值为i，同时将fontsize_lvl[2]赋值为ay
                                r.append('<lvl3>' + a[i].strip())
                                last_i = i
                                fontsize_lvl[2] = ay
                            else:
                                # 如果fontsize_lvl[2]不为空，则判断ay是否等于fontsize_lvl[2]
                                if ay == fontsize_lvl[2]:
                                    # 如果相等，则将a[i]的值添加到r中，并将last_i赋值为i
                                    r.append('<lvl3>' + a[i].strip())
                                    last_i = i

                        # 判断aa[2][0]是否为'0'或' '
                        if aa[2][0] == '0' or aa[2][0] == ' ':
                            # 如果是，则判断fontsize_lvl[1]是否为空
                            if fontsize_lvl[1] == '':
                                # 如果为空，则将a[i]的值添加到r中，并将last_i赋值为i，同时将fontsize_lvl[1]赋值为ay
                                r.append('<lvl2>' + a[i].strip())
                                last_i = i
                                fontsize_lvl[1] = ay
                            else:
                                # 如果不为空，则判断ay是否等于fontsize_lvl[1]
                                if ay == fontsize_lvl[1]:
                                    # 如果相等，则将a[i]的值添加到r中，并将last_i赋值为i
                                    r.append('<lvl2>' + a[i].strip())
                                    last_i = i
            # 如果aa[1][0]等于'0'或者' '，并且aa[0]不在rlvl1中
            if (aa[1][0] == '0' or aa[1][0] == ' ') and aa[0] not in rlvl1:
                # 如果fontsize_lvl[0]为空
                if fontsize_lvl[0] == '':
                    # 将a[i]的值去掉首尾空格后添加到r中，并将i赋值给last_i，将aa[0]添加到rlvl1中，将ay赋值给fontsize_lvl[0]
                    r.append('<lvl1>' + a[i].strip())
                    last_i = i
                    rlvl1.append(aa[0])
                    fontsize_lvl[0] = ay
                else:
                    # 如果不为空，则判断ay是否等于fontsize_lvl[0]
                    if ay == fontsize_lvl[0]:
                        # 将a[i]的值去掉首尾空格后添加到r中，并将i赋值给last_i，将aa[0]添加到rlvl1中
                        r.append('<lvl1>' + a[i].strip())
                        last_i = i
                        rlvl1.append(aa[0])

for i in range(len(a)):
    # 如果a[i]中包含'>>>>>'，则将a[i]以'>>>>>'分割，取分割后的第二部分赋值给ax
    if '>>>>>' in a[i]:
        ax = a[i].split('>>>>>')[1]
        # 将ax以'>>>>>'分割，取分割后的第一部分赋值给ay
        ay = ax[1].split('>>>>>')[0]
    # 否则，将a[i]赋值给ax
    else:
        ax = a[i]

    # 如果ay等于fontsize_lvl[0]，且i大于last_i+10，且a[i]中包含'>>>>>'，则打印i、a[i]和strip()，将a[i]去除首尾空格后加上'<lvl1>'赋值给xx，并将xx添加到r列表中
    if ay == fontsize_lvl[0] and i > last_i + 10 and '>>>>>' in a[i]:
        print(str(i), a[i].strip())
        xx = '<lvl1>' + a[i].strip()
        r.append(xx)
pdf.close()

r3 = []
for k in r:
    if int(k[4:5]) <= level_control:
        r3.append(k)
r3

# 从列表r3中的每个元素中提取出从索引6开始到末尾的部分，并将这些部分添加到一个新的列表r2中
r2 = []
for i in r3:
    r2.append(i[6:])
r2

# 打开txtfile2文件，以追加模式打开，编码格式为utf-8
# 从一个文本文件中读取内容，并根据特定的分隔符（'>>>>>'）将内容分割成多个部分，
# 并将这些部分存储在一个新的列表中。最后，代码打印出新列表的长度
with open(txtfile2, 'a', encoding='utf-8') as f:
    a = f.readlines()
f.close()
a_new = []
temp_text = ''
for i in range(len(a)):
    if '>>>>>' in a[i]:
        a_new.append(temp_text)
        ax = a[i].split('>>>>>')[1]
        temp_text = ax + ''
    else:
        ax = a[i].strip().split('>>>>>')[1]
        temp_text += ax + ' '

a_new.append(temp_text)
print(len(a_new))

# 从一个文本文件中读取内容，并根据特定的条件提取出页码信息，最后打印出提取到的页码数量
with open(txtfile2, 'a', encoding='utf-8') as f:
    a = f.readlines()
f.close()
b_new = []
start_find_page_number = False
for i in range(len(r2)):
    # 遍历a列表中的每一个元素
    for j in range(len(a)):
        # 如果r2[i]等于a[j]去掉首尾空格后的值
        if r2[i] == a[j].strip():
            # 将start_find_page_number设置为True
            start_find_page_number = True
        # 如果start_find_page_number为True
        if start_find_page_number == True:
            # 如果a[j]去掉首尾空格后的前19个字符等于'-------pagenum:'
            if a[j].strip()[:19] == '-------pagenum:':
                # 将start_find_page_number设置为False
                start_find_page_number = False
                # 将a[j]去掉首尾空格后的第20个字符到倒数第12个字符添加到b_new列表中
                b_new.append(a[j][19:-11].strip())

print(len(b_new))

data = []
for i in range(len(a_new)):
    format_pdf_num = f"{pdf_num:04d}"
    format_index_num = f"{i:03d}"
    id1 = 'myproject_' + format_pdf_num + '_' + format_index_num
    doc_name1 = 'myproject_' + format_pdf_num
    doc_id = 'myproject'  # 需要根据实际需求赋值
    index1 = i
    if i == 0:
        page_no1 = 1
    else:
        page_no1 = b_new[i - 1]
    text_long1 = a_new[i]
    tables1 = ''
    images1 = ''
    text1 = a_new[i]
    data.append({
        'id': id1,
        'doc_name': doc_name1,
        'doc_id': doc_id,
        'index': index1,
        'page_no': page_no1,
        'text_long': text_long1,
        'tables': tables1,
        'images': images1,
        'text1': text1
    })
print(len(data))

df1 = pd.DataFrame(data)
file1 = r'C:\Users\pl027\Desktop\PPT\rag.xlsx'
df1.to_excel(file1, index=False, header=False, engine='xlsxwriter')
