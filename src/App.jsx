import { useState, useEffect, useRef, useCallback } from "react";

// ── utils ─────────────────────────────────────────────────────────────────────
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (a) => a[rand(0, a.length - 1)];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const HEX = "0123456789ABCDEF";
const hexStr = (n = 8) => Array.from({ length: n }, () => pick(HEX.split(""))).join("");

const FAKE_IPS = [
  "185.220.101.47", "91.108.56.181", "45.33.32.156",
  "198.51.100.23",  "103.21.244.0",  "162.55.36.12",
];

const CMD_LINES = [
  { t: 200,  l: "Microsoft Windows [Version 11.0.26100.3001]" },
  { t: 400,  l: "(c) Microsoft Corporation. All rights reserved." },
  { t: 700,  l: "" },
  { t: 900,  l: "C:\\Users\\Student> nmap -sV vtu.ac.in" },
  { t: 2200, l: "Starting Nmap 7.95 ( https://nmap.org )" },
  { t: 2800, l: "Nmap scan report for vtu.ac.in (14.139.242.100)" },
  { t: 3100, l: "PORT     STATE SERVICE    VERSION" },
  { t: 3300, l: "22/tcp   open  ssh        OpenSSH 7.4" },
  { t: 3500, l: "80/tcp   open  http       Apache 2.4.6" },
  { t: 3700, l: "443/tcp  open  https      Apache 2.4.6" },
  { t: 3900, l: "3306/tcp open  mysql      MySQL 5.7.44" },
  { t: 4200, l: "" },
  { t: 4400, l: "C:\\Users\\Student> sqlmap -u \"http://vtu.ac.in/results.php?usn=1\" --dbs" },
  { t: 5500, l: "[INFO] testing connection to the target URL" },
  { t: 6000, l: "[INFO] heuristic (basic) test shows that GET param 'usn' might be injectable" },
  { t: 6800, l: "[CRITICAL] parameter 'usn' is vulnerable!" },
  { t: 7400, l: "[INFO] fetching database names" },
  { t: 8000, l: "available databases [4]:" },
  { t: 8200, l: "[*] information_schema" },
  { t: 8400, l: "[*] vtu_students" },
  { t: 8600, l: "[*] vtu_examresults" },
  { t: 8800, l: "[*] vtu_admin" },
  { t: 9200, l: "" },
  { t: 9400, l: "C:\\Users\\Student> sqlmap -D vtu_students --dump" },
  { t: 10200, l: "[INFO] fetching tables for database 'vtu_students'" },
  { t: 10800, l: "[INFO] dumping entries for table 'student_records'" },
  { t: 11400, l: "Database: vtu_students  Table: student_records  [314792 entries]" },
  { t: 12000, l: "+------------+------------------+--------+--------+" },
  { t: 12200, l: "| USN        | Name             | Branch | CGPA   |" },
  { t: 12400, l: "+------------+------------------+--------+--------+" },
  { t: 12600, l: "| 1VT21CS001 | AARAV SHARMA     | CSE    | 9.12   |" },
  { t: 12800, l: "| 1VT21CS002 | BHAVYA REDDY     | CSE    | 8.87   |" },
  { t: 13000, l: "| 1VT21CS003 | CHINMAY KULKARNI | CSE    | 7.54   |" },
  { t: 13200, l: "| ... (314789 more rows) ..." },
  { t: 13600, l: "+------------+------------------+--------+--------+" },
  { t: 14000, l: "" },
  { t: 14200, l: "[SUCCESS] All student records exfiltrated → C2 server" },
  { t: 14800, l: "C:\\Users\\Student> python ransomware.py --target vtu.ac.in --encrypt-all" },
  { t: 15600, l: "[*] Scanning file system... found 847,293 files" },
  { t: 16200, l: "[*] Encrypting with AES-256-CBC..." },
  { t: 16800, l: "[*] Progress: ████████████████████ 100%" },
  { t: 17400, l: "[SUCCESS] 847,293 files encrypted. Key: 4F3A9B2C1D..." },
  { t: 18000, l: "[*] Deploying ransom note to all directories..." },
  { t: 18600, l: "[DONE] System fully compromised. Ransom: ₹50,00,000 BTC" },
];

