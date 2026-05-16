# Parallelization — รัน Claude คู่ขนาน

> "ทำให้ได้มากที่สุดด้วย parallelization ที่ **น้อยที่สุดที่จำเป็น**"

นี่คือ mantra ของ Affaan — ก่อนจะเรียนวิธีรันหลาย Claude พร้อมกัน ขอให้จำคำนี้ไว้

---

## เมื่อไหร่ควร Parallel?

✅ **ควร parallel เมื่อ:**
- มีคำถามที่ตอบจาก context อื่นได้ (ไม่ต้องรู้งานหลัก)
- งาน scope ไม่ overlap กับ context หลัก
- ต้อง research งานนอกหรือ docs
- งานหนัก context (search, scrape) ที่ไม่อยากให้ pollute main

❌ **ไม่ควร parallel เมื่อ:**
- งานเดียวกันแค่อยากให้เร็วขึ้น (จะสับสน)
- ทำงานในไฟล์เดียวกัน (จะ conflict)
- ยังไม่มี clear scope สำหรับแต่ละ instance

---

## วิธีที่ 1: `/fork` — Fork ใน Claude เดียว

```
/fork
```

ใน Claude Code → fork conversation เป็น branch ใหม่ → ทำงานใน branch นั้น → กลับมา main ได้

### Use case ที่ดี

**Pattern:** Main = coding, Fork = ถามคำถาม

```
[Main thread]                    [Fork]
implement user auth             ─┐
  ...                            │  /fork
                                 ▼
                          "Postgres index จะ slow ไหม?"
                                 │
                              (Claude ตอบ + suggest ใช้ GIN index)
                                 │
                          ปิด fork
[Main thread] ◄─────────────────┘
ใช้ insight จาก fork ใน implementation
```

ข้อดี: ไม่กิน context หลักด้วยการถาม-ตอบที่ไม่เกี่ยวกับ implementation

---

## วิธีที่ 2: Git Worktrees — Multiple Claudes, No Conflict

### ปัญหา

ถ้ารัน Claude 2 ตัวใน working dir เดียว — แก้ไฟล์เดียวกัน — git พัง

### ทางแก้: Worktree

```bash
# main repo: ~/projects/myapp (main branch)
cd ~/projects/myapp

# สร้าง worktree ใหม่
git worktree add ../myapp-feature-a feature-a
git worktree add ../myapp-feature-b feature-b
git worktree add ../myapp-refactor refactor-branch

# ตอนนี้มี 3 dir แยกกัน แต่ใช้ .git เดียวกัน
ls ../
# myapp/             (main)
# myapp-feature-a/   (feature-a branch)
# myapp-feature-b/   (feature-b branch)
# myapp-refactor/    (refactor branch)
```

### รัน Claude ในแต่ละ worktree

```bash
# Terminal 1
cd ~/projects/myapp-feature-a
claude

# Terminal 2
cd ~/projects/myapp-feature-b
claude

# Terminal 3
cd ~/projects/myapp-refactor
claude
```

ทุกตัวทำงาน parallel — ไม่ conflict — แต่ละ Claude มี branch ของตัวเอง

### Clean up

```bash
# เสร็จงาน แล้ว merge แล้ว
git worktree remove ../myapp-feature-a
git branch -d feature-a
```

---

## วิธีที่ 3: tmux Session — Long-running Tasks

### Use case

- รัน test ที่ใช้เวลานาน
- watch logs
- รัน build ที่ heavy

### Setup

```bash
# สร้าง session ใหม่
tmux new -s dev

# ใน session: รัน Claude
claude

# Claude รันคำสั่งที่ใช้เวลานาน เช่น
# npm run e2e

# Detach: Ctrl+B then D
# กลับเข้าใหม่ทีหลัง
tmux attach -t dev
```

### ECC tmux Reminder Hook

จำได้บท Hooks — มี hook ที่เตือนให้ใช้ tmux:

```bash
if [ -z "$TMUX" ]; then
  echo '[Hook] แนะนำให้ใช้ tmux สำหรับ session persistence' >&2
fi
```

→ ถ้า Claude จะรัน `npm`/`yarn`/`pytest` แต่ไม่ได้อยู่ใน tmux — มี warning

---

## วิธีที่ 4: Background Tasks (built-in)

ถ้ารัน Claude Code ในโหมด autonomous — ใช้ `run_in_background`:

```
รัน npm run build ใน background แล้วบอกฉันเมื่อเสร็จ
```

Claude:
1. รัน build ไป
2. ตอบ "OK รันใน background แล้ว"
3. ทำงานอื่นต่อ
4. เมื่อ build เสร็จ → Claude แจ้งผล

ดี:
- ไม่ block ทำงานอื่น
- ไม่กิน context ด้วย streaming output
- เหมาะกับ long-running tasks

---

## The Cascade Method

เมื่อต้องรัน Claudes หลายตัว — Affaan แนะนำ pattern "**Cascade**":

```
[Tab 1: oldest task]   [Tab 2]   [Tab 3: newest task]
```

**กฎ:**
1. เปิด task ใหม่ใน tab ทางขวา
2. กวาดทำจาก ซ้าย → ขวา (เก่าสุด → ใหม่สุด)
3. **โฟกัสไม่เกิน 3-4 task** ใน window เดียวกัน

