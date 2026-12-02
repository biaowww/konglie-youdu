from pathlib import Path
from docx import Document
import shutil
import sys

source = Path(sys.argv[1])
backup = Path(__file__).resolve().parents[1] / 'release/design-review-before-kimi-replies.docx'
backup.parent.mkdir(parents=True, exist_ok=True)
if not backup.exists():
    shutil.copy2(source, backup)

doc = Document(source)
replies = [
    ('1. 地图', '回复 e29187：收到。改为五类主题节点＋剧情／商铺特殊节点，五毒顺序可换，种子复现。按后续反馈，山铺放在终关之前，终点改为高难度玩法，让购物影响终关，而不是让商店成为终点。'),
    ('2. 卡牌', '回复 e29187：收到。时间线只讲主流程讲不完的短故事，优先使用画师原画，不以 GPT 画风冒充原画。可以随机或按条件解锁，单个故事内部仍按叙事脉络排列，不让随机顺序破坏理解。'),
    ('3. 玩法', '回复 e29187：收到。落瓦巷保留观察与破案感，参考 The Case of the Golden Idol、Unavowed 的线索呈现，不把“出示证物”当作唯一答案。先让玩家看见物件之间的关系，再决定动作。'),
    ('4. 角色', '回复 e29187：采用“忿在空裂后主动锁住主人”的高自主意志反英雄方向，与游寻找主人形成两种救主路径。主流程只用短行动和演出呈现，长回忆与人物关系放入时间线。'),
    ('5. 重玩结构', '回复 e29187：单局先以 10 分钟以内为目标，品质优先于时长。减少文字，道具少而直观；教学只在首次需要时出现，之后由玩家自主选择是否查看。'),
    ('7. 建议默认采纳', '回复 e29187：收到，先按开发结果评估，不要求现在更新主 GDD。保留可玩的阶段版本，再请你针对实际体验反馈。'),
]
existing = [comment for comment in doc.comments if comment.text.startswith('回复 e29187')]
if len(existing) == len(replies):
    print({'replies_already_present': len(existing), 'user_comments_preserved': sum(comment.author == 'e29187' for comment in doc.comments), 'total_comments': len(doc.comments), 'backup': str(backup)})
    sys.exit(0)

for prefix, text in replies:
    paragraph = next((p for p in doc.paragraphs if p.text.startswith(prefix)), None)
    if paragraph is None:
        raise RuntimeError(f'Missing review section: {prefix}')
    doc.add_comment(runs=paragraph.runs, text=text, author='Kimi Code', initials='KC')

doc.save(source)
verified = Document(source)
authors = [comment.author for comment in verified.comments]
assert authors.count('e29187') == 7, 'User comments changed unexpectedly'
assert len(verified.comments) == 21, len(verified.comments)
print({'replies': len(replies), 'user_comments_preserved': authors.count('e29187'), 'total_comments': len(verified.comments), 'backup': str(backup)})