const UPLOAD_STAGES = [
  { label: "Connecting to C2 server...",       pct: 8  },
  { label: "Bypassing firewall...",             pct: 19 },
  { label: "Injecting payload...",              pct: 31 },
  { label: "Dumping student database...",       pct: 47 },
  { label: "Exfiltrating exam records...",      pct: 63 },
  { label: "Encrypting local files...",         pct: 78 },
  { label: "Uploading to remote server...",     pct: 89 },
  { label: "Deleting system backups...",        pct: 95 },
  { label: "Covering tracks...",                pct: 99 },
  { label: "COMPLETE — System Owned",           pct: 100 },
];

// ── Matrix Rain ───────────────────────────────────────────────────────────────
function MatrixRain({ color = "#00ff00", opacity = 0.18 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    const cols = Math.floor(c.width / 14);
    const drops = Array(cols).fill(1);
    const iv = setInterval(() => {
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = color;
      ctx.font = "12px monospace";
      drops.forEach((y, i) => {
        ctx.fillText(String.fromCharCode(rand(33, 126)), i * 14, y * 14);
        if (y * 14 > c.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    }, 48);
    return () => clearInterval(iv);
  }, [color]);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none" }} />;
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    c.width = window.innerWidth; c.height = window.innerHeight;
    const pieces = Array.from({ length: 180 }, () => ({
      x: rand(0, c.width), y: rand(-200, 0),
      r: rand(6, 14), d: rand(10, 25),
      color: pick(["#ff6b6b","#feca57","#48dbfb","#ff9ff3","#54a0ff","#5f27cd","#00d2d3","#ff9f43"]),
      tilt: rand(-10, 10), speed: rand(2, 5),
    }));
    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pieces.forEach(p => {
        ctx.beginPath();
        ctx.lineWidth = p.r / 2;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
        ctx.stroke();
        p.y += p.speed;
        p.tilt = Math.sin(p.d / 10) * 15;
        p.d += 0.1;
        if (p.y > c.height) { p.y = -20; p.x = rand(0, c.width); }
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10000 }} />;
}

// ── Typewriter CMD ────────────────────────────────────────────────────────────
function CmdWindow({ lines, visible }) {
  const [displayed, setDisplayed] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    if (!visible) return;
    setDisplayed([]);
    lines.forEach(({ t, l }) => {
      setTimeout(() => {
        setDisplayed(p => [...p, l]);
        if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
      }, t);
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      width: "min(820px, 92vw)", height: "min(480px, 70vh)",
      background: "#0c0c0c",
      border: "1px solid #444",
      borderRadius: 8,
      boxShadow: "0 32px 120px #000c, 0 0 0 1px #333",
      zIndex: 800,
      display: "flex", flexDirection: "column",
      fontFamily: "Consolas, 'Courier New', monospace",
      overflow: "hidden",
      animation: "cmdIn 0.35s cubic-bezier(.16,1,.3,1) forwards",
    }}>
      {/* Title bar */}
      <div style={{ background: "#1f1f1f", padding: "8px 14px", display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #333" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f56" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ffbd2e" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#27c93f" }} />
        </div>
        <span style={{ color: "#888", fontSize: 12, marginLeft: 8 }}>Command Prompt — Administrator</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 16 }}>
          <span style={{ color: "#666", fontSize: 14, cursor: "default" }}>─</span>
          <span style={{ color: "#666", fontSize: 14, cursor: "default" }}>□</span>
          <span style={{ color: "#666", fontSize: 14, cursor: "default" }}>✕</span>
        </div>
      </div>
      {/* Terminal body */}
      <div ref={ref} style={{ flex: 1, overflowY: "auto", padding: "10px 14px", fontSize: 12.5, lineHeight: 1.75, color: "#cccccc" }}>
        {displayed.map((line, i) => (
          <div key={i} style={{
            color: line.startsWith("[CRITICAL]") || line.startsWith("[SUCCESS]") || line.startsWith("[DONE]") ? "#ff4444"
              : line.startsWith("[INFO]") ? "#4ec9b0"
              : line.startsWith("[*]") ? "#dcdcaa"
              : line.startsWith("C:\\") ? "#569cd6"
              : line.startsWith("|") || line.startsWith("+") ? "#6a9955"
              : line.startsWith("[") ? "#ce9178"
              : "#cccccc",
            whiteSpace: "pre",
          }}>{line || "\u00A0"}</div>
        ))}
        <div style={{ display: "inline-block", width: 8, height: 15, background: "#cccccc", animation: "blink 1s infinite", verticalAlign: "text-bottom" }} />
      </div>
    </div>
  );
}

// ── Upload Progress ───────────────────────────────────────────────────────────
function UploadProgress({ visible }) {
  const [stageIdx, setStageIdx] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let idx = 0;
    const next = () => {
      if (idx >= UPLOAD_STAGES.length) return;
      const s = UPLOAD_STAGES[idx];
      setStageIdx(idx);
      const target = s.pct;
      const step = setInterval(() => {
        setPct(p => {
          if (p >= target) { clearInterval(step); idx++; setTimeout(next, 600); return p; }
          return Math.min(target, p + rand(1, 3));
        });
      }, 60);
    };
    next();
  }, [visible]);

  if (!visible) return null;
  const s = UPLOAD_STAGES[Math.min(stageIdx, UPLOAD_STAGES.length - 1)];
  const done = pct === 100;

  return (
    <div style={{
      position: "fixed", bottom: 32, right: 32,
      width: 360, background: "#111", border: `1px solid ${done ? "#00ff44" : "#ff4444"}`,
      borderRadius: 8, padding: 18, zIndex: 850,
      boxShadow: `0 8px 40px ${done ? "#00ff4422" : "#ff000033"}`,
      animation: "slideInRight 0.4s ease forwards",
      fontFamily: "Consolas, monospace",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ color: done ? "#00ff44" : "#ff4444", fontSize: 11, letterSpacing: 2, fontWeight: 700 }}>
          {done ? "✓ EXFILTRATION COMPLETE" : "⬆ UPLOADING TO C2"}
        </span>
        <span style={{ color: "#888", fontSize: 11 }}>{FAKE_IPS[0]}</span>
      </div>
      <div style={{ background: "#0a0a0a", border: "1px solid #333", height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 10 }}>
        <div style={{
          width: `${pct}%`, height: "100%", transition: "width 0.15s",
          background: done ? "linear-gradient(90deg,#00aa33,#00ff44)" : "linear-gradient(90deg,#cc0000,#ff4444)",
          boxShadow: done ? "0 0 12px #00ff44" : "0 0 12px #ff0000",
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ color: "#888", fontSize: 11 }}>{s.label}</span>
        <span style={{ color: "#ccc", fontSize: 11, fontWeight: 700 }}>{pct}%</span>
      </div>
      {done && (
        <div style={{ marginTop: 10, color: "#ff4444", fontSize: 10, lineHeight: 1.6 }}>
          314,792 student records uploaded<br />
          847,293 files encrypted | Key: {hexStr(16).toUpperCase()}
        </div>
      )}
    </div>
  );
}

