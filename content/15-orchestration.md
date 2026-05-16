# Subagent Orchestration

จากบทก่อนๆ คุณได้เห็น subagents เป็นตัวตน และเห็น parallelism เป็นเทคนิค — บทนี้รวมทั้งสองเข้าด้วยกันเป็น **orchestration pattern** ที่ทรงพลังที่สุด

---

## The Sub-Agent Context Problem

> Subagent มีไว้ประหยัด context — แต่มี **trade-off**

**ปัญหา:** Sub-agent มี **literal query** แต่ขาด **semantic context** ที่ orchestrator มี

### ตัวอย่างปัญหา

User: "ผู้ใช้บ่นว่า login ค้างบ่อย"

Orchestrator คิด: "อาจเป็น session timeout, redis cache issue, หรือ JWT expiry"

→ ส่งไป Sub-agent: "Search session-related code"

Sub-agent: ค้นเจอ 50 ไฟล์ ที่มีคำ "session" → return summary แบบกว้าง

**ผล:** Output ไม่ตรงประเด็น เพราะ sub-agent ไม่รู้ว่า "ผู้ใช้บอกว่ามันค้าง"

---

## Solution: Pass Objective Context

ส่ง task ไป sub-agent ต้องประกอบด้วย:

```
1. เป้าหมาย — เราต้องการอะไร
2. บริบทแวดล้อม — สิ่งที่รู้แล้ว, constraints
3. ขอบเขต — ห้ามทำอะไร
4. รูปแบบผลลัพธ์ — output format ที่อยากได้
```

### Bad prompt

```
"Search session code"
```

### Good prompt

```
Investigate why users experience session timeouts.
Context: production reports started yesterday after deploy.
Known: We use Redis for session store, JWT expiry = 1h, refresh token rotation enabled.

Focus on:
- Recent changes to session/auth code (git log last 48h)
- Redis connection config
- JWT expiry/refresh logic
- Token revocation flow

Report:
- Files involved (paths + line numbers)
- Recent changes that look suspicious
- Theory of root cause (with confidence)
```

→ Sub-agent มี objective พอที่จะ explore อย่างมีจุด

---

## Iterative Retrieval Pattern

แทนเชื่อ output แรก — ออกแบบเป็น loop:

```
1. Orchestrator ส่ง task → subagent
2. Subagent return result
3. Orchestrator EVALUATE:
   - ครอบคลุมไหม?
   - มี evidence?
   - ตรงกับ semantic intent?
4. ถ้าไม่พอ → ส่ง follow-up question
5. Subagent กลับไป investigate → return
6. Loop จนพอ (MAX 3 รอบ)
```

### ทำไมต้องมี max?

ถ้า loop > 3 รอบ — แสดงว่าควร:
- Re-formulate question
- Switch agent type
- Manual investigate เอง

---

## Sequential Phases Pattern

Pattern ที่ Affaan แนะนำมากที่สุด — **separation of concerns ระดับ workflow**:

```
Phase 1: RESEARCH    → Explore agent       → research-summary.md
Phase 2: PLAN        → planner agent       → plan.md
Phase 3: IMPLEMENT   → tdd-guide agent     → code changes
Phase 4: REVIEW      → code-reviewer       → review-comments.md
Phase 5: VERIFY      → build-error-resolver → done or loop back
```

### กฎเหล็ก 5 ข้อ

1. **One clear input, one clear output** ต่อ agent
2. **Output ของ phase = input ของ phase ถัดไป**
3. **ห้ามข้าม phase** (อย่ากระโดดจาก research → implement)
4. **ใช้ `/clear` ระหว่าง agents** — context สะอาด
5. **Store intermediate outputs เป็นไฟล์** — handoff ผ่าน file system

---

## ตัวอย่าง Walk-Through: Implement File Upload + Virus Scan

### Phase 1: RESEARCH

```
ใช้ Explore agent:
> ค้นโค้ดเบสว่ามี file upload ที่มีอยู่แล้วไหม
> ตรวจว่ามี security middleware อะไรบ้าง
> Library ที่ใช้สำหรับ multipart parsing?
> Storage backend ที่ใช้ปัจจุบัน (S3, local, etc.)
```

Output → `research-summary.md`:

```markdown
# File Upload Research

## Existing
- ไม่มี file upload feature
- มี multer installed (ใน package.json) แต่ไม่ใช้

## Storage
- ใช้ AWS S3 (env: AWS_S3_BUCKET)
- credentials via IAM role

## Security middleware
- helmet
- cors
- rate-limit (express-rate-limit)
- ไม่มี virus scanner
```

```
/clear
```

### Phase 2: PLAN

```
ใช้ planner agent:
> อ่าน research-summary.md
> ออกแบบ flow file upload + virus scan
> เลือก library (clamav? cloud service?)
> List ไฟล์ที่ต้องสร้าง/แก้
```

Output → `plan.md`:

```markdown
# Plan: File Upload + Virus Scan

## Flow
1. Client → POST /upload (multipart)
2. multer parse → temp file
3. ClamAV scan
4. If clean → S3 upload
5. If infected → reject + log
6. Return signed URL

## Files
- src/api/upload.ts (new)
- src/services/virus-scan.ts (new, ClamAV wrapper)
- src/services/storage.ts (new, S3 wrapper)
- src/middleware/upload-limits.ts (new)
- tests/upload.test.ts (new)

## Risks
- ClamAV needs to run in container (Docker required)
- ในเฉพาะ dev → use mock scanner
- Add deps: clamscan, @aws-sdk/client-s3
```

```
/clear
```

### Phase 3: IMPLEMENT

```
ใช้ tdd-guide agent:
> อ่าน plan.md
> เริ่มจาก test ก่อน
> Implement ตาม plan
```

