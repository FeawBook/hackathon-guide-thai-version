# Commands — คำสั่ง Slash

**Commands คือ "หน้ากาก" ของ Skills** ที่ผู้ใช้พิมพ์ `/` แล้วเลือกจากเมนู — เป็น UX ที่ค้นเจอง่ายกว่าการรอให้ Claude เลือก skill ให้เอง

---

## Commands vs Skills — แตกต่างยังไง?

### Skills
- โหลดอัตโนมัติเมื่อ Claude อ่าน description แล้วเข้าใจว่าต้องใช้
- **Lazy loaded** — ไม่กิน context จนกว่าจะใช้
- **Subagent ใช้ได้**
- หน่วยที่ยืนยงและต้อง maintain

### Commands
- ผู้ใช้พิมพ์ `/` แล้วเลือกตรงๆ
- **Slash-entry shim** — ปัจจุบันเป็น **legacy layer** ที่ wrap skill อีกที
- Subagent ใช้ไม่ได้ (ใช้ skill ผ่าน command ไม่ได้)
- เหมาะสำหรับ workflow ที่อยากให้เรียกชัดๆ

**สรุป:** Command เป็น **trigger** ที่ผู้ใช้กดเอง — Skill เป็น **logic** ที่อยู่เบื้องหลัง

---

## โครงสร้าง Command

```
~/.claude/commands/
  plan.md
  tdd.md
  code-review.md
  build-fix.md
```

ตัวอย่าง `plan.md`:

```markdown
---
name: plan
description: |
  Restate requirements, assess risks, write step-by-step
  implementation plan — waits for confirm before touching code
---

# /plan

คุณคือ planning agent

## ภารกิจ
1. รีสเตท requirement จากผู้ใช้
2. ระบุ assumptions, risks, edge cases
3. เสนอแผนการ implement เป็น step-by-step
4. **หยุดที่นี่** — รอ confirm ก่อนเริ่ม edit code

## รูปแบบผลลัพธ์

### สิ่งที่เข้าใจ
...

### ความเสี่ยง
- [Risk 1]: ...
- [Risk 2]: ...

### แผน
1. ...
2. ...
3. ...

### คำถามก่อนเริ่ม
- ...
```

---

## 75 Commands ที่มาพร้อม ECC

ECC ติดตั้ง slash commands 75 ตัว แบ่งเป็น 10 กลุ่ม

### Core Workflow

| Command | ทำอะไร |
|--------|--------|
| `/plan` | วางแผนงานก่อนเขียนโค้ด (รอ confirm) |
| `/tdd` | TDD workflow |
| `/code-review` | Code review เต็มรูปแบบ |
| `/build-fix` | Auto-detect ภาษา แล้วแก้ build error |
| `/verify` | Build → lint → test → type-check |
| `/quality-gate` | เช็ค quality gate ของโปรเจกต์ |

### Testing

| Command | ทำอะไร |
|--------|--------|
| `/tdd` | TDD ทั่วไป |
| `/e2e` | สร้าง+รัน Playwright tests |
| `/test-coverage` | รายงาน coverage |
| `/go-test` | TDD สำหรับ Go (table-driven, 80% cov) |
| `/kotlin-test` | TDD สำหรับ Kotlin (Kotest + Kover) |
| `/rust-test` | TDD สำหรับ Rust |
| `/cpp-test` | TDD สำหรับ C++ (GoogleTest + gcov) |

### Code Review เฉพาะภาษา

| Command | สำหรับ |
|--------|--------|
| `/python-review` | Python — PEP 8, type hints, security |
| `/go-review` | Go — idiomatic, concurrency safety |
| `/kotlin-review` | Kotlin — null safety, coroutines |
| `/rust-review` | Rust — ownership, lifetimes, unsafe |
| `/cpp-review` | C++ — memory safety, modern idioms |

### Build Fixers

| Command | ทำอะไร |
|--------|--------|
| `/go-build` | แก้ Go build + go vet |
| `/kotlin-build` | แก้ Kotlin/Gradle compiler |
| `/rust-build` | แก้ Rust borrow checker |
| `/cpp-build` | แก้ CMake + linker |
| `/gradle-build` | สำหรับ Android / KMP |

### Planning & Multi-Agent

| Command | ทำอะไร |
|--------|--------|
| `/plan` | แผนพื้นฐาน |
| `/multi-plan` | Multi-model collaborative planning |
| `/multi-workflow` | Multi-model dev workflow |
| `/multi-backend` | เน้น backend |
| `/multi-frontend` | เน้น frontend |
| `/multi-execute` | Multi-model exec |
| `/orchestrate` | คู่มือ tmux/worktree multi-agent |
| `/devfleet` | Orchestrate parallel Claudes |