// ── Ransom Note ───────────────────────────────────────────────────────────────
function RansomNote({ visible }) {
  if (!visible) return null;
  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      width: "min(600px, 90vw)",
      background: "#0a0a0a", border: "2px solid #ff0000",
      borderRadius: 8, padding: 32, zIndex: 900,
      fontFamily: "Consolas, monospace",
      boxShadow: "0 0 80px #ff000055, 0 32px 100px #000",
      animation: "ransomIn 0.5s cubic-bezier(.16,1,.3,1) forwards",
    }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 48 }}>💀</div>
        <div style={{ color: "#ff0000", fontSize: 22, fontWeight: 900, letterSpacing: 4, marginTop: 8, animation: "pls 0.6s infinite alternate" }}>
          YOUR FILES ARE ENCRYPTED
        </div>
      </div>
      <div style={{ color: "#cc0000", fontSize: 12, lineHeight: 2, marginBottom: 20 }}>
        All files on this computer and VTU servers have been encrypted with military-grade AES-256 encryption. Your student records, exam results, and administrative data have been exfiltrated.
      </div>
      <div style={{ background: "#111", border: "1px solid #333", borderRadius: 4, padding: 14, marginBottom: 20 }}>
        <div style={{ color: "#888", fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>PAYMENT INSTRUCTIONS</div>
        <div style={{ color: "#ffdd00", fontSize: 12, lineHeight: 1.8 }}>
          Amount: <strong>₹50,00,000</strong> in Bitcoin<br />
          Wallet: <span style={{ color: "#4ec9b0", fontSize: 10 }}>1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf{hexStr(6)}</span><br />
          Deadline: <strong style={{ color: "#ff4444" }}>72 hours</strong>
        </div>
      </div>
      <div style={{ color: "#555", fontSize: 10, textAlign: "center" }}>
        Contact: darkweb_hacker@proton.me | Decryption key held at secure offshore server
      </div>
    </div>
  );
}

