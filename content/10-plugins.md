# Plugins — ปลั๊กอินและ Marketplace

**Plugins คือ "package" ที่รวม skills + MCP + hooks + tools มาให้ติดตั้งง่ายๆ ทีเดียว** — แทนการตั้งค่ามือทีละชิ้น

---

## ทำไมต้องมี Plugins?

ก่อนมี plugins ถ้าจะใช้ feature ใหม่ คุณต้อง:
1. หา skill มา copy เข้า `~/.claude/skills/`
2. หา MCP server ที่ใช้ร่วม install + config
3. ตั้ง hook ที่เกี่ยวข้อง
4. update settings
5. restart Claude Code

ด้วย plugins:
```
/plugins
# เลือก marketplace → เลือก plugin → install
```
1 step — ครบทุก piece

---

## โครงสร้าง Plugin

Plugin เป็นโฟลเดอร์ที่มี:

```
my-plugin/
  plugin.json           # metadata
  skills/               # skills ที่มากับ plugin
    my-skill.md
  agents/               # subagents
    my-agent.md
  commands/             # slash commands
    my-cmd.md
  hooks/                # hooks
    pre-tool.sh
  mcp/                  # MCP config
    server.json
```

### ตัวอย่าง `plugin.json`

```json
{
  "name": "typescript-lsp",
  "version": "1.0.0",
  "description": "TypeScript intelligence via LSP",
  "author": "claude-plugins-official",
  "skills": ["lsp-helper"],
  "mcpServers": {
    "typescript-lsp": {
      "command": "typescript-language-server",
      "args": ["--stdio"]
    }
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit && .tsx?$",
        "command": "tsc --noEmit"
      }
    ]
  }
}
```

---

## Marketplace System

Plugins มาจาก **marketplaces** — repos ที่รวบรวม plugins ไว้

### เพิ่ม Marketplace ใหม่

```bash
# เพิ่ม mgrep plugin โดย @mixedbread-ai
claude plugin marketplace add https://github.com/mixedbread-ai/mgrep
```

จากนั้น:
```
/plugins
```

→ เลือก marketplace ใหม่ → ดู plugins → install ที่ต้องการ

### Marketplace ที่นิยม

- **claude-plugins-official** — ทางการของ Anthropic
- **claude-code-plugins** — community curated
- **Mixedbread-Grep** — mgrep + tools
- **ECC** — Everything Claude Code

---

## Plugins ที่ Affaan ใช้

```
ralph-wiggum@claude-code-plugins       # Loop automation
frontend-patterns@claude-code-plugins  # UI/UX patterns
commit-commands@claude-code-plugins    # Git workflow
security-guidance@claude-code-plugins  # Security checks
pr-review-toolkit@claude-code-plugins  # PR automation
typescript-lsp@claude-plugins-official # TS intelligence
hookify@claude-plugins-official        # Hook creation
code-simplifier@claude-plugins-official
feature-dev@claude-code-plugins
explanatory-output-style@claude-code-plugins
code-review@claude-code-plugins
context7@claude-plugins-official       # Live docs
pyright-lsp@claude-plugins-official    # Python types
mgrep@Mixedbread-Grep                  # Better search
```

> เขามักเปิดแค่ 4-5 ตัวต่อ session — เปิดทุกตัวจะกิน context มากเกินไป

---

## ประเภทของ Plugins ที่มีประโยชน์

### 1. LSP Plugins — Language Intelligence

| Plugin | สำหรับ |
|--------|--------|
| `typescript-lsp` | TS/TSX type checking, autocomplete |
| `pyright-lsp` | Python type checking |
| `rust-analyzer-lsp` | Rust |
| `gopls-lsp` | Go |

**ทำไมสำคัญ:** ถ้าคุณรัน Claude Code ใน terminal (ไม่ใช่ใน IDE) — LSP plugin ให้ Claude มี type intelligence เหมือนอยู่ใน editor

### 2. Productivity Plugins

| Plugin | ทำอะไร |
|--------|--------|
| `hookify` | สร้าง hook แบบสนทนา |
| `code-simplifier` | ลด complexity |
| `feature-dev` | implement feature ครบ flow |
| `commit-commands` | git workflow |

### 3. Search & Knowledge

| Plugin | ทำอะไร |
|--------|--------|
| `mgrep` | ค้นเร็วและ token-efficient กว่า ripgrep |
| `context7` | Live API documentation lookup |

