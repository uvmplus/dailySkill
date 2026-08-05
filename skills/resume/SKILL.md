---
name: resume
description: >-
  Maintains a standard bilingual resume from structured YAML, renders print-ready
  HTML, polishes wording without inventing facts, and exports A4 PDF. Use when the
  user mentions 简历, resume, CV, 润色简历, 中英文简历, 导出简历 PDF, or asks to
  create, edit, translate, or polish a resume.
---

# Resume

用结构化双语数据维护一份标准简历：改数据 → 渲染 HTML → 确认后导出 PDF。

## 首次使用

若工作区还没有简历数据，先问清再动手：

1. **输出目录**（默认 `./resume/`）
2. **默认语言** `zh` 或 `en`
3. 是否已有经历素材（粘贴旧简历 / 口述要点）

然后生成：

- `<out>/data.yaml` — 唯一内容源
- `<out>/index.html` 或 `resume-<lang>.html` — 预览

可先参考仓库样例：`examples/resume/sample/data.yaml`。

## 工作流

按用户意图选择：

| 意图 | 动作 |
|------|------|
| 新建 | 收集信息 → 写 `data.yaml` → `render.mjs` |
| 修改 | 只改 `data.yaml`（或用户明确要求的版式 CSS）→ 重渲染 |
| 润色 | 按 [references/polish.md](references/polish.md) 改文案字段 → 重渲染 → 简述改动 |
| 切换语言 | `--lang zh\|en` 重渲染；导出文件名与语言一致 |
| 导出 PDF | 先有对应当前语言的 HTML，再跑 `export-pdf.mjs` |

**硬性规则**：内容只写在 `data.yaml`；不要把经历散落到多份 HTML 里手改。

字段说明见 [references/schema.md](references/schema.md)。

## 脚本

技能根目录（本文件所在目录）记为 `$SKILL_ROOT`。首次使用先安装依赖：

```bash
cd "$SKILL_ROOT" && npm install
# PDF 导出另需浏览器内核（只需一次）
npx playwright install chromium
```

### 渲染 HTML

```bash
node "$SKILL_ROOT/scripts/render.mjs" <data.yaml> <out.html> [--lang zh|en]
```

未传 `--lang` 时使用 `data.yaml` 的 `lang_default`。

### 导出 PDF

```bash
node "$SKILL_ROOT/scripts/export-pdf.mjs" <in.html> <out.pdf>
```

A4、打印背景开启；边距与模板 `@page` 一致。

## 版式约定

- A4 **一页优先**；内容过多先建议删减，再考虑紧凑样式，禁止无脑缩小字号塞页
- 单栏：姓名/联系方式 → 摘要 → 经历 → 项目 → 教育 → 技能
- 预览与 PDF 必须同源 HTML

## 润色底线

详见 [references/polish.md](references/polish.md)。摘要：

- 不虚构公司、职称、时间、指标
- 条目尽量「动作 + 对象 + 结果」
- 中英分别地道，语义对齐
- 改完用几条 bullet 说明改了什么，供用户确认

## 资源

- 模板：[assets/standard.html](assets/standard.html)、[assets/print.css](assets/print.css)
- Schema：[schemas/resume.schema.json](schemas/resume.schema.json)
