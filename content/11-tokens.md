# Token Optimization — ประหยัด Token

> "Context window ของคุณมีค่าดั่งทอง — และ token ที่ใช้แต่ละครั้งก็มีค่าจริงๆ"

ในงาน production จริง การประหยัด token = ประหยัดเงิน + ประหยัดเวลา + ลด context rot

---

## ทำไมต้องสน Token?

### 1. ค่าใช้จ่ายจริง

ราคา (อ้างอิงปี 2026):

| Model | Input | Output |
|-------|-------|--------|
| Haiku 4.5 | ~$1/M | ~$5/M |
| Sonnet 4.6 | ~$3/M | ~$15/M |
| Opus 4.7 | ~$15/M | ~$75/M |

→ เริ่มต้นจาก 1M token สำหรับ session หนัก = หลายสิบเหรียญ

### 2. Context Rot

ยิ่ง context เยอะ:
- Claude reasoning ลดลง
- ลืม early instructions
- ลืม edge cases
- พลาด nuances

### 3. Latency

Context 200k = สโลว์กว่า 50k หลายเท่า

---

## กลยุทธ์หลัก 1: Subagent Architecture

**หลัก:** Delegate งานหนักไปให้ subagent ที่ใช้ model ถูกกว่า

### Model Selection Quick Reference

| Task | Model | Why |
|------|-------|-----|
| Exploration/search | **Haiku** | Fast, cheap, good enough |
| Simple edits | **Haiku** | Clear instructions |
| Multi-file implementation | **Sonnet** | Best balance |
| Complex architecture | **Opus** | Deep reasoning |
| PR reviews | **Sonnet** | Catches nuance |
| Security analysis | **Opus** | Can't miss |
| Writing docs | **Haiku** | Simple structure |
| Debugging complex bugs | **Opus** | Hold whole system |

### Default
- **Sonnet** = 90% ของงาน
- **Upgrade เป็น Opus** เมื่อ: attempt แรก fail, งาน span 5+ ไฟล์, architectural decisions, security-critical code

### Downgrade เป็น Haiku
- Search
- Simple file rename
- Doc updates
- Routine refactoring

---

## กลยุทธ์หลัก 2: ใช้ mgrep แทน grep/ripgrep

จาก benchmark ของ Affaan:

> **mgrep + Claude Code ใช้ token น้อยกว่า grep-based workflow ~2x ที่ quality เท่าเดิมหรือดีกว่า**

วิธี install: ดูบท **Plugins**

```bash
# แทน
grep -r "function handleSubmit" .

# ใช้
mgrep "function handleSubmit"
```

---

## กลยุทธ์หลัก 3: Modular Codebase

> **กฎ:** ไฟล์หลัก ควรอยู่ในหลัก **100s lines** ไม่ใช่ **1000s**

ทำไม?
- Claude อ่านไฟล์ทั้งหมด — ไฟล์ใหญ่ = context กิน
- ไฟล์ใหญ่ = function/class คาบเกี่ยวกัน = สับสน
- Refactor 200-line file ง่ายกว่า 2000-line file หลายเท่า

### Anti-patterns

❌ `App.tsx` 3000 บรรทัด
❌ `api.ts` รวมทุก endpoint
❌ `utils.ts` รวมทุก helper

### Best practices

✅ File per concern (max 300 lines)
✅ Folder per feature
✅ Co-locate test กับ source

---

## กลยุทธ์หลัก 4: Lazy MCP / Plugin Loading

> เปิด MCP/plugin เฉพาะที่ใช้ — ไม่ใช่เปิดหมด

ดูบท **MCP** สำหรับกฎ "10 enabled, 80 tools max"

---

## กลยุทธ์หลัก 5: Strategic Context Clearing

### Default plan mode

ใน Claude Code ปัจจุบัน plan mode มี option **clear context หลังแผนเสร็จ** — ใช้เลย

### Manual /compact

```
/compact
```

→ Summarize conversation, ลบ raw data, เก็บ key decisions

> เพราะ default auto-compact อาจไม่เลือกอะไรที่ดีพอ ให้ปิด auto แล้ว compact เองในจังหวะที่เหมาะ

### `/clear` ระหว่าง Subagent Phases

```
Phase 1: Research → save to file
/clear
Phase 2: Plan → save to file
/clear
Phase 3: Implement
```

→ Output ของ phase ก่อนหน้าเป็น **input ของ phase ถัดไป** (จากไฟล์) ไม่ใช่ context

---

## กลยุทธ์หลัก 6: Dynamic System Prompt Injection

แทนที่จะใส่ทุก rules ใน CLAUDE.md ที่โหลดทุกครั้ง:

```bash
# Lightweight mode (เริ่ม session, ยังไม่รู้ต้องทำอะไร)
claude

# Coding mode (พร้อม rules ทั้งหมด)
alias claude-dev='claude --system-prompt "$(cat ~/.claude/contexts/dev.md)"'

# Review mode (เฉพาะ review rules)
alias claude-review='claude --system-prompt "$(cat ~/.claude/contexts/review.md)"'
```

