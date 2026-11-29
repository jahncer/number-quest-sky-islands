export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
export function button(action, label, value = "", klass = "", extra = "") {
  return (
    '<button type="button" data-act="' +
    esc(action) +
    '" data-val="' +
    esc(value) +
    '" class="' +
    klass +
    '" ' +
    extra +
    ">" +
    esc(label) +
    "</button>"
  );
}
export function link(label, url, klass = "") {
  return '<a class="' + klass + '" href="' + esc(url) + '">' + esc(label) + "</a>";
}
export const url = (key, value) => "./expeditions.html?" + key + "=" + encodeURIComponent(value);
export function panel(title, body) {
  return '<section class="paper"><h2>' + esc(title) + "</h2>" + body + "</section>";
}
export function hero(subject, title, copy) {
  return (
    '<section class="subject-hero"><img alt="" src="./field-guide/' +
    esc(subject.cover) +
    '"><div><h1 tabindex="-1">' +
    esc(title) +
    "</h1><p>" +
    esc(copy) +
    "</p></div></section>"
  );
}
