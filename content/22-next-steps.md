# ขั้นถัดไปและทรัพยากร

ยินดีด้วย! คุณเรียนจบหลักสูตร Claude Code ฉบับสมบูรณ์แล้ว

ตอนนี้คุณรู้แล้วทั้ง:
- ปรัชญาเบื้องหลังของ Claude Code + ECC
- 5 ระบบหลัก: Skills, Commands, Hooks, Subagents, Rules & Memory
- การเชื่อมต่อภายนอก: MCP + Plugins
- เทคนิคขั้นสูง: Token optimization, Context persistence, Parallelization, Evals, Orchestration
- ความปลอดภัย: Attack vectors, Sandboxing, Sanitization
- คำสั่งและเทคนิคทั้งหมด

แต่...นี่เพิ่งเป็นจุดเริ่มต้น

---

## ขั้นถัดไป

### 1. ลงมือทำจริง

**สัปดาห์ที่ 1: Setup**
- ติดตั้ง Claude Code + ECC
- เปิด project ที่ทำอยู่
- ตั้ง CLAUDE.md
- ตั้ง deny permissions baseline
- เลือก plugins 4-5 ตัวที่ใช้

**สัปดาห์ที่ 2: ใช้ทุกวัน**
- ใช้ `/plan` ก่อนเริ่ม feature ใหม่ทุกครั้ง
- ใช้ `/tdd` สำหรับ feature ใหม่
- ใช้ `/code-review` ก่อน merge
- ใช้ `/save-session` ก่อนปิด

**สัปดาห์ที่ 3: Optimize**
- รัน `/context-budget` ดูที่กิน token
- เปลี่ยน MCP เป็น CLI ที่ใช้ได้
- ตั้ง hooks ที่ทำซ้ำ
- สร้าง skill จาก pattern ที่เจอ

**สัปดาห์ที่ 4: Advanced**
- ทดลอง `/multi-plan`
- ตั้ง subagent ที่ scope แคบ
- รัน parallel ด้วย git worktree
- รัน `/security-scan`

---

### 2. สร้าง Skill ของตัวเอง

ทุกคนมี pattern เฉพาะตัว — เก็บเป็น skill:

```
/skill-create
```

Claude วิเคราะห์ git history → เสนอ skill ที่ครอบคลุม

---

### 3. Contribute กลับชุมชน

- **Star repo:** [github.com/affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code)
- **PR skills/rules ที่ใช้ได้ดี**
- **Report bug หรือเขียน issue**
- **เขียน blog post แชร์ workflow**

---

## ทรัพยากรเรียนรู้ต่อ

### Official Documentation

