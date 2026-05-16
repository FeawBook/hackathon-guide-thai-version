# ภาพรวม Claude Code และ Everything Claude Code (ECC)

ยินดีต้อนรับสู่คู่มือเรียนรู้ Claude Code ฉบับสมบูรณ์ภาษาไทย — แปลและเรียบเรียงจาก [everything-claude-code](https://github.com/affaan-m/everything-claude-code) โครงการ Open Source ที่ชนะ Anthropic x Forum Ventures Hackathon โดย **Affaan Mustafa**

> **เคล็ดลับ:** ใช้แถบค้นหามุมขวาบนเพื่อค้นหาคำในบทเรียนทั้งหมด และสลับธีมสว่าง/มืดด้วยปุ่ม 🌙/☀️

---

## Claude Code คืออะไร?

**Claude Code** คือ Command Line Interface (CLI) อย่างเป็นทางการของ Anthropic สำหรับให้ Claude — โมเดล AI ระดับล่าสุดของ Anthropic — เข้ามาช่วยเขียนโค้ด แก้บั๊ก และทำงาน Software Engineering แบบ Agentic นั่นคือ Claude สามารถ:

- **อ่านและแก้ไขไฟล์** ในโปรเจกต์ของคุณโดยตรง
- **รันคำสั่ง Shell** เช่น git, npm, pytest
- **ค้นหาในโค้ดเบส** ด้วย grep หรือ find
- **เรียกใช้เครื่องมือภายนอก** ผ่าน MCP (Model Context Protocol)
- **ทำงานเป็น Agent อัตโนมัติ** วางแผน → ลงมือ → ตรวจสอบ → แก้ไข

Claude Code ใช้ได้ทั้งใน Terminal, แอปบนเดสก์ท็อป (Mac/Windows), เว็บแอป (claude.ai/code) และส่วนขยายของ IDE (VS Code, JetBrains)

---

## Everything Claude Code (ECC) คืออะไร?

ECC ไม่ใช่ Claude Code เอง แต่เป็น **"ระบบเสริมประสิทธิภาพ"** ของ Claude Code — ชุดของ Skills, Hooks, Agents, Commands, Rules และ MCP Configs ที่ถูก "บ่มเพาะ" จากการใช้งานจริงทุกวันต่อเนื่อง 10+ เดือนของผู้เขียน เพื่อให้ Agent ทำงานได้:

- **ประหยัด Token** มากขึ้น 30–50%
- **จดจำบริบทข้ามเซสชัน** ได้
- **เรียนรู้ต่อเนื่อง** (Continuous Learning) จากการใช้งานในแต่ละครั้ง
- **ทำงานคู่ขนาน** หลายตัวพร้อมกันได้อย่างปลอดภัย
- **ตรวจสอบโค้ดและความปลอดภัย** อัตโนมัติ

ECC ทำงานได้กับหลายระบบ Agent ไม่ใช่แค่ Claude Code — รวมถึง **Codex**, **Cursor**, **OpenCode**, **Gemini**, **GitHub Copilot** และอื่นๆ

---

## ตัวเลขจากชุมชน

> **182K+ stars** | **28K+ forks** | **170+ contributors** | **12+ language ecosystems**

โดยเฉพาะอย่างยิ่ง ECC v2.0 ปัจจุบันมี:

| สิ่งที่มี | จำนวน |
|----------|------|
| **Agents** (ผู้ช่วย AI เฉพาะทาง) | 60 |
| **Skills** (ทักษะที่ใช้ซ้ำได้) | 230 |
| **Commands** (คำสั่ง Slash) | 75 |
| **รองรับภาษาโปรแกรม** | 12 ecosystem |

---

## คุณจะได้เรียนรู้อะไรในคู่มือนี้?

หลักสูตรนี้แบ่งเป็น **6 หมวด, 22 บทเรียน** ครอบคลุมเนื้อหาตั้งแต่พื้นฐานจนถึงเทคนิคขั้นสูง:

<div class="card-grid">
  <div class="card">
    <h4>1. เริ่มต้น</h4>
    <p>ติดตั้ง, ปรัชญาเบื้องหลัง, แนวคิดหลัก</p>
  </div>
  <div class="card">
    <h4>2. แกนหลัก 5 ระบบ</h4>
    <p>Skills, Commands, Hooks, Subagents, Rules & Memory</p>
  </div>
  <div class="card">
    <h4>3. การเชื่อมต่อภายนอก</h4>
    <p>MCP servers และระบบ Plugin</p>
  </div>
  <div class="card">
    <h4>4. ขั้นสูง</h4>
    <p>Token Optimization, Parallelization, Evals</p>
  </div>
  <div class="card">
    <h4>5. ความปลอดภัย</h4>
    <p>Attack vectors, Sandboxing, Prompt Injection</p>
  </div>
  <div class="card">
    <h4>6. อ้างอิง</h4>
    <p>คำสั่งทั้งหมด, เคล็ดลับ, แก้ปัญหา</p>
  </div>
</div>

---

## เหมาะกับใคร?

- **โปรแกรมเมอร์** ที่ต้องการรีดประสิทธิภาพ Claude Code ออกมาสูงสุด
- **DevOps / Platform Engineer** ที่ต้องการสร้าง Agent Harness แบบจริงจัง
- **นักวิจัย AI** ที่อยากเข้าใจการออกแบบ Agentic System
- **มือใหม่** ที่กำลังเริ่มใช้ Claude Code และต้องการแผนที่ที่ชัดเจน

---

## เริ่มต้นยังไง?

แนะนำให้อ่านตามลำดับ — แต่ละบทถูกออกแบบให้ต่อยอดจากบทก่อน หากเป็นมือใหม่ ให้กดปุ่ม **"บทถัดไป →"** ที่ด้านล่างเพื่อไปยังบทถัดไป

ถ้าคุ้นเคยกับ Claude Code แล้ว คุณสามารถข้ามไปยังบทที่สนใจได้เลยจากแถบสารบัญด้านซ้าย

> **หมายเหตุ:** เนื้อหาทั้งหมดเป็นภาษาไทย ส่วนชื่อคำสั่ง, ตัวแปร, และเทคนิคทางเทคนิคจะคงเป็นภาษาอังกฤษเพื่อให้สามารถค้นหาในเอกสารต้นฉบับได้

พร้อมแล้วก็เริ่มกันเลย!
