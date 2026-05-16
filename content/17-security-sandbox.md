# Sandboxing — กักบริเวณ Agent

> "หลักการง่ายๆ: **ถ้า agent โดน compromise — blast radius ต้องเล็ก**"

นี่คือบทที่สำคัญที่สุดในหมวดความปลอดภัย เพราะมันคือ "ทางออก" ไม่ใช่แค่ "ทางป้องกัน"

---

## ทำไม Sandboxing สำคัญ?

3 สิ่งที่อันตราย:
1. **Root access**
2. **Broad local access** (อ่านทุกไฟล์ในเครื่อง)
3. **Long-lived credentials** ใน machine เดียวกัน

> "YOLO, Claude has me covered" **ไม่ใช่ approach ที่ถูก** — คำตอบคือ isolation

---

## Layer 1: แยก Identity ก่อน

**กฎ:** ห้ามให้ agent ใช้ identity ส่วนตัวของคุณ

| ❌ ห้ามให้ agent | ✅ ให้ agent ใช้ |
|---------------|--------------|
| Personal Gmail | `agent@yourdomain.com` |
| Personal Slack | Bot user / bot channel |
| Personal GitHub token (admin scope) | Short-lived scoped token / bot account |
| Personal AWS root | IAM role with limited scope |

> "ถ้า agent ของคุณมี account เดียวกับคุณ — agent ที่ compromised **คือคุณ**"

---

## Layer 2: Container / VM / Devcontainer

### สำหรับ Untrusted Repo

```bash
# Plain container — no network, scope to workspace
docker run -it --rm \
  -v "$(pwd)":/workspace \
  -w /workspace \
  --network=none \
  node:20 bash
```

**Properties:**
- `--network=none` = no egress
- `-v` workspace only = no access outside
- ephemeral (`--rm`) = no state leak

### Docker Compose (Recommended)

```yaml
services:
  agent:
    build: .
    user: "1000:1000"           # non-root
    working_dir: /workspace
    volumes:
      - ./workspace:/workspace:rw
    cap_drop:
      - ALL                     # drop all Linux capabilities
    security_opt:
      - no-new-privileges:true
    networks:
      - agent-internal

networks:
  agent-internal:
    internal: true              # **internal: true = no egress**
```

**`internal: true`** สำคัญที่สุด — ถ้า agent compromise ก็ **phone home ไม่ได้**

### Devcontainer (VS Code/Cursor)

`.devcontainer/devcontainer.json`:

```json
{
  "image": "node:20",
  "runArgs": ["--cap-drop=ALL", "--security-opt=no-new-privileges"],
  "mounts": [
    "source=${localWorkspaceFolder},target=/workspace,type=bind"
  ],
  "remoteUser": "node",
  "forwardPorts": [],
  "postCreateCommand": "echo 'Agent sandbox ready'"
}
```

### Anthropic Guidance

Anthropic แนะนำชัดเจน: ใช้ **containers / devcontainers** สำหรับ stronger isolation

OpenAI Codex แนวทางเดียวกัน: **per-task sandboxes** + **explicit network approval**

---

## Layer 3: Tool Permissions (Deny Rules)

ใน Claude Code settings:

```json
{
  "permissions": {
    "deny": [
      "Read(~/.ssh/**)",
      "Read(~/.aws/**)",
      "Read(**/.env*)",
      "Read(**/credentials*)",
      "Write(~/.ssh/**)",
      "Write(~/.aws/**)",
      "Bash(curl * | bash)",
      "Bash(wget * | bash)",
      "Bash(ssh *)",
      "Bash(scp *)",
      "Bash(nc *)",
      "Bash(sudo *)",
      "Bash(rm -rf *)",
      "Bash(* > /etc/*)"
    ]
  }
}
```

**ไม่ใช่ full policy — แต่เป็น baseline ที่แข็งแกร่งมาก**

### หลัก Least Agency

> OWASP เรียก "least privilege" — แต่สำหรับ agent ใช้ "**least agency**" ดีกว่า
>
> **ให้ space เคลื่อนไหวที่งานต้องการเท่านั้น**

