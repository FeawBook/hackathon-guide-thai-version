# Context & Memory Persistence

> "Session จบ context หายหมด — แล้ววันถัดไปต้อง explain ใหม่ทั้งหมด" → **ไม่จำเป็น**

บทนี้สอนทำให้ Claude จำงานข้าม session ได้

---

## ปัญหา

ใน Claude Code default:
- เริ่ม session ใหม่ = context เป็น 0
- ต้องอธิบาย state ของงานใหม่
- ลืมแนวทางที่ "ลองแล้วไม่ work"
- ลืม edge cases ที่เพิ่งเจอ

ผลลัพธ์: **เสียเวลา และอาจวนแก้ปัญหาเดิม**

---

## ทางแก้ขั้นพื้นฐาน: Session Files

### โครงสร้าง

```
.claude/
  session-context.md     # state ของงานปัจจุบัน
  sessions/
    2026-05-15-auth.md   # session ที่ผ่าน
    2026-05-16-billing.md
```

### Format ของ session file

```markdown
# Session: 2026-05-16 — Billing Integration

## เป้าหมาย
Integrate Stripe Checkout สำหรับ subscription tiers

## สถานะปัจจุบัน
- ✅ ติดตั้ง stripe SDK
- ✅ สร้าง checkout API endpoint
- ✅ Webhook handler 80% เสร็จ
- ⏳ Webhook handler — ค้างที่ signature verification
- ❌ Update user.subscriptionStatus ตาม event

## สิ่งที่ลองแล้ว (ใช้ได้)
- Verify webhook ด้วย `stripe.webhooks.constructEvent` + raw body
- Express middleware: ใช้ `bodyParser.raw({type: 'application/json'})` แทน `.json()`

## สิ่งที่ลองแล้ว (ไม่ work)
- `request.body` จาก Express default — body ถูก parse แล้ว signature เลย mismatch
- ใช้ `request.rawBody` — ไม่มี ใน Express default
- Library `body-parser-raw` — deprecated

## ที่ค้าง
- หาวิธี persist raw body จาก middleware
- Test ด้วย Stripe CLI: `stripe listen --forward-to localhost:3000/webhook`

## Files modified
- src/api/billing.ts
- src/middleware/raw-body.ts (new)
- src/types/stripe.ts

## Next steps
1. Apply raw body middleware specifically to /webhook route
2. Verify signature with constructEvent
3. Implement subscription event handlers
```

> **เคล็ดลับ:** เก็บทั้ง "ที่ลองแล้ว" และ "ที่ work" + "ที่ไม่ work" — ป้องกันวนซ้ำ

---

## Commands ที่ใช้

### `/save-session`

ก่อนปิด terminal:

```
/save-session
```

→ Claude สรุป state ของ session ปัจจุบัน → save ไป `~/.claude/session-data/<timestamp>.md`

### `/resume-session`

วันถัดไป:

```
/resume-session
```

→ load session ล่าสุด → pick up where you left off

### `/sessions`

```
/sessions
```

→ Browse, search, manage session history ทั้งหมด

### `/checkpoint`

ระหว่าง session ที่ context หนัก:

```
/checkpoint "auth flow complete, ready to start billing"
```

→ Save state ปัจจุบันแล้ว clear context — เริ่มใหม่กับ summary

---

## Advanced: Memory Persistence Hooks

ECC มี hooks ที่ทำให้ persistence เป็น automatic:

### SessionStart Hook — Load Previous Context

```bash
#!/bin/bash
# ~/.claude/hooks/session-start.sh

if [ -f ".claude/session-context.md" ]; then
  echo "## บริบทจาก session ก่อนหน้า"
  cat .claude/session-context.md
fi
```

ใน `~/.claude/settings.json`:

```json
{
  "hooks": {
    "SessionStart": [
      { "matcher": "*", "hooks": [{ "type": "command", "command": "~/.claude/hooks/session-start.sh" }] }
    ]
  }
}
```

→ ทุกครั้งที่เปิด Claude — มี context จาก session ก่อนหน้าอัตโนมัติ

### Stop Hook — Save Context

```bash
#!/bin/bash
# ~/.claude/hooks/stop.sh

claude --headless --no-stream \
  "สรุปสถานะปัจจุบันของงาน: ทำเสร็จ, ค้าง, ปัญหา, next steps" \
  > .claude/session-context.md
```

```json
{
  "hooks": {
    "Stop": [
      { "matcher": "*", "hooks": [{ "type": "command", "command": "~/.claude/hooks/stop.sh" }] }
    ]
  }
}
```

→ ทุกครั้งที่ Claude หยุดตอบ — save state automatically

### PreCompact Hook — Save Before Compaction

```bash
#!/bin/bash
# ~/.claude/hooks/pre-compact.sh

# Save important state ก่อน Claude compact context
cp .claude/working-notes.md .claude/working-notes-pre-compact.md
```

→ ก่อน Claude compress context → save state ที่อาจจะหายไป

---

## Continuous Learning — ระบบ Self-Learning

นอกจาก "จำงาน" — ECC ยังมี skill ที่ "เรียนรู้ pattern" ข้าม sessions

### `continuous-learning` skill

วิธีทำงาน:

1. **Stop hook** (ไม่ใช่ UserPromptSubmit — ลดเหตุ latency)
2. อ่าน session history
3. หา pattern ที่ "ไม่ trivial" — debugging tricks, project-specific patterns, workarounds
4. **Save เป็น skill ใหม่** หรือ append ใน skill เก่า

