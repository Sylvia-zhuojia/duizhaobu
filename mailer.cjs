// Keep each credential tied to its provider. Never accept an SMTP host from a client.
function sender(env) {
  const qq = env.QQ_MAIL_USER || env.QQ_MAIL_AUTH_CODE;
  const user = String(
    qq ? env.QQ_MAIL_USER || "" : env.GMAIL_USER || "",
  ).trim();
  const pass = String(
    qq ? env.QQ_MAIL_AUTH_CODE || "" : env.GMAIL_APP_PASSWORD || "",
  ).replace(/\s/g, "");
  if (
    !pass ||
    !(qq ? /^[a-z\d._+-]+@qq\.com$/i : /^[a-z\d._+-]+@gmail\.com$/i).test(user)
  )
    return null;
  return {
    user,
    pass,
    host: qq ? "smtp.qq.com" : "smtp.gmail.com",
    port: 465,
    secure: true,
  };
}
module.exports = { sender };