ผลลัพธ์:
- โหลดเฉพาะ context ที่ session ต้องใช้
- ประหยัด 5-10k tokens ต่อ session

---

## กลยุทธ์หลัก 7: ใช้ CLI แทน MCP

ดูบท **MCP** — ใช้ `gh`, `supabase`, `vercel` CLI ผ่าน `/command` แทน MCP

ผลลัพธ์:
- MCP server description ไม่ load (ประหยัด context)
- ยัง access service เดียวกันได้

---

## กลยุทธ์หลัก 8: Codemap

แทนให้ Claude **explore โค้ดเบสตอน start** ทุกครั้ง — สร้าง codemap ที่บอกโครงสร้างไว้แล้ว

```markdown
# .claude/codemap.md

## โครงสร้าง
- src/api/ — REST endpoints
  - users.ts (Drizzle ORM)
  - auth.ts (JWT)
- src/services/ — business logic
- src/db/ — DB schema

## Entry points
- src/index.ts — Express bootstrap
- src/worker.ts — background jobs

## Key abstractions
- BaseService (src/services/base.ts) — DI container
- ApiError (src/lib/errors.ts) — standard error
```

→ Claude อ่าน codemap → รู้โครงสร้างทันที — ไม่ต้อง grep หาเอง

---

## กลยุทธ์หลัก 9: ใช้ Skills แทน Re-explain

ทุกครั้งที่คุณต้องบอก Claude สิ่งเดิมๆ (เช่น "test ด้วย Vitest", "ใช้ Zod validation") — เปลี่ยนเป็น **skill** หรือ **rule**

Skill โหลดเมื่อจำเป็น = ประหยัด context กว่าใส่ใน CLAUDE.md

---

## กลยุทธ์หลัก 10: Background Tasks

สำหรับงานที่ใช้เวลานาน (เช่น running test suite, deploying) ใช้ `run_in_background`:

```
รัน npm test ใน background แล้วบอกฉันเมื่อเสร็จ
```

→ Claude ไม่ต้อง wait — ทำอื่นต่อ — context ไม่บวมจาก streaming output

---

## วัดผล: /context-budget

```
/context-budget
```

แสดง:
- Context ใช้ไปกี่ % แล้ว
- ส่วนไหนกิน token เยอะที่สุด (ไฟล์ใหญ่? tool descriptions? message history?)
- แนะนำว่าควร optimize อย่างไร

---

## ตัวอย่างการลดต้นทุนใน production

จาก case study ใน ECC:

**ก่อน optimization:**
- 200k context หมดใน 2 ชั่วโมง
- ใช้ Opus ทุกอย่าง → $50/วัน

**หลัง:**
- Subagent architecture (Haiku for search, Sonnet for code, Opus only critical)
- mgrep แทน grep
- 10 MCP → 4 MCP enabled
- Codemap แทน explore
- Modular code (max 300 LOC/file)

**ผล:**
- Context หมดที่ 6 ชั่วโมง (3x)
- ต้นทุน $12/วัน (4x cheaper)
- Output quality เท่าหรือดีกว่า

---

## Checklist ก่อนเริ่ม Session

- [ ] เลือก model ที่เหมาะ (`/model-route`)
- [ ] ปิด MCP ที่ไม่ใช้ (`/mcp`)
- [ ] ปิด plugins ที่ไม่ใช้ (`/plugins`)
- [ ] โหลด codemap (`.claude/codemap.md`)
- [ ] ใช้ system-prompt context ที่เหมาะกับ task
- [ ] Ready? → `claude`

---

## สรุป

10 กลยุทธ์ประหยัด token:

<div class="card-grid">
  <div class="card"><h4>1. Subagent Architecture</h4><p>Delegate ไป Haiku/Sonnet</p></div>
  <div class="card"><h4>2. mgrep > grep</h4><p>50% token reduction</p></div>
  <div class="card"><h4>3. Modular Code</h4><p>< 300 LOC/file</p></div>
  <div class="card"><h4>4. Lazy MCP</h4><p>10 enabled, 80 tools max</p></div>
  <div class="card"><h4>5. Context Clearing</h4><p>/compact, /clear</p></div>
  <div class="card"><h4>6. Dynamic Prompts</h4><p>--system-prompt injection</p></div>
  <div class="card"><h4>7. CLI > MCP</h4><p>gh, supabase CLI</p></div>
  <div class="card"><h4>8. Codemap</h4><p>Skip exploration</p></div>
  <div class="card"><h4>9. Skills > CLAUDE.md</h4><p>Lazy loaded rules</p></div>
  <div class="card"><h4>10. Background Tasks</h4><p>Don't wait inline</p></div>
</div>

บทถัดไป — **Context & Memory Persistence** เทคนิคที่ทำให้ Claude จำได้ข้ามวันทำงาน