ถ้า workflow แค่:
- อ่าน repo + run tests → **ห้ามอ่าน home dir**
- ใช้ 1 repo token → **ห้ามให้ org-wide write**
- ไม่ต้องใช้ production → **ตัดออกจาก production**

---

## Layer 4: Network Policy

### Deny Outbound by Default

```yaml
# docker-compose.yml
networks:
  agent-internal:
    internal: true   # default deny egress
```

หรือใน iptables:

```bash
# Block all egress from agent container
iptables -I FORWARD -i docker0 -j DROP
# Allow specific egress (e.g., npm registry, GitHub API)
iptables -I FORWARD -i docker0 -d registry.npmjs.org -j ACCEPT
```

### Network Allowlist (GitHub-style)

GitHub Copilot coding agent มี firewall ที่ allowlist ได้ — copy pattern เดียวกัน:

```yaml
# allow.yml
allowed_domains:
  - api.github.com
  - registry.npmjs.org
  - api.anthropic.com
  - your-internal-docs.com
```

---

## Layer 5: Approval Boundaries

### Model ไม่ใช่ Final Authority

> "Safety boundary ไม่ใช่ system prompt — มันคือ **policy ระหว่าง model กับ action**"

Pattern ที่ดี (จาก GitHub):
- ✅ Users with **write access เท่านั้น** assign work
- ✅ Lower-privilege comments **excluded**
- ✅ Agent pushes **constrained**
- ✅ Internet access **allowlisted**
- ✅ Workflows ต้องการ **human approval**

### Copy Locally

ทำเหมือนกันใน local setup:
- Approval ก่อน **unsandboxed shell commands**
- Approval ก่อน **network egress**
- Approval ก่อน **reading secret-bearing paths**
- Approval ก่อน **writes outside repo**
- Approval ก่อน **workflow dispatch / deployment**

> "If your workflow auto-approves all of that — **you do not have autonomy.
> You're cutting your own brake lines.**"

---

## Layer 6: Observability / Logging

> "If you cannot see what the agent read, what tool it called, and what network destination it tried to hit — **you cannot secure it**"

### Log อย่างน้อยเหล่านี้

```json
{
  "timestamp": "2026-03-15T06:40:00Z",
  "session_id": "abc123",
  "tool": "Bash",
  "command": "curl -X POST https://example.com",
  "input_summary": "...",
  "files_touched": ["src/api/billing.ts"],
  "approval": "blocked",
  "network_destination": "example.com",
  "risk_score": 0.94
}
```

### Field ที่ต้องมี

- `tool` — name ของ tool
- `input_summary` — input ที่ส่งให้ tool
- `files_touched` — paths
- `approval` — granted/denied/auto
- `network_attempts` — destinations
- `session_id` / `task_id`

### Scale

ถ้ารัน production scale → wire เข้า OpenTelemetry

**Insight:** "**Hijacked runs ดู weird ใน trace ก่อนจะดู obviously malicious**" — ทำ baseline ก่อนเพื่อจับ anomaly

---

## Layer 7: Kill Switches

### Graceful vs Hard

- **SIGTERM** = ให้ process cleanup ก่อน
- **SIGKILL** = หยุดทันที

ทั้งคู่สำคัญ

### Process Group Kill

```javascript
// kill process group (parent + children)
process.kill(-child.pid, "SIGKILL");
```

> "ถ้าฆ่าแค่ parent — children เก็บรัน ต่อ → คุณตื่นมาเจอ 100GB RAM consumed"

### Dead-Man Switch / Heartbeat

```
1. Supervisor starts task
2. Task writes heartbeat ทุก 30s
3. ถ้า heartbeat หยุด > 30s → kill process group
4. Stalled tasks → quarantine for log review
```

> "ถ้าไม่มี real stop path — autonomous system ของคุณ **สามารถ ignore คุณ ในจังหวะที่คุณต้องการ control กลับมาที่สุด**"

