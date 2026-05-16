# แก้ปัญหาที่พบบ่อย

รวบรวมปัญหา + วิธีแก้ที่เจอบ่อยที่สุดในการใช้ Claude Code + ECC

---

## Memory & Context Issues

### Context Window Overflow

**อาการ:** "Context too long" errors หรือคำตอบไม่ครบ

**สาเหตุ:**
- อัปโหลดไฟล์ใหญ่
- Conversation history สะสม
- Tool outputs ใหญ่หลายครั้ง

**วิธีแก้:**

```bash
# 1. Clear conversation
/clear

# 2. ตัดไฟล์ใหญ่ก่อนวิเคราะห์
head -n 100 large-file.log > sample.log

# 3. แบ่ง task ให้เล็กลง
# ❌ "Analyze all 50 files"
# ✅ "Analyze files in src/components/ directory"

# 4. Compact context
/compact
```

---

### Memory Persistence Failures

**อาการ:** Agent ลืม context ก่อนหน้า / instinct ไม่โหลด

**สาเหตุ:**
- continuous-learning hooks ปิด
- Observation files เสียหาย
- Project detection fail

**วิธีแก้:**

```bash
# Check observations
ls ~/.claude/homunculus/projects/*/observations.jsonl

# หา project hash ปัจจุบัน
python3 - <<'PY'
import json, os
registry = json.load(open(os.path.expanduser("~/.claude/homunculus/projects.json")))
for pid, meta in registry.items():
    if meta.get("root") == os.getcwd():
        print(pid)
        break
PY

# ดู observations ล่าสุด
tail -20 ~/.claude/homunculus/projects/<hash>/observations.jsonl

# Backup + recreate ไฟล์ที่เสีย
mv ~/.claude/homunculus/projects/<hash>/observations.jsonl \
   ~/.claude/homunculus/projects/<hash>/observations.jsonl.bak.$(date +%Y%m%d)

# Verify hooks
grep -r "observe" ~/.claude/settings.json
```

---

## Agent Harness Failures

### Agent Not Found

**อาการ:** "Agent not loaded" / "Unknown agent"

**สาเหตุ:**
- Plugin ติดตั้งไม่สมบูรณ์
- Path ผิด
- Marketplace vs manual install ไม่ตรง

**วิธีแก้:**

```bash
# Check plugin installation
ls ~/.claude/plugins/cache/

# Verify agent path (marketplace)
ls ~/.claude/plugins/cache/*/agents/

# Manual install agents
ls ~/.claude/agents/

# Reload plugin: Settings → Extensions → Reload
```

---

### Workflow Hangs

**อาการ:** Agent start แต่ไม่จบ

**สาเหตุ:**
- Infinite loop ใน agent logic
- Block รอ user input
- Network timeout

**วิธีแก้:**

```bash
# 1. หา process ที่ค้าง
ps aux | grep claude

# 2. Debug mode
export CLAUDE_DEBUG=1

# 3. Short timeout
export CLAUDE_TIMEOUT=30

# 4. Test network
curl -I https://api.anthropic.com

# 5. Kill ทั้ง process group ถ้าจำเป็น
kill -9 -$(ps -o pgid= -p <pid>)
```

---

### Tool Use Errors

**อาการ:** "Tool execution failed" / permission denied

**สาเหตุ:**
- Missing dependencies (npm, python)
- File permissions
- PATH ผิด

**วิธีแก้:**

```bash
# Check required tools
which node python3 npm git

# Fix permissions on hook scripts
chmod +x ~/.claude/plugins/cache/*/hooks/*.sh
chmod +x ~/.claude/plugins/cache/*/skills/*/hooks/*.sh

# Check PATH
echo $PATH
```

---

## Hook & Workflow Errors

### Hooks Not Firing

**อาการ:** Pre/post hooks ไม่ทำงาน

**สาเหตุ:**
- Hooks ไม่ได้ register ใน settings.json
- Syntax ผิด
- Script ไม่ executable

**วิธีแก้:**

