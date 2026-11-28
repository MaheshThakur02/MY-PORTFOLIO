/*
 * Terminal portfolio: explorer + editor + terminal, plus a plain résumé view.
 * All content comes from window.PORTFOLIO (assets/js/content.js).
 */
(function () {
  "use strict";

  var P = window.PORTFOLIO;
  var doc = document;
  function $(s) { return doc.querySelector(s); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(s, n) {
    s = String(s);
    return s.length >= n ? s + " " : s + new Array(n - s.length + 1).join(" ");
  }
  function shortUrl(u) { return String(u).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""); }
  function clip(s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function mq(q) { return !!(window.matchMedia && window.matchMedia(q).matches); }
  function storageGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }

  var reduceMotion = mq("(prefers-reduced-motion: reduce)");
  var finePointer = mq("(pointer: fine)");
  var companyShort = P.profile.company.split(" ")[0];

  /* ================= editor line helpers ================= */
  var L = {
    h1: function (t) { return '<span class="mk"># </span><span class="h1">' + esc(t) + "</span>"; },
    h2: function (t) { return '<span class="mk">## </span><span class="h2">' + esc(t) + "</span>"; },
    p: function (t) { return esc(t); },
    meta: function (html) { return '<span class="meta">' + html + "</span>"; },
    li: function (html) { return '<span class="bullet">- </span>' + html; },
    a: function (label, url) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + "</a>"; },
    cmd: function (c, label) { return '<button type="button" class="cmdlink" data-cmd="' + esc(c) + '">' + esc(label || c) + "</button>"; },
    chips: function (arr) { return arr.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join(""); },
    cm: function (t) { return '<span class="cm">' + esc(t) + "</span>"; }
  };
  function statusHtml(s) {
    if (s === "shipped") return '<span class="status-shipped">● shipped</span>';
    if (s === "in progress") return '<span class="status-progress">◐ in progress</span>';
    return "";
  }

  /* ================= virtual files ================= */
  var FILES = {};
  var TREE = [];

  function addFile(path, opts) {
    var name = path.split("/").pop();
    var ext = name.indexOf(".") > -1 ? name.split(".").pop() : "";
    FILES[path] = {
      path: path,
      name: name,
      ext: ext,
      id: opts.id || name.replace(/\.[^.]+$/, ""),
      render: opts.render,
      brief: opts.brief || ""
    };
    return path;
  }

  function renderReadme() {
    var pr = P.profile;
    var out = [
      L.h1(pr.name),
      L.meta(esc(pr.role + " @ " + companyShort + " · " + pr.focus + " · " + pr.location)),
      ""
    ];
    pr.summary.forEach(function (s) { out.push(L.p(s)); });
    out.push("", L.h2("Focus"));
    pr.focusAreas.forEach(function (f) { out.push(L.li('<span class="key">' + esc(f[0]) + "</span>: " + esc(f[1]))); });
    out.push("", L.h2("Start here"));
    out.push(L.li(L.cmd("projects") + L.cm("  # everything I've built, backend + AI first")));
    out.push(L.li(L.cmd("open task-manager") + L.cm("  # my strongest backend project")));
    out.push(L.li(L.cmd("open imnci-ai-assistant") + L.cm("  # my strongest AI project")));
    out.push(L.li(L.cmd("ask what are you working on?") + L.cm("  # ask me anything")));
    out.push(L.li(L.cmd("contact") + L.cm("  # get in touch")));
    out.push("", L.cm("<!-- Prefer a normal page? --> ") + L.cmd("plain", "switch to plain view"));
    return out;
  }

  function renderProject(p) {
    var meta = [esc(p.date)].concat(p.tags.map(function (t) { return '<span class="kw">' + esc(t) + "</span>"; }));
    var st = statusHtml(p.status);
    if (st) meta.push(st);
    var out = [L.h1(p.title), L.meta(meta.join(' <span class="mk">·</span> ')), "", L.p(p.summary)];
    if (p.points.length) {
      out.push("", L.h2("What I built"));
      p.points.forEach(function (x) { out.push(L.li(esc(x))); });
    }
    if (p.stack.length) out.push("", L.h2("Stack"), L.chips(p.stack));
    out.push("", L.h2("Links"));
    if (p.repo) out.push(L.li("repo: " + L.a(shortUrl(p.repo), p.repo)));
    if (p.live) out.push(L.li("live: " + L.a(shortUrl(p.live), p.live)));
    return out;
  }

  function renderExperience(x) {
    var out = [L.h1(x.org), L.meta(esc(x.location)), ""];
    x.roles.forEach(function (r, i) {
      if (i > 0) out.push("");
      out.push(L.h2(r.title), L.meta(esc([r.type, r.dates].filter(Boolean).join(" · "))));
      (r.points || []).forEach(function (t) { out.push(L.li(esc(t))); });
    });
    if (x.points.length) {
      out.push("", L.h2("Notes"));
      x.points.forEach(function (t) { out.push(L.li(esc(t))); });
    }
    if (x.skills.length) out.push("", L.h2("Skills"), L.chips(x.skills));
    return out;
  }

  function renderEducation() {
    var out = [L.h1("Education"), ""];
    P.education.forEach(function (e) {
      out.push(L.h2(e.school), L.p(e.degree), L.meta(esc(e.dates)), L.li('<span class="str">' + esc(e.result) + "</span>"), "");
    });
    return out;
  }

  function renderAchievements() {
    var out = [L.h1("Achievements"), ""];
    P.achievements.forEach(function (a) {
      out.push(L.li('<span class="meta">' + esc(a.date) + "</span>  " + esc(a.text) + (a.open ? "  " + L.cmd("open " + a.open, "→ open") : "")));
    });
    out.push("", L.h2("Community"));
    P.community.forEach(function (c) { out.push(L.li(esc(c))); });
    return out;
  }

  function renderSkills() {
    var keys = Object.keys(P.skills);
    var out = ['<span class="punc">{</span>'];
    keys.forEach(function (k, i) {
      var vals = P.skills[k].map(function (v) { return '<span class="str">"' + esc(v) + '"</span>'; }).join('<span class="punc">, </span>');
      out.push('  <span class="key">"' + esc(k) + '"</span><span class="punc">: [</span>' + vals +
        '<span class="punc">]' + (i < keys.length - 1 ? "," : "") + "</span>");
    });
    out.push('<span class="punc">}</span>');
    return out;
  }

  function renderContact() {
    var pr = P.profile, l = pr.links;
    function v(name, label, url) {
      return '<span class="key">' + name + '</span><span class="punc">=</span><span class="str">"</span>' +
        '<a href="' + esc(url) + '"' + (url.indexOf("mailto:") === 0 ? "" : ' target="_blank" rel="noopener"') + ">" + esc(label) + "</a>" +
        '<span class="str">"</span>';
    }
    var out = [L.cm("#!/usr/bin/env bash"), L.cm("# Email is the fastest way to reach me."), "",
      v("EMAIL", pr.email, "mailto:" + pr.email),
      v("GITHUB", shortUrl(l.github), l.github),
      v("LINKEDIN", shortUrl(l.linkedin), l.linkedin)];
    if (l.x) out.push(v("X", shortUrl(l.x), l.x));
    out.push("", '<span class="kw">echo</span> <span class="str">"Happy to talk about backend and AI work."</span>');
    return out;
  }

  function renderArchive(a) {
    var ext = a.file.split(".").pop();
    var open = ext === "py" ? "# " : ext === "html" ? "<!-- " : "// ";
    var close = ext === "html" ? " -->" : "";
    var out = [
      L.cm(open + a.title + ": " + a.summary + close),
      L.cm(open + "Archived: an early project, kept for the record." + close),
      ""
    ];
    if (a.live) out.push(L.cm(open + "play: ") + L.a(shortUrl(a.live), a.live) + L.cm(close));
    out.push(L.cm(open + "repo: ") + L.a(shortUrl(a.repo), a.repo) + L.cm(close));
    return out;
  }

  function buildFiles() {
    var pr = P.profile;
    addFile("README.md", { render: renderReadme, brief: pr.role + " @ " + companyShort + " · " + pr.focus });
    var projects = P.projects.map(function (p) {
      return addFile("projects/" + p.id + ".md", { id: p.id, render: function () { return renderProject(p); }, brief: p.summary });
    });
    var experience = P.experience.map(function (x) {
      return addFile("experience/" + x.id + ".md", { id: x.id, render: function () { return renderExperience(x); }, brief: x.roles[0].title + " · " + x.org });
    });
    addFile("education.md", { render: renderEducation, brief: P.education[0] ? P.education[0].result : "" });
    addFile("achievements.md", { render: renderAchievements, brief: "hackathon and startup wins" });
    addFile("skills.json", { render: renderSkills, brief: "what I work with" });
    var archive = P.archive.map(function (a) {
      return addFile("archive/" + a.file, { render: function () { return renderArchive(a); }, brief: a.summary });
    });
    addFile("contact.sh", { render: renderContact, brief: pr.email });

    TREE = [
      { type: "file", path: "README.md" },
      { type: "dir", name: "projects", open: true, children: projects },
      { type: "dir", name: "experience", open: true, children: experience },
      { type: "file", path: "education.md" },
      { type: "file", path: "achievements.md" },
      { type: "file", path: "skills.json" },
      { type: "dir", name: "archive", open: false, children: archive },
      { type: "file", path: "contact.sh" }
    ];
  }

  function resolve(q) {
    q = String(q || "").trim().toLowerCase().replace(/^~\//, "").replace(/^\.?\//, "");
    if (!q) return null;
    var paths = Object.keys(FILES);
    var exact = paths.filter(function (p) {
      var f = FILES[p];
      return p.toLowerCase() === q || f.name.toLowerCase() === q || f.id.toLowerCase() === q;
    });
    if (exact.length) return exact[0];
    var pre = paths.filter(function (p) {
      var f = FILES[p];
      return f.id.toLowerCase().indexOf(q) === 0 || f.name.toLowerCase().indexOf(q) === 0 || p.toLowerCase().indexOf(q) === 0;
    });
    if (pre.length === 1) return pre[0];
    var inc = paths.filter(function (p) { return p.toLowerCase().indexOf(q) > -1; });
    if (!pre.length && inc.length === 1) return inc[0];
    if (pre.length > 1) return pre;
    if (inc.length > 1) return inc;
    return null;
  }

  /* ================= explorer, tabs, editor ================= */
  var treeEl = $("#tree"), tabsEl = $("#tabs"), editorEl = $("#editor"), titleEl = $("#title");
  var openTabs = [], active = null;

  function icon(ext) {
    var map = { md: "#", json: "{}", sh: "$", js: "JS", py: "py", html: "<>" };
    return '<span class="ico ' + esc(ext) + '" aria-hidden="true">' + esc(map[ext] || "·") + "</span>";
  }
  function fileBtn(path, nested) {
    var f = FILES[path];
    return '<button type="button" class="file' + (nested ? " in" : "") + '" data-path="' + esc(path) + '">' + icon(f.ext) + esc(f.name) + "</button>";
  }
  function renderTree() {
    var html = "";
    TREE.forEach(function (n, i) {
      if (n.type === "file") { html += fileBtn(n.path, false); return; }
      html += '<button type="button" class="dir" aria-expanded="' + n.open + '" data-dir="' + i + '"><span class="caret" aria-hidden="true">▾</span>' + esc(n.name) + "/</button>";
      html += '<div data-items="' + i + '"' + (n.open ? "" : " hidden") + ">" + n.children.map(function (p) { return fileBtn(p, true); }).join("") + "</div>";
    });
    treeEl.innerHTML = html;
  }
  function toggleDir(i, force) {
    var n = TREE[i];
    n.open = typeof force === "boolean" ? force : !n.open;
    treeEl.querySelector('[data-dir="' + i + '"]').setAttribute("aria-expanded", String(n.open));
    treeEl.querySelector('[data-items="' + i + '"]').hidden = !n.open;
  }
  function markActive() {
    TREE.forEach(function (n, i) {
      if (n.type === "dir" && !n.open && n.children.indexOf(active) > -1) toggleDir(i, true);
    });
    Array.prototype.forEach.call(treeEl.querySelectorAll("[data-path]"), function (b) {
      var on = b.getAttribute("data-path") === active;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }
  function renderTabs() {
    tabsEl.innerHTML = openTabs.map(function (p) {
      var f = FILES[p], on = p === active;
      return '<div class="tab' + (on ? " active" : "") + '" role="tab" tabindex="0" aria-selected="' + on + '" data-tab="' + esc(p) + '">' +
        icon(f.ext) + esc(f.name) +
        '<button type="button" class="x" data-close="' + esc(p) + '" aria-label="Close ' + esc(f.name) + '">×</button></div>';
    }).join("");
    var el = tabsEl.querySelector(".tab.active");
    if (el) {
      var tr = tabsEl.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (er.left < tr.left) tabsEl.scrollLeft -= tr.left - er.left;
      else if (er.right > tr.right) tabsEl.scrollLeft += er.right - tr.right;
    }
  }
  function openFile(path) {
    if (!FILES[path]) return false;
    if (openTabs.indexOf(path) === -1) openTabs.push(path);
    active = path;
    editorEl.innerHTML = FILES[path].render().map(function (h, i) {
      return '<div class="line"><span class="ln">' + (i + 1) + '</span><span class="code">' + (h === "" ? " " : h) + "</span></div>";
    }).join("");
    editorEl.scrollTop = 0;
    titleEl.textContent = "mahesh@portfolio: ~/" + path;
    renderTabs();
    markActive();
    closeDrawer();
    return true;
  }
  function closeTab(path) {
    var i = openTabs.indexOf(path);
    if (i === -1) return;
    openTabs.splice(i, 1);
    if (active !== path) { renderTabs(); return; }
    var next = openTabs[i] || openTabs[i - 1];
    if (next) { openFile(next); return; }
    active = null;
    editorEl.innerHTML = '<div class="line"><span class="ln">1</span><span class="code">' +
      L.cm("No file open. Pick one from the explorer, or run ") + L.cmd("open README.md") + "</span></div>";
    titleEl.textContent = "mahesh@portfolio: ~";
    renderTabs();
    markActive();
  }

  /* ================= mobile file drawer ================= */
  var explorerEl = $("#explorer"), backdropEl = $("#backdrop"), filesBtn = $("#filesBtn");
  function openDrawer() { explorerEl.classList.add("open"); backdropEl.hidden = false; filesBtn.setAttribute("aria-expanded", "true"); }
  function closeDrawer() { explorerEl.classList.remove("open"); backdropEl.hidden = true; filesBtn.setAttribute("aria-expanded", "false"); }

  /* ================= terminal ================= */
  var outEl = $("#termOut"), input = $("#termInput");
  var PROMPT = '<span class="prompt">mahesh@portfolio<span class="p-path">:~</span>$</span>';
  var hist = [], hPos = 0, typing = null;

  function print(html, cls) {
    var d = doc.createElement("div");
    d.className = "o" + (cls ? " " + cls : "");
    d.innerHTML = html;
    outEl.appendChild(d);
    outEl.scrollTop = outEl.scrollHeight;
    return d;
  }

  var ART = [
    " __  __  ___  ___ ",
    "|  \\/  || _ \\/ __|",
    "| |\\/| ||  _/\\__ \\",
    "|_|  |_||_|  |___/"
  ].join("\n");

  function cmdBanner() {
    var pr = P.profile;
    var facts = [
      ["user", "mahesh@portfolio"],
      ["role", pr.role + " @ " + companyShort],
      ["focus", pr.focus],
      ["stack", pr.stackLine],
      ["degree", pr.degreeShort],
      ["based", pr.location]
    ];
    print('<div class="banner"><pre aria-hidden="true">' + esc(ART) + '</pre><div class="facts">' +
      facts.map(function (f) { return "<b>" + esc(f[0]) + "</b>" + esc(f[1]); }).join("<br>") + "</div></div>");
  }

  function cmdHelp() {
    var lines = ['<span class="o-title">Commands</span>'];
    Object.keys(COMMANDS).forEach(function (k) {
      var c = COMMANDS[k];
      if (c.hidden) return;
      var label = k + (c.args ? " " + c.args : "");
      lines.push("  " + (c.args ? esc(label) : L.cmd(k)) + pad("", 20 - label.length) + '<span class="o-dim">' + esc(c.desc) + "</span>");
    });
    lines.push("", '<span class="o-dim">Tab completes, ↑ ↓ recalls history, and anything in amber is clickable.</span>');
    print(lines.join("\n"));
  }

  function cmdWhoami() {
    var pr = P.profile;
    print('<span class="o-title">' + esc(pr.name) + "</span>\n" +
      esc(pr.role + " at " + pr.company + " · " + pr.focus + " · " + pr.location));
  }

  function cmdProjects() {
    var lines = ['<span class="o-dim">Backend + AI first. Click a name to open it.</span>'];
    P.projects.forEach(function (p) {
      lines.push("  " + L.cmd("open " + p.id, p.id) + pad("", 20 - p.id.length) +
        '<span class="o-dim">' + esc(pad(p.date, 9) + pad(p.tags[0], 12)) + "</span>" + esc(p.title));
    });
    lines.push('<span class="o-dim">Older projects are in</span> ' + L.cmd("ls archive"));
    print(lines.join("\n"));
  }

  function cmdOpen(arg) {
    if (!arg) { print("Usage: open &lt;name&gt;. Try " + L.cmd("open task-manager") + " or " + L.cmd("ls") + ".", "o-dim"); return; }
    var r = resolve(arg);
    if (!r) { print("No file matches “" + esc(arg) + "”. Try " + L.cmd("ls") + ".", "o-err"); return; }
    if (Array.isArray(r)) {
      print("Several files match: " + r.map(function (p) { return L.cmd("open " + p, p); }).join("   "), "o-dim");
      return;
    }
    openFile(r);
    var f = FILES[r];
    print('<span class="o-ok">opened</span> ' + esc(r) + (f.brief ? '<span class="o-dim"> · ' + esc(clip(f.brief, 90)) + "</span>" : ""));
  }

  function cmdLs(arg) {
    var dir = String(arg || "").trim().toLowerCase().replace(/\/$/, "");
    if (!dir || dir === "." || dir === "~") {
      print(TREE.map(function (n) {
        return n.type === "dir" ? L.cmd("ls " + n.name, n.name + "/") : L.cmd("open " + n.path, n.path);
      }).join("   "));
      return;
    }
    var node = TREE.filter(function (n) { return n.type === "dir" && n.name === dir; })[0];
    if (!node) { print("ls: no such directory: " + esc(arg), "o-err"); return; }
    print(node.children.map(function (p) { return L.cmd("open " + p, FILES[p].name); }).join("   "));
  }

  function cmdExperience() {
    var lines = [];
    P.experience.forEach(function (x) {
      lines.push(L.cmd("open " + x.id, x.org));
      x.roles.forEach(function (r) { lines.push("  " + esc(pad(r.title, 28)) + '<span class="o-dim">' + esc(r.dates) + "</span>"); });
    });
    print(lines.join("\n"));
  }

  function skillLabel(k) {
    return {
      backend: "Backend", ai_ml: "AI / ML", automation: "Automation", languages: "Languages",
      learning_now: "Learning now", frontend_when_needed: "Frontend, when needed"
    }[k] || k.replace(/_/g, " ");
  }
  function cmdSkills() {
    openFile("skills.json");
    print(Object.keys(P.skills).map(function (k) {
      return '<span class="key">' + esc(pad(skillLabel(k), 22)) + "</span>" + esc(P.skills[k].join(", "));
    }).join("\n"));
  }

  function cmdEducation() {
    openFile("education.md");
    print(P.education.map(function (e) {
      return '<span class="o-title">' + esc(e.degree) + "</span>\n" + esc(e.school) +
        ' <span class="o-dim">· ' + esc(e.dates) + '</span>\n<span class="o-ok">' + esc(e.result) + "</span>";
    }).join("\n\n"));
  }

  function cmdAchievements() {
    openFile("achievements.md");
    print(P.achievements.map(function (a) {
      return '<span class="o-dim">' + esc(pad(a.date, 6)) + "</span>" + esc(a.text) + (a.open ? "  " + L.cmd("open " + a.open, "→ open") : "");
    }).join("\n"));
  }

  function cmdContact() {
    var pr = P.profile, l = pr.links;
    var lines = [
      esc(pad("email", 10)) + '<a href="mailto:' + esc(pr.email) + '">' + esc(pr.email) + "</a>",
      esc(pad("github", 10)) + L.a(shortUrl(l.github), l.github),
      esc(pad("linkedin", 10)) + L.a(shortUrl(l.linkedin), l.linkedin)
    ];
    if (l.x) lines.push(esc(pad("x", 10)) + L.a(shortUrl(l.x), l.x));
    lines.push('<span class="o-dim">Email is the fastest way to reach me.</span>');
    print(lines.join("\n"));
  }

  function cmdResume() {
    var u = P.profile.resumeUrl;
    if (u) { print("Résumé: " + L.a("download the PDF", u)); return; }
    print("The PDF is being updated. Until then, the full résumé is the " + L.cmd("plain", "plain view") + ".", "o-dim");
  }

  function cmdHistory() {
    print(hist.map(function (h, i) { return '<span class="o-dim">' + pad(i + 1, 4) + "</span>" + esc(h); }).join("\n") || '<span class="o-dim">No history yet.</span>');
  }

  function cmdPlay(arg) {
    var game = P.archive.filter(function (x) { return /simon/i.test(x.title); })[0];
    if (/simon/i.test(arg || "") && game && game.live) print("Simon Says is one click away: " + L.a(shortUrl(game.live), game.live));
    else print("Try " + L.cmd("play simon") + ".", "o-dim");
  }

  function cmdSudo(arg) {
    if (/hire/i.test(arg || "")) {
      print('<span class="o-ok">[sudo] permission granted.</span> Here is how to reach me:');
      cmdContact();
    } else {
      print("mahesh is not in the sudoers file. This incident will be reported.", "o-err");
    }
  }

  /* ---------- ask: scripted answers from content.js ---------- */
  var WEAK = { now: 1, work: 1, about: 1, know: 1, who: 1, doing: 1, current: 1, currently: 1, where: 1 };
  function matchQA(q) {
    var toks = q.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/).filter(Boolean);
    var best = null, bestScore = 0;
    P.qa.forEach(function (item) {
      var score = 0;
      item.keys.forEach(function (k) {
        var hit = toks.some(function (t) { return k.length <= 3 ? t === k : t.indexOf(k) === 0; });
        if (hit) score += WEAK[k] ? 0.5 : 1;
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    return best;
  }

  // Scripted for now. To use a live model later, return a fetch() to your own API here
  // (for example POST /api/ask) that resolves to { text, cmd }.
  function answer(q) {
    var hit = matchQA(q);
    return Promise.resolve(hit ? { text: hit.a, cmd: hit.cmd } : {
      text: "I don't have a scripted answer for that yet. Try one of these, or email me.",
      suggest: ["ask what are you working on?", "ask best ai project?", "ask backend experience?", "ask hackathons?"]
    });
  }

  function typeOut(el, text, done) {
    finishTyping();
    if (reduceMotion) { el.textContent = text; if (done) done(); return; }
    var i = 0, timer = null;
    typing = {
      finish: function () {
        clearInterval(timer);
        typing = null;
        el.textContent = text;
        outEl.scrollTop = outEl.scrollHeight;
        if (done) done();
      }
    };
    timer = setInterval(function () {
      i += 3;
      el.textContent = text.slice(0, i);
      outEl.scrollTop = outEl.scrollHeight;
      if (i >= text.length && typing) typing.finish();
    }, 16);
  }
  function finishTyping() { if (typing) typing.finish(); }

  function cmdAsk(q) {
    q = String(q || "").replace(/^["']|["']$/g, "").trim();
    if (!q) {
      print("Ask me something, for example " + L.cmd("ask what are you working on?") + " or " + L.cmd("ask best ai project?"), "o-dim");
      return;
    }
    var wait = print('<span class="o-dim">thinking…</span>');
    answer(q).then(function (res) {
      setTimeout(function () {
        wait.parentNode && wait.parentNode.removeChild(wait);
        var el = print('<span class="o-ai-label">mahesh-ai ›</span> <span class="t"></span>');
        typeOut(el.querySelector(".t"), res.text, function () {
          if (res.cmd) print('<span class="o-dim">→</span> ' + L.cmd(res.cmd));
          if (res.suggest) print(res.suggest.map(function (s) { return L.cmd(s); }).join("   "));
        });
      }, reduceMotion ? 0 : 380);
    });
  }

  var COMMANDS = {
    help: { desc: "list commands", fn: cmdHelp },
    whoami: { desc: "who I am, in one line", fn: cmdWhoami },
    projects: { desc: "everything I've built, backend + AI first", fn: cmdProjects },
    open: { args: "<name>", desc: "open a file or project", fn: cmdOpen },
    ask: { args: "<question>", desc: "ask about my work", fn: cmdAsk },
    experience: { desc: "where I've worked", fn: cmdExperience },
    skills: { desc: "what I work with", fn: cmdSkills },
    education: { desc: "degree and result", fn: cmdEducation },
    achievements: { desc: "hackathon and startup wins", fn: cmdAchievements },
    contact: { desc: "how to reach me", fn: cmdContact },
    ls: { args: "[dir]", desc: "list files", fn: cmdLs },
    resume: { desc: "get my résumé", fn: cmdResume },
    plain: { desc: "switch to a normal web page", fn: function () { setView("plain"); } },
    neofetch: { desc: "system info, except it's me", fn: cmdBanner },
    clear: { desc: "clear the terminal", fn: function () { outEl.innerHTML = ""; } },
    cat: { hidden: true, fn: cmdOpen },
    about: { hidden: true, fn: function () { cmdOpen("README.md"); } },
    history: { hidden: true, fn: cmdHistory },
    cls: { hidden: true, fn: function () { outEl.innerHTML = ""; } },
    cd: { hidden: true, fn: function () { print("No need to cd here. Try " + L.cmd("ls projects") + " or " + L.cmd("open task-manager") + ".", "o-dim"); } },
    pwd: { hidden: true, fn: function () { print("/home/mahesh/portfolio"); } },
    date: { hidden: true, fn: function () { print(esc(nowIn(P.profile.timezone, true)) + " in Lucknow"); } },
    echo: { hidden: true, fn: function (a) { print(esc(a)); } },
    play: { hidden: true, fn: cmdPlay },
    sudo: { hidden: true, fn: cmdSudo },
    exit: { hidden: true, fn: function () { print("There's no exit here, only " + L.cmd("plain") + ".", "o-dim"); } },
    gui: { hidden: true, fn: function () { setView("plain"); } }
  };

  function run(raw) {
    finishTyping();
    var line = String(raw || "").trim();
    print(PROMPT + " " + esc(line), "o-cmd");
    if (!line) return;
    if (hist[hist.length - 1] !== line) hist.push(line);
    hPos = hist.length;
    var first = line.split(/\s+/)[0];
    var name = first.toLowerCase();
    var arg = line.slice(first.length).trim();
    if (COMMANDS[name]) { COMMANDS[name].fn(arg); return; }
    var r = resolve(line);
    if (typeof r === "string") { cmdOpen(line); return; }
    if (/\?$/.test(line) || line.split(/\s+/).length >= 3) { cmdAsk(line); return; }
    print("command not found: " + esc(name) + ". Type " + L.cmd("help") + " to see what works.", "o-err");
  }

  function commonPrefix(arr) {
    var p = arr[0];
    arr.forEach(function (s) { while (s.indexOf(p) !== 0) p = p.slice(0, -1); });
    return p;
  }
  function complete() {
    var v = input.value, parts = v.split(/\s+/);
    if (parts.length <= 1) {
      var cmds = Object.keys(COMMANDS).filter(function (k) { return !COMMANDS[k].hidden && k.indexOf(v.toLowerCase()) === 0; });
      if (cmds.length === 1) input.value = cmds[0] + " ";
      else if (cmds.length > 1) print(cmds.join("   "), "o-dim");
      return;
    }
    var cmd = parts[0].toLowerCase();
    if (cmd !== "open" && cmd !== "cat" && cmd !== "ls") return;
    var partial = parts.slice(1).join(" ").toLowerCase();
    var pool = cmd === "ls"
      ? TREE.filter(function (n) { return n.type === "dir"; }).map(function (n) { return n.name; })
      : Object.keys(FILES).map(function (p) { return FILES[p].id; });
    var hits = pool.filter(function (x) { return x.toLowerCase().indexOf(partial) === 0; });
    if (hits.length === 1) input.value = parts[0] + " " + hits[0];
    else if (hits.length > 1) {
      var pre = commonPrefix(hits);
      if (pre.length > partial.length) input.value = parts[0] + " " + pre;
      else print(hits.join("   "), "o-dim");
    }
  }

  /* ================= plain view ================= */
  var appEl = $("#app"), plainEl = $("#plain");

  function renderPlain() {
    var pr = P.profile, l = pr.links, h = [];
    h.push('<div class="p-bar"><button type="button" class="p-btn" data-view="terminal"><code>&gt;_</code> Terminal view</button></div>');
    h.push('<header class="p-top"><img src="' + esc(pr.avatar) + '" alt="" width="88" height="88"><div>' +
      '<h1 class="p-name">' + esc(pr.name) + "</h1>" +
      '<p class="p-role"><b>' + esc(pr.role) + "</b> at " + esc(pr.company) + " · " + esc(pr.focus) + " · " + esc(pr.location) + "</p></div></header>");
    h.push('<div class="p-links">' +
      '<a class="p-btn" href="mailto:' + esc(pr.email) + '">' + esc(pr.email) + "</a>" +
      '<a class="p-btn" href="' + esc(l.github) + '" target="_blank" rel="noopener">GitHub</a>' +
      '<a class="p-btn" href="' + esc(l.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
      (pr.resumeUrl ? '<a class="p-btn" href="' + esc(pr.resumeUrl) + '" target="_blank" rel="noopener">Résumé (PDF)</a>' : "") +
      "</div>");

    h.push('<section class="p-sec p-summary"><h2>About</h2>' +
      pr.summary.map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") +
      '<div class="p-focus">' + pr.focusAreas.map(function (f) { return "<div><b>" + esc(f[0]) + "</b>" + esc(f[1]) + "</div>"; }).join("") + "</div></section>");

    h.push('<section class="p-sec"><h2>Experience</h2>' + P.experience.map(function (x) {
      return x.roles.map(function (r, i) {
        return '<div class="p-item"><div class="when">' + esc(r.dates) + "</div><div>" +
          "<h3>" + esc(r.title) + "</h3>" +
          '<p class="sub">' + esc([x.org, r.type, x.location].filter(Boolean).join(" · ")) + "</p>" +
          (function () {
            var pts = (r.points || []).concat(i === 0 ? x.points : []);
            return pts.length ? "<ul>" + pts.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "";
          })() +
          "</div></div>";
      }).join("");
    }).join("") + "</section>");

    h.push('<section class="p-sec"><h2>Projects</h2>' + P.projects.map(function (p) {
      var links = [];
      if (p.repo) links.push('<a href="' + esc(p.repo) + '" target="_blank" rel="noopener">Code</a>');
      if (p.live) links.push('<a href="' + esc(p.live) + '" target="_blank" rel="noopener">Live</a>');
      return '<div class="p-item"><div class="when">' + esc(p.date) + (p.status === "in progress" ? "<br>in progress" : "") + "</div><div>" +
        "<h3>" + esc(p.title) + '<span class="p-tags">' + p.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</span></h3>" +
        "<p>" + esc(p.summary) + "</p>" +
        (p.points.length ? "<ul>" + p.points.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
        (p.stack.length ? '<div class="p-stack">' + p.stack.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div>" : "") +
        (links.length ? '<div class="links">' + links.join("") + "</div>" : "") +
        "</div></div>";
    }).join("") + "</section>");

    h.push('<section class="p-sec"><h2>Skills</h2><dl class="p-skills">' + Object.keys(P.skills).map(function (k) {
      return "<dt>" + esc(skillLabel(k)) + "</dt><dd>" + esc(P.skills[k].join(", ")) + "</dd>";
    }).join("") + "</dl></section>");

    h.push('<section class="p-sec"><h2>Education</h2>' + P.education.map(function (e) {
      return '<div class="p-item"><div class="when">' + esc(e.dates) + "</div><div><h3>" + esc(e.degree) + "</h3>" +
        '<p class="sub">' + esc(e.school) + "</p><p>" + esc(e.result) + "</p></div></div>";
    }).join("") + "</section>");

    h.push('<section class="p-sec"><h2>Achievements</h2><ul class="p-list">' + P.achievements.map(function (a) {
      return "<li>" + esc(a.text) + " (" + esc(a.date) + ")</li>";
    }).join("") + "</ul></section>");

    h.push('<section class="p-sec"><h2>Community</h2><ul class="p-list">' + P.community.map(function (c) {
      return "<li>" + esc(c) + "</li>";
    }).join("") + "</ul></section>");

    h.push('<section class="p-sec"><h2>Earlier projects</h2><ul class="p-list">' + P.archive.map(function (a) {
      return "<li>" + esc(a.title) + ": " + esc(a.summary) + ' <a href="' + esc(a.live || a.repo) + '" target="_blank" rel="noopener">' + (a.live ? "Play" : "Code") + "</a></li>";
    }).join("") + "</ul></section>");

    h.push('<footer class="p-foot"><span>© ' + new Date().getFullYear() + " " + esc(pr.name) + "</span>" +
      '<button type="button" class="p-btn" data-view="terminal"><code>&gt;_</code> Open the terminal</button></footer>');
    return h.join("");
  }

  function setView(v) {
    var plain = v === "plain";
    if (plain && !plainEl.innerHTML) plainEl.innerHTML = renderPlain();
    appEl.hidden = plain;
    plainEl.hidden = !plain;
    doc.body.classList.toggle("plain-mode", plain);
    storageSet("view", plain ? "plain" : "terminal");
    if (plain) {
      if (location.hash !== "#plain") history.replaceState(null, "", "#plain");
      window.scrollTo(0, 0);
    } else {
      if (location.hash === "#plain") history.replaceState(null, "", location.pathname + location.search);
      if (finePointer) input.focus({ preventScroll: true });
    }
  }

  /* ================= clock ================= */
  function nowIn(tz, long) {
    var opts = long
      ? { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }
      : { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false };
    try { return new Intl.DateTimeFormat("en-GB", opts).format(new Date()); } catch (e) { return ""; }
  }
  function tick() { $("#clock").textContent = "Lucknow " + nowIn(P.profile.timezone) + " IST"; }

  /* ================= events ================= */
  function bind() {
    $("#termForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = "";
      run(v);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (hPos > 0) { hPos--; input.value = hist[hPos]; }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (hPos < hist.length - 1) { hPos++; input.value = hist[hPos]; } else { hPos = hist.length; input.value = ""; }
      } else if (e.key === "Tab") {
        e.preventDefault();
        complete();
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        outEl.innerHTML = "";
      }
    });

    doc.addEventListener("click", function (e) {
      var t = e.target;
      var c = t.closest("[data-cmd]");
      if (c) {
        e.preventDefault();
        if (!plainEl.hidden) setView("terminal");
        run(c.getAttribute("data-cmd"));
        if (finePointer) input.focus({ preventScroll: true });
        return;
      }
      var view = t.closest("[data-view]");
      if (view) { e.preventDefault(); setView(view.getAttribute("data-view")); return; }
      var x = t.closest("[data-close]");
      if (x) { closeTab(x.getAttribute("data-close")); return; }
      var tab = t.closest("[data-tab]");
      if (tab) { openFile(tab.getAttribute("data-tab")); return; }
      var f = t.closest("[data-path]");
      if (f) { openFile(f.getAttribute("data-path")); return; }
      var d = t.closest("[data-dir]");
      if (d) { toggleDir(+d.getAttribute("data-dir")); }
    });

    tabsEl.addEventListener("keydown", function (e) {
      var tab = e.target.closest("[data-tab]");
      if (tab && e.target === tab && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openFile(tab.getAttribute("data-tab"));
      }
    });

    $(".terminal").addEventListener("mouseup", function (e) {
      if (e.target.closest("a, button, input")) return;
      if (window.getSelection && String(window.getSelection())) return;
      input.focus({ preventScroll: true });
    });

    filesBtn.addEventListener("click", function () {
      if (explorerEl.classList.contains("open")) closeDrawer(); else openDrawer();
    });
    backdropEl.addEventListener("click", closeDrawer);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

    window.addEventListener("hashchange", function () {
      var h = decodeURIComponent(location.hash.slice(1));
      if (h === "plain") { setView("plain"); return; }
      if (!plainEl.hidden) setView("terminal");
      var r = resolve(h);
      if (typeof r === "string") openFile(r);
    });
  }

  /* ================= boot ================= */
  function boot() {
    buildFiles();
    renderTree();
    openFile("README.md");
    $("#chips").innerHTML = ["help", "whoami", "projects", "ask best ai project?", "experience", "skills", "contact", "plain"]
      .map(function (c) { return '<button type="button" data-cmd="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
    cmdBanner();
    print('<span class="o-dim">Type</span> ' + L.cmd("help") + ' <span class="o-dim">to see commands, or try</span> ' + L.cmd("ask what are you working on?"));
    tick();
    setInterval(tick, 20000);
    bind();

    var hash = decodeURIComponent((location.hash || "").slice(1));
    var params = new URLSearchParams(location.search);
    var runs = params.get("run");
    if (hash === "plain" || (!hash && !runs && storageGet("view") === "plain")) {
      setView("plain");
      return;
    }
    if (hash) {
      var r = resolve(hash);
      if (typeof r === "string") openFile(r);
    }
    if (runs) runs.split(";").forEach(function (c) { if (c.trim()) run(c); });
    if (finePointer) input.focus({ preventScroll: true });
    // Web fonts change line heights after load; keep the terminal pinned to the bottom.
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { outEl.scrollTop = outEl.scrollHeight; });
  }

  boot();
})();
