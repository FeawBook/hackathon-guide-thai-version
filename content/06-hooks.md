# Hooks — ระบบทริกเกอร์อัตโนมัติ

**Hooks คือสคริปต์ที่ Claude Code เรียกอัตโนมัติเมื่อเกิด event บางอย่าง** — เช่น ก่อนรันคำสั่ง, หลังแก้ไฟล์, ตอน session จบ ฯลฯ

ต่างจาก Skills/Commands ตรงที่ **Hooks ไม่ได้ขึ้นกับ context window** — เพราะมันคือ shell command ที่รันใน OS โดยตรง

---

## 6 ประเภทของ Hooks

| ประเภท | ทริกเกอร์เมื่อ | ใช้ทำอะไร |
|--------|---------------|----------|
| **PreToolUse** | ก่อน tool รัน | Validate, เตือน, block |
| **PostToolUse** | หลัง tool เสร็จ | Format, lint, feedback |
| **UserPromptSubmit** | ผู้ใช้ส่งข้อความ | Inject context, log |
| **Stop** | Claude หยุดตอบ | Save state, learn, cleanup |
| **PreCompact** | ก่อน context compaction | Save important state |
| **Notification** | Permission requests | UI feedback |
| **SessionStart** | เริ่ม session ใหม่ | Load context, greet |

---

## โครงสร้างไฟล์ Hooks

Hooks เซ็ตใน `~/.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "tool == \"Bash\" && tool_input.command matches \"(npm|pnpm|yarn|cargo|pytest)\"",
        "hooks": [
          {
            "type": "command",
            "command": "if [ -z \"$TMUX\" ]; then echo '[Hook] แนะนำให้ใช้ tmux สำหรับ session persistence' >&2; fi"
          }
        ]
      }
    ]
  }
}
```

### องค์ประกอบ

- **`matcher`** — เงื่อนไขที่ตรงกับ event นี้
- **`hooks[].type`** — `command` (รัน shell), `script` (รัน script file), หรือ `block`
- **`hooks[].command`** — สิ่งที่จะรัน

---

## ตัวอย่างจริง: tmux Reminder

```json
{
  "PreToolUse": [
    {
      "matcher": "tool == \"Bash\" && tool_input.command matches \"(npm|pnpm|yarn|cargo|pytest)\"",
      "hooks": [
        {
          "type": "command",
          "command": "if [ -z \"$TMUX\" ]; then echo '[Hook] Consider tmux for session persistence' >&2; fi"
        }
      ]
    }
  ]
}
```

→ ทุกครั้งที่ Claude จะรัน `npm`, `yarn`, `cargo`, หรือ `pytest` (ซึ่งอาจใช้เวลานาน) — ถ้าผู้ใช้ยังไม่ได้อยู่ใน tmux จะมี warning เตือน

---

## Hook ที่นิยม

### 1. Auto-format หลังแก้ไฟล์

```json
{
  "PostToolUse": [
    {
      "matcher": "tool == \"Edit\" && file_path matches \"\\.(ts|tsx|js|jsx)$\"",
      "hooks": [
        { "type": "command", "command": "prettier --write \"$CLAUDE_FILE_PATH\"" }
      ]
    }
  ]
}
```

### 2. Type-check หลังแก้ TypeScript

```json
{
  "matcher": "tool == \"Edit\" && file_path matches \"\\.tsx?$\"",
  "hooks": [
    { "type": "command", "command": "tsc --noEmit" }
  ]
}
```

### 3. Block การเขียน `.md` ที่ไม่ใช่ README/CLAUDE

```json
{
  "PreToolUse": [
    {
      "matcher": "tool == \"Write\" && file_path matches \"\\.md$\"",
      "hooks": [
        {
          "type": "command",
          "command": "case \"$CLAUDE_FILE_PATH\" in *README*|*CLAUDE*) exit 0;; *) echo 'ห้ามสร้างไฟล์ .md อื่น' >&2; exit 1;; esac"
        }
      ]
    }
  ]
}
```

→ ป้องกัน Claude สร้างไฟล์ markdown รก เช่น `PLAN.md`, `NOTES.md` ที่ pollute repo

### 4. เปิด editor review ก่อน `git push`

```json
{
  "PreToolUse": [
    {
      "matcher": "tool == \"Bash\" && tool_input.command matches \"^git push\"",
      "hooks": [
        { "type": "command", "command": "$EDITOR /tmp/pre-push-review.md" }
      ]
    }
  ]
}
```

### 5. เตือน `console.log` ที่หลงเหลือ

```json
{
  "PostToolUse": [
    {
      "matcher": "tool == \"Edit\"",
      "hooks": [
        {
          "type": "command",
          "command": "grep -n 'console.log' \"$CLAUDE_FILE_PATH\" >&2 || true"
        }
      ]
    }
  ]
}
```

### 6. Continuous Learning ตอนจบ Session

```json
{
  "Stop": [
    {
      "matcher": "*",
      "hooks": [
        { "type": "command", "command": "claude-learn-extractor" }
      ]
    }
  ]
}
```