- [Claude Code Docs](https://code.claude.com/docs) — official
- [Anthropic Academy](https://anthropic.skilljar.com) — courses
- [Anthropic Engineering Blog](https://www.anthropic.com/engineering) — deep dives

### Specific Topics

#### Plugins / Hooks / Settings
- [Plugins Reference](https://code.claude.com/docs/en/plugins-reference)
- [Hooks Documentation](https://code.claude.com/docs/en/hooks)
- [Checkpointing](https://code.claude.com/docs/en/checkpointing)
- [Interactive Mode](https://code.claude.com/docs/en/interactive-mode)
- [Memory System](https://code.claude.com/docs/en/memory)
- [Subagents](https://code.claude.com/docs/en/sub-agents)
- [MCP Overview](https://code.claude.com/docs/en/mcp-overview)
- [Settings Reference](https://code.claude.com/docs/en/settings)
- [Security Guide](https://code.claude.com/docs/en/security)

#### Evals & Best Practices
- [Anthropic: Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

---

### Affaan Mustafa Resources

- **Twitter:** [@affaanmustafa](https://x.com/affaanmustafa) — daily tips
- **Repos:**
  - [everything-claude-code](https://github.com/affaan-m/everything-claude-code) — main repo
  - [agentshield](https://github.com/affaan-m/agentshield) — security scanner

#### Guides ต้นฉบับ
- [The Shorthand Guide](https://x.com/affaanmustafa/status/2012378465664745795)
- [The Longform Guide](https://x.com/affaanmustafa/status/2014040193557471352)
- [The Security Guide](https://x.com/affaanmustafa/status/2033263813387223421)

---

### Self-Improving Memory Patterns

- **`skills/continuous-learning/`** in ECC repo
- [RLanceMartin: Session Reflection Pattern](https://rlancemartin.github.io/2025/12/01/claude_diary/)

---

### Agent Orchestration

- **claude-flow** — community enterprise platform (54+ specialized agents)
- **system-prompts-and-models-of-ai-tools** — 110k+ stars collection

---

### Security Resources

- [Check Point: Caught in the Hook](https://research.checkpoint.com/2026/rce-and-api-token-exfiltration-through-claude-code-project-files-cve-2025-59536/) — Feb 2026
- [NVD: CVE-2025-59536](https://nvd.nist.gov/vuln/detail/CVE-2025-59536)
- [NVD: CVE-2026-21852](https://nvd.nist.gov/vuln/detail/CVE-2026-21852)
- [Anthropic: Defending against indirect prompt injection](https://www.anthropic.com/news/prompt-injection-defenses)
- [Simon Willison: Prompt Injection Series](https://simonwillison.net/series/prompt-injection/)
- [Unit 42: Fooling AI Agents](https://unit42.paloaltonetworks.com/ai-agent-prompt-injection/) — Mar 2026
- [Microsoft: AI Recommendation Poisoning](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/) — Feb 2026
- [Snyk: ToxicSkills](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/)
- [OpenAI: Designing agents to resist prompt injection](https://openai.com/index/designing-agents-to-resist-prompt-injection/) — Mar 2026
- **OWASP MCP Top 10** (work in progress)

---

### Tools to Try

| Tool | Use |
|------|-----|
| **AgentShield** | Security scan |
| **mgrep** (mixedbread-ai) | Better search |
| **Context7** | Live docs |
| **NanoClaw v2** | Persistent REPL |
| **DevFleet** | Parallel orchestration |
| **claude-flow** | Enterprise patterns |

---

### Communities

- **Claude Code Discord** — official
- **ECC Discussions** — [github.com/affaan-m/everything-claude-code/discussions](https://github.com/affaan-m/everything-claude-code/discussions)
- **r/ClaudeAI** — Reddit
- **HackerNews:** search "Claude Code"

---

## Cheat Sheet สำหรับ Print

### Daily Workflow

```
เริ่มวัน:
  /resume-session (ถ้ามีงานต่อเนื่อง)

เริ่มฟีเจอร์:
  /plan → confirm → /tdd

ระหว่างทำงาน:
  /aside (ถามข้างเคียง)
  /fork (parallel task)
  /checkpoint (เสร็จ phase)

ก่อน merge:
  /verify
  /code-review
  /quality-gate

ก่อนปิด:
  /learn-eval
  /save-session
```

### Token Optimization

```
1. Subagent → Haiku/Sonnet for cheap tasks
2. mgrep > grep
3. Modular code (< 300 LOC/file)
4. 10 MCPs enabled / 80 tools max
5. /compact + /clear strategic
6. --system-prompt injection
7. CLI > MCP for repeated tasks
8. .claude/codemap.md
9. Skills > CLAUDE.md (lazy load)
10. Background tasks for long-running
```

### Security Minimum Bar

```
✓ Update Claude Code >= 2.0.65
✓ Separate identity (agent@yourdomain.com)
✓ Container/devcontainer for untrusted
✓ Deny outbound by default
✓ Restrict secret paths
✓ Sanitize input
✓ Approval for shell/egress/deploy
✓ Log + observability
✓ Process-group kill + heartbeat
✓ Memory narrow + disposable
✓ /security-scan periodically
```

---

## คำส่งท้าย

> "Don't treat configuration like architecture — treat it like fine-tuning."
>
> "Context window is precious."
>
> "Don't overcomplicate."

3 ประโยคนี้สรุปทั้งหลักสูตร — ถ้าจำได้ทั้ง 3 ใช้ได้ดีในชีวิตจริง

---

## ขอบคุณ

หลักสูตรนี้ **แปลและเรียบเรียงจาก** [everything-claude-code](https://github.com/affaan-m/everything-claude-code) โดย **Affaan Mustafa** — Open Source ภายใต้ MIT License

ขอบคุณ Affaan และชุมชน 170+ contributors ที่ทำให้ knowledge นี้เข้าถึงได้ฟรี

ขอบคุณคุณที่อ่านจนจบ — **ตอนนี้ไปลงมือทำ** ดีกว่าครับ

---

## Footer

- Repo ต้นฉบับ: [github.com/affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code)
- AgentShield: [github.com/affaan-m/agentshield](https://github.com/affaan-m/agentshield)
- ผู้เขียนต้นฉบับ: [@affaanmustafa](https://x.com/affaanmustafa)
- License: MIT

---

**End of Course** — ขอให้ ship ดีๆ ครับ