// ── VTU Website ───────────────────────────────────────────────────────────────
function VTUWebsite({ glitchLevel }) {
  const notices = [
    "Revised Academic Calendar 2024-25 — Even Semester Schedule",
    "CBCS 2018 Scheme Supplementary Exam Results Declared",
    "PhD Viva-Voce Notification — Dept. of CSE, April 2025",
    "Online Fee Payment Portal Open for 2024-25 Odd Semester",
    "Affiliation Extension Applications — Last Date: 30 Apr 2025",
    "Workshop on AI & ML — VTU Belagavi Campus, 15 May 2025",
    "B.E / B.Tech 1st & 2nd Semester Results Published",
  ];

  const glitchFilter = glitchLevel > 0
    ? `brightness(${100 + rand(-glitchLevel*8, glitchLevel*5)}%) contrast(${100 + rand(-5, glitchLevel*10)}%) saturate(${100 + rand(-20, glitchLevel*30)}%)`
    : "none";

  return (
    <div style={{ fontFamily: "'Segoe UI',Arial,sans-serif", minHeight: "100vh", background: "#f0f4f8", filter: glitchFilter, transition: "filter 0.08s", userSelect: "none" }}>
      {/* Gov bar */}
      <div style={{ background: "#1a3a5c", color: "#90b8e0", fontSize: 11, padding: "4px 20px", display: "flex", justifyContent: "space-between" }}>
        <span>🇮🇳 Government of Karnataka &nbsp;|&nbsp; AICTE Approved &nbsp;|&nbsp; NAAC A++ Accredited</span>
        <span>📞 0831-2498100 &nbsp;|&nbsp; 📧 registrar@vtu.ac.in &nbsp;|&nbsp; {new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"})}</span>
      </div>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#0f2744 0%,#1a4080 50%,#0f2744 100%)", padding: "18px 32px", display: "flex", alignItems: "center", gap: 20, boxShadow: "0 2px 20px #0006" }}>
        <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0, boxShadow: "0 4px 20px #0008", border: "3px solid #ffd700" }}>🎓</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: "#ffd700", fontSize: 24, fontWeight: 800, letterSpacing: 0.5, textShadow: "0 2px 10px #0006" }}>Visvesvaraya Technological University</div>
          <div style={{ color: "#b0c8e8", fontSize: 14, marginTop: 3 }}>ವಿಶ್ವೇಶ್ವರಯ್ಯ ತಾಂತ್ರಿಕ ವಿಶ್ವವಿದ್ಯಾಲಯ &nbsp;—&nbsp; "ಜ್ಞಾನ ಸಂಗಮ", ಬೆಳಗಾವಿ</div>
          <div style={{ color: "#7aa0c8", fontSize: 11, marginTop: 2 }}>Jnana Sangama, Machhe, Belagavi — 590 018, Karnataka, India</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {["Student Portal", "Faculty Login", "Admin Panel"].map(l => (
              <button key={l} style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", color: "#e0eeff", padding: "6px 14px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>{l}</button>
            ))}
          </div>
          <div style={{ color: "#5a80a0", fontSize: 10 }}>Last login: Today, 09:42 AM | IP: 192.168.1.104</div>
        </div>
      </div>

      {/* Nav */}
      <div style={{ background: "#1e50a0", display: "flex", overflowX: "auto", boxShadow: "0 2px 8px #0004" }}>
        {["🏠 Home","ℹ️ About VTU","📚 Academics","📝 Examinations","🔬 Research","🏫 Affiliated Colleges","💻 E-Governance","📥 Downloads","📞 Contact"].map(n => (
          <div key={n} style={{ color: "#d0e4ff", padding: "11px 18px", fontSize: 12.5, cursor: "pointer", whiteSpace: "nowrap", borderRight: "1px solid #1a3a7044", transition: "background 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#1a3a5c"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>{n}</div>
        ))}
      </div>

      {/* Ticker */}
      <div style={{ background: "#cc0000", color: "#fff", fontSize: 12, padding: "5px 0", overflow: "hidden", whiteSpace: "nowrap" }}>
        <div style={{ animation: "ticker 28s linear infinite", display: "inline-block" }}>
          &nbsp;&nbsp;&nbsp; 📢 IMPORTANT: B.E/B.Tech 5th Sem Results Declared — Check Now &nbsp;|&nbsp; 📢 Online Revaluation Applications Open till Apr 10 &nbsp;|&nbsp; 📢 Ph.D Entrance Test Scheduled for May 2025 &nbsp;|&nbsp; 📢 New Syllabus 2024-25 Available for Download &nbsp;&nbsp;&nbsp;
        </div>
      </div>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg,#0f2744,#1a4080,#0a3020)", padding: "32px 32px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 32 }}>
        <div>
          <div style={{ color: "#fff", fontSize: 28, fontWeight: 700, lineHeight: 1.3, marginBottom: 10 }}>
            India's Largest Technical University<br />
            <span style={{ color: "#ffd700" }}>Empowering Engineering Excellence</span>
          </div>
          <div style={{ color: "#90b8e0", fontSize: 14, maxWidth: 500, lineHeight: 1.7, marginBottom: 20 }}>
            Established in 1998 under VTU Act · 218+ Affiliated Colleges across Karnataka · 3,00,000+ Students Enrolled
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button style={{ background: "#ffd700", color: "#0f2744", border: "none", padding: "11px 24px", fontWeight: 800, borderRadius: 5, cursor: "pointer", fontSize: 13 }}>📊 Check Results</button>
            <button style={{ background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,0.4)", padding: "11px 24px", borderRadius: 5, cursor: "pointer", fontSize: 13 }}>🎫 Download Hall Ticket</button>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, flexShrink: 0 }}>
          {[["218+","Colleges"],["3L+","Students"],["A++","NAAC Grade"],["1998","Established"]].map(([n,l]) => (
            <div key={l} style={{ textAlign: "center", background: "rgba(255,255,255,0.08)", padding: "16px 20px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(8px)" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#ffd700" }}>{n}</div>
              <div style={{ fontSize: 11, color: "#90b8e0", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 290px", gap: 20, padding: "24px 32px", maxWidth: 1140, margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Notices */}
          <div style={{ background: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 2px 12px #0001" }}>
            <div style={{ background: "linear-gradient(90deg,#1a3a5c,#2563a8)", color: "#fff", padding: "12px 18px", fontWeight: 700, fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>📢 Latest Notices & Circulars</span>
              <span style={{ fontSize: 11, color: "#90b8e0", cursor: "pointer", fontWeight: 400 }}>View All Notices →</span>
            </div>
            {notices.map((n, i) => (
              <div key={i} style={{ padding: "11px 18px", borderBottom: "1px solid #f0f4f8", display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer", transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f0f6ff"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <span style={{ color: "#cc0000", fontSize: 9, marginTop: 5, flexShrink: 0 }}>●</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#1a3a5c", fontWeight: 500 }}>{n}</div>
                  <div style={{ fontSize: 10, color: "#999", marginTop: 2 }}>{["Apr 01","Mar 29","Mar 27","Mar 25","Mar 22","Mar 20","Mar 18"][i]}, 2025</div>
                </div>
                <span style={{ background: "#fee2e2", color: "#cc0000", fontSize: 9, padding: "2px 8px", borderRadius: 10, flexShrink: 0, fontWeight: 700 }}>NEW</span>
              </div>
            ))}
          </div>

          {/* Results */}
          <div style={{ background: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 2px 12px #0001" }}>
            <div style={{ background: "linear-gradient(90deg,#1e50a0,#2563a8)", color: "#fff", padding: "12px 18px", fontWeight: 700, fontSize: 14 }}>📊 Recent Exam Results</div>
            <div style={{ padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[["B.E/B.Tech — 5th Sem","Mar 2025","CBCS"],["B.E/B.Tech — 3rd Sem","Mar 2025","CBCS"],["M.Tech — 1st Sem","Feb 2025","2024 Scheme"],["MBA — 2nd Sem","Feb 2025","2022 Scheme"]].map(([t,d,s]) => (
                <div key={t} style={{ border: "1px solid #e0eeff", borderRadius: 8, padding: 14, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#2563a8"; e.currentTarget.style.boxShadow = "0 4px 16px #2563a811"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#e0eeff"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1a3a5c" }}>{t}</div>
                  <div style={{ fontSize: 11, color: "#888", marginTop: 3 }}>{d} &nbsp;·&nbsp; {s}</div>
                  <div style={{ marginTop: 10, color: "#2563a8", fontSize: 12, fontWeight: 600 }}>View Results →</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 2px 12px #0001" }}>
            <div style={{ background: "linear-gradient(90deg,#145a32,#1e8449)", color: "#fff", padding: "10px 14px", fontWeight: 700, fontSize: 13 }}>⚡ Quick Links</div>
            {["Student Login","Results","Time Table","Syllabus","Exam Fee Payment","Hall Ticket","Affiliated Colleges","Anti-Ragging Cell"].map(l => (
              <div key={l} style={{ padding: "10px 14px", borderBottom: "1px solid #f4f4f4", fontSize: 13, color: "#1e50a0", cursor: "pointer", display: "flex", justifyContent: "space-between", transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f0f6ff"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                {l}<span style={{ color: "#bbb" }}>›</span>
              </div>
            ))}
          </div>

          <div style={{ background: "linear-gradient(135deg,#0f2744,#1a4080)", borderRadius: 10, padding: 18, color: "#fff", boxShadow: "0 4px 20px #1a408033" }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>🔍 Result Search</div>
            <input placeholder="Enter USN (e.g. 1VT21CS001)" style={{ width: "100%", padding: "9px 12px", borderRadius: 5, border: "none", fontSize: 13, marginBottom: 10, boxSizing: "border-box", outline: "none" }} readOnly />
            <select style={{ width: "100%", padding: "9px 12px", borderRadius: 5, border: "none", fontSize: 13, marginBottom: 10 }}>
              <option>Select Semester</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s}>Semester {s}</option>)}
            </select>
            <button style={{ width: "100%", background: "#ffd700", color: "#0f2744", border: "none", padding: "10px", fontWeight: 800, borderRadius: 5, cursor: "pointer", fontSize: 13 }}>Search Results</button>
          </div>

          <div style={{ background: "#fff", borderRadius: 10, padding: 16, boxShadow: "0 2px 12px #0001" }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#1a3a5c", marginBottom: 12 }}>📅 Upcoming Events</div>
            {[["Apr 05","PhD Synopsis Presentation — CS"],["Apr 12","FDP on Emerging Technologies"],["Apr 18","Industry Connect 2025"],["May 02","Annual Convocation Ceremony"]].map(([d,e]) => (
              <div key={e} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                <div style={{ background: "#1a3a5c", color: "#ffd700", padding: "4px 8px", borderRadius: 5, fontSize: 10, fontWeight: 800, flexShrink: 0, textAlign: "center", lineHeight: 1.4 }}>{d}</div>
                <div style={{ fontSize: 12, color: "#444", lineHeight: 1.4 }}>{e}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ background: "#0f2744", color: "#5a80a0", padding: "18px 32px", fontSize: 12, textAlign: "center", marginTop: 12, lineHeight: 2 }}>
        © 2025 Visvesvaraya Technological University, Jnana Sangama, Belagavi — 590 018<br />
        Designed & Maintained by VTU e-Governance Cell &nbsp;|&nbsp; Best viewed in Chrome 120+
      </div>
    </div>
  );
}

// ── Screen Freeze Frame ───────────────────────────────────────────────────────
function FreezeEffect({ visible }) {
  if (!visible) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 600,
      background: "transparent",
      animation: "freezeFlash 0.8s steps(1) forwards",
      pointerEvents: "all",
    }}>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,rgba(0,0,0,0.03) 0px,rgba(0,0,0,0.03) 1px,transparent 1px,transparent 3px)" }} />
    </div>
  );
}

// ── Warning Banner ────────────────────────────────────────────────────────────
function WarningBanner({ visible }) {
  if (!visible) return null;
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 700,
      background: "linear-gradient(90deg,#7a0000,#cc0000,#7a0000)",
      backgroundSize: "200% 100%",
      color: "#fff",
      fontFamily: "Consolas,'Courier New',monospace",
      fontWeight: 700,
      fontSize: 13,
      padding: "12px 24px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      animation: "slideDown 0.4s ease forwards, bannermove 2s linear infinite",
      boxShadow: "0 4px 40px #ff000066",
      letterSpacing: 1,
    }}>
      <span style={{ fontSize: 18, animation: "pls 0.3s infinite alternate" }}>⚠️</span>
      <span>CRITICAL SECURITY ALERT — UNAUTHORIZED ACCESS DETECTED ON VTU NETWORK</span>
      <span style={{ background: "#ff000044", border: "1px solid #ff000088", padding: "2px 10px", borderRadius: 4, fontSize: 11, marginLeft: 8 }}>INCIDENT #VTU-2025-0401</span>
      <span style={{ marginLeft: "auto", fontSize: 11, opacity: 0.8, fontFamily: "monospace" }}>
        SRC: {FAKE_IPS[0]} &nbsp;|&nbsp; {new Date().toLocaleTimeString()}
      </span>
    </div>
  );
}

// ── BSOD ─────────────────────────────────────────────────────────────────────
function BSOD({ visible, pct }) {
  if (!visible) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#0078D4", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: "Segoe UI,sans-serif", color: "#fff", padding: "60px 80px" }}>
      <div style={{ maxWidth: 600, width: "100%" }}>
        <div style={{ fontSize: 100, marginBottom: 16, lineHeight: 1 }}>:(</div>
        <div style={{ fontSize: 22, fontWeight: 400, marginBottom: 24, lineHeight: 1.4 }}>
          Your PC ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 48 }}>{Math.min(100, pct)}% complete</div>
        <div style={{ display: "flex", gap: 32, marginBottom: 40, alignItems: "flex-start" }}>
          <div style={{ fontSize: 48 }}>😮</div>
          <div style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.8 }}>
            For more information about this issue and possible fixes, visit<br />
            <span style={{ textDecoration: "underline" }}>https://www.windows.com/stopcode</span>
            <br /><br />
            If you call a support person, give them this info:<br />
            Stop code: <strong>KERNEL_SECURITY_CHECK_FAILURE</strong><br />
            What failed: <strong>vtu_portal_exploit.exe</strong>
          </div>
        </div>
        <div style={{ width: "100%", background: "rgba(255,255,255,0.15)", height: 4, borderRadius: 2, overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, pct)}%`, height: "100%", background: "#fff", transition: "width 0.5s" }} />
        </div>
      </div>
    </div>
  );
}

// ── April Fool Reveal ─────────────────────────────────────────────────────────
function Reveal({ visible }) {
  if (!visible) return null;
  return (
    <>
      <Confetti />
      <div style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "radial-gradient(ellipse at 50% 40%,#0a0020,#000)",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", fontFamily: "'Segoe UI',sans-serif",
        textAlign: "center", gap: 20, padding: 48,
      }}>
        <div style={{ fontSize: 72, animation: "bounceIn 0.6s cubic-bezier(.16,1,.3,1) forwards" }}>🎉😂🎊</div>
        <div style={{
          fontSize: "clamp(36px,6vw,72px)", fontWeight: 900,
          background: "linear-gradient(90deg,#ff6b6b,#feca57,#48dbfb,#ff9ff3,#ff6b6b)",
          backgroundSize: "200%",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          animation: "gradientMove 2s linear infinite",
          letterSpacing: 3,
        }}>APRIL FOOLS!</div>
        <div style={{ fontSize: 18, color: "#888", maxWidth: 520, lineHeight: 2, marginTop: 8 }}>
          VTU's servers are 100% safe 😄<br />
          No hackers, no breach, no ransomware, no BSOD.<br />
          <span style={{ color: "#feca57", fontWeight: 600 }}>You just got absolutely pranked. Happy April Fool's Day! 🎊</span>
        </div>
        <div style={{ marginTop: 16, color: "#333", fontSize: 14, letterSpacing: 2 }}>
          ವಿಶ್ವೇಶ್ವರಯ್ಯ ತಾಂತ್ರಿಕ ವಿಶ್ವವಿದ್ಯಾಲಯ 💙 Belagavi
        </div>
      </div>
    </>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
// TIMELINE:
//  0s  → Normal VTU site
//  8s  → Warning banner slides in, VTU starts glitching
// 10s  → CMD window pops up on top of VTU site
// 12s  → Upload progress widget appears
// 20s  → Ransom note appears
// 28s  → BSOD
// 36s  → April Fool reveal + confetti

export default function App() {
  const [glitchLevel, setGlitchLevel] = useState(0);
  const [showBanner, setShowBanner] = useState(false);
  const [showFreeze, setShowFreeze] = useState(false);
  const [showCmd, setShowCmd] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showRansom, setShowRansom] = useState(false);
  const [showBSOD, setShowBSOD] = useState(false);
  const [bsodPct, setBsodPct] = useState(0);
  const [showReveal, setShowReveal] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => { setShowBanner(true); setGlitchLevel(1); }, 8000),
      setTimeout(() => { setShowFreeze(true); setGlitchLevel(3); setTimeout(() => setShowFreeze(false), 600); }, 10000),
      setTimeout(() => { setShowCmd(true); }, 10500),
      setTimeout(() => { setShowUpload(true); }, 12000),
      setTimeout(() => { setGlitchLevel(5); }, 16000),
      setTimeout(() => { setShowRansom(true); }, 20000),
      setTimeout(() => { setShowBSOD(true); setShowCmd(false); setShowUpload(false); setShowRansom(false); setShowBanner(false); }, 28000),
      setTimeout(() => { setShowReveal(true); setShowBSOD(false); }, 36000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // BSOD progress counter
  useEffect(() => {
    if (!showBSOD) return;
    const iv = setInterval(() => {
      setBsodPct(p => { if (p >= 100) { clearInterval(iv); return 100; } return p + rand(1, 3); });
    }, 200);
    return () => clearInterval(iv);
  }, [showBSOD]);

  // Glitch flicker
  useEffect(() => {
    if (glitchLevel === 0) return;
    const iv = setInterval(() => {
      setGlitchLevel(g => g > 0 ? g : 0);
    }, rand(200, 600));
    return () => clearInterval(iv);
  }, [glitchLevel]);

  return (
    <div style={{ cursor: showCmd || showBSOD ? "default" : "auto" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pls { from{opacity:1} to{opacity:.3} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes slideDown { from{transform:translateY(-110%)} to{transform:translateY(0)} }
        @keyframes cmdIn { from{transform:translate(-50%,-48%) scale(0.92);opacity:0} to{transform:translate(-50%,-50%) scale(1);opacity:1} }
        @keyframes ransomIn { from{transform:translate(-50%,-48%) scale(0.88);opacity:0} to{transform:translate(-50%,-50%) scale(1);opacity:1} }
        @keyframes slideInRight { from{transform:translateX(120%);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes freezeFlash { 0%{opacity:1} 20%{opacity:0.7} 40%{opacity:1} 60%{opacity:0.5} 80%{opacity:0.9} 100%{opacity:0} }
        @keyframes ticker { from{transform:translateX(100vw)} to{transform:translateX(-100%)} }
        @keyframes bannermove { 0%{background-position:0% 0%} 100%{background-position:200% 0%} }
        @keyframes bounceIn { 0%{transform:scale(0.3);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
        @keyframes gradientMove { from{background-position:0%} to{background-position:200%} }
        ::-webkit-scrollbar{width:6px}
        ::-webkit-scrollbar-track{background:#1a1a1a}
        ::-webkit-scrollbar-thumb{background:#444;border-radius:3px}
      `}</style>

      <WarningBanner visible={showBanner} />
      <div style={{ paddingTop: showBanner ? 46 : 0, transition: "padding-top 0.4s" }}>
        <VTUWebsite glitchLevel={glitchLevel} />
      </div>

      {/* Dark overlay under CMD/ransom */}
      {(showCmd || showRansom) && !showBSOD && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 750, backdropFilter: "blur(2px)" }} />
      )}

      <FreezeEffect visible={showFreeze} />
      <CmdWindow lines={CMD_LINES} visible={showCmd && !showBSOD} />
      <UploadProgress visible={showUpload && !showBSOD} />
      <RansomNote visible={showRansom && !showBSOD} />
      <BSOD visible={showBSOD} pct={bsodPct} />
      <Reveal visible={showReveal} />
    </div>
  );
}