// Escaping and display formatting shared by every template.

export const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
export function isoDate(iso) {
  return new Date(iso + "T00:00:00Z").toISOString();
}
export function fmtViews(n) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);
}
export function pad2(n) {
  return String(n).padStart(2, "0");
}
// "mm:ss" -> ISO 8601 duration (e.g. "09:41" -> "PT9M41S").
export function isoDuration(mmss) {
  return "PT" + mmss.split(":")[0].replace(/^0/, "") + "M" + mmss.split(":")[1] + "S";
}
