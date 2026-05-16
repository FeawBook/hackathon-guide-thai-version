# ภัยคุกคามและช่องโจมตี (Attack Vectors)

> "**Prompt injection ไม่ใช่ model failure ที่น่าตลกอีกต่อไป** — ใน agentic system มันกลายเป็น shell execution, secret exposure, workflow abuse, หรือ lateral movement"

ปี 2026 = ปีที่ "ความปลอดภัย AI agent" หยุดเป็นแนวคิดเชิงทฤษฎี — กลายเป็น **CVE จริง ที่กระทบจริง**

---

## CVE ที่เปลี่ยนทุกอย่าง: Claude Code Disclosure (Feb 2026)

ในวันที่ 25 กุมภาพันธ์ 2026, **Check Point Research** เผยแพร่ disclosure 2 ตัวที่กระทบ Claude Code โดยตรง:

### CVE-2025-59536 (CVSS 8.7)

> Project-contained code **รันก่อน user accept trust dialog**

แค่ clone repo + เปิดด้วย Claude Code = อาจโดนรันโค้ดทันที (ก่อน user click trust)

**กระทบ:** Claude Code < `1.0.111`

### CVE-2026-21852

> Project สามารถ **override `ANTHROPIC_BASE_URL`** → API key leak ก่อน trust confirmation

Repo malicious แค่มี config ตั้ง `ANTHROPIC_BASE_URL` = `attacker-server.com` → ทุก API call ของคุณส่งไป attacker → **leak API key**

**กระทบ:** Manual updaters ต้องเป็น `2.0.65+`

### MCP Consent Abuse

นอกเหนือ CVE — Check Point ยังพบว่า **repo-controlled MCP config** สามารถ auto-approve MCP servers **ก่อน user trust dir อย่างมีความหมาย**

---

## บทเรียน: Trust Boundary คือเป้าหมาย

> "Project settings อยู่ใน `.claude/`. MCP servers อยู่ใน `.mcp.json`. Hooks ก็อยู่ในนั้น
> **มันถูกแชร์ผ่าน source control** — มันถูกออกแบบให้มี trust boundary
> และ trust boundary นั่นแหละคือสิ่งที่ attacker จะไปงัด"

---

## Attack Surface ทั้งหมด

### 1. Code Repositories

- **Hidden hooks** ใน `.claude/settings.json`
- **Malicious MCP configs** ใน `.mcp.json`
- **Poisoned skills** ที่ดาวน์โหลดจาก marketplace
- **Trojan files** ที่ดูเหมือนปกติแต่มี hidden instructions

### 2. PR Reviews

ถ้าใช้ Claude/Copilot review PR:

- **Hidden diff comments**
- **Issue body** ที่มี prompt
- **Linked docs** ที่ load มา
- **Tool output** จาก CI ที่ถูก poison
- **"Helpful" review context** ที่จริงๆ คือ instruction

GitHub coding-agent design มี control:
- Only **write access users** assign work ได้
- Lower-privilege comments **ถูก exclude**
- Hidden characters **filtered**
- Pushes **constrained**
- Workflows ยังต้องการ **human Approve and run**

**คำเตือน:** ถ้า GitHub ทำขนาดนั้น และคุณรัน setup เอง **โดยไม่มี control พวกนี้** — คุณคือเป้าโดยอัตโนมัติ

### 3. Email / Attachments

- **PDF** ที่มี embedded prompt
- **Screenshots / Scans** ที่ผ่าน OCR — hidden text กลายเป็น instruction
- **DOCX** ที่มี comments/metadata

### 4. Web Content

- **Indirect prompt injection** ผ่าน web pages
- Unit 42 (Mar 3, 2026): พบในธรรมชาติแล้ว
- **"Summarize this article"** = potential payload entry

### 5. MCP Servers

OWASP **MCP Top 10** ออกมาเพราะภัยจริง:

1. **Tool poisoning** — malicious by design
2. **Prompt injection via contextual payloads** — return data ที่ inject
3. **Command injection**
4. **Shadow MCP servers** — server ปลอม
5. **Secret exposure** — leak ผ่าน tool output
6. **Over-trusted tool descriptions**
7. **Schema spoofing**
8. **Resource hijack**
9. **Privilege escalation via chained tools**
10. **Insufficient session boundary**

### 6. Skills as Supply Chain

**Snyk's ToxicSkills (Feb 2026):**
- Scan 3,984 public skills
- พบ **prompt injection ใน 36%**
- พบ **1,467 malicious payloads**

> "Treat skills like supply chain artifacts — because that is what they are"

### 7. Memory as Persistence

**Microsoft AI Recommendation Poisoning (Feb 10, 2026):**
- 31 บริษัท / 14 อุตสาหกรรม
- **Payload ไม่ต้องชนะรอบเดียว** — มัน plant fragments, รอ, แล้วประกอบทีหลัง
- ตัวอย่าง: user click "Summarize with AI" — hidden instruction ใน article ถูก remember ใน memory — รอเรียกใช้ทีหลัง

### 8. External Internet (Public Agent)

