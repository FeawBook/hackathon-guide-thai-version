# อ้างอิงคำสั่งทั้งหมด

หน้านี้รวบรวม **commands 75 ตัว, agents 60 ตัว, และ skills เด่นๆ** จาก ECC พร้อมคำอธิบายภาษาไทยสั้นๆ

ใช้เป็น cheat sheet — กด `Ctrl/Cmd+F` ค้นเฉพาะที่ต้องการ

---

## Slash Commands ทั้งหมด (จัดตามหมวด)

### Core Workflow

| Command | คำอธิบาย |
|--------|---------|
| `/plan` | วางแผน implement — รอ confirm ก่อนแก้โค้ด |
| `/tdd` | TDD workflow (universal) |
| `/code-review` | Review คุณภาพโค้ด, security, maintainability |
| `/build-fix` | Auto-detect ภาษา → แก้ build error |
| `/verify` | Build → lint → test → type-check |
| `/quality-gate` | ตรวจ quality gate ของโปรเจกต์ |

### Testing

| Command | คำอธิบาย |
|--------|---------|
| `/tdd` | TDD ทุกภาษา |
| `/e2e` | สร้าง+รัน Playwright tests |
| `/test-coverage` | รายงาน coverage + identify gaps |
| `/go-test` | TDD Go (table-driven, 80%) |
| `/kotlin-test` | TDD Kotlin (Kotest + Kover) |
| `/rust-test` | TDD Rust (cargo test) |
| `/cpp-test` | TDD C++ (GoogleTest + gcov) |

### Code Review เฉพาะภาษา

| Command | สำหรับ |
|--------|--------|
| `/python-review` | PEP 8, type hints, security, idiomatic |
| `/go-review` | idiomatic, concurrency, error handling |
| `/kotlin-review` | null safety, coroutines |
| `/rust-review` | ownership, lifetimes, unsafe |
| `/cpp-review` | memory safety, modern idioms |

### Build Fixers

| Command | สำหรับ |
|--------|--------|
| `/go-build` | Go build + go vet |
| `/kotlin-build` | Kotlin/Gradle compiler |
| `/rust-build` | Rust borrow checker |
| `/cpp-build` | CMake + linker |
| `/gradle-build` | Android / KMP |

### Planning & Multi-Agent

| Command | คำอธิบาย |
|--------|---------|
| `/plan` | แผนพื้นฐาน |
| `/multi-plan` | Multi-model collaborative planning |
| `/multi-workflow` | Multi-model dev workflow |
| `/multi-backend` | เน้น backend |
| `/multi-frontend` | เน้น frontend |
| `/multi-execute` | Multi-model exec |
| `/orchestrate` | คู่มือ tmux/worktree orchestration |
| `/devfleet` | Orchestrate parallel Claudes |

### Session Management

| Command | คำอธิบาย |
|--------|---------|
| `/save-session` | เซฟ session state |
| `/resume-session` | โหลด session ล่าสุด |
| `/sessions` | Browse/search session history |
| `/checkpoint` | Checkpoint ปัจจุบัน |
| `/aside` | ตอบคำถามข้างเคียงโดยไม่หาย context |
| `/context-budget` | วิเคราะห์ context usage |

### Learning & Improvement

| Command | คำอธิบาย |
|--------|---------|
| `/learn` | สกัด pattern จาก session |
| `/learn-eval` | สกัด + self-eval ก่อนเซฟ |
| `/evolve` | วิเคราะห์ instinct → propose skill |
| `/promote` | ย้าย instinct project → global |
| `/instinct-status` | ดู instincts ทั้งหมด |
| `/instinct-export` | Export เป็น file |
| `/instinct-import` | Import จาก file/URL |
| `/skill-create` | สร้าง skill จาก git history |
| `/skill-health` | Skill portfolio dashboard |
| `/rules-distill` | สกัด rules จาก skills |

### Refactoring & Cleanup

| Command | คำอธิบาย |
|--------|---------|
| `/refactor-clean` | ลบ dead code, รวม duplicates |
| `/prompt-optimize` | Optimize prompt |

### Docs & Research

