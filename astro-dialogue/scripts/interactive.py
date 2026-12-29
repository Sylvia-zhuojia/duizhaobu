"""Local interactive helper for one person's export; never stores input history."""
from pathlib import Path
import json,sys
from datetime import datetime
import combined
def ask(s):return input(s+' ').strip()
def main():
    print('单人综合盘 · 仅处理本人或已获许可的数据。输入当地钟表日期与可靠时间。')
    p=dict(date=ask('公历日期 YYYY-MM-DD'),zone=ask('时区，例如 Asia/Shanghai、America/Los_Angeles 或 UTC'))
    t=ask('可靠时间 HH:MM 或 HH:MM:SS，未知直接回车')
    if t:
        p.update(time=t,exact=True)
        a=ask('纬度（北正南负），不算宫位可留空')
        if a:p.update(lat=float(a),lon=float(ask('经度（东正西负）')))
        g=ask('运限顺逆参数 男 / 女，留空跳过')
        if g:p['gender']=g
        d=ask('可选观察日 YYYY-MM-DD，留空跳过')
        if d:p['target']=d
    try:bundle=combined.run({'people':[p]})
    except ValueError as err:
        if '回拨' not in str(err):raise
        print(err);p['fold']=int(ask('确认记录后填 0 或 1，无法确认请退出'))
        bundle=combined.run({'people':[p]})
    print('已完成。综合盘含出生信息，可导入工作台的“本地排盘”。')
    if ask('在工作台旁保存明文 JSON？仅输入 y 才保存').lower()!='y':return
    path=Path(__file__).resolve().parents[2]/('个人综合盘-'+datetime.now().strftime('%Y%m%d-%H%M%S')+'.json')
    with path.open('x') as f:
        path.chmod(0o600)
        json.dump(bundle,f,ensure_ascii=False,indent=2)
    print(path)
if __name__=='__main__':
    try:main()
    except Exception as err:sys.exit('未完成，请核对信息。'+str(err)[:220])
