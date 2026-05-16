# เคล็ดลับและทางลัด

รวบรวม tips & tricks ที่ใช้แล้วเปลี่ยน workflow ของ Claude Code ได้จริง — แยกเป็นหมวด

---

## Keyboard Shortcuts (ทุกคนต้องรู้)

| Shortcut | ทำอะไร |
|----------|--------|
| `Ctrl+U` | ลบทั้งบรรทัดทันที (เร็วกว่ากด backspace รัวๆ) |
| `!` | Quick bash command — พิมพ์ `!ls -la` รันเลย |
| `@` | ค้นและ insert file path |
| `/` | เริ่ม slash command |
| `Shift+Enter` | ขึ้นบรรทัดใหม่โดยไม่ submit |
| `Tab` | Toggle thinking display |
| `Esc Esc` | Interrupt Claude / restore code |
| `Cmd+/` (Zed) | Toggle comment |
| `Cmd+Shift+R` (Zed) | Open command palette |

---

## Parallel Workflows

### `/fork`

```
/fork
```

→ Fork conversation ไป branch ใหม่ — ทำงานที่ overlap น้อยกับ context หลักได้

**Use case:** Main = coding, fork = ถามคำถามที่ไม่อยากกิน main context

### Git Worktrees

```bash
git worktree add ../feature-branch feature-branch
cd ../feature-branch
claude
```

→ รัน Claude หลายตัวบน branch ต่างกัน — ไม่ conflict

---

## tmux สำหรับ Long-Running Commands

```bash
# สร้าง session
tmux new -s dev

# ใน session
claude
# รัน command ที่ใช้เวลานาน

# Detach: Ctrl+B then D
# Attach กลับ
tmux attach -t dev
```

> Stream + watch logs/bash ที่ Claude รัน — ไม่หายเมื่อปิด terminal

---

## mgrep > grep

`mgrep` (จาก @mixedbread-ai):
- เร็วกว่า
- Token-efficient กว่า (~50% reduction)
- มี local + web search ในเครื่องมือเดียว

```bash
# Local search
mgrep "function handleSubmit"

# Web search
mgrep --web "Next.js 15 app router changes"
```

ติดตั้ง:
```bash
claude plugin marketplace add https://github.com/mixedbread-ai/mgrep
```

---

## Useful Commands ที่อาจไม่รู้

| Command | คำอธิบาย |
|--------|---------|
| `/rewind` | กลับไป state ก่อนหน้า |
| `/statusline` | Customize status line |
| `/checkpoints` | File-level undo points |
| `/compact` | Manual context compaction |
| `/rename <name>` | ตั้งชื่อ chat (เห็นใน sidebar) |
| `/clear` | ล้าง context |
| `/init` | สร้าง CLAUDE.md |
| `/aside` | ถามข้างเคียงไม่หาย context |

---

## GitHub Actions Integration

```yaml
# .github/workflows/claude-review.yml
name: Claude Review
on: pull_request

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: anthropic/claude-code-action@v1
        with:
          api-key: ${{ secrets.ANTHROPIC_API_KEY }}
          command: /code-review
```

→ Claude review PR อัตโนมัติ

---

## Sandboxing for Risky Operations

```bash
# Claude in sandbox mode
claude --sandbox

# หรือใน container
docker run -it --rm \
  -v "$(pwd)":/workspace --network=none \
  node:20 claude
```

> ใช้กับ repo ที่ไม่ trust หรือ workflow ที่ risky

---

## Editor Integration

### Zed (Recommended by Affaan)

- เขียนด้วย Rust → เร็วมาก
- Agent Panel: ดู file changes real-time
- Cmd+Shift+R: command palette
- Vim mode

**Ctrl+G** — เปิดไฟล์ที่ Claude กำลังทำงาน

### VSCode / Cursor

- ใช้ `\ide` เพื่อ sync กับ editor (LSP)
- หรือใช้ extension ที่ integrate กับ UI