| Command | คำอธิบาย |
|--------|---------|
| `/docs` | ดู docs library/API ผ่าน Context7 |
| `/update-docs` | Update project docs |
| `/update-codemaps` | Regenerate codemaps |

### Loops & Automation

| Command | คำอธิบาย |
|--------|---------|
| `/loop-start` | เริ่ม recurring agent loop |
| `/loop-status` | เช็ค status loops |
| `/claw` | NanoClaw v2 REPL |

### Project & Infrastructure

| Command | คำอธิบาย |
|--------|---------|
| `/projects` | ลิสต์ projects + instinct stats |
| `/harness-audit` | Audit harness configuration |
| `/eval` | รัน evaluation harness |
| `/model-route` | Route task ไป model |
| `/pm2` | PM2 process manager |
| `/setup-pm` | Configure package manager |

### Security

| Command | คำอธิบาย |
|--------|---------|
| `/security-scan` | AgentShield scan (1282 tests) |
| `/security-review` | Manual security review |

---

## Subagents สำคัญ

### Planning & Research

| Agent | Model | คำอธิบาย |
|-------|-------|---------|
| `planner` | Opus | วางแผน implementation |
| `architect` | Opus | สถาปัตยกรรมระบบ |
| `Explore` | Haiku | Fast read-only search |
| `general-purpose` | Sonnet | ทั่วไป |

### Coding

| Agent | Model | คำอธิบาย |
|-------|-------|---------|
| `tdd-guide` | Sonnet | TDD workflow |
| `feature-dev` | Sonnet | Implement feature |
| `bug-hunter` | Sonnet | Diagnose + fix bugs |

### Review

| Agent | Model | คำอธิบาย |
|-------|-------|---------|
| `code-reviewer` | Sonnet | Quality review |
| `security-reviewer` | Opus | Vulnerability scan |
| `typescript-reviewer` | Sonnet | TS เฉพาะ |
| `kotlin-reviewer` | Sonnet | Kotlin เฉพาะ |
| `java-reviewer` | Sonnet | Java เฉพาะ |

### Build & Test

| Agent | คำอธิบาย |
|-------|---------|
| `build-error-resolver` | Universal build fix |
| `java-build-resolver` | Java/Maven/Gradle |
| `kotlin-build-resolver` | Kotlin/Gradle |
| `pytorch-build-resolver` | PyTorch |
| `e2e-runner` | Playwright |

### Cleanup & Maintenance

| Agent | คำอธิบาย |
|-------|---------|
| `refactor-cleaner` | Dead code removal |
| `doc-updater` | Sync docs |
| `simplifier` | ลด complexity |

### Operations

| Agent | คำอธิบาย |
|-------|---------|
| `statusline-setup` | Configure status line |
| `claude-code-guide` | คำถามเกี่ยวกับ Claude Code |

---

## Skills เด่นๆ (จาก 230 ตัว)

### Engineering Patterns

| Skill | คำอธิบาย |
|-------|---------|
| `agentic-engineering` | เขียนโค้ดในยุค agent |
| `ai-first-engineering` | สถาปัตยกรรมสำหรับ AI |
| `api-design` | ออกแบบ API ที่ดี |
| `architecture-decision-records` | เขียน ADR |
| `backend-patterns` | Backend patterns |
| `accessibility` | a11y review |

### Language-Specific

| Skill | คำอธิบาย |
|-------|---------|
| `pytorch-patterns` | PyTorch deep learning |
| `nestjs-patterns` | NestJS |
| `android-clean-architecture` | Android clean arch |
| `angular-developer` | Angular |
| `bun-runtime` | Bun.js |
| `cisco-ios-patterns` | Cisco IOS |

### Testing & Quality

| Skill | คำอธิบาย |
|-------|---------|
| `agent-eval` | ประเมิน agent quality |
| `ai-regression-testing` | Regression testing |
| `automation-audit-ops` | Audit automation |
| `simplify` | ลดความซับซ้อน |
| `browser-qa` | Browser QA |

### Operations

