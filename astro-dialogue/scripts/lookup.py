"""Look up independent background, never attribute application prompts to a lecturer."""
import json,sys,unicodedata,re
from pathlib import Path
data=json.loads((Path(__file__).resolve().parents[1]/'references/cards.json').read_text())
extra=json.loads((Path(__file__).resolve().parents[1]/"references/cn/cards.json").read_text())
data["cards"]+=extra["cards"]
data["refs"].update(extra["refs"])
plain=json.loads((Path(__file__).resolve().parents[1]/'references/plain.json').read_text())
def norm(v):return ''.join(unicodedata.normalize('NFKC',v).casefold().split())
def search(q):
    term=norm(q)
    if re.fullmatch(r'[ei][sn][tf][jp]-[at]',term):
        return search('M02')+search('M03')
    if re.fullmatch(r'[ei][sn][tf][jp]',term):
        return search('M02')+search('MB-'+term)
    for row in data['cards']:
        if term==norm(row['id']):return [row]
    matches=[r for r in data['cards'] if term in norm(r['title'])]
    if not matches:matches=[r for r in data['cards'] if term in norm(str(r['fields'])+plain[r['id']])]
    return sorted(matches,key=lambda r:not norm(r['title']).startswith(term))[:5]
if __name__=='__main__':
    if not sys.argv[1:]:sys.exit('需要卡号或关键词')
    for q in sys.argv[1:]:
        hits=search(q)
        if not hits:print('无匹配',q)
        for r in hits:
            print(r['title'],plain[r['id']]);print(r['id'],r['kind'])
            for k,v in r['fields'].items():print(' ',k,v)
            for i in r['source_ids']:
                src=data['refs'][i];print(i,src['title'],src['url'])
