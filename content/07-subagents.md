# Subagents — ผู้ช่วยย่อย

**Subagents คือ Claude ตัวย่อยที่ orchestrator (Claude หลัก) สามารถ "ส่งงาน" ไปให้ทำได้** โดย subagent จะมี context ของตัวเอง, tools ที่จำกัด, และส่ง summary กลับมาเท่านั้น

---

## ปัญหาที่ Subagent มาแก้

จินตนาการสถานการณ์: คุณบอก Claude ว่า "ค้นหาให้หน่อยว่าโค้ดเบสนี้ใช้ React state management อะไรบ้าง"

**ถ้าทำในตัวหลัก:**
- ต้อง grep หลายครั้ง — ลง context เต็มไปด้วย raw output
- ต้องอ่านไฟล์ใหญ่ — context ยิ่งโต
- พอจะทำงานหลัก คุณก็เหลือ context น้อย → context rot

**ถ้า delegate ไปให้ subagent:**
- Subagent ทำงานในเซสชันของตัวเอง
- ผลลัพธ์ที่กลับมา = **สรุปสั้นๆ** (ไม่ใช่ raw grep)
- Context หลัก = สะอาด

---

## โครงสร้าง Subagent

```
~/.claude/agents/
  planner.md
  architect.md
  tdd-guide.md
  code-reviewer.md
  security-reviewer.md
  build-error-resolver.md
  e2e-runner.md
  refactor-cleaner.md
  doc-updater.md
```

### ตัวอย่าง `planner.md`

```markdown
---
name: planner
description: |
  Software architect agent for designing implementation plans.
  Use when you need to plan the implementation strategy for a task.
  Returns step-by-step plans, identifies critical files, and considers
  architectural trade-offs.
model: opus
allowed_tools:
  - Read
  - Grep
  - Glob
denied_tools:
  - Edit
  - Write
  - Bash
---

# Planner Agent

คุณคือ planner — งานคุณคืออ่านโค้ดเบสและออกแบบแผน
ห้ามแก้ไฟล์ ห้ามรัน command

## ผลลัพธ์ที่ต้องการ
1. สรุปสิ่งที่เข้าใจจาก requirement
2. ระบุไฟล์ที่ต้องแก้ (paths + reasoning)
3. ออกแบบ implementation เป็น step-by-step
4. ระบุ risks และ trade-offs
5. ประเมินขนาดงาน (LOC ที่จะแก้, ไฟล์ที่กระทบ)
```

### Frontmatter สำคัญ

- **`model`** — ระบุ model ที่ subagent ใช้ (Haiku/Sonnet/Opus)
- **`allowed_tools`** — tools ที่ subagent ใช้ได้
- **`denied_tools`** — block tools (security boundary)
- **`description`** — Claude หลักใช้ตัวนี้เลือก subagent

---

## 60 Subagents ที่มาพร้อม ECC

หมวดหลักๆ:

### Planning & Architecture
- `planner` — วางแผน
- `architect` — สถาปัตยกรรมระบบ
- `prd-writer` — เขียน PRD
- `adr-writer` — Architecture Decision Records

### Coding
- `tdd-guide` — TDD workflow
- `feature-dev` — implement feature ทั่วไป
- `bug-hunter` — diagnose + fix bugs

### Review
- `code-reviewer` — quality review
- `security-reviewer` — vulnerability scan
- `typescript-reviewer`, `python-review`, `go-review` ฯลฯ — เฉพาะภาษา

### Build & Test
- `build-error-resolver` — แก้ build errors
- `java-build-resolver`, `kotlin-build-resolver` ฯลฯ
- `e2e-runner` — Playwright
- `pytorch-build-resolver` — PyTorch

### Cleanup
- `refactor-cleaner` — dead code removal
- `doc-updater` — sync docs
- `simplifier` — ลดความซับซ้อน

### Operations
- `Explore` — fast read-only search
- `general-purpose` — ทั่วไปไม่ตรงกับใคร
- `code-reviewer` — review
- `statusline-setup` — configure status line

---

## เรียกใช้ Subagent

ใน Claude Code:

```
ใช้ planner agent วางแผน implement user authentication
```

Claude จะ:
1. เลือก subagent ตาม description (`planner`)
2. ส่ง task ให้
3. รอ summary กลับมา
4. ใช้ summary นั้นต่อ

หรือถ้าใช้ผ่าน **Agent tool** ใน script:

```javascript
Agent({
  description: "วางแผน auth feature",
  subagent_type: "planner",
  prompt: "Implement email/password auth with JWT. ..."
})
```

---

## Parallel Subagents — รันพร้อมกัน

ถ้ามีงาน independent หลายงาน รันพร้อมกันได้:

```javascript
// รันใน message เดียว, 3 subagents พร้อมกัน
Agent({ description: "Find auth files", subagent_type: "Explore", prompt: "..." })
Agent({ description: "Find user model", subagent_type: "Explore", prompt: "..." })
Agent({ description: "Find session logic", subagent_type: "Explore", prompt: "..." })
```

ทำงานพร้อมกัน → ประหยัดเวลา 3 เท่า