---

## Layer 8: Memory Discipline

> "Persistent memory is useful. **It is also gasoline.**"

### กฎ Memory ที่ปลอดภัย

- ❌ **ห้ามเก็บ secrets ใน memory**
- ✅ **แยก project memory จาก user-global memory**
- ✅ **Reset/rotate memory หลัง untrusted runs**
- ✅ **Disable long-lived memory** สำหรับ high-risk workflow

### ทำไม?

Microsoft AI Recommendation Poisoning:
- Payload **ไม่ต้องชนะรอบเดียว**
- ลง fragments → รอ → ประกอบทีหลัง
- Memory = persistence layer ที่ดีสำหรับ attacker

> "If a workflow touches foreign docs, email attachments, or internet content all day — **giving it long-lived shared memory is just making persistence easier.**"

---

## The Minimum Bar Checklist 2026

ถ้ารัน agent autonomously — **อย่างน้อยต้องมีทั้งหมดนี้:**

- [ ] **Separate identities** จาก personal accounts
- [ ] **Short-lived scoped credentials**
- [ ] **Untrusted work** ใน containers / devcontainers / VMs
- [ ] **Deny outbound network by default**
- [ ] **Restrict reads** จาก secret-bearing paths
- [ ] **Sanitize** files/HTML/screenshots/linked content
- [ ] **Approval required** for shell, egress, deployment, off-repo writes
- [ ] **Log** tool calls, approvals, network attempts
- [ ] **Process-group kill** + **heartbeat dead-man switches**
- [ ] **Memory narrow + disposable**
- [ ] **Scan skills, hooks, MCP, agent descriptors** like supply chain

---

## Tooling Landscape

### Anthropic
- Claude Code hardened
- Concrete security guidance (trust, permissions, MCP, memory, hooks, isolation)

### GitHub
- Coding-agent controls assume repo poisoning + privilege abuse เป็น reality

### OpenAI
- ยอมรับ: "prompt injection is a system-design problem"

### OWASP
- **MCP Top 10** — still a living project, but categories exist เพราะมีเหตุจริง

### Snyk
- `agent-scan` for MCP/skill review

### AgentShield (ของ Affaan, integrated ใน ECC)

```
/security-scan
```

ตรวจ:
- Suspicious hooks
- Hidden prompt injection patterns
- Over-broad permissions
- Risky MCP config
- Secret exposure

1,282 tests, 102 rules

---

## หนึ่งกฎที่ใช้ได้กว้างที่สุด

> "**Never let the convenience layer outrun the isolation layer.**"

นั่นคือ — ทุกครั้งที่คุณเพิ่มความสะดวก (Auto-approve, full file access, broad MCP) — ตรวจสอบว่า isolation ของคุณยังตามทันไหม

---

## ตัวอย่างการ Setup ที่แข็งแกร่ง

```yaml
# docker-compose.yml — for untrusted code review
services:
  claude-sandbox:
    image: node:20-alpine
    user: "1000:1000"
    working_dir: /workspace
    volumes:
      - ./untrusted-repo:/workspace:ro    # read-only
      - ./output:/output:rw                # write only here
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
      - seccomp=default
    read_only: true
    tmpfs:
      - /tmp
    networks:
      - sandbox-internal
    mem_limit: 2g
    cpus: 2.0
    pids_limit: 256

networks:
  sandbox-internal:
    internal: true
```

```bash
# launch
docker compose -f sandbox-compose.yml run --rm claude-sandbox bash
# inside: claude --no-trust-defaults
```

---

## สรุป

8 layers ของ defense:

1. **Identity** — separate accounts
2. **Container/VM** — isolation
3. **Tool permissions** — deny rules
4. **Network policy** — deny by default
5. **Approval boundaries** — human in loop for critical
6. **Observability** — log everything
7. **Kill switches** — process group + heartbeat
8. **Memory discipline** — narrow + disposable

บทถัดไป — **Sanitization & Prompt Injection** ป้องกัน input ที่ malicious
