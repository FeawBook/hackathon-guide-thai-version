# Verification Loops & Evals

> "ถ้าคุณวัดมันไม่ได้ — คุณก็ปรับปรุงมันไม่ได้"

Agent ที่ดี ≠ Agent ที่รัน command เป็น — Agent ที่ดี = **Agent ที่คุณวัด output ได้ และ rely on output ได้**

---

## ปัญหา: เราจะรู้ได้ยังไงว่า Skill/Setup ใช้งานได้?

สถานการณ์: คุณเพิ่งสร้าง skill ใหม่ — ใช้แล้วดูเหมือนได้ผล แต่:
- ดีกว่าไม่ใช้ skill จริงเหรอ?
- ดีในทุกกรณี หรือบางกรณี?
- ดีพอที่จะแชร์กับทีมไหม?

→ ต้องมี **eval** (evaluation)

---

## Benchmark Workflow ที่ง่ายที่สุด

**A/B Test แบบ Claude:**

1. เปิด 2 Claude instances ใน git worktree แยกกัน
2. Instance A: ใช้ skill ที่ทดสอบ
3. Instance B: ไม่ใช้ skill
4. ให้ task เดียวกัน
5. รอเสร็จ — ดู `git diff` ของทั้งสอง
6. เปรียบเทียบ:
   - Token used
   - เวลา
   - Quality ของโค้ด (logic ถูก, style, test coverage)

```bash
# Worktree A: with skill
cd ../app-with-skill
claude
> "implement user profile page"

# Worktree B: without skill
cd ../app-no-skill
claude --skip-skills
> "implement user profile page"

# เปรียบเทียบ
diff <(cd ../app-with-skill && git diff) <(cd ../app-no-skill && git diff)
```

---

## Eval Pattern Types

### 1. Checkpoint-Based Evals

**กำหนด checkpoint ชัดเจน → verify ทุกอันก่อนเดินต่อ**

```
Task: Implement user authentication

Checkpoint 1: Endpoint /register ทำงาน?
  ✓ POST /register returns 201 with valid email/password
  ✓ Email already exists returns 409
  ✓ Invalid email returns 400

Checkpoint 2: Endpoint /login ทำงาน?
  ✓ Valid credentials returns JWT
  ✓ Invalid password returns 401
  ✓ Non-existent user returns 401

Checkpoint 3: Middleware verify JWT?
  ✓ Valid token allows access
  ✓ Expired token returns 401
  ✓ Invalid signature returns 401
```

ไม่ผ่าน checkpoint = ไม่ไป next step

### 2. Continuous Evals

**รันทุก N นาที หรือทุก major change — full test suite + lint**

```bash
# ทุกครั้งที่ Claude แก้ไฟล์ TypeScript
# (ผ่าน PostToolUse hook)
PostToolUse:
  matcher: "Edit && .tsx?$"
  command: |
    tsc --noEmit && npm run lint && npm test
```

ผิด = Claude ต้องแก้ก่อนทำอะไรต่อ

---

## Eval Metrics สำคัญ

### Pass@K vs Pass^K

```
pass@k: At least ONE of k attempts succeeds
        k=1: 70%  k=3: 91%  k=5: 97%

pass^k: ALL k attempts must succeed
        k=1: 70%  k=3: 34%  k=5: 17%
```

**Pass@k:** ใช้เมื่อต้องการให้ "ขออันเดียวก็พอ"
- เขียน function ที่ต้องการ output ที่ถูก
- Generate code variation

**Pass^k:** ใช้เมื่อ "ต้องเชื่อถือได้ทุกครั้ง"
- Test suite ที่ผลิตภัณฑ์
- Critical workflow (auth, billing)
- Anything ที่ user-facing

### กฎ:

> ใช้ **pass@k** เมื่อแค่ต้องการให้ทำงาน
> ใช้ **pass^k** เมื่อ consistency เป็นเรื่องสำคัญ

---

## Grader Types

### 1. Programmatic Grader

ตรวจด้วยโค้ด:

```javascript
function gradeOutput(actual, expected) {
  return {
    correctness: actual === expected,
    typeOk: typeof actual === typeof expected,
    schemaOk: validateSchema(actual)
  };
}
```

ดี: deterministic, repeatable
ไม่ดี: ต้องเขียน grader เอง

### 2. LLM-as-a-Judge

ใช้ Claude อีกตัวประเมิน:

```
ให้ output A กับ output B
ถามว่าตัวไหนตรงกับ criteria มากกว่า:
- Logic ถูกต้อง
- Code style consistent
- ครอบคลุม edge cases
```

ดี: handle subjective criteria
ไม่ดี: bias, ไม่ deterministic 100%

### 3. Test-Based Grader

```
- ผ่าน test suite ที่มี?
- coverage เพิ่ม/ลด?
- new tests pass?
```

