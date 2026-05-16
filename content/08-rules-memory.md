# Rules & Memory — กฎและความจำ

**Rules คือสิ่งที่ Claude ต้องทำ "เสมอ"** — ไม่ใช่แค่ถ้าผู้ใช้ขอ
**Memory คือสิ่งที่ Claude "จำได้" ข้าม session**

ทั้งสองอย่างเป็นรากฐานของการทำให้ Claude ทำงานเข้ากับสไตล์คุณโดยไม่ต้องบอกซ้ำทุกครั้ง

---

## Rules — สองวิธีจัดการ

### วิธีที่ 1: Single CLAUDE.md

ใส่ทุกอย่างในไฟล์เดียว — เหมาะกับ project เล็กหรือเริ่มต้น

#### Project scope: `./CLAUDE.md`

```markdown
# Project X

ระบบ E-commerce, Next.js 15 + Supabase + Stripe

## Commands ที่ใช้บ่อย
- `npm run dev`
- `npm test`
- `npm run lint`

## กติกา
- TypeScript strict mode เสมอ
- ห้าม commit console.log
- ทุก API ต้องมี Zod validation
- ทุก component ต้องมี test
- ห้าม emoji ในโค้ด
- ห้ามใช้ purple ใน UI
```

#### User scope: `~/.claude/CLAUDE.md`

```markdown
# User Preferences

- เขียน TypeScript ในสไตล์ functional
- ชอบ Tailwind > styled-components
- Test ด้วย Vitest > Jest
- Commit message: conventional commits
- ห้าม emoji ในทุก output ที่ไม่ได้ขอ
```

---

### วิธีที่ 2: Rules Folder

ใส่เป็นไฟล์ย่อยตาม concern — เหมาะกับ project ขนาดกลาง-ใหญ่

```
~/.claude/rules/         # user scope
  security.md
  coding-style.md
  testing.md
  git-workflow.md
  agents.md
  performance.md
  hooks.md

# หรือ
./rules/                # project scope
  security.md
  ...
```

#### ตัวอย่าง `security.md`

```markdown
# Security Rules

## Inputs
- ทุก user input ต้อง validate
- ใช้ Zod (TypeScript) / Pydantic (Python)
- ห้าม trust headers จาก client

## Secrets
- ห้าม hardcode API key
- ใช้ env vars
- ห้าม commit `.env`

## Database
- Parameterized queries เสมอ (ไม่ raw SQL string concat)
- Row Level Security (RLS) ใน Supabase
- ห้าม `SELECT *` ใน production code

## Auth
- ใช้ JWT พร้อม expiry ≤ 1h
- Refresh token rotation
- Rate limit ทุก auth endpoint
```

#### ตัวอย่าง `testing.md`

```markdown
# Testing Rules

## Approach
- TDD: test ก่อน implementation
- Coverage ≥ 80%
- ห้าม mock database ใน integration test (ใช้ test DB)

## Style
- Vitest + Testing Library
- Table-driven tests สำหรับ Go
- E2E ด้วย Playwright ใน critical paths

## Anti-patterns
- ห้าม test implementation details
- ห้าม shared state ระหว่าง tests
- ห้าม snapshot tests สำหรับ logic
```

#### ตัวอย่าง `agents.md` — เมื่อไหร่ให้ delegate

```markdown
# Subagent Delegation Rules

## ใช้ Explore agent เมื่อ
- ต้อง search > 3 queries
- หาไฟล์ที่ไม่รู้ path
- Survey codebase กว้างๆ

## ใช้ planner agent เมื่อ
- งาน > 3 ไฟล์
- มี architectural decision

## ใช้ code-reviewer เมื่อ
- เสร็จ PR แล้วต้องการ second opinion

## ห้าม delegate เมื่อ
- รู้ path ของไฟล์อยู่แล้ว → ใช้ Read โดยตรง
- งานเล็กๆ ที่ทำเอง ใน turn เดียวเสร็จ
- เป็นแค่คำถามที่ตอบจาก context ปัจจุบันได้
```

---

## Multi-Language Rules (v1.4.0+)

ECC แยก rules ตามภาษา:

```
rules/
  common/         # ใช้ทุกภาษา
    security.md
    git-workflow.md
  typescript/
    style.md
    testing.md
  python/
    pep8.md
    testing.md
  golang/
    idiomatic.md
    error-handling.md
  java/
    spring-boot.md
  kotlin/
    null-safety.md
  rust/
    ownership.md
  cpp/
    memory-safety.md
```

ตอน install เลือก install เฉพาะภาษาที่ใช้

---

## Memory System ภายใน Claude Code (Built-in)

นอกจาก Rules ที่เป็น static แล้ว Claude Code ยังมีระบบ **Memory** ที่เป็น dynamic

### Auto-Memory ใน ECC

ในไฟล์ `~/.claude/projects/<project>/memory/`:

```
memory/
  MEMORY.md           # index file
  user_role.md        # ข้อมูลผู้ใช้
  feedback_*.md       # corrections ที่ผู้ใช้เคยให้
  project_*.md        # บริบทโปรเจกต์
  reference_*.md      # ลิงก์ระบบภายนอก
```

