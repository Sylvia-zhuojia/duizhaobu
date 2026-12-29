# 运行、开源选型与证据索引

检索与版本快照见 2026-12-26 本地记录。这里的星数与维护信号只用于选择依赖。没有按 GitHub 热度给命理观点排序。传统文本可证明一种说法存在，软件测试只能证明指定输入输出，研究数据另看样本、方法与外推范围。

## 本地使用

从 Skill 根目录执行，Node 18+。不联网，不要求安装 npm 包。只用公开虚构示例。真实个案用经本人许可的本地输入，避免在终端历史留下出生信息。

```sh
node scripts/cn.cjs <<'JSON'
{"people":[{"date":"2024-02-10","time":"00:00","exact":true,"gender":"男","target":"2040-06-01"}]}
JSON
node scripts/cn.cjs <<'JSON'
{"people":[{"lunar":"2025-06-16","leap":true,"time":"23:15","exact":true}]}
JSON
uv run --offline --no-project --python 3.12 --with pyswisseph==2.10.3.2 python scripts/combined.py <<'JSON'
{"people":[{"date":"2000-01-01","time":"12:00","zone":"UTC","lat":51.48,"lon":0,"exact":true}]}
JSON
```

- cn.cjs 只接收固定 UTC+08:00 农历或公历（公历范围 1901–2099）。农历必须明确 leap，先回转检查。无确切时刻不要传 time。无时刻仅东八区时整点加日末抽样年、月、日候选，不断时柱紫微与起运。时间不是正点且误差范围跨交节时，两端和交节两侧都算，不能把一个代表点当作唯一答案。默认固定标准时，不做地方平太阳时或真太阳时换算。海外要讲明采用的流派口径，不能直接把当地时间塞入此接口。
- combined.py 适用 IANA 时区公历输入。可把输出重定向到个人本地 JSON 再在工作台导入。西盘规则见上一级 calculation.md。西盘先转 UTC 后按真实瞬间计算，东方盘使用同一瞬间的 UTC+8。未知时刻跨东八区日期时东方停排。夏令时回拨需 fold，跳时拒算。时区史与出生证可靠性需另核。经纬度只用于西方盘。西方依赖不含在本包内，当前机器 uv 离线缓存可用。环境缺依赖时照用用户报告与离线页，禁止补猜。
- 双人两条 people，顶层 joint_consent 为 true。双方另行同意共享哪些结果。不提供 gender 时只保留本命共用结构，不输出行运方向。传统顺逆参数为男或女，只在愿意时给出，不推断性别。target 为东八区目标公历日，按中午取节令，若要显示紫微目标限年须同时有顺逆参数。程序不预测事件。库亮度与四化用默认表，晚子时与闰月处理详见 bazi.md 和 ziwei.md。
- `node scripts/test-cn.cjs` 检查传统规则和交叉验证。另用上述 uv 环境运行 `python scripts/check.py` 检查西盘、授权、卡号与来源。若要重新打包，按交付资料中的 lock 文件使用隔离目录 npm ci --ignore-scripts，使用 esbuild 对 libs.cjs 指定 --bundle --platform=node --target=node18 --minify 输出 scripts/cn-vendor.cjs。THIRD-PARTY.txt 随包保留。Swiss Ephemeris 及绑定授权另核，不把集成包视为全 MIT。原报告、古籍转录、讲师内容和题库亦不因代码许可证而开放转载。

## 选型依据