ดี: objective + measurable
ใช้กับงาน code โดยตรง

---

## ECC `/eval` Command

```
/eval
```

→ Run evaluation harness — ทดสอบ skills/agents/commands ของคุณ

### Output format

```
✓ skill-tdd: pass@1 = 0.85 (17/20)
✗ skill-refactor: pass@1 = 0.60 (12/20) — quality issues in 8 cases
✓ agent-planner: response quality 4.2/5 (LLM-judge)
```

ใช้ ID
- ดูตัวที่ regress
- ดูตัวที่ low quality
- ตัดสินใจว่า skill ไหนควร evolve

---

## TDD = Built-in Verification

ทำไม TDD ดีกับ Claude Code?

1. **Test ก่อน implementation** = clear spec ที่ Claude อ่านได้
2. **Failing test = checkpoint** = ห้าม implementation pass จนกว่า test pass
3. **Coverage report** = measurable output

### Workflow

```
/tdd implement payment processor
```

Claude:
1. Scaffold interface (no implementation)
2. Write failing tests
3. รัน test → fail confirmed
4. Implement
5. รัน test → pass
6. Refactor
7. Coverage check ≥ 80%

→ Verification เกิดทุก step

---

## Quality Gate

```
/quality-gate
```

ตรวจ:
- ✓ Build pass
- ✓ Lint pass (0 error, < 5 warnings)
- ✓ Type check pass
- ✓ Tests pass
- ✓ Coverage ≥ 80%
- ✓ No security issues (AgentShield)
- ✓ No `console.log` ใน production code
- ✓ ทุก function มี type

ผ่านทั้งหมด = พร้อม merge

---

## Code Review เป็น Eval

`/code-review` เป็น eval pattern แบบ LLM-as-a-judge:

```
/code-review
```

Claude analyzes:
- Logic correctness
- Code style
- Security issues
- Performance
- Test coverage
- Documentation

Output: comments แบบ PR review

> สำหรับ codebase ที่ critical — ทำ `/code-review` ก่อน merge ทุกครั้ง

---

## Harness Audit

```
/harness-audit
```

ตรวจ:
- Tools/skills/agents ที่ติดตั้งครบไหม
- Configuration ถูกต้องไหม
- Hooks ทำงานปกติไหม
- MCP เชื่อมต่อได้ไหม
- Performance (tokens/sec, latency)

→ ใช้เป็น health check ของระบบทั้งหมด

---

## Continuous Learning เป็น Self-Eval

`/learn-eval`:

1. วิเคราะห์ session ปัจจุบัน
2. หา pattern ที่ "ไม่ trivial"
3. **Self-evaluate** ว่า pattern นั้นมีคุณภาพพอที่จะเก็บไหม:
   - มี clear context?
   - มี evidence?
   - reproducible?
   - ครอบคลุม edge cases?
4. ถ้า quality ดี → save เป็น instinct/skill
5. ถ้าไม่ → ทิ้งหรือ flag ว่าต้อง review

→ Avoid noise pollution ใน knowledge base

---

## Best Practices

1. **Define success ก่อนเริ่ม** — ทำเสร็จยังไงรู้?
2. **Automate eval** ผ่าน hooks ที่เหมาะ
3. **เริ่มจาก programmatic grader** ก่อน LLM-as-judge
4. **Pass@k ปกติ, Pass^k สำหรับ critical**
5. **Coverage = 80%+ เป็น minimum** ไม่ใช่ "อยากได้"
6. **ใช้ `/harness-audit` เดือนละครั้ง** — เช็คสุขภาพ
7. **ลบ skill/agent ที่ eval ห่วย** ออกซะ

---

## Anti-Patterns

❌ **เชื่อ output เพราะดู nice** — ต้องมีหลักฐาน

❌ **No automated test → manual click ทุกครั้ง** — ไม่ scalable

❌ **Coverage 100% บังคับ** — บางส่วนไม่จำเป็น (config files, types)

❌ **Eval แค่ครั้งเดียว** — ระบบ + model + skill เปลี่ยน, ต้อง re-eval

---

## เครื่องมือเพิ่มเติม

- **AgentShield** — Security-focused eval (102 rules)
- **`/skill-health`** — Per-skill health dashboard
- **`/instinct-status`** — Instincts confidence + sources
- **`/test-coverage`** — Coverage report

---

## สรุป

- **Eval = ไม่ใช่ optional** สำหรับงาน production
- **Pass@k vs Pass^k** — เลือกตาม criticality
- **3 grader types:** programmatic, LLM-judge, test-based
- **TDD = built-in checkpoint**
- **`/quality-gate`** = comprehensive check
- **Continuous learning ต้องมี self-eval** ป้องกัน noise

บทถัดไป — **Subagent Orchestration** วิธีออกแบบ workflow ที่ใช้หลาย agent ทำงานร่วมกัน
