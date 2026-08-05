---
name: resume
description: >-
  在用户提到简历、resume、创建简历模版、改简历板块/内容块、润色简历时使用。
---

支持创建简历模版、修改模版内容块和润色简历。

- **创建简历模版**：从零搭出版式与内容结构。例如：「做个简历模版」「新建一份简历」
- **修改内容块**：修改指定板块的内容或结构。例如：「改项目经历」「把技能换成…」「加一段教育」
- **润色简历**：在事实不变的前提下改写文案。例如：「润色一下」「这条经历写得更有力」

## 创建简历模版

目标：产出可编辑的简历模版（结构清晰、内容块明确）。

### 1.需求澄清

如果用户开始未提供以下信息，向用户询问清楚下述细节：
- 目标用途（实习、校招、社招之一）
- 提供可选择的内容块供选择，你可以根据目用途有推荐模块，但不得遗漏模块
- 期望风格，可根据已有模版提供给用户一些选择

必须包含的内容块：

- `basics`：姓名、性别、联系方式（电话和邮箱）、一个放置头像的图片块以及意向岗位
- `education`：教育经历

可选内容块：
- `experience`：工作经历
- `internship`：实习经历
- `projects`：项目经历
- `skills`：技能
- `summary`：自我评价
- `school`：在校经历

### 2.创建工作目录

1. 在**当前工作目录**创建 `generated-resume/`
2. 为其生成一个 `name_id`，在 `generated-resume/{name_id}/` 下落地本次简历
3. `name_id` 来源：根据用户提供的相关信息（如「我的字节简历」「campus-2025」）时，规范化为 `[a-z0-9-]+` 后直接用作 `name_id`；若与已有目录冲突，在末尾追加 `-` + 4 位 hex

目录结构：

```text
generated-resume/{name_id}/
├── data.yaml          # 唯一内容源
├── assets/            # 头像等静态资源
└── export/            # 导出物（如 PDF），按需生成
```

### 3. 应用风格模预览

1. 根据第 1 步的「期望风格」选定一个内置模版 id，写入 `data.yaml` 的 `style` 字段
2. 用选定模版渲染 `export/` 下的预览 HTML
3. 用户要换版式时，只切换 `style` 并重渲染；禁止为改风格去改内容块或另起一套 CSS

内置模版（`$SKILL_ROOT/assets/templates/`）：

| id | 说明 |
|----|------|
| `classic` | 单栏、强调色标题线，默认 |
| `compact` | 更紧凑的单栏，适合内容偏多时保一页 |
| `peach` | 粉桃左侧栏双栏（头像/联系/意向/评价在左，经历在右） |
| `azure` | 蓝调顶栏双栏（圆形头像顶栏，左意向+评价，右经历） |

未指定时默认 `classic`。

首次使用安装依赖：
```bash
cd "$SKILL_ROOT" && npm install
# 仅导出 PDF 时需要浏览器内核（装一次即可）
npx playwright install chromium
```

渲染预览 HTML：

```bash
node "$SKILL_ROOT/scripts/render.mjs" \
  generated-resume/{name_id}/data.yaml \
  generated-resume/{name_id}/export/resume-zh.html \
  --lang zh

# 临时覆盖风格
node "$SKILL_ROOT/scripts/render.mjs" \
  generated-resume/{name_id}/data.yaml \
  generated-resume/{name_id}/export/resume-zh.html \
  --lang zh --style compact
```

### 完成标准

- 用户能指出「改哪一块」而无需改整份文件结构
- 说明本次 `name_id` 与路径，并说明下一步可：改某内容块 / 润色 / 导出为pdf

## 修改模版内容块

目标：按用户指定，修改相关内容块。

### 步骤

1. 定位目标 `resume/{name_id}/data.yaml`（及同目录模版文件）；多份时先确认 `name_id`，仅当用户显式指定其他路径时才改用该路径
2. 确认要修改的内容块
3. 只更新这些块的字段；不重构无关块，不擅自改版式，除非用户明确要求
4. 改完用几条 bullet 说明：改了哪一块、改前要点 → 改后要点

### 边界

- 「帮我整体重做版式」→ 转**创建简历模版**
- 「写得更专业」但未指定块 → 先问改哪些块，或建议改走**润色**

## 润色简历

目标：提升表达，但**不要捏造事实**。

细则见 [references/polish.md](references/polish.md)。执行要点：

1. 确认润色范围：全文 / 某内容块 / 某几条 bullet
2. 中英若并存：分别润色且语义对齐，避免硬译
3. 条目尽量「动作 + 对象 + 结果」；无数据则不强行加数字
4. 结束后列出变更点，供用户确认；用户否决过的措辞不要改回

## 导出为pdf
输入须为已渲染的 HTML：
```bash
node "$SKILL_ROOT/scripts/export-pdf.mjs" \
  generated-resume/{name_id}/export/resume-zh.html \
  generated-resume/{name_id}/export/resume-zh.pdf
```

## 共通约定

- 双语字段用 `{ zh, en }`；专有名词可用单字段（见 schema）
- 一页优先（若涉及排版）：内容过多先建议删减，禁止无脑缩小字号硬塞
- 真实个人信息只写在用户工作区，不写入本 skill 仓库

## 资源

- 风格模版：[assets/templates/](assets/templates/)
- 字段说明：[references/schema.md](references/schema.md)
- 润色细则：[references/polish.md](references/polish.md)
- Schema：[schemas/resume.schema.json](schemas/resume.schema.json)