### Editor-Agnostic Tips

1. **Split screen**: terminal + editor
2. **Auto-save ON**: ให้ file reads ของ Claude เป็นปัจจุบัน
3. **Git integration**: review ก่อน commit
4. **File watchers**: auto-reload changed files

---

## Status Line Customization

```
/statusline
```

แสดงข้อมูล:
- User, directory
- Git branch + dirty indicator
- Context remaining %
- Model ใช้อยู่
- Time
- TODO count

ตัวอย่าง:
```
affoon:~ ctx:65% Opus 4.5 19:52
▌▌ plan mode on (shift+tab to cycle)
```

ดูเพิ่ม: **ccstatusline** (community project)

---

## Voice Transcription

พูดให้ Claude ฟัง (เร็วกว่าพิมพ์มาก):

- **macOS:** superwhisper, MacWhisper
- **Windows:** Win+H (built-in)
- **Linux:** voice2json

> "แม้มี transcription mistake — Claude เข้าใจ intent"

---

## Terminal Aliases ที่ใช้บ่อย

```bash
# ใน ~/.zshrc or ~/.bashrc
alias c='claude'
alias cd-='claude --system-prompt "$(cat ~/.claude/contexts/dev.md)"'
alias cr='claude --system-prompt "$(cat ~/.claude/contexts/review.md)"'

# Quick navigation
alias q='cd ~/Desktop/projects'
alias gb='cd ~/Desktop/projects/$(ls ~/Desktop/projects | fzf)'

# Git aliases
alias gst='git status'
alias gd='git diff'
alias glog='git log --oneline -20'
```

---

## Context Window Tricks

### ตรวจสอบ Context Usage

```
/context-budget
```

→ ดูว่าอะไรกิน token เยอะที่สุด

### Strategic Compacting

```bash
# Disable auto-compact
# Manual compact ที่จุดเหมาะสม
/compact
```

> **Tip:** Compact หลังเสร็จ phase ใหญ่ ก่อนเริ่ม phase ถัดไป

### Clear vs Compact vs Checkpoint

| Command | ทำอะไร | เมื่อไหร่ |
|--------|--------|---------|
| `/compact` | สรุป conversation, keep key | Context เริ่มหนัก |
| `/clear` | ล้างทั้งหมด | เริ่ม task ใหม่จริงๆ |
| `/checkpoint` | Save state + clear | เสร็จ phase ใหญ่ |

---

## Pro Tips

### 1. ใช้ `--system-prompt` แทนใส่ทุกอย่างใน CLAUDE.md

```bash
alias claude-dev='claude --system-prompt "$(cat ~/.claude/contexts/dev.md)"'
```

→ Inject context เฉพาะกิจ ไม่กิน context เปล่าๆ

### 2. CLI > MCP ในงานซ้ำ

แทน enable GitHub MCP ตลอด — ทำ command:

```bash
# ~/.claude/commands/gh-pr.md
gh pr create --title "$1" --body-file -
```

ใช้ context น้อยกว่า ใช้งานเหมือนกัน

### 3. Background Tasks

```
รัน test suite ใน background แล้วบอกฉันเมื่อเสร็จ
```

→ ไม่ block ทำงานอื่น ไม่กิน context ด้วย streaming output

### 4. Codemap ก่อน Start

```markdown
# .claude/codemap.md
- src/api/    — REST endpoints
- src/services/ — business logic
- src/db/     — DB schema
```

→ Claude ไม่ต้อง explore ทุกครั้ง

### 5. ใช้ Skill มากกว่า Repeat Instructions

ถ้าบอก Claude สิ่งเดิม 3 ครั้ง → สร้าง skill หรือ rule

### 6. Subagent สำหรับ Heavy Search

```
ใช้ Explore agent ค้นหาทุกที่ที่มีคำว่า "deprecated"
```

→ Sub-agent context เผาผลาญแทน main