```bash
# Check hooks registered
grep -A 10 '"hooks"' ~/.claude/settings.json

# Verify files
ls -la ~/.claude/plugins/cache/*/hooks/

# Test hook manually
bash ~/.claude/plugins/cache/*/hooks/pre-bash.sh <<< '{"command":"echo test"}'

# Re-enable plugin
# Settings → Extensions → disable + enable
```

---

### Python / Node Version Mismatches

**อาการ:** "python3 not found" / "node: command not found"

**วิธีแก้:**

```bash
# macOS
brew install python3 node

# Ubuntu
sudo apt install python3 nodejs

# Use nvm to manage node
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
nvm install 20
nvm use 20

# Use pyenv to manage python
brew install pyenv
pyenv install 3.12
pyenv global 3.12
```

---

## Installation & Setup

### `claude: command not found`

**วิธีแก้:**

```bash
# Check npm global prefix
npm config get prefix

# Add to PATH (in ~/.zshrc or ~/.bashrc)
export PATH="$(npm config get prefix)/bin:$PATH"

# Re-install
npm uninstall -g @anthropic-ai/claude-code
npm install -g @anthropic-ai/claude-code
```

---

### Permission Denied During Install

**อาการ:** EACCES error ตอน npm install -g

**วิธีแก้ (ใช้ nvm — ไม่ใช่ sudo):**

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash

# Source it
source ~/.zshrc

# Install node via nvm
nvm install 20

# Now npm install global works
npm install -g @anthropic-ai/claude-code
```

> **ห้ามใช้ `sudo npm install -g`** — มันจะทำให้ permission พัง

---

### Skills/Commands ไม่โหลด

**วิธีแก้:**

```bash
# 1. ตรวจไฟล์มีจริง
ls ~/.claude/skills/
ls ~/.claude/commands/

# 2. Restart Claude Code

# 3. Refresh plugins
/plugins
# → reload

# 4. Re-run installer
cd everything-claude-code
./install.sh
```

---

## Performance Issues

### Claude ช้ามาก

**สาเหตุ + วิธีแก้:**

1. **MCP เยอะเกินไป**
   ```
   /mcp
   # disable ที่ไม่ใช้
   ```

2. **Context หนัก**
   ```
   /context-budget
   /compact
   ```

3. **Plugins active เยอะ**
   ```
   /plugins
   # disable ที่ไม่ใช้
   ```

4. **Model ผิด**
   ```
   /model-route
   # ใช้ Sonnet/Haiku สำหรับงานที่ไม่ต้องการ Opus
   ```

---

### Token Cost สูงผิดปกติ

**สาเหตุ:**
- ใช้ Opus กับทุกงาน
- Context window เต็มบ่อย
- MCP/Plugin มากเกินไป
- Skill ที่ inefficient

**วิธีแก้:**

```
/context-budget        # ดูว่าอะไรกิน
/skill-health          # ดู skill ที่ใช้บ่อย/ห่วย
/model-route           # ใช้ model ที่เหมาะ
```

> ดูบท **"Token Optimization"** สำหรับ 10 กลยุทธ์

---

## Common Error Messages

### "Rate limit exceeded"

```bash
# Check usage
# console.anthropic.com → Usage

# วิธีแก้
# 1. ใช้ Pro/Max plan
# 2. รอ reset (ปกติ 1 นาที)
# 3. ลด rate ใน app
```

---

### "Invalid API key"

```bash
# ตรวจ env
echo $ANTHROPIC_API_KEY

# Re-set
export ANTHROPIC_API_KEY="sk-ant-..."

# Re-login OAuth
claude logout
claude
```

---

### "MCP server failed to start"

```bash
# Check MCP config
cat ~/.claude/.mcp.json

# Test manually
npx -y @modelcontextprotocol/server-github

# Common issues:
# - Missing env vars (token, key)
# - npm package not installed
# - Network issue
```

---

### "Permission denied: Read(...)"

ปกติเป็น **deny rule** ใน `permissions.deny`

```bash
# ดู rules
cat ~/.claude/settings.json | jq .permissions

