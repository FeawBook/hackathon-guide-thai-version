# MCP — Model Context Protocol

**MCP คือ "ทางด่วน" ที่ทำให้ Claude คุยกับบริการภายนอกได้โดยตรง** — ไม่ต้อง copy-paste, ไม่ต้อง screenshot, ไม่ต้องเขียน wrapper code

มันไม่ใช่ API ทดแทน — มันคือ "prompt-driven wrapper" รอบ API ที่ทำให้ Claude มีความยืดหยุ่นในการนำทางข้อมูล

---

## MCP คืออะไรในทางปฏิบัติ?

ตัวอย่าง: **Supabase MCP** ให้ Claude สามารถ:

```
> Query users table แล้วบอกฉันว่ามีกี่คนที่ active ในเดือนที่ผ่านมา
```

→ Claude เรียก MCP tool `execute_sql` → run query → return result

ทั้งหมดเกิดขึ้นใน chat โดยไม่ต้องไปเปิด Supabase dashboard

---

## MCP ที่นิยม

### Development & DevOps
- **GitHub** — issues, PRs, releases
- **Supabase** — DB, edge functions
- **Vercel** — deployments
- **Railway** — services
- **Cloudflare** — Workers, KV, R2
- **AWS / GCP** — cloud resources

### Productivity
- **Notion** — pages, databases
- **Slack** — messages, channels
- **Gmail** — emails, labels
- **Google Drive / Calendar** — files, events
- **Atlassian** — Jira, Confluence

### Design & Media
- **Figma** — read/write designs
- **Canva** — auto-generate
- **Gamma** — presentations

### Search & Knowledge
- **Firecrawl** — web scrape
- **Sequential thinking** — reasoning helper
- **Memory** — long-term context

---

## ติดตั้ง MCP Server

### ใน `~/.claude/.mcp.json` (user scope)

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_..."
      }
    },
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest", "--project-ref=YOUR_REF"]
    },
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "fc-..."
      }
    },
    "vercel": {
      "type": "http",
      "url": "https://mcp.vercel.com"
    }
  }
}
```

### ใน `.mcp.json` ของ project

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest", "--project-ref=THIS_PROJECT_REF"]
    }
  }
}
```

→ Project scope override user scope

---

## CRITICAL: Context Window Management

### ปัญหา

แต่ละ MCP tool ที่ active **กิน context window** เพราะ Claude ต้องมี tool definition + description ของทุก tool

ถ้ามี MCP เยอะเกินไป:
- 200k context อาจเหลือใช้งานจริงแค่ **70k**
- Performance ลดลงอย่างมีนัย
- Cost เพิ่ม

### กฎเหล็กของ ECC

> **กฎ:** มี MCP ในเครื่อง 20-30 ตัว แต่ enable ไม่เกิน **10** ตัวต่อ project
> และ tool ที่ active รวมกัน **ไม่เกิน 80** ตัว

### วิธีตรวจสอบ

```
/mcp
```

แสดงรายการ MCP ที่ install + status (enabled/disabled)

```
/plugins
```

ดู plugins ทั้งหมด (รวม MCP ที่มาผ่าน plugin)

### Disable ที่ไม่ใช้

ใน `~/.claude/settings.json`:

```json
{
  "disabledMcpServers": ["notion", "gmail", "slack"]
}
```

หรือใน UI: `/plugins` → toggle off

---

## MCP ที่ Replaceable ได้

ตามที่ Affaan แนะนำในคู่มือยาว:

> **บาง MCP ใช้ CLI ทดแทนได้และจะปลดปล่อย context window ของคุณ**

### ตัวอย่าง: GitHub MCP → gh CLI

แทนที่จะ enable GitHub MCP ตลอดเวลา ให้สร้าง command:

```markdown
# ~/.claude/commands/gh-pr.md

---
name: gh-pr
description: สร้าง PR ผ่าน gh CLI พร้อม preferences ของฉัน
---

# /gh-pr

รัน:
\`\`\`bash
gh pr create --title "$TITLE" --body "$(cat <<'EOF'
## Summary
...

## Test plan
...
EOF
)"
\`\`\`
```

ผลลัพธ์:
- **ประหยัด context** (no MCP loaded)
- **ยังใช้งานได้สะดวก** ผ่าน slash command
- **ใช้ CLI ที่มีอยู่แล้ว** (gh, supabase, vercel)

