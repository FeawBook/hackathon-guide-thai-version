// Curriculum structure - sections in Thai, each lesson is a markdown file
const CURRICULUM = [
  {
    section: "เริ่มต้น",
    lessons: [
      { id: "intro", title: "ภาพรวม Claude Code", file: "content/01-intro.md" },
      { id: "quickstart", title: "ติดตั้งและเริ่มใช้งาน", file: "content/02-quickstart.md" },
      { id: "philosophy", title: "ปรัชญาและแนวคิดหลัก", file: "content/03-philosophy.md" },
    ],
  },
  {
    section: "แกนหลัก 5 ระบบ",
    lessons: [
      { id: "skills", title: "Skills — ทักษะที่ใช้ซ้ำได้", file: "content/04-skills.md" },
      { id: "commands", title: "Commands — คำสั่ง Slash", file: "content/05-commands.md" },
      { id: "hooks", title: "Hooks — ระบบทริกเกอร์อัตโนมัติ", file: "content/06-hooks.md" },
      { id: "subagents", title: "Subagents — ผู้ช่วยย่อย", file: "content/07-subagents.md" },
      { id: "rules-memory", title: "Rules & Memory — กฎและความจำ", file: "content/08-rules-memory.md" },
    ],
  },
  {
    section: "การเชื่อมต่อภายนอก",
    lessons: [
      { id: "mcp", title: "MCP — Model Context Protocol", file: "content/09-mcp.md" },
      { id: "plugins", title: "Plugins — ปลั๊กอินและ Marketplace", file: "content/10-plugins.md" },
    ],
  },
  {
    section: "ประสิทธิภาพและเทคนิคขั้นสูง",
    lessons: [
      { id: "tokens", title: "Token Optimization — ประหยัด Token", file: "content/11-tokens.md" },
      { id: "context", title: "Context & Memory Persistence", file: "content/12-context.md" },
      { id: "parallel", title: "Parallelization — รัน Claude คู่ขนาน", file: "content/13-parallel.md" },
      { id: "evals", title: "Verification Loops & Evals", file: "content/14-evals.md" },
      { id: "orchestration", title: "Subagent Orchestration", file: "content/15-orchestration.md" },
    ],
  },
  {
    section: "ความปลอดภัย (Agentic Security)",
    lessons: [
      { id: "sec-vectors", title: "ภัยคุกคามและช่องโจมตี", file: "content/16-security-vectors.md" },
      { id: "sec-sandbox", title: "Sandboxing — กักบริเวณ Agent", file: "content/17-security-sandbox.md" },
      { id: "sec-sanitize", title: "Sanitization & Prompt Injection", file: "content/18-security-sanitize.md" },
    ],
  },
  {
    section: "อ้างอิงและเคล็ดลับ",
    lessons: [
      { id: "ref-commands", title: "อ้างอิงคำสั่งทั้งหมด", file: "content/19-commands-reference.md" },
      { id: "tips", title: "เคล็ดลับและทางลัด", file: "content/20-tips.md" },
      { id: "troubleshoot", title: "แก้ปัญหาที่พบบ่อย", file: "content/21-troubleshooting.md" },
      { id: "next-steps", title: "ขั้นถัดไปและทรัพยากร", file: "content/22-next-steps.md" },
    ],
  },
];

// Flatten lessons for navigation
const ALL_LESSONS = CURRICULUM.flatMap(s => s.lessons);

// --- Rendering ---
const tocEl = document.getElementById("toc");
const articleEl = document.getElementById("article");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const searchEl = document.getElementById("search");
const themeToggle = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.getElementById("sidebar");

let currentId = null;
let lessonNumber = 0;