# ถ้าจริงๆ ต้องการให้ Claude อ่าน — แก้ใน settings
# แต่อย่าใจง่ายเปิดทุกอย่าง
```

---

### "Stop hook condition not met"

ใน background job — Stop hook block จนกว่า condition met

ดูบทแต่ละข้อในสารบัญและ continue ทำงาน หรือเรียก `/goal clear` ถ้าเป็น goal ที่ตั้งไว้

---

## Git Issues

### Claude แก้ไฟล์ใน worktree ผิด

**สาเหตุ:** เปิด Claude ใน main repo แต่ตั้งใจให้แก้ใน worktree

**วิธีแก้:**
```bash
# ปิด Claude main
# cd ไป worktree
cd ../feature-branch
claude
```

---

### Worktree Conflict

```bash
# List worktrees
git worktree list

# Remove worktree เก่า
git worktree remove ../old-feature
git branch -d old-feature

# Prune broken refs
git worktree prune
```

---

## Common "Why is Claude doing that?" Issues

### Claude สร้างไฟล์ .md ที่ไม่ได้ขอ

**สาเหตุ:** Default behavior ตอนวางแผน

**วิธีแก้:**
1. ตั้ง hook block:
```json
{ "matcher": "Write && .md$",
  "command": "block-unless-readme" }
```

2. ใส่ใน CLAUDE.md:
```markdown
ห้ามสร้างไฟล์ .md ใหม่ ยกเว้น README/CLAUDE
```

---

### Claude ใช้ emoji ตลอด

**วิธีแก้:**

ใน CLAUDE.md หรือ rules:

```markdown
# Style
- ห้ามใช้ emoji ในทุก output, code, commit message
- ยกเว้นผู้ใช้ขอชัดเจน
```

---

### Claude reads ไฟล์ใหญ่จนเต็ม context

**วิธีแก้:**

```markdown
# CLAUDE.md
- ใช้ Read with offset/limit สำหรับไฟล์ > 500 บรรทัด
- ก่อน Read ไฟล์ใหญ่ — ทำ grep หาบรรทัดที่เกี่ยวข้องก่อน
```

---

## Getting Help

### Built-in Help

```
/help                  # หน้าหลักช่วยเหลือ
/help <command>        # ดูคำสั่งเฉพาะ
```

### Community

- **Discord:** ECC + Claude Code community
- **GitHub Discussions:** [everything-claude-code](https://github.com/affaan-m/everything-claude-code/discussions)
- **GitHub Issues:** ส่งบั๊กไป repo

### Debug Mode

```bash
export CLAUDE_DEBUG=1
claude

# ดู verbose log
tail -f ~/.claude/logs/latest.log
```

### Report a Bug

ที่ [github.com/anthropics/claude-code/issues](https://github.com/anthropics/claude-code/issues)

ใส่:
- Version: `claude --version`
- OS: `uname -a`
- Error message
- Steps to reproduce

---

## Quick Diagnostic Commands

```bash
# Version
claude --version

# Config
claude config

# Plugins
/plugins

# MCP
/mcp

# Hooks
grep -A 20 '"hooks"' ~/.claude/settings.json

# Context usage
/context-budget

# Harness health
/harness-audit

# Test API
curl -I https://api.anthropic.com

# Disk usage
du -sh ~/.claude/
```

---

## Reset to Clean State (Nuclear Option)

ถ้าทุกอย่างพัง:

```bash
# Backup ก่อน
cp -r ~/.claude ~/.claude-backup-$(date +%Y%m%d)

# Reset
rm -rf ~/.claude/plugins/cache/
rm ~/.claude/settings.json
# (Keep agents, commands, skills, rules ที่คุณเขียนเอง)

# Re-install
npm install -g @anthropic-ai/claude-code@latest

# Re-install ECC
cd everything-claude-code
./install.sh
```

---

บทสุดท้าย — **ขั้นถัดไปและทรัพยากร** สำหรับการเรียนรู้ต่อ