| Skill | คำอธิบาย |
|-------|---------|
| `autonomous-agent-harness` | Build agent harness |
| `autonomous-loops` | Long-running loops |
| `canary-watch` | Canary monitoring |
| `benchmark` | Performance benchmark |

### Content & Marketing

| Skill | คำอธิบาย |
|-------|---------|
| `article-writing` | บทความ |
| `brand-voice` | Brand voice |
| `marketing-ideas` | ไอเดียการตลาด |

### Security

| Skill | คำอธิบาย |
|-------|---------|
| `security-scan` | AgentShield scan |
| `security-review` | Manual review |
| `agent-architecture-audit` | Audit agent arch |

### Memory & Persistence

| Skill | คำอธิบาย |
|-------|---------|
| `continuous-learning` | Self-improving |
| `para-memory-files` | PARA method memory |
| `agent-introspection-debugging` | Debug agents |

---

## Hooks Built-in

| Hook Type | เมื่อไหร่ |
|-----------|----------|
| `PreToolUse` | ก่อน tool รัน |
| `PostToolUse` | หลัง tool เสร็จ |
| `UserPromptSubmit` | ผู้ใช้ส่งข้อความ |
| `Stop` | Claude หยุดตอบ |
| `PreCompact` | ก่อน context compaction |
| `SessionStart` | เริ่ม session |
| `Notification` | Permission requests |

---

## Environment Variables

| Variable | ใช้ |
|----------|-----|
| `ANTHROPIC_API_KEY` | API key |
| `ANTHROPIC_BASE_URL` | API endpoint (default: api.anthropic.com) |
| `CLAUDE_DEBUG` | Debug mode |
| `CLAUDE_TIMEOUT` | Timeout (sec) |
| `ECC_HOOK_PROFILE` | `minimal`/`standard`/`strict` |
| `ECC_DISABLED_HOOKS` | comma-separated list |
| `ECC_HOMUNCULUS_DIR` | Memory dir |

---

## Keyboard Shortcuts

| Shortcut | ทำอะไร |
|----------|--------|
| `Ctrl+U` | ลบทั้งบรรทัด |
| `!` | Quick bash command |
| `@` | ค้นไฟล์ |
| `/` | Slash commands |
| `Shift+Enter` | Multi-line |
| `Tab` | Toggle thinking display |
| `Esc Esc` | Interrupt / restore |
| `Cmd+Shift+R` | Command palette (Zed) |
| `Cmd+/` | Toggle comment |

---

## Quick Decision Tree

```
เริ่มฟีเจอร์ใหม่              → /plan + /tdd
เพิ่งเขียนเสร็จ                → /code-review + /verify
Build เจ๊ง                    → /build-fix
Context หนัก                  → /context-budget + /checkpoint
จะปิด session                 → /save-session + /learn-eval
เริ่มวันใหม่                   → /resume-session
ต้องการ docs                  → /docs <lib>
งานซ้ำๆ                       → /loop-start
ตรวจ security                 → /security-scan
ตรวจสุขภาพ system             → /harness-audit
```

---

## File Locations Reference

```
~/.claude/
├── CLAUDE.md              # User global context
├── settings.json          # Global settings + hooks
├── agents/                # User subagents
├── commands/              # Custom slash commands
├── skills/                # User skills
├── rules/                 # User rules (modular)
├── hooks/                 # Hook scripts
├── instincts/             # Learned patterns
├── homunculus/            # Memory store
│   └── projects/<hash>/
│       ├── observations.jsonl
│       └── memory/
├── session-data/          # Saved sessions
├── contexts/              # Dynamic system prompts
└── plugins/cache/         # Installed plugins

./                         # Project root
├── CLAUDE.md              # Project context
├── .claude/
│   ├── settings.json      # Project hooks/MCP
│   ├── agents/            # Project agents
│   ├── skills/            # Project skills
│   ├── rules/             # Project rules
│   ├── session-context.md # Cross-session state
│   └── codemap.md         # Codebase map
└── .mcp.json              # MCP servers (project)
```

---

## ขั้นถัดไป

ดูบท **"เคล็ดลับและทางลัด"** สำหรับ tips ที่ไม่ได้อยู่ใน command list — ส่วน power user
