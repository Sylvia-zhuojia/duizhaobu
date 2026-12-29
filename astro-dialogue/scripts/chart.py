"""Local tropical whole-sign calculation. Input via stdin. No inference about people."""
from datetime import date,datetime,time,timedelta,timezone
from zoneinfo import ZoneInfo
import json,sys,math,itertools
import swisseph as swe
SIGNS="白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split()
LORD="火星 金星 水星 月亮 太阳 水星 金星 火星 木星 土星 土星 木星".split()
NAMES="太阳 月亮 水星 金星 火星 木星 土星".split()
UTC=timezone.utc
FLAGS=swe.FLG_MOSEPH|swe.FLG_SPEED
def jd(dt):
    u=dt.astimezone(UTC)
    return swe.utc_to_jd(u.year,u.month,u.day,u.hour,u.minute,u.second+u.microsecond/1e6,swe.GREG_CAL)[1]
def positions(dt):
    j=jd(dt);p={}
    for i,name in enumerate(NAMES):
        a,ret=swe.calc_ut(j,i,FLAGS)
        if not ret & swe.FLG_MOSEPH: raise ValueError('星历返回标志异常')
        p[name]=a
    return p
def to_utc(t,tz):
    opts=set()
    for fold in (0,1):
        u=t.replace(tzinfo=tz,fold=fold).astimezone(UTC)
        if u.astimezone(tz).replace(tzinfo=None)==t:opts.add(u)
    return sorted(opts)
