# resume 样例

虚构双语简历数据，用于验证渲染与 PDF 导出。

## 准备

```bash
cd skills/resume
npm install
npx playwright install chromium
```

路径相对于仓库根目录。

## 渲染

```bash
node skills/resume/scripts/render.mjs \
  examples/resume/sample/data.yaml \
  examples/resume/sample/out/resume-zh.html \
  --lang zh

node skills/resume/scripts/render.mjs \
  examples/resume/sample/data.yaml \
  examples/resume/sample/out/resume-en.html \
  --lang en

# 可选：覆盖 data.yaml 中的 style（classic | compact）
node skills/resume/scripts/render.mjs \
  examples/resume/sample/data.yaml \
  examples/resume/sample/out/resume-zh-compact.html \
  --lang zh --style compact
```

浏览器打开生成的 HTML 即可预览。风格模版见 `skills/resume/assets/templates/`。

## 导出 PDF

```bash
node skills/resume/scripts/export-pdf.mjs \
  examples/resume/sample/out/resume-zh.html \
  examples/resume/sample/out/resume-zh.pdf

node skills/resume/scripts/export-pdf.mjs \
  examples/resume/sample/out/resume-en.html \
  examples/resume/sample/out/resume-en.pdf
```

`out/` 目录已加入 `.gitignore`，不会提交生成物。
