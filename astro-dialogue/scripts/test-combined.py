import combined,unittest
class Test(unittest.TestCase):
    def test_utc(self):
        c=combined.run(dict(people=[dict(date='2000-01-01',time='12:00',zone='UTC',exact=True)]))
        self.assertEqual(c['西方']['对象'][0]['位置']['水星']['星座'],'摩羯')
        self.assertEqual(c['东方'][0]['东八区'],'2000-01-01 20:00:00')
        self.assertEqual([v['干支'] for v in c['东方'][0]['方案'][0]['四柱']],['己卯','丙子','戊午','壬戌'])
        self.assertEqual(set(c["西方"]["对象"][0]["外行星"]),{"天王星","海王星","冥王星"})
        self.assertEqual(len(c["西方"]["对象"][0]["位置"]),7)
    def test_unknown(self):
        c=combined.run(dict(people=[dict(date='2000-01-01',zone='UTC')]))
        self.assertNotIn('方案',c['东方'][0])
        self.assertEqual(len(c['西方']['对象'][0]['可能的东八区日期']),2)
    def test_dst(self):
        c=combined.run(dict(joint_consent=True,people=[dict(date='2024-11-03',time='01:30',zone='America/New_York',fold=i,exact=True) for i in [0,1]]))
        self.assertEqual([a['东八区'] for a in c['东方']],['2024-11-03 13:30:00','2024-11-03 14:30:00'])
    def test_consent(self):
        with self.assertRaisesRegex(ValueError,'同意'):combined.run(dict(people=[{},{}]))
if __name__=='__main__':unittest.main()