### 4. Loop & Automation

| Plugin | ทำอะไร |
|--------|--------|
| `ralph-wiggum` | Loop automation — รัน task ซ้ำตามตาราง |
| `pr-review-toolkit` | Auto PR review |

### 5. Domain-Specific

| Plugin | สำหรับ |
|--------|--------|
| `frontend-patterns` | UI/UX best practices |
| `security-guidance` | Security checklists |
| `code-review` | Universal code review |

---

## mgrep — Best Search Tool

`mgrep` (จาก @mixedbread-ai) คือ Plugin ที่ Affaan แนะนำมาก:

### ทำไม mgrep > ripgrep/grep?

จาก benchmark 50-task ของ ECC:
- mgrep ใช้ **token น้อยกว่า ~50%**
- ผลลัพธ์ **คุณภาพเท่าหรือดีกว่า**

```bash
# Local search
mgrep "function handleSubmit"

# Web search
mgrep --web "Next.js 15 app router changes"
```

→ มีทั้ง local และ web search ในเครื่องมือเดียว

---

## Plugin Lifecycle

### Install
```
/plugins
→ เลือก plugin → install
```

### Enable / Disable
```
/plugins
→ เลือก → toggle
```

### Update
```
claude plugin update <plugin-name>
```

### Remove
```
claude plugin remove <plugin-name>
```

---

## เคล็ดลับการใช้ Plugins

### 1. เปิดเท่าที่จำเป็น

เหมือน MCP — กิน context window ทุกตัว

> เปิด 4-5 ตัวต่อ session ก็เพียงพอ

### 2. Disable LSP เมื่อใช้ IDE

ถ้าคุณใช้ VS Code/Cursor extension — IDE มี LSP ในตัวอยู่แล้ว LSP plugin จะซ้ำซ้อน

### 3. ใช้ hookify สร้าง hooks

แทนเขียน JSON เอง:
```
/hookify
> "เตือนฉันถ้ามี TODO ใน commit"
```

### 4. ระวัง Trust

Plugin มาจาก marketplace ของบุคคลที่ 3 — **อ่าน source ก่อน install**

ในปี 2026 **Snyk's ToxicSkills study** ทดสอบ skill สาธารณะ 3,984 ตัว — **36% มี prompt injection** และพบ malicious payload 1,467 ตัว

> ดูบท **"ความปลอดภัย"** สำหรับวิธีตรวจสอบ

---

## สร้าง Plugin ของตัวเอง

ใน ECC มี skill ชื่อ `paperclip-create-plugin` ที่ช่วย scaffold plugin ใหม่:

```
> ใช้ paperclip-create-plugin สร้าง plugin สำหรับ Postgres workflow
```

หรือ manual:

```bash
mkdir my-plugin
cd my-plugin

cat > plugin.json <<'EOF'
{
  "name": "my-plugin",
  "version": "0.1.0",
  "description": "...",
  "skills": ["my-skill"]
}
EOF

mkdir skills
cat > skills/my-skill.md <<'EOF'
---
name: my-skill
description: ...
---

# My Skill
...
EOF
```

จากนั้น push เป็น Git repo และเพิ่มเป็น marketplace:

```bash
claude plugin marketplace add https://github.com/you/my-plugin
```

---

## Plugin vs MCP vs Skill — ใช้อะไรเมื่อไหร่?

| ต้องการ | เลือก |
|--------|------|
| Workflow logic ที่ใช้ซ้ำ | **Skill** |
| เชื่อมบริการภายนอก | **MCP** |
| Package ที่รวมหลายอย่าง | **Plugin** |
| Share ให้คนอื่น | **Plugin** |
| ใช้ส่วนตัว | **Skill / MCP local** |

---

## สรุป

- **Plugins = package** ที่รวม skills + MCP + hooks
- มาจาก **marketplaces** ที่เพิ่มได้
- **เปิด 4-5 ตัวพอ** เหตุ context
- **mgrep, hookify, LSP plugins** = top picks
- **อ่าน source ก่อน install** เพื่อความปลอดภัย
- **สร้าง plugin ของตัวเองได้** ผ่าน skill `paperclip-create-plugin`

หมวด "การเชื่อมต่อภายนอก" จบที่นี่ — บทถัดไปเข้าหมวด **เทคนิคขั้นสูง** เริ่มด้วย **Token Optimization**