### Session Management

| Command | ทำอะไร |
|--------|--------|
| `/save-session` | เซฟ state ไป `~/.claude/session-data/` |
| `/resume-session` | โหลด session ล่าสุด |
| `/sessions` | เรียกดู, ค้น, จัดการ session history |
| `/checkpoint` | ทำ checkpoint ใน session ปัจจุบัน |
| `/aside` | ตอบคำถามข้างเคียงโดยไม่หาย context หลัก |
| `/context-budget` | วิเคราะห์การใช้ context window |

### Learning

| Command | ทำอะไร |
|--------|--------|
| `/learn` | แตก pattern จาก session |
| `/learn-eval` | แตก pattern + self-eval ก่อนเซฟ |
| `/evolve` | วิเคราะห์ instinct → เสนอ skill ใหม่ |
| `/promote` | ย้าย instinct จาก project → global |
| `/instinct-status` | ดู instinct ทั้งหมด + confidence |
| `/instinct-export` | export เป็นไฟล์ |
| `/instinct-import` | import จากไฟล์/URL |
| `/skill-create` | วิเคราะห์ git history → สร้าง skill |
| `/skill-health` | Dashboard สุขภาพ skill |
| `/rules-distill` | สแกน skills → สกัดเป็น rules |

### Refactoring

| Command | ทำอะไร |
|--------|--------|
| `/refactor-clean` | ล้าง dead code, รวม duplicates |
| `/prompt-optimize` | วิเคราะห์ prompt → optimize |

### Loops & Automation

| Command | ทำอะไร |
|--------|--------|
| `/loop-start` | เริ่ม recurring agent loop |
| `/loop-status` | เช็ค loop ที่รัน |
| `/claw` | NanoClaw v2 — REPL พร้อม model routing |

### Project & Infrastructure

| Command | ทำอะไร |
|--------|--------|
| `/projects` | ลิสต์ projects + instinct stats |
| `/harness-audit` | Audit harness configuration |
| `/eval` | รัน evaluation harness |
| `/model-route` | Route task ไป model ที่ถูก |
| `/pm2` | PM2 process manager |
| `/setup-pm` | Configure package manager |

---

## Quick Decision Guide

```
เริ่มฟีเจอร์ใหม่?           → /plan ก่อน, แล้ว /tdd
เพิ่งเขียนโค้ดเสร็จ?         → /code-review
Build เจ๊ง?                  → /build-fix
ต้องการ docs ล่าสุด?         → /docs <library>
Session จะจบแล้ว?            → /save-session หรือ /learn-eval
เริ่มงานวันใหม่?              → /resume-session
Context หนัก?                → /context-budget แล้ว /checkpoint
อยากเก็บความรู้ที่เจอ?         → /learn-eval แล้ว /evolve
งานซ้ำๆ?                     → /loop-start
```

---

## Chained Commands — ต่อคำสั่งเป็นชุด

คุณสามารถ "chain" commands ได้ในประโยคเดียว:

```
/plan implement user auth ; /tdd implement signup ; /code-review
```

→ Claude จะ:
1. วางแผน (รอ confirm)
2. หลัง confirm → ทำ TDD
3. หลัง implement → code review

---

## สร้าง Command ใหม่

```bash
# สร้างไฟล์
cat > ~/.claude/commands/my-cmd.md <<'EOF'
---
name: my-cmd
description: บรรยายว่าคำสั่งนี้ทำอะไร
---

# /my-cmd

คำสั่งให้ Claude...
EOF
```

หรือใช้ `hookify` plugin (อ่านในบท Plugins) เพื่อสร้างแบบ conversational

---

## เคล็ดลับการเขียน Command ที่ดี

1. **Description ชัด** — แสดงในเมนู `/`
2. **Trigger condition** — บอกชัดว่าเมื่อไหร่ควรใช้
3. **Stop point** — สำหรับงาน destructive ต้องมีจุดให้ผู้ใช้ confirm
4. **Output format** — ระบุ structure ของผลลัพธ์ให้ชัด
5. **Reference skill** — ถ้ามี skill ที่ทำซ้ำได้ ให้ command เรียก skill อีกที (DRY)

---

ไปบทถัดไป — เรียนรู้ **Hooks** ระบบที่ทำงานอัตโนมัติโดยไม่ต้องสั่ง