### ตัวอย่าง

วันที่ 1: Claude เจอ bug กับ Stripe webhook → solve ได้ → continuous-learning save เป็น `stripe-webhook-raw-body-pattern.md`

วันที่ 30: เจอ bug คล้ายๆ → skill นี้ auto-loaded → Claude แก้ได้ทันที

### ใช้

```
/learn-eval
```

→ Claude วิเคราะห์ session ปัจจุบัน, ประเมิน quality ของ pattern ที่พบ, save ถ้า worth keeping

### Why Stop Hook ไม่ใช่ UserPromptSubmit?

- **UserPromptSubmit:** รันทุกข้อความ → กิน latency ทุก turn
- **Stop hook:** รันครั้งเดียวต่อ session → lightweight

---

## Instinct System (v1.2+)

ECC มีระบบที่เรียกว่า **Instincts** — pattern ที่ Claude เก็บไว้พร้อม **confidence score**

### โครงสร้าง

```
~/.claude/instincts/
  global/                # ใช้ทุกโปรเจกต์
    use-typescript-strict.md
  projects/
    project-x/
      stripe-raw-body.md  # local to project X
```

### Format

```markdown
---
name: stripe-raw-body
type: project
confidence: 0.85
sources:
  - 2026-05-16-billing.md
  - 2026-05-20-webhook-fix.md
---

# Stripe Webhook Raw Body Pattern

**Pattern:** Stripe webhook signature ต้องใช้ raw body

**Why:** Express ปกติ parse JSON เป็น object — Stripe verify จาก raw bytes

**Solution:**
\`\`\`ts
app.post('/webhook', 
  bodyParser.raw({type: 'application/json'}),
  handleStripeWebhook
);
\`\`\`

**Evidence:**
- 2026-05-16: ลองแบบ default body parser — fail
- 2026-05-20: ใช้ raw — work
```

### Commands

```
/instinct-status         # ดู instincts ทั้งหมด + confidence
/instinct-export         # export เป็น file
/instinct-import         # import จาก file/URL
/promote                 # ย้ายจาก project → global
/evolve                  # วิเคราะห์ instincts → propose skill
```

---

## Dynamic Context Injection

แทน CLAUDE.md ที่ load ทุก session — **inject เฉพาะ context ที่ session ต้องใช้**

```bash
# Daily dev
alias claude-dev='claude --system-prompt "$(cat ~/.claude/contexts/dev.md)"'

# Working on auth feature
alias claude-auth='claude --system-prompt "$(cat ~/.claude/contexts/auth-feature.md)"'

# Reviewing PR
alias claude-review='claude --system-prompt "$(cat ~/.claude/contexts/review.md)"'
```

ไฟล์ `~/.claude/contexts/auth-feature.md`:

```markdown
# Auth Feature Context

ปัจจุบันทำงานกับ feature: email/password auth + JWT

## Files หลัก
- src/auth/login.ts
- src/auth/register.ts
- src/middleware/auth.ts
- src/types/user.ts

## ที่ค้าง
- Implement password reset flow

## Constraints
- ใช้ argon2id (ไม่ใช่ bcrypt)
- JWT expiry = 1h
- Refresh token rotation
```

→ Session โหลด context นี้พร้อม Claude เลย ไม่ต้อง re-explain

---

## Best Practices

1. **Save session ก่อนปิด terminal** — ทำเป็นนิสัย
2. **Resume แทน start fresh** — ถ้างานต่อเนื่อง
3. **Checkpoint บ่อยๆ** — เมื่อเสร็จ phase ใหญ่
4. **เก็บทั้ง work และ not-work** — ป้องกันวนซ้ำ
5. **ตั้งค่า hooks** — automate persistence
6. **ใช้ /learn-eval** — เก็บ pattern ที่ดี
7. **Promote instinct ดีๆ** — ใช้ข้ามโปรเจกต์

---

## ตัวอย่าง Workflow ทั้งวัน

```
09:00 - เปิด terminal
       $ claude
       → SessionStart hook โหลด session-context.md อัตโนมัติ
       → "อ่าน context จากวานนี้แล้ว ทำอะไรต่อ?"

09:30 - กำลังแก้ bug ที่ค้าง
       → /checkpoint "fixed signature verification bug"
       → ทำงานต่อใน clean context

12:00 - ก่อนพักเที่ยง
       → /save-session "lunch break, billing 80% done"

13:00 - กลับมา
       → /resume-session
       → ทำงานต่อ

17:30 - ก่อนปิดเครื่อง
       → /learn-eval
       → /save-session
       → Stop hook auto-update .claude/session-context.md
       → ปิด terminal
```

วันถัดไป — เปิดมาทันที พร้อมต่องาน

---

## สรุป

- **Session files** = state-of-work ที่ขามวันได้
- **`/save-session`, `/resume-session`** = command พื้นฐาน
- **Hooks** = persistence อัตโนมัติ (SessionStart, Stop, PreCompact)
- **Continuous learning** = สร้าง skill จาก pattern ที่เจอ
- **Instincts** = pattern พร้อม confidence
- **Dynamic prompts** = context เฉพาะกิจ

บทถัดไป — **Parallelization** การรัน Claude หลายตัวพร้อมกันอย่างฉลาด