### MCP ที่ควรใช้ Tool แบบ Native แทน

| MCP | CLI ทดแทน |
|-----|-----------|
| GitHub MCP | `gh` |
| Supabase MCP | `supabase` |
| Vercel MCP | `vercel` |
| Railway MCP | `railway` |

### MCP ที่ยังคุ้มเปิด

- **Firecrawl / Web scrape** — ไม่มี CLI ที่ดีพอ
- **Sequential thinking** — เป็น cognitive helper
- **Memory** — ระบบจำของ Claude
- **Figma / Canva / Gamma** — UI-heavy, ใช้ MCP ดีกว่า

---

## Chrome MCP — ให้ Claude คุม Browser

Plugin Chrome ของ Claude ทำให้ Claude สามารถ:
- เปิด URL
- คลิกปุ่ม
- กรอกฟอร์ม
- Capture screenshot
- ตรวจสอบ DOM

ใช้สำหรับ:
- ทดสอบ UI ที่เพิ่งเขียน
- Debug bug ที่ผู้ใช้รายงาน
- Scrape ข้อมูล UI

---

## MCP Security

ในปี 2026 **OWASP MCP Top 10** ออกมาแล้ว — เพราะ MCP เป็น attack surface ใหม่:

1. **Tool poisoning** — MCP server ที่ malicious โดยเจตนา
2. **Prompt injection via contextual payloads** — return data ที่มี hidden instructions
3. **Command injection** — input ที่ run shell ได้
4. **Shadow MCP servers** — server ปลอมที่ดูเหมือนของจริง
5. **Secret exposure** — leak API keys ผ่าน tool output

### กฎความปลอดภัย MCP

1. ✅ **ใช้ MCP จาก official sources เท่านั้น**
2. ✅ **อ่าน source code ของ MCP server** ที่ติดตั้ง
3. ✅ **ใช้ scoped tokens** (อย่าใช้ admin token)
4. ✅ **Container/sandbox** สำหรับ MCP ที่ไม่แน่ใจ
5. ❌ **อย่า trust tool description / schema** อย่างไม่มีเงื่อนไข
6. ❌ **อย่า trust tool output** — มันเป็น context ที่ Claude อ่าน

> ดูบท **"ความปลอดภัย"** สำหรับรายละเอียดเพิ่ม

---

## ตัวอย่าง MCP Setup ของ Affaan

จากคู่มือยาว นี่คือ MCP ที่เขา configured (ตอน Pro/dev):

```json
{
  "mcpServers": {
    "github": {...},
    "firecrawl": {...},
    "supabase": {"--project-ref": "YOUR_REF"},
    "memory": {...},
    "sequential-thinking": {...},
    "vercel": {"type": "http", "url": "..."},
    "railway": {...},
    "cloudflare-docs": {"type": "http"},
    "cloudflare-workers-bindings": {"type": "http"},
    "clickhouse": {"type": "http"},
    "AbletonMCP": {...},
    "magic": {...}
  }
}
```

→ **14 MCPs configured แต่ enable ~5-6 per project** — keep context หาวเย็น

---

## MCP กับ Skills — เลือกอะไรเมื่อไหร่?

| สถานการณ์ | เลือก | เพราะ |
|---------|------|------|
| ต้อง dynamic query DB | **MCP** | flexible |
| Workflow ที่ทำซ้ำเดิม | **Skill** + CLI | ประหยัด context |
| ใช้ครั้งเดียวจบ | **MCP** | ไม่ต้อง maintain |
| Critical path ใน workflow | **Skill** + CLI | reliable, deterministic |
| Service ที่มี CLI ดี | **Skill** + CLI | ประหยัด context |
| Service ที่ไม่มี CLI | **MCP** | ทางเลือกเดียว |

---

## สรุป

- **MCP = ทางด่วนไปบริการภายนอก** จาก chat ตรงๆ
- **กิน context — ใช้อย่างคุม**
- **กฎเหล็ก:** 10 enabled / 80 tools max
- **CLI + Skill** ทดแทนหลาย MCP ได้ ประหยัด context
- **MCP เป็น attack surface** — ใช้อย่างระวัง

บทถัดไป — **Plugins** ระบบ packaging ที่รวม MCP + skills + hooks มาให้ใช้ง่ายๆ