function buildTOC(filter = "") {
  tocEl.innerHTML = "";
  const q = filter.trim().toLowerCase();
  let count = 0;
  CURRICULUM.forEach(section => {
    const matchedLessons = section.lessons.filter(l =>
      !q || l.title.toLowerCase().includes(q) || section.section.toLowerCase().includes(q)
    );
    if (matchedLessons.length === 0) return;
    const h = document.createElement("div");
    h.className = "toc-section";
    h.textContent = section.section;
    tocEl.appendChild(h);
    matchedLessons.forEach(lesson => {
      count++;
      const a = document.createElement("a");
      a.href = `#${lesson.id}`;
      a.dataset.id = lesson.id;
      const num = String(ALL_LESSONS.findIndex(x => x.id === lesson.id) + 1).padStart(2, "0");
      a.innerHTML = `<span class="toc-num">${num}</span><span>${lesson.title}</span>`;
      if (lesson.id === currentId) a.classList.add("active");
      a.addEventListener("click", e => {
        e.preventDefault();
        loadLesson(lesson.id);
        if (window.innerWidth <= 900) sidebar.classList.remove("open");
      });
      tocEl.appendChild(a);
    });
  });
  if (count === 0) {
    const empty = document.createElement("div");
    empty.className = "toc-section";
    empty.textContent = "ไม่พบบทเรียน";
    tocEl.appendChild(empty);
  }
}

async function loadLesson(id) {
  const lesson = ALL_LESSONS.find(l => l.id === id);
  if (!lesson) {
    articleEl.innerHTML = "<h1>ไม่พบบทเรียน</h1>";
    return;
  }
  currentId = id;
  lessonNumber = ALL_LESSONS.findIndex(l => l.id === id);
  history.replaceState(null, "", `#${id}`);
  articleEl.innerHTML = '<div style="color:var(--fg-muted)">กำลังโหลด...</div>';
  try {
    const res = await fetch(lesson.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const md = await res.text();
    const html = marked.parse(md, { mangle: false, headerIds: true });
    articleEl.innerHTML = html;
    // Syntax highlight code blocks
    document.querySelectorAll("pre code").forEach(b => {
      try { hljs.highlightElement(b); } catch (_) {}
    });
    // Convert blockquotes that start with **NOTE** etc. into callouts
    enhanceCallouts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    articleEl.innerHTML = `<h1>โหลดบทเรียนไม่สำเร็จ</h1><p>กรุณาเปิดเว็บไซต์นี้ผ่านเว็บเซิร์ฟเวอร์ (เช่น <code>python3 -m http.server</code>) ไม่ใช่เปิดไฟล์ <code>file://</code> โดยตรง</p><pre>${err.message}</pre>`;
  }
  buildTOC(searchEl.value);
  updatePager();
}

function enhanceCallouts() {
  articleEl.querySelectorAll("blockquote").forEach(bq => {
    const first = bq.querySelector("p");
    if (!first) return;
    const text = first.textContent;
    if (/^(หมายเหตุ|คำเตือน|สำคัญ|เคล็ดลับ|ระวัง):/i.test(text)) {
      bq.classList.add("callout");
    }
  });
}

function updatePager() {
  prevBtn.disabled = lessonNumber <= 0;
  nextBtn.disabled = lessonNumber >= ALL_LESSONS.length - 1;
}

prevBtn.addEventListener("click", () => {
  if (lessonNumber > 0) loadLesson(ALL_LESSONS[lessonNumber - 1].id);
});
nextBtn.addEventListener("click", () => {
  if (lessonNumber < ALL_LESSONS.length - 1) loadLesson(ALL_LESSONS[lessonNumber + 1].id);
});

searchEl.addEventListener("input", e => buildTOC(e.target.value));

// Theme toggle
function applyTheme(theme) {
  document.documentElement.classList.toggle("light", theme === "light");
  themeToggle.textContent = theme === "light" ? "🌙" : "☀️";
  localStorage.setItem("ecc-theme", theme);
}
themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.classList.contains("light");
  applyTheme(isLight ? "dark" : "light");
});
applyTheme(localStorage.getItem("ecc-theme") || "dark");

// Mobile menu
menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));

// Initial load
const initialId = window.location.hash.slice(1) || ALL_LESSONS[0].id;
buildTOC();
loadLesson(initialId);

window.addEventListener("hashchange", () => {
  const id = window.location.hash.slice(1);
  if (id && id !== currentId) loadLesson(id);
});
