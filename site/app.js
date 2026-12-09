/* Community Notice Portal - client-side logic (no backend required) */
var ANNOUNCEMENTS = [
  { id: 1, date: "2026-12-01", title: "Annual general meeting (updated via CI/CD)", body: "The AGM holds on 20 December at the main hall." },
  { id: 2, date: "2026-12-04", title: "Office hours over the holidays", body: "The office closes on 24 December and reopens on 4 January." },
  { id: 3, date: "2026-12-07", title: "New membership forms", body: "Updated membership forms are now in the Resources section." }
];
var RESOURCES = [
  { title: "Membership form", category: "Forms", url: "#" },
  { title: "Code of conduct", category: "Policies", url: "#" },
  { title: "Getting started guide", category: "Guides", url: "#" },
  { title: "Data protection policy", category: "Policies", url: "#" }
];

function filterAnnouncements(list, term) {
  var t = (term || "").trim().toLowerCase();
  if (!t) return list.slice();
  return list.filter(function (a) { return (a.title + " " + a.body).toLowerCase().indexOf(t) !== -1; });
}
function filterResources(list, category) {
  if (!category || category === "all") return list.slice();
  return list.filter(function (r) { return r.category === category; });
}
function validateFeedback(name, email, message) {
  var errors = [];
  if (!name || name.trim().length < 2) errors.push("Name must be at least 2 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) errors.push("Enter a valid email address.");
  if (!message || message.trim().length < 10) errors.push("Message must be at least 10 characters.");
  return errors;
}
function latestAnnouncement(list) {
  return list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); })[0];
}

/* ---- DOM helpers (browser only) ---- */
function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
function renderBuild() {
  var id = document.getElementById("build-id");
  if (id) id.textContent = window.BUILD_ID || "unknown";
  var t = document.getElementById("build-time");
  if (t) t.textContent = window.BUILD_TIME || "";
}
function renderLatest() {
  var a = latestAnnouncement(ANNOUNCEMENTS);
  document.getElementById("latest-announcement").innerHTML = "<strong>" + esc(a.title) + "</strong><br>" + esc(a.body);
}
function drawAnnouncements(items) {
  document.getElementById("announcement-list").innerHTML = items.length ? items.map(function (a) {
    return '<div class="card"><span class="tag">' + esc(a.date) + "</span><h3>" + esc(a.title) + "</h3><p>" + esc(a.body) + "</p></div>";
  }).join("") : "<p>No announcements match.</p>";
}
function initAnnouncements() {
  drawAnnouncements(ANNOUNCEMENTS);
  document.getElementById("ann-search").addEventListener("input", function (e) {
    drawAnnouncements(filterAnnouncements(ANNOUNCEMENTS, e.target.value));
  });
}
function drawResources(items) {
  document.getElementById("resource-list").innerHTML = items.map(function (r) {
    return '<div class="card"><span class="tag">' + esc(r.category) + '</span><h3><a href="' + esc(r.url) + '">' + esc(r.title) + "</a></h3></div>";
  }).join("");
}
function initResources() {
  var sel = document.getElementById("res-category");
  RESOURCES.map(function (r) { return r.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; })
    .forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
  drawResources(RESOURCES);
  sel.addEventListener("change", function () { drawResources(filterResources(RESOURCES, sel.value)); });
}
function initFeedback() {
  document.getElementById("feedback-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var errs = validateFeedback(document.getElementById("fb-name").value, document.getElementById("fb-email").value, document.getElementById("fb-message").value);
    var s = document.getElementById("fb-status");
    if (errs.length) { s.className = "error"; s.textContent = errs.join(" "); }
    else { s.className = "ok"; s.textContent = "Thank you! Your feedback was received (demo: not stored)."; e.target.reset(); }
  });
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", renderBuild);
if (typeof module !== "undefined") module.exports = { ANNOUNCEMENTS, RESOURCES, filterAnnouncements, filterResources, validateFeedback, latestAnnouncement };
