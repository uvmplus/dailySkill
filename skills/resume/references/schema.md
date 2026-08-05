# Resume data schema

权威可读定义见 [schemas/resume.schema.json](../schemas/resume.schema.json)。

## 顶层

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `lang_default` | `zh` \| `en` | 是 | 未指定 `--lang` 时的渲染语言 |
| `style` | string | 否 | 内置风格模版 id（默认 `classic`；见 `assets/templates/`：`classic` / `compact` / `peach` / `azure`） |
| `basics` | object | 是 | 姓名、性别、联系方式、头像、意向岗位 |
| `education` | Entry[] | 是 | 教育经历 |
| `experience` | Entry[] | 否 | 工作经历 |
| `internship` | Entry[] | 否 | 实习经历 |
| `projects` | Entry[] | 否 | 项目经历 |
| `skills` | SkillGroup[] | 否 | 技能分组 |
| `summary` | Localized | 否 | 自我评价 |
| `school` | Entry[] | 否 | 在校经历 |

## basics

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | Localized | 姓名（必填） |
| `gender` | Localized | 性别 |
| `title` | Localized | 意向岗位 |
| `email` | string | 邮箱 |
| `phone` | string | 电话 |
| `location` | Localized | 所在地 / 意向城市 |
| `age` | Localized | 年龄（可选，侧栏类模版会展示） |
| `salary` | Localized | 期望薪资（可选） |
| `job_type` | Localized | 求职类型，如全职/实习（可选） |
| `avatar` | string | 头像路径，相对本次简历目录（如 `assets/avatar.jpg`） |
| `website` | string | 个人站点 |
| `github` | string | GitHub 用户名或 URL |
| `linkedin` | string | LinkedIn URL |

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

用于 `education` / `experience` / `internship` / `projects` / `school`：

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
generated-resume/{name_id}/
├── data.yaml
├── assets/
└── export/
```
