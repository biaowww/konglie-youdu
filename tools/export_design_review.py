from pathlib import Path
import re
import sys
from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml.ns import qn
from docx.shared import Pt

SOURCE = Path(__file__).resolve().parents[1] / 'docs/DESIGN_REVIEW.md'
OUTPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'release/design-review.docx'
if OUTPUT.exists():
    raise SystemExit(f'Refusing to overwrite existing review: {OUTPUT}')

doc = Document()
doc.core_properties.title = '空裂：游渡 · 下一轮设计评审提案'
doc.core_properties.subject = '待主创讨论，不是定稿'
styles = doc.styles
styles['Normal'].font.name = 'Songti SC'
styles['Normal'].font.size = Pt(11)


def highlight(run):
    run.font.name = 'Songti SC'
    run._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), '宋体')
    run.font.highlight_color = WD_COLOR_INDEX.YELLOW


def plain(text):
    return re.sub(r'\*\*(.*?)\*\*', r'\1', text).replace('`', '').strip()


def add_text(text, style=None):
    paragraph = doc.add_paragraph(style=style)
    highlight(paragraph.add_run(plain(text)))
    return paragraph


def comment(paragraph, text):
    doc.add_comment(runs=paragraph.runs, text=text, author='Kimi Code', initials='KC')


add_text('《空裂：游渡》下一轮设计评审提案', 'Title')
intro = add_text('状态：待主创讨论，不是定稿。本文档是提案，不替代 02 GDD/协作修订 中的主 GDD 与关卡流程。黄色高亮为 AI 新增，批注为待讨论事项。漫画修复已单独发布，不依赖本提案。')
comment(intro, '确认后的内容请回写主 GDD 或关卡流程协作版，不将本提案直接视为定稿。')

for raw in SOURCE.read_text(encoding='utf-8').splitlines()[2:]:
    line = raw.strip()
    if not line or line.startswith('状态：'):
        continue
    if line.startswith('|'):
        continue
    if line.startswith('### '):
        heading = add_text(line[4:], 'Heading 3')
    elif line.startswith('## '):
        heading = add_text(line[3:], 'Heading 2')
    elif line.startswith('# '):
        heading = add_text(line[2:], 'Heading 1')
    else:
        heading = None
    if heading:
        if line.startswith('## 1.'):
            comment(heading, '默认采用紧凑上行路网。若希望更宽的《杀戮尖塔》结构，请在这里说明期望的层数和每程时长。')
        elif line.startswith('## 2.'):
            comment(heading, '卡牌保留原画与章节阅读，不再叠加第二层规则卡片。请审核两类素材的分工。')
        elif line.startswith('## 3.'):
            comment(heading, '优先评审落瓦巷是否取消必经举证、慢关是否改为可见的三步协作。确认后才进入实现。')
        elif line.startswith('## 4.'):
            comment(heading, '游与忿的弧线是提案，尤其是忿的实际阻拦代价和渡的补足。请标出不符合角色的部分。')
        elif line.startswith('## 5.'):
            comment(heading, '建议每程 12–18 分钟。随机必须可复现、可推理，不引入复杂装备和惩罚性倒计时。')
        elif line.startswith('## 6.'):
            comment(heading, '每一步保留 playable 与前后对照。请先完成两个谜题的理解验证，再量产。')
        elif line.startswith('## 7.'):
            comment(heading, '这些是建议默认值，不是已批准的设计。请在本节集中给出取舍。')
        continue
    if re.match(r'^\d+\.\s', line):
        add_text(re.sub(r'^\d+\.\s*', '', line), 'List Number')
    elif line.startswith('- '):
        add_text(line[2:], 'List Bullet')
    elif line.startswith('> '):
        add_text(line[2:])
    else:
        add_text(line)

add_text('附：五毒玩法对照', 'Heading 2')
table = doc.add_table(rows=1, cols=4)
table.style = 'Table Grid'
for index, text in enumerate(['主题', '当前困惑', '推荐调整', '随机性']):
    cell = table.rows[0].cells[index]
    cell.text = ''
    highlight(cell.paragraphs[0].add_run(text))
for row in [
    ['痴', '找字后不理解原因', '以声音辨认同与渡的联系，保留探灯入门', '位置、声音、干扰与灯形'],
    ['嗔', '阻拦与举证不直观', '压爪 → 听瓦下 → 看见护鼠 → 换侧两叩 → 抬爪；报验单可选', '响动方位与忿的反应'],
    ['慢', '水位与按钮关系不清', '低位见洞 → 鼠衔绳 → 游系绳 → 忿托石', '洞口／柳枝、潮水、支援顺序'],
    ['疑', '三连与怀疑关系弱', '先判断，再由新痕迹促使修正；可查看和撤销', '真桥、虚影、后出现的痕迹'],
    ['贪', '落物速度抢走阅读注意力', '静看物品来历，只带两件，比较墨与联系', '物件组合、袋口与墨钱诱惑'],
]:
    cells = table.add_row().cells
    for index, text in enumerate(row):
        cells[index].text = ''
        highlight(cells[index].paragraphs[0].add_run(text))

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUTPUT)
print(OUTPUT)
