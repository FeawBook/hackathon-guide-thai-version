# Skills — ทักษะที่ใช้ซ้ำได้

**Skills เป็น surface หลักของ workflow ใน Claude Code ยุคปัจจุบัน**

ลองคิดว่า Skill คือ "ชุดเครื่องมือสำหรับงานเฉพาะ" — ประกอบด้วย prompt, ขั้นตอนการทำงาน, ไฟล์ประกอบ และ codemap ที่ Claude เปิดมาใช้เมื่อต้องการ pattern การทำงานแบบนั้น

---

## ทำไม Skills ถึงสำคัญ?

หลายคนเริ่มจาก Commands ก่อน (เพราะมี slash entry) — แต่จริงๆ ระบบที่ "ทรงพลัง" คือ Skills เพราะ:

| คุณสมบัติ | Commands | Skills |
|---------|----------|--------|
| เรียกแบบ slash | ✅ | ✅ (ผ่าน command shim) |
| Multi-file structure | ❌ | ✅ |
| มี codemap | ❌ | ✅ |
| Subagent ใช้ได้ | ❌ | ✅ |
| Lazy loading | ❌ | ✅ |
| Auto-trigger | ❌ | ✅ (ผ่าน trigger phrases) |

**สรุปสั้นๆ:** ECC ยังมี layer commands/ อยู่ แต่ให้คิดว่าเป็น "ความเข้ากันได้ระหว่างที่ migrate" — **ลอจิกที่ยืนยงควรอยู่ใน Skills**

---

## โครงสร้างของ Skill

### Single-file Skill (แบบง่าย)

```
~/.claude/skills/
  coding-standards.md
  pmx-guidelines.md
```

ไฟล์เดียวจบ — เหมาะกับ pattern เล็กๆ ที่ไม่ต้องมี logic ซับซ้อน

### Multi-file Skill (แบบเต็ม)

```
~/.claude/skills/
  tdd-workflow/
    SKILL.md          # บรรยายว่า skill นี้ทำอะไร
    examples/         # ตัวอย่างที่ Claude อ่านอ้างอิงได้
    templates/        # template ของ test, mock
    references/       # link ไป docs
  security-review/
    SKILL.md
    checklist.md      # checklist ตามขั้นตอน
    cve-database.md   # ฐาน CVE ที่รู้
```

### โครงสร้าง SKILL.md แบบมาตรฐาน

```markdown
---
name: tdd-workflow
description: |
  Workflow Test-Driven Development แบบสากล:
  scaffold interface → write failing test → implement → verify 80%+ coverage
trigger:
  - "เขียน test ก่อน"
  - "/tdd"
  - "TDD"
allowed_tools:
  - Read
  - Edit
  - Bash
---

# TDD Workflow

## ขั้นตอน

1. **เข้าใจ requirement** ก่อน — สรุปออกมาเป็นภาษาคน
2. **Scaffold interface** — เขียน function signature ก่อน (ไม่ใส่ implementation)
3. **Write failing test** — test ที่อ่านง่ายและตรงประเด็น
4. **Run test** — ต้อง fail ก่อน (ถ้า pass แสดงว่า test ไม่ครอบคลุม)
5. **Implement** — เขียนโค้ดให้ test ผ่าน
6. **Refactor** — ปรับให้สะอาด
7. **Verify coverage** ≥ 80%

## กฎ
- ห้ามเขียน implementation ก่อน test
- ห้าม mock ระดับ database (ใช้ test DB จริง)
- ใช้ table-driven tests เมื่อทำได้
```

---

## Trigger Phrases — ทำให้ Skill เปิดอัตโนมัติ

Skill มี `description` ใน frontmatter — ตอน Claude ได้รับ task มันจะอ่านว่า skill ไหน "เข้ากับ" task ที่ทำอยู่ และโหลด skill นั้นเข้ามาเอง

**ตัวอย่าง:**

```yaml
---
name: golang-jira-coder
description: |
  Analyze a Jira story ticket and implement the corresponding Go backend feature
  in the user's project. Use when the user provides a Jira ticket ID, Jira URL,
  or pastes Jira ticket content and asks for Go backend implementation.
---
```

→ พอผู้ใช้พูดว่า "ไปอ่าน JIRA-1234 แล้ว implement ใน Go ให้หน่อย" — skill นี้จะถูกโหลดอัตโนมัติ

> **เคล็ดลับ:** เขียน `description` ให้ละเอียด มี keyword ที่ผู้ใช้น่าจะพิมพ์, examples, และเงื่อนไขใช้/ไม่ใช้

---

## ตัวอย่าง Skills ที่มีใน ECC

จาก 230 skills ที่มี ขอแสดงตัวอย่างเด่นๆ:

### หมวด Engineering Workflow

| Skill | ทำอะไร |
|-------|--------|
| `agentic-engineering` | แนวทางการเขียนโค้ดในยุค agent |
| `ai-first-engineering` | สถาปัตยกรรมที่ออกแบบมาเพื่อ AI |
| `agent-eval` | ประเมินคุณภาพ agent |
| `autonomous-loops` | สร้าง loop ที่รันงานต่อเนื่อง |

### หมวด ภาษาโปรแกรม

