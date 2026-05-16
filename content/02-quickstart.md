# ติดตั้งและเริ่มใช้งาน

ก่อนเริ่มเรียนเรื่องระบบขั้นสูง คุณต้องติดตั้ง Claude Code และ ECC ให้พร้อมใช้งานก่อน

---

## ความต้องการพื้นฐาน

- **macOS, Linux หรือ Windows** (WSL2 ก็ได้)
- **Node.js 20+** และ **npm** หรือ **yarn**
- **บัญชี Anthropic** พร้อม API Key หรือ Claude Pro/Max plan
- **Git** สำหรับ Version Control
- **Editor** ที่ชอบ (Zed, VS Code, Cursor, Vim ฯลฯ)

---

## ขั้นที่ 1: ติดตั้ง Claude Code

```bash
# ติดตั้งผ่าน npm (วิธีที่แนะนำ)
npm install -g @anthropic-ai/claude-code

# ตรวจสอบเวอร์ชัน
claude --version
```

หรือดาวน์โหลด GUI app ได้จาก [claude.ai/code](https://claude.ai/code)

### ตั้งค่า Authentication

```bash
# Login ครั้งแรก
claude

# หรือใช้ API key ผ่าน environment variable
export ANTHROPIC_API_KEY="sk-ant-..."
```

> **เคล็ดลับ:** ถ้าใช้ Claude Pro/Max plan ให้ login ผ่าน OAuth จะคุ้มกว่าใช้ API key เพราะคุมต้นทุนได้ง่ายกว่า

---

## ขั้นที่ 2: ติดตั้ง Everything Claude Code (ECC)

ECC มีสคริปต์ติดตั้งอัตโนมัติ:

```bash
# Clone repo
git clone https://github.com/affaan-m/everything-claude-code.git
cd everything-claude-code

# รัน installer (macOS/Linux)
./install.sh

# หรือบน Windows PowerShell
./install.ps1
```

Installer จะถาม:
1. ติดตั้ง **agents, commands, skills, rules, hooks** หรือไม่
2. ใช้ภาษาโปรแกรมหลักอะไร (TypeScript, Python, Go, Java ฯลฯ)
3. ติดตั้งใน **user scope** (`~/.claude/`) หรือ **project scope** (`.claude/`)

### ติดตั้งแบบ Selective

ใน v1.9.0+ มี Manifest-driven install ที่เลือกได้ละเอียดมาก:

```bash
# ดูว่ามี component อะไรบ้าง
node scripts/install-plan.js

# ติดตั้งเฉพาะที่เลือก
node scripts/install-apply.js --include skills/tdd,agents/code-reviewer
```

---

## ขั้นที่ 3: ตรวจสอบการติดตั้ง

```bash
# เข้า Claude Code
claude

# ลองรันคำสั่ง
/help
/plugins
/mcp
```

ถ้าเห็น Skills, Commands ขึ้นมาแสดงว่าติดตั้งสำเร็จแล้ว

### โครงสร้างที่ติดตั้งใน `~/.claude/`

```
~/.claude/
├── agents/          # ผู้ช่วย AI เฉพาะทาง (60 ตัว)
├── commands/        # คำสั่ง slash (75 คำสั่ง)
├── skills/          # ทักษะที่ใช้ซ้ำได้ (230 ทักษะ)
├── rules/           # กฎที่ Claude ต้องปฏิบัติเสมอ
├── hooks/           # สคริปต์อัตโนมัติ
├── CLAUDE.md        # บริบทผู้ใช้ระดับโลก
└── settings.json    # การตั้งค่า hooks, MCP, ฯลฯ
```

---

## ขั้นที่ 4: ตั้งค่าโปรเจกต์ของคุณ

ในโปรเจกต์ที่ใช้งาน:

```bash
cd your-project
claude

# ใน Claude Code ให้รัน
/init
```

`/init` จะวิเคราะห์โค้ดของคุณและสร้าง `CLAUDE.md` — ไฟล์ที่บอก Claude ว่าโปรเจกต์นี้คืออะไร, ใช้เทคโนโลยีอะไร, มีกติกาอะไร

ตัวอย่าง `CLAUDE.md` ที่ดี:

```markdown
# โปรเจกต์ X

โปรเจกต์นี้คือ ระบบ E-commerce ใช้ Next.js + Supabase

## คำสั่งที่ใช้บ่อย
- `npm run dev` — dev server
- `npm test` — ทดสอบ
- `npm run lint` — ตรวจ lint

## กฎที่ต้องทำเสมอ
- ใช้ TypeScript strict mode
- ห้าม commit `console.log`
- ทุก API ต้องมี input validation
- ทุก component ต้องมี test
```

---

## ขั้นที่ 5: ทดลองใช้

ลองทดสอบสิ่งเหล่านี้:

```
# วางแผนงาน
/plan เพิ่มฟีเจอร์ user authentication ด้วย email/password

# ทดสอบ TDD
/tdd เขียน function คำนวณราคารวมพร้อมส่วนลด

# Review โค้ดที่เปลี่ยน
/code-review

# แก้บั๊ก build
/build-fix
```

> **สำคัญ:** ใน **plan mode** Claude จะนำเสนอแผนก่อน คุณต้องกด confirm ก่อนเริ่มเขียนโค้ด — นี่คือเซฟตี้สำคัญที่ไม่ควรปิด

---

## การอัปเดต

```bash
# อัปเดต Claude Code
npm update -g @anthropic-ai/claude-code

# อัปเดต ECC
cd everything-claude-code
git pull
./install.sh  # รันใหม่
```

---

## เริ่ม Workflow ประจำวัน

แนวทางที่แนะนำสำหรับการเริ่มงานใหม่:

1. **เปิด tmux session** — `tmux new -s dev`
2. **เปิด editor** ในอีกหน้าจอ (Zed/VSCode/Cursor)
3. **รัน `claude`** ใน tmux
4. **ใช้ `/plan`** ก่อนเสมอเมื่อเริ่มฟีเจอร์ใหม่
5. **ใช้ `/save-session`** ก่อนปิดเครื่อง

---

## ปัญหาที่พบบ่อย

| ปัญหา | วิธีแก้ |
|------|---------|
| `claude: command not found` | ตรวจสอบ PATH ของ npm global: `npm config get prefix` |
| `Permission denied` ตอน install | ใช้ `nvm` แทนการติดตั้ง node ระบบ |
| Skills ไม่โหลด | ตรวจ `~/.claude/skills/` มีไฟล์หรือยัง, รัน `/plugins` เพื่อ refresh |
| API rate limit | ใช้ Pro/Max plan หรือเพิ่ม rate limit ใน console.anthropic.com |

ดูบท **"แก้ปัญหาที่พบบ่อย"** สำหรับรายละเอียดเพิ่มเติม

---

ติดตั้งเสร็จแล้ว? ไปบทถัดไปเพื่อทำความเข้าใจ **ปรัชญา** ที่อยู่เบื้องหลังระบบนี้ ซึ่งจะช่วยให้คุณตัดสินใจได้ดีตลอดการใช้งาน