def sign(x):return int((x%360)//30)
def wrap(x):return (x+180)%360-180
def label(x):
    i=sign(x);return dict(星座=SIGNS[i],度数=round(x%30,6),黄经=round(x,6),守护=LORD[i])
def aspect(a,b,cross=False):
    n=(sign(a[0])-sign(b[0]))%12;n=min(n,12-n)
    ang=abs(wrap(a[0]-b[0]));near=min([0,60,90,120,180],key=lambda k:abs(ang-k))
    err=abs(ang-near)
    out=dict(整座=['同座','不相见','六合','刑','拱','不相见','对冲'][n],角距=round(ang,5))
    if err<=3:
        out.update(近角=near,偏差=round(err,5),整座一致=n*30==near)
        if not cross:
            nxt=abs(abs(wrap(a[0]-b[0]+(a[3]-b[3])/86400))-near)
            out['局部趋势']='临界' if err<0.0001 or abs(nxt-err)<1e-10 else '趋近' if nxt<err else '远离'
    return out
def sample_day(day,tz):
    samples=[];amb=0;missing=0
    for n in range(0,1440,30):
        c=to_utc(datetime.combine(day,time())+timedelta(minutes=n),tz)
        amb+=int(len(c)>1);missing+=int(not c);samples+=c
    if not samples:raise ValueError('该地区此日期无有效时刻')
    pp=[positions(t) for t in sorted(set(samples))]
    return dict(模式="时刻未知，按当地每30分钟抽样；不能证明全天稳定，不作精确盘或双人相位",
                仅供候选={k:[s for s in SIGNS if s in {SIGNS[sign(p[k][0])] for p in pp}] for k in NAMES},
                重叠采样点=amb,缺失采样点=missing,停用="宫位、四轴、昼夜、精确相位、推运及比较盘")
def one(x):
    d=date.fromisoformat(x['date']);tz=ZoneInfo(x['zone'])
    if not 1850<=d.year<=2100:raise ValueError('本工具范围为公历1850–2100；早期地方时间另核')
    if not x.get('time'):return sample_day(d,tz),None,None
    if x.get('exact') is not True:raise ValueError('仅确认可靠时刻才提供 time 并设 exact=true；约时请移除 time')
    t=time.fromisoformat(x['time'])
    if t.tzinfo:raise ValueError('使用当地钟表时间，不带偏移')
    u=to_utc(datetime.combine(d,t),tz)
    if len(u)==0:raise ValueError("当地时间不存在，请核对夏令时跳时")
    if len(u)>1 and (type(x.get('fold')) is not int or x.get('fold') not in (0,1)):
        raise ValueError('回拨时刻重复，须核实 fold 0 较早或 1 较晚。候选 UTC '+' / '.join(i.isoformat() for i in u))
    if len(u)==1 and x.get('fold',0)!=0:raise ValueError('该时刻无第二候选')
    dt=u[x.get('fold',0)]
    p=positions(dt);j=jd(dt);asc=None
    out=dict(模式='精确时刻',UTC=dt.isoformat(),位置={})
    if 'lon' in x or 'lat' in x:
        lon=float(x['lon']);lat=float(x['lat'])
        if not (-180<=lon<=180 and -90<lat<90):raise ValueError('经纬度范围错误')
        if abs(lat)>=66:raise ValueError('工具在高纬度停用轴线；请移除经纬度或另用专业星历核查')
        _,ax=swe.houses_ex(j,lat,lon,b'W')
        asc=sign(ax[0])
        alt=swe.azalt(j,swe.ECL2HOR,(lon,lat,0),0,15,p['太阳'][:3])[1]
        out.update(上升=label(ax[0]),天顶=label(ax[1]),太阳几何高度=round(alt,5),
                   昼夜='临界待核' if abs(alt)<0.01 else '昼' if alt>0 else '夜',
                   临界提醒='核对误差与昼夜两案' if abs(alt)<2 or min(ax[0]%30,30-ax[0]%30)<1 else '仍以出生时间精度为限',
                   整宫宫主=[LORD[(asc+i)%12] for i in range(12)])
    else:out['停用']='无经纬度，停用轴线、昼夜、宫位'
    for name,a in p.items():
        rec=label(a[0]);rec.update(日速度=round(a[3],6),运动='近留' if abs(a[3])<0.001 else '顺' if a[3]>0 else '逆')
        if asc is not None:rec['整宫']=(sign(a[0])-asc)%12+1
        chain=[name]
        while True:
            lord=LORD[sign(p[chain[-1]][0])];chain.append(lord)
            if lord in chain[:-1]:break
        rec['定位链']='→'.join(chain)
        out['位置'][name]=rec
    out["外行星"]={name:label(swe.calc_ut(j,index,FLAGS)[0][0]) for index,name in enumerate(("天王星","海王星","冥王星"),7)}
    diff=wrap(p['水星'][0]-p['太阳'][0]);phase=(p['月亮'][0]-p['太阳'][0])%360
    out.update(水星相对太阳黄经差=round(diff,5),水星晨昏近似='近合不分' if abs(diff)<1 else '晨侧' if diff<0 else '昏侧',
               月日黄经差=round(phase,5),月相='朔望临界' if min(phase,abs(phase-180),360-phase)<0.01 else '盈' if phase<180 else '亏')
    out['本命配置']={a+'·'+b:aspect(p[a],p[b]) for a,b in itertools.combinations(NAMES,2)}
    return out,p,asc
def run(data):
    raw=data['people']
    if not isinstance(raw,list) or not 1<=len(raw)<=2:raise ValueError('请提供1或2组参数')
    if len(raw)==2 and data.get('joint_consent') is not True:raise ValueError('双盘须明确双方同意')
    result=dict(计算='Swiss Ephemeris '+swe.version+' / Moshier 地心视黄经、热带、整宫、七曜。近角筛选3°为工具约定。',对象=[])
    chart=[one(x) for x in raw]
    result['对象']=[x[0] for x in chart]
    if len(chart)==2 and all(x[1] for x in chart):
        (_,a,ia),(_,b,ib)=chart
        result['跨盘近角']={f'A{n}·B{m}':v for n,m in itertools.product(NAMES,repeat=2)
                           if '近角' in (v:=aspect(a[n],b[m],True))}
        for src,dest,key in ((a,ib,'A落B'),(b,ia,'B落A')):
            if dest is not None:result[key]={k:(sign(v[0])-dest)%12+1 for k,v in src.items()}
    return result
if __name__=='__main__':
    try: print(json.dumps(run(json.load(sys.stdin)),ensure_ascii=False))
    except (ValueError,KeyError,TypeError,OverflowError,swe.Error) as e:
        print('停止计算：'+str(e),file=sys.stderr);sys.exit(2)