- 直接引入 [SylarLong/iztro](https://github.com/SylarLong/iztro) 与 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) 精确版本，锁定依赖和授权。前者的历法链包含 lunar-lite 和同属 6tail 的 lunar-typescript。两个不同软件的共同历法不能作为两个独立观测。iztro 2.7.1 用于十二宫、星曜和限运，6tail 1.7.9 用于公农历、交节、四柱与起运。时干按本库日界单算。
- 查过 [高星紫微应用的实际源码](https://github.com/Renhuai123/ziwei-doushu/blob/048daec203f9073a12246fadf579318942d650bf/lib/ziwei/algorithm.ts)。导入的正是 iztro 和 lunar-javascript，有自家亮度及流派修订。仅参考其闰月、夏令时、边界测试思路，未引入应用、服务、教材或训练数据。独立数据许可需另阅。
- jinchenma94/bazi-skill 最近提交偏介绍维护，8 月有排盘提交。china-testing/bazi 未见 API 标明许可。两者均未复制代码。Swiss 近推含文档与授权修改，不能据此声称本机绑定也是最新版。没有把开源仿题当成 MBTI 或盖洛普官方授权测评。

## 计算校验与可用证据

- 香港天文台 [2024年2月](https://www.hko.gov.hk/en/gts/astron2024/files/2024cal02.pdf)、[2025年7月](https://www.hko.gov.hk/en/gts/astron2025/files/2025cal07.pdf) 和 [2025年8月](https://www.hko.gov.hk/en/gts/astron2025/files/2025cal08.pdf) 用于历日锚点。2024-02-04 立春表列16:27，库16:27:07，16:27:06与07秒两案年、月换柱。秒值来自库。02-10甲辰日正月初一。2025-07-25闰六月初一乙未，08-08/09为闰月十五/十六，08-23七月初一。08-07立秋库13:51:35与表列13:52按分钟一致。
- 1901–2099 每年取一、五、十月各一天，共597组确定性样本，非全历表穷举。用公历日期的整数儒略日序数加49模60复核日柱；用同一农历输入另算命身与十四星，局数仍取引擎输出。核手列四化表与引擎星标。十四星位置算法交叉检查不是独立农历认证。另测边界、闰月回转、非法日期、顺逆、授权、共同主题、重复、缺失及反例。测的是程序逻辑，不是心理预测效果。
- 研究 research 为张惠清 2018 中山医学大学硕士论文资料页。243名大学生和3名命理师，所测人格及家庭关系总体未见相关，少数分组的友善性出现低相关或边缘显著。所查为摘要，不能代表所有人群或所有方法。不同数据库收录同一论文不重复计数。
- b1 为 2015 年韩国四柱与人格量表研究，148 人。部分五行和六神指标相关较弱，摘要分别报告 r 约 0.18–0.29 与 0.18–0.25，多项比较未显著。指标操作化、样本与多重比较限制外推。相关系数不能变成个人命中率；这两项研究均不能证明五套框架合用能预测婚姻、职业或财富。具体人格测评的效度与厂商边界另查原知识卡。
- hko/h2/h3 属历法资料，gb 为政府科普转述，未据此声称读过 GB/T 33661 全文。wiki 与分卷、sm、zw 为开放转录，不是校勘定本；《三命通会》按所查卷次使用，不声称十二卷通读。bz1、bz2 是同一古文的两个网络入口。d 系列为现代项目教程，school 是二手版本比较。以下目录可按编号检索。

- hko　[公曆與農曆對照表｜香港天文台(HKO)｜曆法](https://www.hko.gov.hk/tc/gts/time/conversion.htm)
- h2　[二十四節氣｜香港天文台(HKO)｜曆法](https://www.hko.gov.hk/tc/gts/time/24solarterms.htm)
- h3　[天干和地支｜香港天文台(HKO)｜曆法](https://www.hko.gov.hk/tc/gts/time/stemsandbranches.htm)
- gb　[中共海淀区委老干部局](http://lgj.bjhd.gov.cn/qcsh/xxyd/202502/t20250226_4758938.htm)
- wiki1　[紫微斗數全書](https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8)
- zw1　[紫微斗數全書/卷一](https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80)
- zw2　[紫微斗數全書/卷二](https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C)
- zw3　[紫微斗數全書/卷三](https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89)
- wiki2　[三命通會](https://zh.wikisource.org/wiki/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83)
- sm2　[三命通會/卷二](https://zh.wikisource.org/wiki/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83/%E5%8D%B7%E4%BA%8C)
- sm5　[三命通會/卷五](https://zh.wikisource.org/wiki/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83/%E5%8D%B7%E4%BA%94)
- wiki3　[淵海子平](https://zh.wikisource.org/wiki/%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3)
- wiki5　[滴天髓](https://zh.wikisource.org/wiki/%E6%BB%B4%E5%A4%A9%E9%AB%93)
- wiki6　[穷通宝鉴](https://zh.wikisource.org/wiki/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4)
- bz1　[子平真诠（原文）](https://www.douban.com/doulist/120867190/)
- bz2　[论用神 · 《子平真诠》原文与白话对照 · 知命书院](https://shuyuan.zhiming.life/read/%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%AF%A0/0)
- d41　[紫微斗数星盘：结构与解盘步骤 | 紫微研习社](https://docs.iztro.com/learn/astrolabe)
- d42　[紫微斗数十二宫：宫位含义与关系 | 紫微研习社](https://docs.iztro.com/learn/palace)
- d43　[紫微斗数星曜：分类、亮度与流曜 | 紫微研习社](https://docs.iztro.com/learn/star)
- d44　[紫微斗数十四主星：特质与组合 | 紫微研习社](https://docs.iztro.com/learn/major-star)
- d45　[紫微斗数十四辅星：六吉星、六煞星与二助星 | 紫微研习社](https://docs.iztro.com/learn/minor-star)
- d46　[紫微斗数三十七杂曜：特质与分类 | 紫微研习社](https://docs.iztro.com/learn/adj-star)
- d47　[紫微斗数四十八神煞：长生、博士与流年神煞 | 紫微研习社](https://docs.iztro.com/learn/dec-star)
- d48　[紫微斗数四化：化禄、化权、化科与化忌 | 紫微研习社](https://docs.iztro.com/learn/mutagen)
- d49　[紫微斗数格局：组合条件与解读 | 紫微研习社](https://docs.iztro.com/learn/pattern)
- d50　[紫微斗数运限：大限、小限与流年 | 紫微研习社](https://docs.iztro.com/learn/horoscope)
- d51　[紫微斗数安星诀：宫位与星曜排布规则 | 紫微研习社](https://docs.iztro.com/learn/setup)
- d36　[iztro 配置和插件：排盘规则与功能扩展 | 紫微研习社](https://docs.iztro.com/posts/config-n-plugin)
- school　[紫微斗数流派：三合、飞星与四化表差异 | 爱占星](https://www.aizhanxing.com/wiki/eastern/ziwei-schools.html)
- research　[紫微斗數與具信效度心理量表的相關 = Are traditional Chinese fortune-telling approach, Zi Wei Dou Shu, associated with well-established psychological inventories｜Airiti Library 華藝線上圖書館](https://www.airitilibrary.com/Publication/Index/U0003-1807201810474500)
- b1　[Relations between Eastern Four Pillars Theory and Western Measures of Personality Traits - PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4397439/)

## GitHub API 快照

仓库、星标、最近推送、最近 release、API 许可与最近检查提交。推送按 UTC 日。

- [Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu)　21,823 ★　2026-12-23　final-edition　MIT　[提交 048daec20](https://github.com/Renhuai123/ziwei-doushu/commit/048daec203f9073a12246fadf579318942d650bf)
- [SylarLong/iztro](https://github.com/SylarLong/iztro)　4,590 ★　2026-12-17　v2.7.1　MIT　[提交 70fce0979](https://github.com/SylarLong/iztro/commit/70fce097918c0f1539c4d0fce6c3da1e7b60ec89)
- [jinchenma94/bazi-skill](https://github.com/jinchenma94/bazi-skill)　4,526 ★　2026-12-11　未列发版　MIT　[提交 de259a6e7](https://github.com/jinchenma94/bazi-skill/commit/de259a6e715e47899ac6cb9f5867be6ed9e3a5c3)
- [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript)　1,790 ★　2026-12-24　v1.7.9　MIT　[提交 54aca81d3](https://github.com/6tail/lunar-javascript/commit/54aca81d313da4a0aa89d8c0f355f3bd2f0cd0bd)
- [china-testing/bazi](https://github.com/china-testing/bazi)　1,648 ★　2026-09-04　未列发版　未列　[提交 33b18354d](https://github.com/china-testing/bazi/commit/33b18354d5407727640e545c3aaec0efb4bf5282)
- [aloistr/swisseph](https://github.com/aloistr/swisseph)　771 ★　2026-12-20　v2.10.04　NOASSERTION　[提交 7311318f6](https://github.com/aloistr/swisseph/commit/7311318f62f59e7b91d2021415d80cbcd86579e0)