ทำไม:
- เก่าสุด = ใกล้ deadline หรือมี context สดที่สุด
- ใหม่สุด = อาจยังไม่ต้องทำเร็ว
- มากกว่า 4 = ลืม, สับสน, ไม่ผลิตภาพ

---

## Two-Instance Kickoff Pattern (Affaan's Favorite)

สำหรับเริ่ม project ใหม่:

### Instance 1: Scaffolding Agent

- Lay down scaffold + groundwork
- สร้าง project structure
- Set up configs (CLAUDE.md, rules, agents)

### Instance 2: Deep Research Agent

- Connect to web search + docs
- สร้าง detailed PRD
- สร้าง mermaid architecture diagrams
- Compile references

→ 2 instances ทำงานคู่ขนาน — Instance 1 เริ่มเขียนโครงไว้, Instance 2 รวมข้อมูล PRD

จากนั้น merge ผลลัพธ์ Instance 2 → Instance 1

---

## ระวัง: เมื่อ Boris บอกว่า "5 + 5"

มี advice ที่ดูเท่ๆ ในชุมชน — Boris (Anthropic) เคยพูดถึง "รัน 5 Claudes ใน local + 5 upstream"

**Affaan ไม่แนะนำ** ตามอย่างมั่ว:

> "การเพิ่ม terminal ควรเกิดจากความ**จำเป็นจริงๆ** — ไม่ใช่ตั้งจำนวน arbitrary"

ผู้เริ่มต้นมักทำพลาด:
- เปิด 5 Claudes → สับสน, ไม่รู้ตัวไหนทำอะไร
- บั๊กที่ instance หนึ่งเกิด → อีกตัวไม่รู้
- Merge conflict
- Context สับสน

**ระดับ parallelization ที่แนะนำตามประสบการณ์:**

| ระดับ | Setup | เมื่อไหร่ |
|-------|------|---------|
| มือใหม่ | 1 instance | เรียนรู้ Claude Code |
| ใช้คล่อง | 2 instances (code + Q&A) | งาน solo daily |
| โปร | 3-4 instances + worktree | งานใหญ่ที่มี feature parallel |
| Power user | 5+ instances + tmux + cascade | งาน sprint heavy |

---

## /devfleet — Orchestrate Parallel Claudes

ECC มี command พิเศษ:

```
/devfleet
```

→ Guide สำหรับ orchestrate parallel Claude Code agents

ครอบคลุม:
- Setup tmux + worktrees ในคำสั่งเดียว
- จัด task ให้แต่ละ instance
- Sync ผลลัพธ์กลับมา main

---

## ตัวอย่าง: Implementing 3 Features Parallel

### Setup

```bash
# จาก main repo
git worktree add ../app-auth feature/auth
git worktree add ../app-billing feature/billing
git worktree add ../app-notifications feature/notifications

# Terminal 1: Auth
cd ../app-auth
claude
> /plan implement email/password auth
> /tdd

# Terminal 2: Billing
cd ../app-billing
claude
> /plan integrate Stripe Checkout
> /tdd

# Terminal 3: Notifications
cd ../app-notifications
claude
> /plan implement email notifications
> /tdd
```

### Merge ทีหลัง

```bash
cd ~/projects/myapp  # main worktree
git merge feature/auth
git merge feature/billing
git merge feature/notifications
```

---

## เคล็ดลับการ Naming

ใช้ `/rename <name>` ตั้งชื่อ chat:

```
/rename auth-feature
/rename billing-integration
/rename notifications-mvp
```

→ ใน sidebar เห็นชื่อชัด ไม่หลงทาง

---

## Anti-Patterns

❌ **เปิด 10 Claudes แล้วแยก task ไม่ออก** → จัดการไม่ได้

❌ **งานคู่ขนานในไฟล์เดียวกัน** → conflict

❌ **ไม่ใช้ worktree** สำหรับ parallel coding → git พัง

❌ **fork มากเกินไป** → ลืมว่า fork ไหนทำอะไร

❌ **Run Claudes ที่ไม่ scoped ชัด** → ทำซ้ำกัน

---

## Best Practices

1. **Scope ชัดก่อนเริ่ม** — ทุก instance ต้องรู้ขอบเขตของตัวเอง
2. **ใช้ worktree เสมอ** เมื่อ parallel coding
3. **/rename** chats ทุกตัว
4. **Cascade method** — left to right, oldest to newest
5. **ไม่เกิน 3-4 active** — เกินจากนั้นไม่ productive
6. **Minimum viable parallelism** — เพิ่มเมื่อจำเป็นเท่านั้น
7. **Merge บ่อยๆ** — ไม่ทิ้งงานค้างใน worktree เกินวัน

---

## สรุป

วิธี parallel มี 4 หลัก:

1. **`/fork`** — fork conversation ภายใน Claude เดียว
2. **Git worktree** — parallel coding, no conflict
3. **tmux** — long-running tasks
4. **Background tasks** — async non-blocking

หลัก mantra: **"Minimum viable parallelism"**

บทถัดไป — **Verification Loops & Evals** วิธีวัดผลคุณภาพและทำให้ Claude ทำงานเรียบร้อยจริงๆ