Subagent เขียน test → implement → verify

```
/clear
```

### Phase 4: REVIEW

```
ใช้ code-reviewer agent:
> Review changes ที่ git diff main
> Focus: security, error handling, edge cases
```

Output → `review-comments.md`:

```markdown
# Review

## Critical
- L42 src/api/upload.ts: ไม่ได้ check content-length → DoS risk
- L67: AWS upload fail ไม่ได้ rollback temp file

## Major
- L23: file extension check ใช้ extension เท่านั้น (ไม่ใช่ magic bytes)
- ClamAV timeout ไม่ได้ set → hang risk

## Minor
- console.log ใน L89 (production code)
```

### Phase 5: VERIFY + LOOP

```
ใช้ tdd-guide agent อีกครั้ง:
> อ่าน review-comments.md
> แก้ทุก Critical + Major issue
> เพิ่ม test cases ใหม่
> Verify ผ่านทุก quality gate
```

ผ่านแล้ว → done. ไม่ผ่าน → loop กลับ review

---

## Pattern: Parallel Subagent Investigation

ถ้างาน research ใหญ่ — แตกเป็น parallel:

```javascript
// ใน main agent — รัน 4 sub-agent พร้อมกัน
Agent({
  subagent_type: "Explore",
  description: "Find auth-related files",
  prompt: "Search for auth, login, session, JWT files"
})
Agent({
  subagent_type: "Explore",
  description: "Check recent commits",
  prompt: "git log last 48h with file changes — focus on auth"
})
Agent({
  subagent_type: "Explore",
  description: "Find Redis usage",
  prompt: "Search for Redis client usage, connection config"
})
Agent({
  subagent_type: "Explore",
  description: "Find user-related tests",
  prompt: "Find existing user/auth tests + check if any are failing"
})
```

→ ทั้งหมดรันพร้อมกัน — ประหยัดเวลามาก

---

## Foreground vs Background Subagents

### Foreground (default)
- รอผลก่อนทำต่อ
- ใช้เมื่อ output จำเป็นสำหรับ next step

### Background (`run_in_background: true`)
- รัน async — ทำอื่นต่อทันที
- ใช้เมื่อ:
  - งานยาว (test suite, deployment)
  - Independent ไม่ block
  - มี multiple tasks ที่อิสระต่อกัน

```javascript
Agent({
  subagent_type: "general-purpose",
  description: "Run full e2e suite",
  prompt: "Run npm run e2e and report failures",
  run_in_background: true
})
```

---

## Sandboxing: Scope Tools per Agent

จากบท Subagents:

```yaml
---
name: security-reviewer
allowed_tools: [Read, Grep, Glob]
denied_tools: [Edit, Write, Bash]
---
```

→ Security agent **อ่านอย่างเดียว** — ลด attack surface

```yaml
---
name: refactor-cleaner
allowed_tools: [Read, Edit, Bash]
restricted_paths:
  - "!src/**"   # อนุญาตเฉพาะ src/
  - "!tests/**" # อนุญาตเฉพาะ tests/
---
```

→ Refactor agent แก้ได้แค่ใน src/ และ tests/ — ห้ามแตะ config files

---

## Trust but Verify

> "An agent's summary describes what it intended to do, not necessarily what it did."

หลัง subagent เสร็จ — **ตรวจสอบจริงๆ** ก่อนเชื่อ:

```
# Subagent: "ฉันแก้ bug ใน auth.ts แล้ว"

# Verify:
$ git diff src/auth.ts
$ npm test
$ /code-review
```

หาก output ไม่ตรงกับ summary → ส่ง follow-up หรือ redo

---

## Multi-Agent Commands ใน ECC

| Command | ทำอะไร |
|--------|-------|
| `/multi-plan` | Multi-model collaborative planning |
| `/multi-workflow` | Multi-model dev workflow |
| `/multi-backend` | Focus backend |
| `/multi-frontend` | Focus frontend |
| `/multi-execute` | Multi-model exec |
| `/orchestrate` | tmux/worktree guide |
| `/devfleet` | Parallel agents through DevFleet |

### `/multi-plan` example

```
/multi-plan implement payment system
```

→ Multiple Claudes (อาจ Opus + Sonnet) คุยกันเสนอแผน — `/multi-execute` รัน plan ที่ได้

---

## Best Practices

1. **One agent = one job** — เหมือนกับ skill
2. **Sequential phases > everything in one prompt**
3. **ส่ง objective context** ไม่ใช่ literal query
4. **Iterate (max 3 รอบ)** — อย่าเชื่อรอบแรก
5. **Use files as handoff** ระหว่าง phases
6. **Parallel เฉพาะงาน independent**
7. **Verify summary** ก่อนเชื่อ
8. **Scope tools** — least privilege per agent

---

## Anti-Patterns

❌ **Sub-agent ทำหลายอย่างใน 1 call** — split ก่อน

❌ **เชื่อ summary แล้วไปต่อ** — verify ก่อน

❌ **ไม่ใช้ /clear ระหว่าง phases** — context contamination

❌ **Parallel ที่ overlap** — waste + conflict

❌ **Pass แค่ query สั้นๆ** — sub-agent จะ misinterpret

---

## สรุป

- **Sub-agent context problem** — literal query vs semantic context
- **Iterative retrieval** — eval + follow-up, max 3 รอบ
- **Sequential phases** — one input, one output, ห้ามข้าม
- **Parallel** เฉพาะงาน independent
- **Files as handoff** ระหว่าง phases
- **Trust but verify**

จบหมวด **เทคนิคขั้นสูง** — บทถัดไปเข้าหมวด **ความปลอดภัย** ซึ่งเป็นเรื่องเร่งด่วนในปี 2026