### ประเภทของ memory

#### 1. **User** — ใครคือผู้ใช้
> "ผู้ใช้คือ data scientist กำลังโฟกัส observability"
> "เขียน Go มา 10 ปี แต่ React ครั้งแรก"

#### 2. **Feedback** — ผู้ใช้เคย correct อะไร
> "ห้าม mock database ใน integration tests
> **Why:** ปีที่แล้ว mocked tests pass แต่ production migration fail
> **How to apply:** ทุก integration test ต้องใช้ DB จริง"

#### 3. **Project** — บริบทเฉพาะของงาน
> "Auth middleware ถูก rewrite เพราะ legal compliance ไม่ใช่ tech debt"

#### 4. **Reference** — ที่อยู่ของข้อมูลภายนอก
> "Pipeline bugs ติดตามใน Linear project 'INGEST'"

### Memory Format

```markdown
---
name: user-role
description: ข้อมูลพื้นฐานของผู้ใช้
metadata:
  type: user
---

User เป็น senior data scientist
- ทำงานโฟกัสที่ observability และ logging
- คุ้นเคยกับ Python + SQL
- React frontend = ไม่ค่อยคุ้น
- ชอบ explanation แบบ short และมี code example
```

---

## CLAUDE.md vs Rules vs Memory — ใช้ตัวไหนเมื่อไหร่?

| ใช้ | สิ่งที่... |
|----|----------|
| **CLAUDE.md** | กฎที่ฝังลึก, commands ที่ใช้บ่อย, architecture overview ของโปรเจกต์ |
| **Rules folder** | กฎเฉพาะหมวด (security, testing) ที่ใช้ข้ามโปรเจกต์ |
| **Memory** | ข้อมูลที่ Claude **ค้นพบ**ระหว่างทำงาน — ไม่ใช่กฎที่เซ็ตล่วงหน้า |

---

## Dynamic System Prompt Injection (Advanced)

แทนที่จะใส่ทุกอย่างใน CLAUDE.md ที่โหลดทุก session — ใช้ CLI flag inject context เฉพาะกิจ:

```bash
# Daily dev
alias claude-dev='claude --system-prompt "$(cat ~/.claude/contexts/dev.md)"'

# PR review mode
alias claude-review='claude --system-prompt "$(cat ~/.claude/contexts/review.md)"'

# Research mode
alias claude-research='claude --system-prompt "$(cat ~/.claude/contexts/research.md)"'
```

> **System prompt** มี authority สูงกว่า user message สูงกว่า tool result — ใช้สำหรับกฎที่ critical จริงๆ

---

## ตัวอย่างกฎดีๆ จากชีวิตจริง

1. **ห้าม emoji ในโค้ด** (ยกเว้นที่ผู้ใช้ขอ)
2. **ห้ามใช้ purple hues ใน frontend**
3. **Test ก่อน deploy เสมอ**
4. **Modular code > mega-files** (ไฟล์ละ < 300 บรรทัด)
5. **ห้าม commit console.log**
6. **Conventional commit format**: `feat:`, `fix:`, `refactor:`
7. **PR title < 70 ตัวอักษร**
8. **No `--no-verify` ใน git commit** (ยกเว้น user ขอชัด)
9. **ห้าม `--force` push ไป main**
10. **ห้าม `rm -rf` โดยไม่ confirm**

---

## เคล็ดลับเขียน Rules ที่ดี

1. **เขียนเป็น "ทำ" หรือ "ห้าม"** ชัดเจน ไม่ใช่ "ควร"/"พยายาม"
2. **ระบุ Why** — ทำไมต้องทำ (จะได้ตัดสิน edge case ได้)
3. **ระบุ How to apply** — ใช้เมื่อไหร่/ที่ไหน
4. **ตัวอย่างชัด** — ทั้งของถูกและของผิด
5. **อย่ามี rule เยอะเกิน** — กฎที่ไม่มีใครเคารพคือ noise

---

## Anti-Patterns

❌ **ใส่ทุกอย่างใน CLAUDE.md** — มันจะโหลดทุก session กิน context

❌ **เขียน "ควร"** — Claude จะตีความ ไม่ทำตามเสมอ

❌ **ห้ามไม่ระบุ exception** — ทำให้ใช้งานยากในงานพิเศษ

❌ **Update rule ไม่ทันโค้ดเปลี่ยน** — rule เก่า = หลอกตา

---

## สรุป

- **CLAUDE.md** = บริบทหลักของโปรเจกต์
- **Rules folder** = กฎเฉพาะหมวด
- **Memory** = ข้อเท็จจริงที่ Claude เก็บระหว่างทำงาน
- **Dynamic injection** = สำหรับ workflow เฉพาะกิจ
- **กฎดี = ชัด, มี why, มี how to apply, มี example**

จบหมวด "แกนหลัก 5 ระบบ" — บทถัดไปเข้าหมวด **การเชื่อมต่อภายนอก** เริ่มจาก **MCP**
