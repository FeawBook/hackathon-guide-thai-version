# ปรัชญาและแนวคิดหลัก

ก่อนกระโดดเข้าหา feature ทั้งหลาย เรามาทำความเข้าใจ **ปรัชญา** ที่อยู่เบื้องหลัง Claude Code และ ECC ก่อน เพราะมันจะช่วยให้คุณตัดสินใจถูกใน 90% ของสถานการณ์โดยไม่ต้องท่องจำกฎเป็นพันข้อ

---

## หลักคิดที่ 1: "อย่าจัดการ config เหมือนสถาปัตยกรรม — จัดการเหมือนการจูนนิ่ง"

> "Don't treat configuration like architecture — treat it like fine-tuning."

หลายคนพอเห็น ECC มีโครงสร้างซับซ้อน — agents/, skills/, commands/, hooks/, rules/ — ก็คิดว่าต้องวางสถาปัตยกรรมแบบ over-engineering ตั้งแต่วันแรก **อย่าทำแบบนั้น**

แทนที่จะเป็น:
- "ฉันต้องสร้าง agent 20 ตัวก่อน"
- "ต้องเขียน rule 100 ข้อก่อน"
- "ต้องตั้ง hook ครบทุก event"

**ให้ทำแบบนี้:**
- เริ่มจาก default — แล้วใช้ไปก่อน
- เจอปัญหาซ้ำซ้อนเมื่อไหร่ค่อยสร้าง skill/rule แก้ตรงจุดนั้น
- ค่อยๆ ขยายขึ้นเรื่อยๆ จากของจริง ไม่ใช่ของในจินตนาการ

---

## หลักคิดที่ 2: "Context Window ของคุณมีค่าดั่งทอง"

Claude มี context window 200k tokens (1M สำหรับบางโมเดล) — ฟังดูเยอะ แต่:

- ทุก **Tool** ที่ enable กิน context
- ทุก **MCP Server** ที่ connected กิน context
- ทุก **Plugin** ที่ active กิน context
- ทุกครั้งที่ Claude อ่านไฟล์ใหญ่ กิน context

> **ตัวอย่างจริง:** 200k context หลังจาก enable MCP มากเกินไป อาจเหลือใช้งานจริงแค่ 70k

**กฎเหล็ก:**
- ติดตั้ง MCP ได้ 20-30 ตัว แต่ **enable ไม่เกิน 10** ตัวต่อ project
- ใช้ tools ที่ active ไม่เกิน 80 ตัว
- ใช้ `/mcp` และ `/plugins` เพื่อตรวจสอบและ disable ที่ไม่ใช้

---

## หลักคิดที่ 3: "Skills คือหน่วยที่ยืนยงที่สุด — ไม่ใช่ Commands"

ในอดีต commands เคยเป็นพระเอก แต่ปัจจุบัน:

| เลเยอร์ | สถานะ | ใช้เมื่อไหร่ |
|--------|------|-----------|
| **Skills** | หน่วยหลัก | ลอจิกการทำงานทั้งหมด, prompts, structures, files |
| **Commands** | shim สำหรับ slash-entry | ความเข้ากันได้ย้อนหลัง ระหว่างที่ migrate |

**ทำไม Skills ถึงดีกว่า?**
- แยก/รวมกันเป็น **multi-file** ได้
- พ่วงด้วย **codemap** ให้ Claude นำทางในโค้ดเบสได้ไว
- Subagent ใช้ skill ได้ — แต่ใช้ command ไม่ได้
- **โหลดเฉพาะเมื่อจำเป็น (lazy loading)** — ประหยัด context

---

## หลักคิดที่ 4: "ทำงานคู่ขนาน แต่อย่าทำเกินจำเป็น"

มี advice ที่ดูเท่ๆ ว่า "รัน 5 Claudes ใน local + 5 upstream" — **อย่าทำตามอย่างมั่ว**

> "ทำให้ได้มากที่สุดด้วย parallelization ที่ **น้อยที่สุดที่จำเป็น**"

แนวทางที่ Affaan แนะนำ:
- **2 instances** สำหรับงานส่วนใหญ่ (1 coding + 1 ถามคำถาม)
- ใช้ **`/fork`** สำหรับงานที่ overlap น้อยกับ context หลัก
- ใช้ **git worktree** เมื่อต้อง code ในหลาย branch พร้อมกัน
- **3-4 tasks** สูงสุดต่อช่วงเวลาเดียวกัน — เกินจากนี้คุณจะคุมไม่ได้

---

## หลักคิดที่ 5: "อัตโนมัติสิ่งที่ทำซ้ำๆ — ด้วย Hooks"

ถ้าคุณบอก Claude สิ่งเดิมๆ บ่อยๆ เช่น:
- "อย่าลืม format code ทุกครั้ง"
- "เช็ค typescript ก่อนเสร็จ"
- "เตือนให้ใช้ tmux ตอนรันคำสั่งยาว"