---

## หลักการเลือก Model สำหรับ Subagent

| Subagent | Model | ทำไม |
|---------|-------|------|
| `Explore` | **Haiku** | search ง่าย เร็ว ถูก |
| `general-purpose` | **Sonnet** | สมดุล |
| `planner`, `architect` | **Opus** | reasoning ลึก |
| `code-reviewer` | **Sonnet** | จับ nuance |
| `security-reviewer` | **Opus** | ห้ามพลาด |
| `tdd-guide` | **Sonnet** | สมดุล |
| `doc-updater` | **Haiku** | structure ง่าย |

---

## The Sub-Agent Context Problem

> **ปัญหาสำคัญ:** Subagent มี **literal context** แต่ขาด **semantic context**

ตัวอย่าง:
- ผู้ใช้ถาม: "ผู้ใช้ login ค้างบ้าง — น่าจะเป็น session issue"
- Orchestrator ส่งไป subagent: "Search session-related code"
- Subagent: ค้นเจอ 50 ไฟล์ที่มีคำว่า session → return summary

**ปัญหา:** Subagent ไม่รู้ว่า "ผู้ใช้บอกว่ามันค้าง" — เลย return ผลแบบกว้างๆ

### Iterative Retrieval Pattern (วิธีแก้)

1. Orchestrator ส่ง task พร้อม **objective context**
2. Subagent return ผล
3. **Orchestrator ประเมิน** ว่าพอหรือยัง
4. ถ้าไม่พอ → ส่ง follow-up: "เน้นเฉพาะ session timeout / expiry logic ดูซิ"
5. Loop จนพอ (max 3 รอบ)

### Pattern ที่ดี

```
ส่งให้ subagent:
- เป้าหมาย (what we're trying to achieve)
- บริบทแวดล้อม (constraints, known issues)
- รูปแบบผลลัพธ์ที่อยากได้
- ขอบเขต (what NOT to do)
```

---

## Orchestrator with Sequential Phases

Pattern ที่ทรงพลังที่สุด:

```
Phase 1: RESEARCH    → Explore agent      → research-summary.md
Phase 2: PLAN        → planner agent      → plan.md
Phase 3: IMPLEMENT   → tdd-guide agent    → code changes
Phase 4: REVIEW      → code-reviewer      → review-comments.md
Phase 5: VERIFY      → build-error-resolver (ถ้า fail) → loop
```

**กฎสำคัญ:**

1. ทุก agent ได้ **1 clear input** → ออก **1 clear output**
2. Output ของ phase ก่อนหน้า = input ของ phase ถัดไป
3. **ห้ามข้าม phase**
4. ใช้ `/clear` ระหว่าง agents
5. เก็บ intermediate outputs เป็นไฟล์

---

## Sandboxing Subagent

ECC แนะนำให้ scope tools ของ subagent ให้แคบ:

```yaml
---
name: security-reviewer
model: opus
allowed_tools:
  - Read       # อ่านไฟล์ได้
  - Grep       # search ได้
  - Glob       # หา file pattern ได้
denied_tools:
  - Edit       # แก้ไม่ได้
  - Write      # เขียนใหม่ไม่ได้
  - Bash       # รัน shell ไม่ได้
---
```

**เหตุผล:**
- Security agent **อ่านเท่านั้น** — ลดความเสี่ยงโดน prompt injection ทำลายโค้ด
- ตามหลัก **least privilege** — agent ทำได้แค่สิ่งที่ต้องทำ ไม่มากกว่านั้น

---

## Best Practices

1. **One subagent = one job** — เหมือนกับ skill, อย่ายัดทุกอย่างไว้ตัวเดียว
2. **Scope tools อย่างเข้มงวด** — Read-only, write-only, ฯลฯ
3. **เลือก model ให้คุ้ม** — Haiku สำหรับงานง่าย
4. **Iterate** — อย่ารับผลแรกมาเชื่อ
5. **ส่ง objective context** — ไม่ใช่แค่ query
6. **เก็บ intermediate outputs** — ไฟล์เป็น handoff ระหว่าง agents

---

## ตัวอย่าง: Workflow แบบ End-to-End

```
ผู้ใช้: "Implement file upload with virus scanning"

[Orchestrator]
  ↓
1. Explore agent: ค้นโค้ด upload เดิม → upload-summary.md
2. planner: ออกแบบ flow + เลือก lib → plan.md
3. tdd-guide: เขียน test ก่อน → tests.ts
4. tdd-guide: implement → upload.ts
5. security-reviewer: scan สำหรับ vulnerabilities → security-report.md
6. code-reviewer: quality review → review.md
7. doc-updater: update README → README.md
8. e2e-runner: รัน Playwright tests → ผ่าน
  ↓
[Orchestrator] รายงานผลให้ผู้ใช้
```

ทั้งหมดนี้ **Claude หลักทำ orchestration เท่านั้น** — context หลักไม่กิน tokens เพิ่มเยอะ

---

บทถัดไป — **Rules & Memory** ระบบที่ทำให้ Claude จำ "กติกา" ของคุณได้
