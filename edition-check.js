const { analyze } = require("./astro-dialogue/scripts/cross.cjs");
const archiveId = "interactive-editions-v1";
function validate(editions) {
  if (!Array.isArray(editions) || !editions.length) throw Error("先选择记录");
  for (const { title, record, profile, dateReading, pairStudy } of editions) {
    if (pairStudy) {
      const { find, types } = require("./pair-view");
      const people = editions
        .filter(
          (e) =>
            e.profile &&
            pairStudy.people.some((p) => p.bio.id === e.profile.id),
        )
        .map((e) => require("./profiles").toPerson(e.profile));
      if (
        !Object.hasOwn(types, pairStudy.relation) ||
        !find(
          {
            joined: true,
            joint_consent: true,
            relation: pairStudy.relation,
            people,
          },
          [{ pairStudy }],
        )
      )
        throw Error("请核对合盘双方的档案、关系和共同许可");
    }
    if (
      !title ||
      record.mode !== "person" ||
      record.scene !== "全部" ||
      record.people.length !== 1 ||
      record.demo ||
      (record.other && (record.consent !== true || !profile)) ||
      (profile &&
        (!profile.id ||
          profile.id !== record.people[0].bio?.id ||
          profile.name !==
            (record.other ? record.name : record.people[0].bio?.name) ||
          profile.other !== Boolean(record.other) ||
          JSON.stringify(profile.rows.map((r) => r.basis)) !==
            JSON.stringify(record.people[0].rows.map((r) => r.basis)))) ||
      (dateReading && (!dateReading.dateOnly || record.people[0].sky)) ||
      !record.finished ||
      !analyze(record).reading.sources
    )
      throw Error("只可放入本人或已获同意的完整单人记录");
  }
  return editions;
}
function fromAccount(backup, account) {
  if (
    !account ||
    backup.owner !== account ||
    !Array.isArray(backup.editions) ||
    !backup.editions.length ||
    backup.editions.length > 24
  )
    throw Error("请核对读本的所属邮箱与格式。");
  const raw = JSON.stringify(backup.editions, (k, v) => {
    if (
      /^(?:__proto__|prototype|constructor|apiKey|password|token|secret|html)$/i.test(
        k,
      ) ||
      /[<>]/.test(k) ||
      (typeof v === "string" && /[<>]/.test(v))
    )
      throw Error("请使用只含文字与排盘数据的专属读本。");
    return v;
  });
  if (new TextEncoder().encode(raw).length > 1700000)
    throw Error("交互读本超过大小上限。");
  return validate(backup.editions);
}
module.exports = { archiveId, fromAccount, validate };