### 7. `/learn-eval` ก่อนปิด Session

→ Claude สกัด pattern ที่เจอเข้า memory อัตโนมัติ

### 8. `/checkpoint` หลังเสร็จ Milestone

```
/checkpoint "auth feature complete, starting billing"
```

→ Clean context, new phase

---

## Power User Patterns

### Pattern: Two-Instance Kickoff (Affaan's)

```
Terminal 1 (Scaffolding):
  - Setup project structure
  - Create CLAUDE.md, rules, agents

Terminal 2 (Deep Research):
  - Web search docs
  - Create PRD
  - Architecture diagrams
```

→ Parallel ทำงานเริ่ม project

### Pattern: Cascade

```
Tab 1: oldest task (working on it)
Tab 2: next task
Tab 3: newest task
```

→ Sweep left-to-right, max 3-4 tabs

### Pattern: Phase Pipeline

```
research → save .md → /clear
plan → save .md → /clear
implement → /clear
review → /clear
verify
```

→ Each phase clean context

### Pattern: Aside for Questions

```
ทำงาน implement อยู่...
/aside "explain นั้น"  → ตอบโดยไม่หาย context
ทำงานต่อ
```

---

## Custom Hooks ที่นิยม

### Auto-format

```json
"PostToolUse": [
  { "matcher": "Edit && .(ts|tsx|js|jsx)$",
    "command": "prettier --write" }
]
```

### Type Check After Edit

```json
{ "matcher": "Edit && .tsx?$",
  "command": "tsc --noEmit" }
```

### Block `.md` Creation

```json
{ "matcher": "Write && .md$",
  "command": "block-unless-readme" }
```

### tmux Reminder

```json
{ "matcher": "npm|pnpm|yarn|cargo|pytest",
  "command": "tmux-reminder" }
```

### Console.log Warning

```json
{ "matcher": "Edit",
  "command": "warn-console-log" }
```

---

## Affaan's Setup (Reference)

จากคู่มือยาว:

### Plugins (ทั้งหมด ~14, enable แค่ 4-5)

```
ralph-wiggum         # Loop automation
frontend-patterns
commit-commands
security-guidance
pr-review-toolkit
typescript-lsp
hookify
code-simplifier
feature-dev
explanatory-output-style
code-review
context7
pyright-lsp
mgrep
```

### Rules Structure

```
~/.claude/rules/
  security.md
  coding-style.md
  testing.md
  git-workflow.md
  agents.md
  patterns.md
  performance.md
  hooks.md
```

### Subagents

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

---

## ห้าม (Anti-patterns ที่พบบ่อย)

❌ Enable MCP/plugins ทั้งหมด ตลอดเวลา
❌ ใช้ Opus กับงานง่าย (ค่าใช้จ่ายไหลทะลัก)
❌ ลืม `/save-session` ก่อนปิด terminal
❌ ใส่ rules ทั้งหมดใน CLAUDE.md (กิน context ทุก session)
❌ Run 10 Claudes โดยไม่มี clear scope ต่อตัว
❌ ใช้ `--dangerously-skip-permissions` แบบ default
❌ Trust skill/plugin จากที่ไม่รู้จัก
❌ ไม่มี deny permissions baseline
❌ Hardcode secret ในไฟล์ที่ Claude อ่านได้
❌ ไม่ update Claude Code (security risk)

---

## 5 Takeaways ของ Affaan

1. **Don't overcomplicate** — treat config like fine-tuning, ไม่ใช่ architecture
2. **Context window is precious** — disable MCP/plugins ที่ไม่ใช้
3. **Parallel execution** — fork conversations, git worktrees
4. **Automate the repetitive** — hooks สำหรับ format, lint, reminder
5. **Scope your subagents** — limited tools = focused execution

บทถัดไป — **แก้ปัญหาที่พบบ่อย** สำหรับเวลาที่อะไรพัง
