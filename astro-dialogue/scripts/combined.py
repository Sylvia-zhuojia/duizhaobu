"""Local chart bundle. Convert civil time once and keep it out of exported notes."""
import json,sys,subprocess
from pathlib import Path
from datetime import datetime,timedelta,timezone
import chart

def run(data):
    west=chart.run(data)
    items=[]
    for i,x in enumerate(data['people']):
        q={k:x[k] for k in ('gender','target') if k in x}
        a=west['对象'][i]
        if 'UTC' in a:
            dt=datetime.fromisoformat(a['UTC']).astimezone(timezone(timedelta(hours=8)))
            if dt.microsecond:raise ValueError('仅支持整秒')
            q.update(date=str(dt.date()),time=str(dt.time()),exact=True)
        else:
            qlist=set()
            day=datetime.fromisoformat(x['date'])
            tz=chart.ZoneInfo(x['zone'])
            for m in range(1440):
                for u in chart.to_utc(day+timedelta(minutes=m),tz):
                    qlist.add(str((u+timedelta(hours=8)).date()))
            if not qlist:raise ValueError('该日期无有效时间')
            a['可能的东八区日期']=sorted(qlist)
            if len(qlist)>1:
                items.append(None)
                continue
            q['date']=next(iter(qlist))
        items.append(q)
    local=[]
    for q in items:
        if q is None:
            local.append({'模式':'跨东八区日期，时刻不明，停排'});continue
        p=subprocess.run(['node',str(Path(__file__).with_name('cn.cjs'))],input=json.dumps({'people':[q]}),capture_output=True,text=True)
        if p.returncode:raise ValueError(p.stderr[:250])
        local.append(json.loads(p.stdout)[0])
    return dict(西方=west,东方=local)
if __name__=='__main__':
    try: print(json.dumps(run(json.load(sys.stdin)),ensure_ascii=False,indent=2))
    except Exception as err: sys.exit('请核对输入、时区或依赖。'+str(err)[:250])
