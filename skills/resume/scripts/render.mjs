#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillRoot = resolve(__dirname, "..");
const templatesDir = resolve(skillRoot, "assets/templates");
const DEFAULT_STYLE = "classic";

/** Styles that use the sidebar-peach body layout */
const SIDEBAR_STYLES = new Set(["peach"]);
/** Styles that use the header + split-column body layout */
const SPLIT_STYLES = new Set(["azure"]);

function listStyles() {
  if (!existsSync(templatesDir)) return [];
  return readdirSync(templatesDir)
    .filter((name) => name.endsWith(".html"))
    .map((name) => name.slice(0, -".html".length))
    .sort();
}

function usage(exitCode = 1) {
  const styles = listStyles().join("|") || "classic";
  console.error(
    `Usage: node render.mjs <data.yaml> <out.html> [--lang zh|en] [--style ${styles}]`,
  );
  process.exit(exitCode);
}

function pick(value, lang) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    if (value[lang]) return value[lang];
    if (value.text) return value.text;
    const other = lang === "zh" ? "en" : "zh";
    if (value[other]) return value[other];
  }
  return "";
}

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function labels(lang, style = DEFAULT_STYLE) {
  const en = {
    summary: "Summary",
    experience: "Experience",
    internship: "Internship",
    projects: "Projects",
    education: "Education",
    school: "Campus Experience",
    skills: "Skills",
    present: "Present",
    intent: "Job Objective",
    intentTitle: "Desired Position",
    intentCity: "Desired City",
    intentSalary: "Expected Salary",
    intentType: "Job Type",
    phone: "Phone",
    email: "Email",
    gender: "Gender",
    age: "Age",
  };
  const zh = {
    summary: "自我评价",
    experience: "工作经历",
    internship: "实习经历",
    projects: "项目经历",
    education: "教育经历",
    school: "在校经历",
    skills: "技能",
    present: "至今",
    intent: "求职意向",
    intentTitle: "意向岗位",
    intentCity: "意向城市",
    intentSalary: "期望薪资",
    intentType: "求职类型",
    phone: "电话",
    email: "邮箱",
    gender: "性别",
    age: "年龄",
  };
  const L = lang === "en" ? en : zh;
  if (lang === "zh" && (style === "peach" || style === "azure")) {
    L.skills = "相关技能";
  }
  return L;
}

function formatEnd(end, lang, L) {
  if (!end) return "";
  const raw = String(end).trim();
  if (/^(present|now|current|至今|现在)$/i.test(raw)) return L.present;
  return pick(end, lang) || raw;
}

function formatRange(start, end, lang, L) {
  const s = pick(start, lang) || start || "";
  const e = formatEnd(end, lang, L);
  if (s && e) return `${esc(s)} – ${esc(e)}`;
  return esc(s || e);
}

function contactBits(basics, lang) {
  const bits = [];
  const push = (label, value, href) => {
    if (!value) return;
    const text = esc(value);
    bits.push(
      href
        ? `<a href="${esc(href)}">${text}</a>`
        : label
          ? `<span>${esc(label)}: ${text}</span>`
          : `<span>${text}</span>`,
    );
  };
  push(null, pick(basics.gender, lang), null);
  push(null, basics.email, basics.email ? `mailto:${basics.email}` : null);
  push(null, basics.phone, null);
  push(null, pick(basics.location, lang), null);
  push(null, basics.website, basics.website);
  push(
    null,
    basics.github,
    basics.github?.startsWith("http")
      ? basics.github
      : basics.github
        ? `https://github.com/${basics.github}`
        : null,
  );
  push(null, basics.linkedin, basics.linkedin);
  return bits.join("");
}

function contactRows(basics, lang, L) {
  const rows = [];
  const push = (key, label, value, href) => {
    if (!value) return;
    const text = esc(value);
    const inner = href
      ? `<a href="${esc(href)}">${text}</a>`
      : text;
    rows.push(
      `<li class="contact-row contact-row--${key}"><span class="contact-label">${esc(label)}</span><span class="contact-value">${inner}</span></li>`,
    );
  };
  push("phone", L.phone, basics.phone, null);
  push(
    "email",
    L.email,
    basics.email,
    basics.email ? `mailto:${basics.email}` : null,
  );
  push("gender", L.gender, pick(basics.gender, lang), null);
  push("age", L.age, pick(basics.age, lang) || basics.age, null);
  return rows.length
    ? `<ul class="contact-list">\n${rows.join("\n")}\n</ul>`
    : "";
}

