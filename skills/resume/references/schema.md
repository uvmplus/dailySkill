# Resume data schema

权威机器可读定义见 [schemas/resume.schema.json](../schemas/resume.schema.json)。

## 顶层

| 字段 | 类型 | 说明 |
|------|------|------|
| `lang_default` | `zh` \| `en` | 未指定 `--lang` 时的渲染语言 |
| `basics` | object | 姓名、头衔、联系方式 |
| `summary` | Localized | 一句话/短段摘要 |
| `experience` | Entry[] | 工作经历 |
| `projects` | Entry[] | 项目经历（可空） |
| `education` | Entry[] | 教育 |
| `skills` | SkillGroup[] | 技能分组 |

## Localized 文案

两种写法：

```yaml
# 双语
title:
  zh: 高级后端工程师
  en: Senior Backend Engineer

# 语言无关（公司名、技术栈等）
company: Acme Inc.
```

渲染某语言时：优先取该语言键；没有则回退到另一语言；再没有则用字符串本身或 `text` 字段。

## Entry

```yaml
- organization: Acme Inc.          # 或 { zh, en }
  title: { zh: ..., en: ... }
  location: { zh: 上海, en: Shanghai }  # 可选
  start: "2022-03"
  end: "2024-08"                   # 或 present / 至今
  bullets:
    - zh: ...
      en: ...
```

## SkillGroup

```yaml
- category: { zh: 后端, en: Backend }
  items: [Go, TypeScript, PostgreSQL]   # 可用 text 数组或 Localized
```

## 路径约定

用户工作区推荐：

```text
resume/
├── data.yaml
├── resume-zh.html
├── resume-en.html
├── resume-zh.pdf
└── resume-en.pdf
```