| Skill | ทำอะไร |
|-------|--------|
| `pytorch-patterns` | Pattern สำหรับ PyTorch deep learning |
| `nestjs-patterns` | Pattern สำหรับ NestJS |
| `android-clean-architecture` | Clean architecture สำหรับ Android |
| `bun-runtime` | สำหรับ Bun.js |

### หมวด Code Quality

| Skill | ทำอะไร |
|-------|--------|
| `accessibility` | ตรวจ a11y issues |
| `api-design` | ออกแบบ API ที่ดี |
| `architecture-decision-records` | เขียน ADR |
| `simplify` | ลดความซับซ้อนของโค้ด |

### หมวด Security

| Skill | ทำอะไร |
|-------|--------|
| `security-scan` | สแกนด้วย AgentShield (1282 tests, 102 rules) |
| `security-review` | Review แบบ manual checklist |

---

## Codemap — กุญแจสำคัญที่ทำให้ Skill เร็ว

**ปัญหา:** ทุกครั้งที่ Claude ทำงานใหม่ มันต้อง explore โค้ดเบสเพื่อหาว่าไฟล์ที่เกี่ยวข้องอยู่ที่ไหน — เผาผลาญ context มหาศาล

**ทางแก้:** Skill สามารถมี **codemap** — ไฟล์ที่บอก Claude ตั้งแต่ต้นว่า:
- โครงสร้างโฟลเดอร์เป็นยังไง
- ไฟล์ไหนทำหน้าที่อะไร
- จุดเชื่อมหลักอยู่ตรงไหน

```markdown
# Codemap

## โครงสร้าง
- `src/api/` — REST endpoints
  - `users.ts` — CRUD users (ใช้ Drizzle ORM)
  - `auth.ts` — JWT auth, session management
- `src/services/` — Business logic
  - `email.service.ts` — ส่ง email (SendGrid)
  - `billing.service.ts` — Stripe integration
- `src/db/` — Database
  - `schema.ts` — table definitions
  - `migrations/` — Drizzle migrations

## Entry points
- `src/index.ts` — Express app bootstrap
- `src/worker.ts` — Background jobs (BullMQ)
```

---

## วิธีสร้าง Skill ใหม่

### วิธีที่ 1: ใช้ `/skill-create`

```
/skill-create
```

Claude จะวิเคราะห์ git history ล่าสุดของคุณ — เห็น pattern ที่ทำซ้ำ — แล้วเสนอ skill ที่ครอบคลุม

### วิธีที่ 2: สร้างมือ

```bash
mkdir -p ~/.claude/skills/my-skill
cat > ~/.claude/skills/my-skill/SKILL.md <<'EOF'
---
name: my-skill
description: บรรยายสั้นๆ ว่า skill นี้ทำอะไร และต้อง trigger เมื่อไหร่
---

# My Skill

ขั้นตอน...
EOF
```

### วิธีที่ 3: Promote จาก Project-scope → Global

ถ้า skill ที่อยู่ใน `.claude/skills/` (project) ใช้แล้วชอบ:

```
/promote my-skill
```

จะย้ายไป `~/.claude/skills/` ให้ใช้ได้ทุกโปรเจกต์

---

## Skill Health Dashboard

```
/skill-health
```

แสดง dashboard ของ skills ทั้งหมด — เปิด/ปิด, frequency, last used, ฯลฯ ช่วยให้รู้ว่าตัวไหน "ค้างคา"

---

## หลักการเขียน Skill ที่ดี

1. **One skill = one job** — อย่ายัดทุกอย่างใน skill เดียว
2. **Description ต้องชัด** — Claude เลือก skill จาก description
3. **กำหนด `allowed_tools`** — จำกัด tools ที่ skill นี้ใช้ได้
4. **มี examples** — ตัวอย่าง input/output ที่คาดหวัง
5. **อ้าง references** — link ไปที่ docs หรือ codemap
6. **Update เมื่อ pattern เปลี่ยน** — skill เก่าเป็นภาระ ไม่ใช่ทรัพย์สิน

---

## Continuous Learning — Skill ที่สอนตัวเอง

ใน ECC มี skill ที่ชื่อ `continuous-learning` — เป็น meta-skill ที่:
- ใน **Stop hook** (ตอน session จบ)
- จะ "ดู" ว่าใน session นั้น Claude เจอ pattern ใหม่อะไรบ้าง
- ถ้าเจอ pattern ที่ไม่ trivial → **สร้าง skill อัตโนมัติ**

ครั้งถัดไปที่เจอปัญหาคล้ายๆ — skill นี้จะถูกเรียกขึ้นมาให้

จะใช้ก็เพียง:
```
/learn-eval
```

> ดูรายละเอียดเพิ่มในบท **"Context & Memory Persistence"**

---

## สรุป

- **Skills คือพระเอก** — ลอจิกที่ยืนยงควรอยู่ที่นี่
- **Multi-file > Single-file** สำหรับ skill ขนาดกลาง-ใหญ่
- **Description ดี = Auto-trigger ดี**
- **Codemap ช่วยประหยัด context** อย่างมีนัย
- **Skill ที่ดี = One job, clear description, examples, references**

บทถัดไปจะพูดถึง **Commands** ซึ่งเป็น "หน้ากาก slash" ของ skills
