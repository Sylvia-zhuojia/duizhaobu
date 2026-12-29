const { genders } = require("./profiles");
function field(id, selected, required = true) {
  return `<fieldset class="genderField" id="${id}"><legend>性别 <small>${required ? "必选" : "存入人物库时必选"}</small></legend>
 <div>${genders.map((v) => `<label><input type="radio" name="${id}" value="${v}" ${required ? "required" : ""} ${v === selected ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
 <p hidden role="alert">请先选择性别。</p></fieldset>`;
}
function read(root, validate = false) {
  const value = root.querySelector("input:checked")?.value;
  if (genders.includes(value)) return value;
  if (validate) {
    const warning = root.querySelector("p");
    warning.hidden = false;
    root.querySelector("input").focus({ preventScroll: true });
    root.scrollIntoView({ block: "center" });
    root.addEventListener("change", () => (warning.hidden = true), {
      once: true,
    });
  }
  return "";
}
module.exports = { field, read };