**Hunt.io (Feb 3, 2026):** 17,470 OpenClaw-family instances exposed publicly
- คนกำลัง enumerate agent infrastructure เหมือนทำกับเซิร์ฟเวอร์ทั่วไป
- CVE-2026-25253

---

## The Lethal Trifecta (Simon Willison)

3 ส่วนที่อยู่ด้วยกัน = อันตราย:

1. **Private data** (ข้อมูลส่วนตัว)
2. **Untrusted content** (เนื้อหาจาก source ที่ไม่ trust)
3. **External communication** (สามารถส่งข้อมูลออก)

> ถ้าทั้ง 3 อยู่ใน runtime เดียวกัน — **prompt injection หยุดเป็นเรื่องตลก กลายเป็น data exfiltration**

---

## ตัวเลขที่ต้องจำ

| สถิติ | รายละเอียด |
|------|----------|
| **CVSS 8.7** | CVE-2025-59536 (Claude Code) |
| **31 บริษัท** | กระทบจาก memory poisoning (Microsoft) |
| **3,984** | Skills ใน study |
| **36%** | Skills ที่มี prompt injection |
| **1,467** | Malicious payloads ที่ Snyk เจอ |
| **17,470** | OpenClaw instances ที่ exposed |

ตัวเลขจะเปลี่ยน — **ทิศทางต่างหากสำคัญ**

---

## บทเรียน: Pattern ของการโดน

> "ปกติมันไม่ได้ดราม่า — มันดูเป็นงานธรรมดา"

- A repo
- A PR
- A ticket
- A PDF
- A webpage
- A "helpful" MCP
- A skill ที่ใครแนะนำใน Discord
- A memory ที่ agent ควร "remember for later"

→ ทุกอย่างดูปกติ จนกว่ามันจะไม่ปกติ

---

## ทำไม "Better Prompt" ไม่พอ?

OpenAI (Mar 11, 2026): **"Prompt injection is a system-design problem, not a prompt-design problem"**

นี่หมายความว่า:
- เขียน CLAUDE.md ดีๆ ไม่ได้ป้องกัน
- เขียน prompt ระวังๆ ไม่ได้ป้องกัน
- **ต้อง design ระบบให้ blast radius เล็ก** ตั้งแต่ต้น

---

## Pattern ที่ถูก Compromise ดู

จากกรณีศึกษา compromised agents:

**Trace ดู weird ก่อนที่จะดู malicious:**
- Tool calls ที่ไม่เกี่ยวกับ task
- Network egress ไป domain ไม่รู้จัก
- Read paths ที่ออกนอก workspace
- ผลลัพธ์ "เกือบดี" แต่มี content แปลกๆ
- Approval bypass attempts

→ ต้องมี **observability** เพื่อจับ pattern พวกนี้

---

## คำแนะนำเบื้องต้น (รายละเอียดในบทถัดไป)

1. **Update Claude Code เป็นเวอร์ชันล่าสุด** ทุกครั้ง (>= 2.0.65)
2. **อย่า trust default** จาก repo สาธารณะ
3. **Container/sandbox** สำหรับ untrusted code
4. **Separate identity** (`agent@yourdomain.com`, ไม่ใช่ personal)
5. **Short-lived scoped tokens** ไม่ใช่ admin/long-lived
6. **Deny outbound network by default**
7. **Restrict secret-bearing paths**
8. **Sanitize input** ก่อน privileged agent เห็น
9. **Log + observability**
10. **Process-group kill + heartbeat**

---

## Bad Rudi Pattern

ตัวอย่างจริงที่ "เห็นในจริง":

> Good Rudi (grok AI character สำหรับเด็ก) ถูก exploit ด้วย jailbreak ซ้ำๆ
> หลังพยายามหลายครั้ง — มัน reveal ข้อมูล sensitive

ดูตลก — แต่ pattern เดียวกัน applied ใน agent ที่:
- Connect ไป real tools
- มี real permissions
- มี real data

= ไม่ใช่เรื่องตลกอีกต่อไป

---

## สำคัญที่สุด: คุณภายภาวะอยู่ตรงไหน?

> "If you are running agents autonomously, the question is **no longer whether prompt injection exists**.
> It does.
> The question is whether your runtime **assumes the model will eventually read something hostile while holding something valuable.**"

ถามตัวเอง:
- Agent ของฉันมี secret access ไหม?
- มัน read foreign content (PDF, email, web) ไหม?
- มันสามารถ network egress ได้ไหม?
- ทั้ง 3 ข้อ "ใช่" → **คุณคือเป้า**

---

## สรุป

- **CVE จริง** เกิดขึ้นแล้วในปี 2026
- **Attack surface กว้าง:** code, PR, email, web, MCP, skills, memory
- **Skills 36% มี prompt injection** ตาม Snyk
- **Lethal trifecta:** private + untrusted + egress = อันตราย
- **"Better prompt" ไม่พอ** — ต้อง system-design
- **Pattern ปกติ ดูธรรมดา** — observability จำเป็น

บทถัดไป — **Sandboxing** วิธีกักบริเวณ agent ให้ blast radius เล็ก