→ มันถึงเวลาเปลี่ยนเป็น **Hook** แล้ว เพราะ Hook จะ:
- รันโดยอัตโนมัติ
- ไม่กิน context (รันเป็น shell script)
- ป้องกันลืม

---

## หลักคิดที่ 6: "Sub-agent มีไว้ประหยัด Context ไม่ใช่ทดแทนการคิด"

Sub-agent **ไม่ใช่** วิธีให้ "Claude หลายตัวคิดให้คุณ" — มันคือวิธี:

1. **ทำงาน Search/Research ที่หนัก** โดยไม่กิน context ตัวหลัก
2. **Return summary** กลับมา ไม่ใช่ raw data ทั้งกอง
3. **ทำงานเฉพาะทาง** เช่น code review, security audit ด้วย tools ที่จำกัด

ปัญหาที่พบบ่อย: Sub-agent **ขาด semantic context** — มันรู้แค่ literal query ที่ส่งไป แต่ไม่รู้ว่าทำไมคุณต้องการคำตอบนั้น

**Iterative Retrieval Pattern**:
1. Orchestrator (Claude หลัก) ส่งงานให้ sub-agent
2. Sub-agent return ผลลัพธ์
3. **Orchestrator ประเมิน** ว่าเพียงพอหรือไม่
4. ถามต่อ → loop จนกว่าจะพอ (max 3 รอบ)
5. กุญแจ: **ส่ง objective context** ไม่ใช่แค่ query

---

## หลักคิดที่ 7: "เลือก Model ให้ถูกกับงาน"

Claude มีหลายขนาด — ค่าใช้จ่ายต่างกันหลายเท่า:

| งาน | Model | เพราะ |
|----|-------|------|
| ค้นไฟล์, search | **Haiku** | เร็ว, ถูก, พอแล้ว |
| แก้ไฟล์เดียวสั้นๆ | **Haiku** | คำสั่งชัดเจน |
| Implement หลายไฟล์ | **Sonnet** | สมดุลที่สุด |
| สถาปัตยกรรมใหญ่ | **Opus** | reasoning ลึก |
| PR review | **Sonnet** | จับ nuance ได้ |
| Security analysis | **Opus** | ห้ามพลาด |
| เขียน docs | **Haiku** | structure ง่าย |
| Debug ซับซ้อน | **Opus** | ต้องจำทั้งระบบในหัว |

**Default: Sonnet สำหรับ 90% ของงานเขียนโค้ด**
**Upgrade เป็น Opus เมื่อ:** ความพยายามแรกพลาด, งาน span 5+ ไฟล์, ตัดสินใจสถาปัตยกรรม, หรือโค้ดที่ต้องปลอดภัยจริงๆ

---

## หลักคิดที่ 8: "Compound Effects of Reusable Patterns"

อ้างจาก @omarsar0:

> "ตอนแรกผมใช้เวลาสร้าง reusable workflows/patterns เยอะมาก — มันน่าเบื่อ แต่มี **compound effect แบบเหลือเชื่อ** ตอน model และ harness พัฒนาขึ้น"

สิ่งที่ควรลงทุนสร้าง:
- **Subagents** เฉพาะทาง
- **Skills** ที่ใช้ซ้ำได้
- **Commands** ที่ wrap workflow ซับซ้อน
- **Planning patterns** ที่ตรงกับสไตล์ทีม
- **MCP tools** ที่ใช้บ่อย
- **Context engineering patterns** สำหรับงานเฉพาะ

ลงทุนวันนี้ — ใช้ได้อีกหลายเดือน

---

## สรุป 8 หลักคิด

<div class="card-grid">
  <div class="card">
    <h4>1. Tune, อย่า Architect</h4>
    <p>เริ่มเล็ก ขยายตามความเจ็บปวดจริง</p>
  </div>
  <div class="card">
    <h4>2. Context คือทอง</h4>
    <p>Enable แค่ที่จำเป็น เสมอ</p>
  </div>
  <div class="card">
    <h4>3. Skills > Commands</h4>
    <p>หน่วยที่ยืนยงคือ skills</p>
  </div>
  <div class="card">
    <h4>4. Parallel น้อยๆ</h4>
    <p>2-3 instances เพียงพอแล้ว</p>
  </div>
  <div class="card">
    <h4>5. Automate ที่ซ้ำ</h4>
    <p>เปลี่ยนเป็น hook</p>
  </div>
  <div class="card">
    <h4>6. Sub-agent = ประหยัด context</h4>
    <p>ไม่ใช่แทนการคิด</p>
  </div>
  <div class="card">
    <h4>7. Model ให้เหมาะกับงาน</h4>
    <p>Haiku/Sonnet/Opus มีจุดยืนต่างกัน</p>
  </div>
  <div class="card">
    <h4>8. Compound Effects</h4>
    <p>ลงทุนใน reusable patterns</p>
  </div>
</div>

---

ตอนนี้คุณรู้ "วิธีคิด" แล้ว — บทถัดไปเราจะลงรายละเอียดของระบบหลัก 5 ตัว เริ่มจาก **Skills** ก่อน เพราะมันคือพระเอกของระบบนี้