→ รัน script ที่อ่าน session history แล้วสกัด pattern เป็น skill ใหม่

---

## Hookify Plugin — สร้าง Hook แบบสนทนา

แทนที่จะเขียน JSON เอง ECC แนะนำให้ใช้ plugin ชื่อ **`hookify`**:

```
/hookify
```

แล้วบอก Claude เป็นภาษาคนว่า:
> "อยากให้เตือนถ้าฉัน commit โค้ดที่มี TODO ค้างอยู่"

Claude จะ:
1. ออกแบบ hook (matcher + command)
2. แสดง JSON ที่จะเพิ่ม
3. ขอ confirm
4. เพิ่มเข้า `settings.json` ให้

---

## Runtime Controls — เปิด/ปิด Hook โดยไม่แก้ไฟล์

ใน ECC v1.8.0 มี env vars สำคัญ:

```bash
# ระดับการบังคับใช้ของ hooks
export ECC_HOOK_PROFILE=minimal    # เปิดเฉพาะที่จำเป็นมาก
export ECC_HOOK_PROFILE=standard   # default
export ECC_HOOK_PROFILE=strict     # เปิดทั้งหมด รวม block hooks

# ปิด hooks เฉพาะตัว
export ECC_DISABLED_HOOKS=type-check,format
```

ดีตรงที่ debug ปัญหาได้โดยไม่ต้องแก้ JSON

---

## Hooks สำหรับ Memory Persistence

ใน ECC มีชุด hooks ที่ทำให้ Claude **จำข้ามเซสชัน** ได้:

### SessionStart Hook — โหลด context

```bash
#!/bin/bash
# ~/.claude/hooks/load-context.sh
if [ -f ".claude/session-context.md" ]; then
  echo "## บริบทจาก session ก่อน"
  cat .claude/session-context.md
fi
```

### Stop Hook — เซฟ state

```bash
#!/bin/bash
# ~/.claude/hooks/save-context.sh
claude --headless "สรุปการทำงานใน session นี้: สิ่งที่ทำเสร็จ, ที่ค้าง, ปัญหาที่เจอ" \
  > .claude/session-context.md
```

### PreCompact Hook — เซฟก่อน compaction

```bash
#!/bin/bash
# ~/.claude/hooks/pre-compact.sh
# Save important state before Claude compacts context
cp .claude/working-notes.md .claude/working-notes-backup.md
```

> ดูรายละเอียดในบท **"Context & Memory Persistence"**

---

## ระวัง: Hooks เป็น Attack Surface

ในปี 2026 มี CVE สำคัญ:
- **CVE-2025-59536** (CVSS 8.7) — Project-contained code สามารถรันก่อน trust dialog
- **CVE-2026-21852** — Project สามารถ override `ANTHROPIC_BASE_URL` → leak API key

**ทั้งสองเกี่ยวข้องกับ hooks/config ใน `.claude/` ของ project**

**กฎความปลอดภัย:**
1. ห้าม trust hooks ใน repo ที่ไม่รู้จัก
2. อ่าน `.claude/settings.json` ก่อน open repo สาธารณะ
3. ใช้ `--no-trust-defaults` หรือ container/sandbox สำหรับ untrusted code
4. Update Claude Code ให้เป็นเวอร์ชันล่าสุดเสมอ (>= 2.0.65)

> รายละเอียดในหมวด **"ความปลอดภัย (Agentic Security)"**

---

## Pattern ที่แนะนำสำหรับทุกโปรเจกต์

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "npm|pnpm|yarn|cargo|pytest",
        "hooks": [{ "type": "command", "command": "tmux-reminder" }] },
      { "matcher": "Write && .md$",
        "hooks": [{ "type": "command", "command": "block-unless-readme" }] },
      { "matcher": "git push",
        "hooks": [{ "type": "command", "command": "open-editor-for-review" }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit && \\.(ts|tsx|js|jsx)$",
        "hooks": [{ "type": "command", "command": "prettier --write" }] },
      { "matcher": "Edit && \\.tsx?$",
        "hooks": [{ "type": "command", "command": "tsc --noEmit" }] },
      { "matcher": "Edit",
        "hooks": [{ "type": "command", "command": "warn-console-log" }] }
    ],
    "Stop": [
      { "matcher": "*",
        "hooks": [{ "type": "command", "command": "check-modified-for-console-log" }] }
    ]
  }
}
```

---

## สรุป

- **Hooks = อัตโนมัติแบบ event-driven**
- ใช้ทดแทน "การบอก Claude สิ่งเดิมๆ ซ้ำๆ"
- ทำงานเป็น shell — **ไม่กิน context**
- มี 6+ ประเภท event
- ใช้ **hookify plugin** เพื่อสร้างง่ายๆ
- **ระวังเรื่อง security** — hooks เป็น attack vector ใน CVE จริง

บทถัดไป — **Subagents** ระบบที่ให้ Claude ตัวหลักมีลูกน้องช่วย
