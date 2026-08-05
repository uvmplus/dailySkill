#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillRoot = resolve(__dirname, "..");

function usage(exitCode = 1) {
  console.error(
    "Usage: node render.mjs <data.yaml> <out.html> [--lang zh|en]",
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

function labels(lang) {
  if (lang === "en") {
    return {
      summary: "Summary",
      experience: "Experience",
      internship: "Internship",
      projects: "Projects",
      education: "Education",
      school: "Campus Experience",
      skills: "Skills",
      present: "Present",
    };
  }
  return {
    summary: "自我评价",
    experience: "工作经历",
    internship: "实习经历",
    projects: "项目经历",
    education: "教育经历",
    school: "在校经历",
    skills: "技能",
    present: "至今",
  };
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
  push(null, basics.github, basics.github?.startsWith("http") ? basics.github : basics.github ? `https://github.com/${basics.github}` : null);
  push(null, basics.linkedin, basics.linkedin);
  return bits.join("");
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

function section(title, inner) {
  if (!inner || !inner.trim()) return "";
  return `<section class="section">
  <h2 class="section-title">${esc(title)}</h2>
  ${inner}
</section>`;
}

function buildBody(data, lang) {
  const L = labels(lang);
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
    section(L.summary, summary ? `<p class="summary">${esc(summary)}</p>` : ""),
    section(L.experience, renderEntries(data.experience, lang, L)),
    section(L.internship, renderEntries(data.internship, lang, L)),
    section(L.projects, renderEntries(data.projects, lang, L)),
    section(L.education, renderEntries(data.education, lang, L)),
    section(L.school, renderEntries(data.school, lang, L)),
    section(L.skills, renderSkills(data.skills, lang)),
  ]
    .filter(Boolean)
    .join("\n");
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) usage(0);
  const langIdx = args.indexOf("--lang");
  let langFlag = null;
  if (langIdx !== -1) {
    langFlag = args[langIdx + 1];
    args.splice(langIdx, 2);
  }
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

  const template = readFileSync(
    resolve(skillRoot, "assets/standard.html"),
    "utf8",
  );
  const css = readFileSync(resolve(skillRoot, "assets/print.css"), "utf8");
  const name = pick(data.basics?.name, lang) || "Resume";
  const html = template
    .replaceAll("{{LANG}}", lang)
    .replaceAll("{{DOC_TITLE}}", esc(name))
    .replaceAll("{{CSS}}", css)
    .replaceAll("{{BODY}}", buildBody(data, lang));

  const absOut = resolve(outPath);
  mkdirSync(dirname(absOut), { recursive: true });
  writeFileSync(absOut, html, "utf8");
  console.log(`Wrote ${absOut} (lang=${lang})`);
}

main();
