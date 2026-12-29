"""Offline functional tests; only invented data."""
import unittest,re
from pathlib import Path
import chart as ch, lookup
base=dict(date="2000-01-01",time="12:00",exact=True,zone="UTC",lat=51.48,lon=0)
def first(**x):return ch.one({**base,**x})[0]
def pair(a,b):return ch.run(dict(people=[a,b],joint_consent=True))
class Test(unittest.TestCase):
    def test_known_positions(self):
        x=first()
        for k,value in [('太阳',280.37),('月亮',223.32),('水星',271.89)]:
            self.assertAlmostEqual(x['位置'][k]['黄经'],value,delta=.03)
        self.assertEqual(x['上升']['星座'],'白羊')
        self.assertEqual(x['位置']['水星']['整宫'],10)
    def test_day_night(self):
        self.assertEqual(first()['昼夜'],'昼')
        self.assertEqual(first(time='00:00')['昼夜'],'夜')
    def test_wrap(self):
        v=ch.aspect((359,0,0,1),(1,0,0,0))
        self.assertEqual((v['角距'],v['近角'],v['整座一致'],v['局部趋势']),(2,0,False,'趋近'))
    def test_separate(self):
        self.assertEqual(ch.aspect((10,0,0,1),(99,0,0,0))['局部趋势'],'远离')
    def test_fold(self):
        f=dict(zone='America/New_York',date='2024-11-03',time='01:30')
        with self.assertRaisesRegex(ValueError,'回拨'):first(**f)
        self.assertIn('05:30',first(**f,fold=0)['UTC'])
        self.assertIn('06:30',first(**f,fold=1)['UTC'])
    def test_gap(self):
        with self.assertRaisesRegex(ValueError,'不存在'):first(zone='America/New_York',date='2024-03-10',time='02:30')
    def test_approx(self):
        with self.assertRaisesRegex(ValueError,'可靠'):first(exact=False)
    def test_no_time(self):
        y=first(time=None)
        self.assertFalse({'上升','位置','昼夜','天顶'}.intersection(y))
        self.assertIn('水星',y['仅供候选'])
    def test_no_place(self):
        x=ch.one(dict(date='2020-02-02',zone='Asia/Shanghai',time='07:00',exact=True))[0]
        self.assertNotIn('整宫',x['位置']['水星'])
        self.assertEqual(x['UTC'],'2020-02-01T23:00:00+00:00')
    def test_no_consent(self):
        with self.assertRaisesRegex(ValueError,'同意'):ch.run(dict(people=[base,base]))
    def test_mix(self):
        self.assertNotIn('跨盘近角',pair(base,dict(base,time=None)))
    def test_reverse(self):
        b=dict(base,date='2000-05-01',time='08:13')
        x=pair(base,b);y=pair(b,base)
        self.assertEqual(x['A落B'],y['B落A'])
        self.assertNotEqual(x['A落B'],x['B落A'])
        for k,v in x['跨盘近角'].items():
            self.assertNotIn('局部趋势',v)
            a,b=k.split('·')
            self.assertEqual(v,y['跨盘近角']['A'+b[1:]+'·B'+a[1:]])
    def test_high_lat(self):
        with self.assertRaisesRegex(ValueError,'高纬'):first(lat=76)
    def test_reference(self):
        for x in lookup.data['cards']:
            self.assertEqual(lookup.search(x['id'])[0]['id'],x['id'])
            self.assertTrue(set(x['source_ids'])<=set(lookup.data['refs']))
        self.assertEqual(lookup.search('月亮金牛')[0]['id'],'MO02')
        self.assertEqual(lookup.search('责任')[0]['id'],'CS-33')
    def test_neris(self):
        for code in ['ENFP-T','iNfp-a','INTJ-T']:
            found=lookup.search(code)
            self.assertEqual(found[0]['id'],'M02')
            self.assertFalse(any(x['id'].startswith('MB-') for x in found))
        self.assertEqual(lookup.search('INFJ')[1]['id'],'MB-INFJ')
    def test_sourcing(self):
        root=Path(__file__).resolve().parents[1]
        text=(root/'references/sources.md').read_text()
        keys=set(re.findall(r'\*\*([a-z0-9]+)\*\*',text))
        for file in [root/'SKILL.md',*root.glob('references/*.md')]:
            data=file.read_text()
            for f in re.findall(r'\]\(([^)#]+\.md)(?:#[^)]*)?\)',data):
                self.assertTrue((file.parent/f).is_file(),f)
            for k in re.findall(r'\[([a-z0-9]+)\](?!\()',data):self.assertIn(k,keys)
if __name__=='__main__':unittest.main()