function contactInline(basics, lang, L) {
  const parts = [];
  if (basics.phone) parts.push(`${esc(L.phone)} ${esc(basics.phone)}`);
  if (basics.email) {
    parts.push(
      `${esc(L.email)} <a href="mailto:${esc(basics.email)}">${esc(basics.email)}</a>`,
    );
  }
  const gender = pick(basics.gender, lang);
  if (gender) parts.push(`${esc(L.gender)} ${esc(gender)}`);
  const age = pick(basics.age, lang) || basics.age;
  if (age) parts.push(`${esc(L.age)} ${esc(age)}`);
  if (!parts.length) return "";
  return `<p class="contact-inline">${parts.join(" <span class=\"sep\">|</span> ")}</p>`;
}

function intentFields(basics, lang, L) {
  const fields = [
    ["title", L.intentTitle, pick(basics.title, lang)],
    ["city", L.intentCity, pick(basics.location, lang)],
    ["salary", L.intentSalary, pick(basics.salary, lang) || basics.salary],
    ["type", L.intentType, pick(basics.job_type, lang) || basics.job_type],
  ];
  const rows = fields
    .filter(([, , value]) => value)
    .map(
      ([key, label, value]) =>
        `<li class="intent-row intent-row--${key}"><span class="intent-label">${esc(label)}</span><span class="intent-value">${esc(value)}</span></li>`,
    );
  if (!rows.length) return "";
  return `<ul class="intent-list">\n${rows.join("\n")}\n</ul>`;
}

function renderBullets(bullets, lang) {
  if (!Array.isArray(bullets) || bullets.length === 0) return "";
  const items = bullets
    .map((b) => pick(b, lang))
    .filter(Boolean)
    .map((t) => `<li>${esc(t)}</li>`)
    .join("\n");
  return items ? `<ul class="bullets">\n${items}\n</ul>` : "";
}

function renderEntries(entries, lang, L) {
  if (!Array.isArray(entries) || entries.length === 0) return "";
  return entries
    .map((entry) => {
      const org = pick(entry.organization, lang);
      const title = pick(entry.title, lang);
      const loc = pick(entry.location, lang);
      const meta = [
        formatRange(entry.start, entry.end, lang, L),
        loc ? esc(loc) : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const orgHtml = entry.url
        ? `<a class="entry-org" href="${esc(entry.url)}">${esc(org)}</a>`
        : `<span class="entry-org">${esc(org)}</span>`;
      return `<article class="entry">
  <div class="entry-head">
    ${orgHtml}
    <span class="entry-meta">${meta}</span>
  </div>
  ${title ? `<div class="entry-role">${esc(title)}</div>` : ""}
  ${renderBullets(entry.bullets, lang)}
</article>`;
    })
    .join("\n");
}

function renderSkills(skills, lang) {
  if (!Array.isArray(skills) || skills.length === 0) return "";
  const rows = skills
    .map((g) => {
      const cat = pick(g.category, lang);
      const items = (g.items || [])
        .map((i) => pick(i, lang))
        .filter(Boolean)
        .join(" · ");
      if (!cat && !items) return "";
      return `<div class="skill-row">
  <div class="skill-cat">${esc(cat)}</div>
  <div class="skill-items">${esc(items)}</div>
</div>`;
    })
    .filter(Boolean)
    .join("\n");
  return rows ? `<div class="skills">\n${rows}\n</div>` : "";
}

function section(title, inner, kind = "") {
  if (!inner || !inner.trim()) return "";
  const kindClass = kind ? ` section--${kind}` : "";
  return `<section class="section${kindClass}">
  <h2 class="section-title">${esc(title)}</h2>
  ${inner}
</section>`;
}

function mainColumns(data, lang, L) {
  return [
    section(L.education, renderEntries(data.education, lang, L), "education"),
    section(L.experience, renderEntries(data.experience, lang, L), "experience"),
    section(L.internship, renderEntries(data.internship, lang, L), "internship"),
    section(L.projects, renderEntries(data.projects, lang, L), "projects"),
    section(L.school, renderEntries(data.school, lang, L), "school"),
    section(L.skills, renderSkills(data.skills, lang), "skills"),
  ]
    .filter(Boolean)
    .join("\n");
}

function buildClassicBody(data, lang, style) {
  const L = labels(lang, style);
  const basics = data.basics || {};
  const name = pick(basics.name, lang);
  const title = pick(basics.title, lang);
  const summary = pick(data.summary, lang);
  const avatar = basics.avatar
    ? `<img class="avatar" src="${esc(basics.avatar)}" alt="" />`
    : "";

  const header = `<header class="header">
  <div class="header-main">
    <h1 class="name">${esc(name)}</h1>
    ${title ? `<p class="title">${esc(title)}</p>` : ""}
    <div class="contact">${contactBits(basics, lang)}</div>
  </div>
  ${avatar}
</header>`;

  return [
    header,
    section(L.summary, summary ? `<p class="summary">${esc(summary)}</p>` : "", "summary"),
    section(L.experience, renderEntries(data.experience, lang, L), "experience"),
    section(L.internship, renderEntries(data.internship, lang, L), "internship"),
    section(L.projects, renderEntries(data.projects, lang, L), "projects"),
    section(L.education, renderEntries(data.education, lang, L), "education"),
    section(L.school, renderEntries(data.school, lang, L), "school"),
    section(L.skills, renderSkills(data.skills, lang), "skills"),
  ]
    .filter(Boolean)
    .join("\n");
}

function buildSidebarBody(data, lang, style) {
  const L = labels(lang, style);
  const basics = data.basics || {};
  const name = pick(basics.name, lang);
  const summary = pick(data.summary, lang);
  const avatar = basics.avatar
    ? `<img class="avatar" src="${esc(basics.avatar)}" alt="" />`
    : `<div class="avatar avatar--placeholder" aria-hidden="true"></div>`;

  const intent = intentFields(basics, lang, L);
  const sidebar = `<aside class="sidebar">
  <div class="identity">
    ${avatar}
    <h1 class="name">${esc(name)}</h1>
  </div>
  ${contactRows(basics, lang, L)}
  ${intent ? section(L.intent, intent, "intent") : ""}
  ${section(L.summary, summary ? `<p class="summary">${esc(summary)}</p>` : "", "summary")}
</aside>`;

  return `${sidebar}
<div class="main">
${mainColumns(data, lang, L)}
</div>
<div class="deco deco-flower" aria-hidden="true"></div>`;
}

function buildSplitBody(data, lang, style) {
  const L = labels(lang, style);
  const basics = data.basics || {};
  const name = pick(basics.name, lang);
  const summary = pick(data.summary, lang);
  const avatar = basics.avatar
    ? `<img class="avatar" src="${esc(basics.avatar)}" alt="" />`
    : `<div class="avatar avatar--placeholder" aria-hidden="true"></div>`;

  const intent = intentFields(basics, lang, L);

  return `<div class="deco deco-blob-tr" aria-hidden="true"></div>
<div class="deco deco-blob-bl" aria-hidden="true"></div>
<header class="header">
  ${avatar}
  <div class="header-main">
    <h1 class="name">${esc(name)}</h1>
    ${contactInline(basics, lang, L)}
  </div>
</header>
<div class="columns">
  <aside class="sidebar">
    ${intent ? section(L.intent, intent, "intent") : ""}
    ${section(L.summary, summary ? `<p class="summary">${esc(summary)}</p>` : "", "summary")}
  </aside>
  <div class="main">
${mainColumns(data, lang, L)}
  </div>
</div>`;
}

function buildBody(data, lang, style) {
  if (SIDEBAR_STYLES.has(style)) return buildSidebarBody(data, lang, style);
  if (SPLIT_STYLES.has(style)) return buildSplitBody(data, lang, style);
  return buildClassicBody(data, lang, style);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) usage(0);

  const takeFlag = (name) => {
    const idx = args.indexOf(name);
    if (idx === -1) return null;
    const value = args[idx + 1];
    args.splice(idx, 2);
    return value ?? null;
  };

  const langFlag = takeFlag("--lang");
  const styleFlag = takeFlag("--style");
  const [dataPath, outPath] = args;
  if (!dataPath || !outPath) usage(1);
  if (langFlag && !["zh", "en"].includes(langFlag)) {
    console.error('--lang must be "zh" or "en"');
    process.exit(1);
  }

  const data = parseYaml(readFileSync(resolve(dataPath), "utf8"));
  const lang = langFlag || data.lang_default || "zh";
  if (!["zh", "en"].includes(lang)) {
    console.error('lang_default must be "zh" or "en"');
    process.exit(1);
  }

  const styles = listStyles();
  const style = styleFlag || data.style || DEFAULT_STYLE;
  if (!styles.includes(style)) {
    console.error(
      `Unknown style "${style}". Available: ${styles.join(", ") || "(none)"}`,
    );
    process.exit(1);
  }

  const template = readFileSync(
    resolve(templatesDir, `${style}.html`),
    "utf8",
  );
  const name = pick(data.basics?.name, lang) || "Resume";
  const html = template
    .replaceAll("{{LANG}}", lang)
    .replaceAll("{{DOC_TITLE}}", esc(name))
    .replaceAll("{{BODY}}", buildBody(data, lang, style));

  const absOut = resolve(outPath);
  mkdirSync(dirname(absOut), { recursive: true });
  writeFileSync(absOut, html, "utf8");
  console.log(`Wrote ${absOut} (lang=${lang}, style=${style})`);
}

main();
