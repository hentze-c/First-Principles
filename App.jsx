import { useState, useEffect, useRef } from "react";

const C = {
  red: "#ff173d",
  crimson: "#bf000d",
  mid: "#888888",
  light: "#cccccc",
  bg: "#1e1e1e",
  surface: "#2a2a2a",
  border: "#3a3a3a",
  white: "#f0f0f0",
};

const QS = [
  { id: 1, label: "DEFINE THE PROBLEM", question: "What is the problem or challenge you're trying to solve?", sub: "Describe it plainly in your own words. No jargon, no framing. Just the raw issue.", placeholder: "The problem I'm facing is..." },
  { id: 2, label: "UNPACK ASSUMPTIONS", question: "What assumptions are you or others making about this problem?", sub: "List everything you take for granted. Conventions, inherited beliefs, obvious constraints.", placeholder: "I'm assuming that..." },
  { id: 3, label: "CHALLENGE ASSUMPTIONS", question: "For each assumption above, is it actually, provably true?", sub: "What evidence exists? Which could be wrong, outdated, or just conventional wisdom?", placeholder: "When I examine these assumptions..." },
  { id: 4, label: "CORE CONSTRAINTS", question: "What are the real, hard constraints: physics, cost, time, biology?", sub: "Separate genuine laws of nature from soft human conventions. Which limits are truly immovable?", placeholder: "The actual hard constraints are..." },
  { id: 5, label: "BREAK TO FUNDAMENTALS", question: "Strip everything away. What are the absolute basic, undeniable truths here?", sub: "Reduce to atomic facts. What is left when you remove all assumptions and conventions?", placeholder: "At its most fundamental level..." },
  { id: 6, label: "REIMAGINE FROM SCRATCH", question: "Starting only from those fundamental truths, what new approaches become possible?", sub: "Ignore how it has always been done. Build upward from first principles only.", placeholder: "If I started from scratch..." },
  { id: 7, label: "EVALUATE AND SELECT", question: "Which new approach is most promising, and what would you need to test first?", sub: "What is the smallest, fastest experiment that could validate or destroy this idea?", placeholder: "The most promising path is..." },
];

const gStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #1e1e1e; color: #f0f0f0; font-family: 'DM Mono', monospace; min-height: 100vh; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #1e1e1e; }
  ::-webkit-scrollbar-thumb { background: #bf000d; border-radius: 2px; }
  textarea:focus { outline: none; }
  button:focus { outline: none; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.4; transform:scale(0.85); } }
  @keyframes scan { 0% { transform:translateX(-100%); } 100% { transform:translateX(400%); } }
  .qa { animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards; }
  .noise { position:fixed; inset:0; pointer-events:none; z-index:0; opacity:0.03;
    background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size:200px 200px; }
  @media print { .no-print { display:none !important; } body { background:white !important; color:black !important; } }
`;

function ProgressBar({ current, total }) {
  return (
    <div style={{ display:"flex", gap:"4px", marginBottom:"48px" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ height:"2px", flex:1, transition:"background 0.4s",
          background: i < current ? C.red : i === current ? C.crimson : C.border,
          opacity: i < current ? 1 : i === current ? 0.8 : 0.3 }} />
      ))}
    </div>
  );
}

function Collapsed({ q, answer }) {
  return (
    <div style={{ borderLeft:`2px solid ${C.crimson}`, paddingLeft:"16px", marginBottom:"16px" }}>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"10px", letterSpacing:"3px", color:C.red, marginBottom:"4px", fontWeight:700 }}>{q.label}</div>
      <div style={{ fontSize:"12px", color:C.light, lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{answer}</div>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", gap:"32px", animation:"fadeIn 0.5s ease" }}>
      <div style={{ display:"flex", gap:"10px" }}>
        {[0,1,2].map(i => <div key={i} style={{ width:"8px", height:"8px", borderRadius:"50%", background:C.red, animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }} />)}
      </div>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"13px", letterSpacing:"4px", color:C.mid }}>ANALYZING YOUR THINKING...</div>
      <div style={{ width:"200px", height:"1px", background:C.border, position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, background:`linear-gradient(90deg,transparent,${C.red},transparent)`, animation:"scan 1.8s ease-in-out infinite", width:"50%" }} />
      </div>
    </div>
  );
}

function SolutionCard({ s, idx }) {
  return (
    <div style={{ border:`1px solid ${C.border}`, padding:"24px", background:C.surface, position:"relative", overflow:"hidden", animation:`fadeUp 0.5s ${idx*0.1}s both` }}>
      <div style={{ position:"absolute", top:0, left:0, width:"3px", height:"100%", background:`linear-gradient(180deg,${C.red},${C.crimson})` }} />
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"18px", fontWeight:700, color:C.white, marginBottom:"10px" }}>{s.title}</div>
      <div style={{ fontSize:"12px", color:C.light, lineHeight:1.7, marginBottom:"12px" }}>{s.description}</div>
      <div style={{ fontSize:"11px", color:C.mid, fontStyle:"italic", lineHeight:1.6, borderTop:`1px solid ${C.border}`, paddingTop:"10px" }}>{"-> "}{s.whyNovel}</div>
    </div>
  );
}

function CopyModal({ text, onClose }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (ref.current) ref.current.select(); }, []);
  const doCopy = () => {
    if (!ref.current) return;
    ref.current.select();
    document.execCommand("copy");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:"24px" }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, width:"100%", maxWidth:"680px", maxHeight:"80vh", display:"flex", flexDirection:"column", padding:"28px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"16px" }}>
          <div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"16px", fontWeight:700, letterSpacing:"2px", color:C.white }}>COPY YOUR ANALYSIS</div>
            <div style={{ fontSize:"11px", color:C.mid, marginTop:"4px" }}>Click COPY ALL, then paste into Word, Google Docs, or any text editor.</div>
          </div>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:C.mid, fontSize:"20px", cursor:"pointer" }}>x</button>
        </div>
        <textarea ref={ref} readOnly value={text}
          style={{ flex:1, minHeight:"320px", background:C.bg, border:`1px solid ${C.border}`, color:C.light, fontFamily:"'DM Mono',monospace", fontSize:"11px", lineHeight:1.7, padding:"16px", resize:"none" }} />
        <div style={{ display:"flex", gap:"12px", marginTop:"16px", justifyContent:"flex-end" }}>
          <button onClick={onClose} style={{ background:"transparent", border:`1px solid ${C.mid}`, color:C.mid, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"11px", letterSpacing:"2px", padding:"10px 24px", cursor:"pointer" }}>CLOSE</button>
          <button onClick={doCopy} style={{ background: copied ? C.crimson : C.red, border:"none", color:C.white, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"11px", letterSpacing:"2px", padding:"10px 24px", cursor:"pointer", transition:"background 0.2s" }}>
            {copied ? "COPIED!" : "COPY ALL"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PrintView({ answers, results, onBack }) {
  const date = new Date().toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" });
  const h2Style = { fontSize:"11px", color:"#cc0000", textTransform:"uppercase", letterSpacing:"2px", fontFamily:"Arial", marginTop:"32px", marginBottom:"12px" };
  return (
    <div style={{ fontFamily:"Georgia,serif", maxWidth:"780px", margin:"40px auto", padding:"0 24px", color:"#111", lineHeight:1.7 }}>
      <div className="no-print" style={{ display:"flex", gap:"12px", marginBottom:"24px", flexWrap:"wrap", alignItems:"center" }}>
        <button onClick={() => window.print()} style={{ background:"#cc0000", color:"white", border:"none", padding:"12px 28px", fontFamily:"Arial", fontSize:"12px", letterSpacing:"2px", cursor:"pointer" }}>PRINT / SAVE AS PDF</button>
        <button onClick={onBack} style={{ background:"transparent", border:"1px solid #999", color:"#555", padding:"12px 28px", fontFamily:"Arial", fontSize:"12px", letterSpacing:"2px", cursor:"pointer" }}>BACK</button>
        <span style={{ fontSize:"12px", color:"#888" }}>In the print dialog, set destination to "Save as PDF".</span>
      </div>
      <h1 style={{ fontSize:"32px", borderBottom:"3px solid #cc0000", paddingBottom:"12px", marginBottom:"8px" }}>First Principles Analysis</h1>
      <p style={{ color:"#888", fontSize:"13px", fontFamily:"Arial", marginBottom:"32px" }}>Generated {date}</p>
      <h2 style={h2Style}>Your Responses</h2>
      {QS.map((q, i) => (
        <div key={i} style={{ marginBottom:"20px" }}>
          <div style={{ fontSize:"10px", textTransform:"uppercase", letterSpacing:"2px", color:"#888", fontFamily:"Arial" }}>{String(i+1).padStart(2,"0")} {q.label}</div>
          <div style={{ fontStyle:"italic", color:"#444", marginBottom:"6px" }}>{q.question}</div>
          <div style={{ background:"#f7f7f7", borderLeft:"3px solid #cc0000", padding:"10px 16px", fontSize:"14px" }}>{answers[i] || "(no answer)"}</div>
        </div>
      ))}
      <h2 style={h2Style}>Root Cause</h2>
      <div style={{ fontSize:"18px", fontWeight:"bold", color:"#cc0000", borderLeft:"4px solid #cc0000", paddingLeft:"16px" }}>{results.rootCause}</div>
      <h2 style={h2Style}>Hidden Assumptions Still in Play</h2>
      {(results.hiddenAssumptions || []).map((a, i) => (
        <div key={i} style={{ marginBottom:"8px", paddingLeft:"20px", position:"relative", fontSize:"14px" }}>
          <span style={{ position:"absolute", left:"4px", color:"#cc0000" }}>*</span>{a}
        </div>
      ))}
      <h2 style={h2Style}>Breakthrough Insights</h2>
      {(results.breakthroughInsights || []).map((b, i) => (
        <div key={i} style={{ marginBottom:"8px", paddingLeft:"20px", position:"relative", fontSize:"14px" }}>
          <span style={{ position:"absolute", left:"4px", color:"#cc0000" }}>!</span>{b}
        </div>
      ))}
      <h2 style={h2Style}>Proposed Solutions</h2>
      {(results.proposedSolutions || []).map((s, i) => (
        <div key={i} style={{ border:"1px solid #ddd", padding:"16px", marginBottom:"12px", borderLeft:"4px solid #cc0000" }}>
          <div style={{ fontWeight:"bold", fontSize:"15px", marginBottom:"6px" }}>{s.title}</div>
          <div style={{ fontSize:"13px", color:"#333", marginBottom:"8px" }}>{s.description}</div>
          <div style={{ fontStyle:"italic", color:"#666", fontSize:"12px", borderTop:"1px solid #eee", paddingTop:"8px" }}>{"-> "}{s.whyNovel}</div>
        </div>
      ))}
      <h2 style={h2Style}>Next Steps</h2>
      {(results.nextSteps || []).map((s, i) => (
        <div key={i} style={{ display:"flex", gap:"12px", alignItems:"flex-start", marginBottom:"8px", fontSize:"14px" }}>
          <span style={{ background:"#cc0000", color:"white", borderRadius:"2px", padding:"1px 7px", fontSize:"12px", fontFamily:"Arial", flexShrink:0 }}>{String(i+1).padStart(2,"0")}</span>
          {s}
        </div>
      ))}
    </div>
  );
}

function Results({ data, onReset, onPrint, onCopy }) {
  const sec = (label) => (
    <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"10px", letterSpacing:"4px", color:C.mid, marginBottom:"20px" }}>{label}</div>
  );
  return (
    <div style={{ maxWidth:"760px", margin:"0 auto", padding:"40px 24px 80px" }}>
      <div style={{ marginBottom:"56px", animation:"fadeUp 0.5s ease both" }}>
        <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"11px", letterSpacing:"5px", color:C.mid, marginBottom:"12px" }}>ANALYSIS COMPLETE</div>
        <h1 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"clamp(36px,6vw,60px)", fontWeight:800, letterSpacing:"2px", color:C.white, lineHeight:0.95, marginBottom:"16px" }}>
          FIRST PRINCIPLES<br /><span style={{ color:C.red }}>ANALYSIS</span>
        </h1>
        <div style={{ width:"60px", height:"2px", background:C.red }} />
      </div>

      <div style={{ marginBottom:"48px", animation:"fadeUp 0.5s 0.1s ease both" }}>
        {sec("ROOT CAUSE")}
        <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"clamp(20px,3vw,28px)", fontWeight:600, color:C.red, lineHeight:1.3, borderLeft:`3px solid ${C.red}`, paddingLeft:"20px" }}>{data.rootCause}</div>
      </div>

      <div style={{ marginBottom:"48px", animation:"fadeUp 0.5s 0.15s ease both" }}>
        {sec("HIDDEN ASSUMPTIONS STILL IN PLAY")}
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {(data.hiddenAssumptions || []).map((a, i) => (
            <div key={i} style={{ display:"flex", gap:"14px", fontSize:"12px", color:C.light, lineHeight:1.6 }}>
              <span style={{ fontFamily:"'Barlow Condensed',sans-serif", color:C.crimson, fontWeight:700, fontSize:"13px", minWidth:"20px" }}>{String(i+1).padStart(2,"0")}</span>
              {a}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom:"48px", animation:"fadeUp 0.5s 0.2s ease both" }}>
        {sec("BREAKTHROUGH INSIGHTS")}
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          {(data.breakthroughInsights || []).map((b, i) => (
            <div key={i} style={{ display:"flex", gap:"12px", fontSize:"12px", lineHeight:1.6 }}>
              <span>!</span>
              <span style={{ color:C.white }}>{b}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom:"48px" }}>
        {sec("PROPOSED SOLUTIONS")}
        <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
          {(data.proposedSolutions || []).map((s, i) => <SolutionCard key={i} s={s} idx={i} />)}
        </div>
      </div>

      <div style={{ marginBottom:"64px", animation:"fadeUp 0.5s 0.35s ease both" }}>
        {sec("NEXT STEPS")}
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {(data.nextSteps || []).map((step, i) => (
            <div key={i} style={{ display:"flex", gap:"14px", padding:"14px 16px", background:C.surface, border:`1px solid ${C.border}`, fontSize:"12px", color:C.light, lineHeight:1.6 }}>
              <span style={{ width:"20px", height:"20px", border:`1px solid ${C.mid}`, borderRadius:"2px", flexShrink:0, marginTop:"1px" }} />
              {step}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", justifyContent:"center", gap:"12px", flexWrap:"wrap" }}>
        {[{ label:"DOWNLOAD PDF", fn:onPrint }, { label:"COPY AS TEXT", fn:onCopy }, { label:"START OVER", fn:onReset }].map(({ label, fn }) => (
          <button key={label} onClick={fn}
            style={{ background:"transparent", border:`1px solid ${C.mid}`, color:C.mid, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"12px", letterSpacing:"3px", padding:"14px 28px", cursor:"pointer", transition:"all 0.25s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.red; e.currentTarget.style.color = C.red; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.mid; e.currentTarget.style.color = C.mid; }}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [cur, setCur] = useState("");
  const [phase, setPhase] = useState("intro");
  const [results, setResults] = useState(null);
  const [errMsg, setErrMsg] = useState("");
  const [printMode, setPrintMode] = useState(false);
  const [copyMode, setCopyMode] = useState(false);
  const taRef = useRef(null);

  useEffect(() => {
    if (phase === "questions" && taRef.current) setTimeout(() => taRef.current && taRef.current.focus(), 600);
  }, [idx, phase]);

  const buildText = (ans, res) => {
    if (!res) return "";
    const line = "------------------------------------------------------------";
    const rows = [
      "FIRST PRINCIPLES ANALYSIS",
      "Generated: " + new Date().toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" }),
      "", line, "", "YOUR RESPONSES", "",
    ];
    QS.forEach((q, i) => {
      rows.push(String(i+1).padStart(2,"0") + " -- " + q.label);
      rows.push(q.question);
      rows.push(ans[i] || "(no answer)");
      rows.push("");
    });
    rows.push(line, "", "ROOT CAUSE", "", res.rootCause, "", line, "", "HIDDEN ASSUMPTIONS", "");
    (res.hiddenAssumptions || []).forEach((a, i) => rows.push(String(i+1).padStart(2,"0") + "  " + a));
    rows.push("", line, "", "BREAKTHROUGH INSIGHTS", "");
    (res.breakthroughInsights || []).forEach(b => rows.push("* " + b));
    rows.push("", line, "", "PROPOSED SOLUTIONS", "");
    (res.proposedSolutions || []).forEach(s => { rows.push(s.title); rows.push(s.description); rows.push("-> " + s.whyNovel); rows.push(""); });
    rows.push(line, "", "NEXT STEPS", "");
    (res.nextSteps || []).forEach((s, i) => rows.push(String(i+1).padStart(2,"0") + "  " + s));
    return rows.join("\n");
  };

  const submit = async () => {
    if (!cur.trim()) return;
    const newAns = { ...answers, [idx]: cur.trim() };
    setAnswers(newAns);
    setCur("");
    if (idx < QS.length - 1) {
      setIdx(i => i + 1);
    } else {
      setPhase("loading");
      await analyze(newAns);
    }
  };

  const onKey = e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); };

  const analyze = async (allAns) => {
    const body = QS.map((q, i) => "Q" + (i+1) + " " + q.label + ": " + q.question + "\nAnswer: " + (allAns[i] || "(no answer)")).join("\n\n");
    const sys = "You are a world-class first principles thinking coach. Analyze the user responses and return ONLY a valid JSON object with no extra text, preamble, or markdown fences. Schema: {\"rootCause\":\"string\",\"hiddenAssumptions\":[\"string\"],\"breakthroughInsights\":[\"string\"],\"proposedSolutions\":[{\"title\":\"string\",\"description\":\"string\",\"whyNovel\":\"string\"}],\"nextSteps\":[\"string\"]}. Be specific and bold.";
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1500, system: sys, messages: [{ role: "user", content: body }] }),
      });
      const data = await res.json();
      const raw = (data.content || []).map(b => b.text || "").join("");
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setResults(parsed);
      setPhase("results");
    } catch (e) {
      setErrMsg("Analysis failed. Please try again.");
      setPhase("error");
    }
  };

  const reset = () => { setIdx(0); setAnswers({}); setCur(""); setResults(null); setPhase("intro"); setErrMsg(""); setPrintMode(false); setCopyMode(false); };

  const q = QS[idx];

  if (printMode && results) {
    return (
      <>
        <style>{gStyles}</style>
        <PrintView answers={answers} results={results} onBack={() => setPrintMode(false)} />
      </>
    );
  }

  return (
    <>
      <style>{gStyles}</style>
      <div className="noise" />
      {copyMode && results && <CopyModal text={buildText(answers, results)} onClose={() => setCopyMode(false)} />}
      <div style={{ position:"relative", zIndex:1, minHeight:"100vh", background:C.bg, color:C.white }}>

        {phase === "intro" && (
          <div style={{ maxWidth:"680px", margin:"0 auto", padding:"80px 24px", display:"flex", flexDirection:"column", minHeight:"100vh", justifyContent:"center", animation:"fadeUp 0.7s ease both" }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"10px", letterSpacing:"5px", color:C.mid, marginBottom:"24px" }}>A STRUCTURED THINKING TOOL</div>
            <h1 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"clamp(48px,8vw,80px)", fontWeight:800, lineHeight:0.92, marginBottom:"32px", color:C.white }}>
              FIRST<br /><span style={{ color:C.red }}>PRINCIPLES</span><br />THINKING
            </h1>
            <div style={{ width:"40px", height:"3px", background:C.red, marginBottom:"32px" }} />
            <p style={{ fontSize:"13px", color:C.light, lineHeight:1.8, marginBottom:"16px", maxWidth:"480px" }}>Break your problem down to its most basic, undeniable truths, then build a novel solution from scratch.</p>
            <p style={{ fontSize:"12px", color:C.mid, lineHeight:1.8, marginBottom:"56px", maxWidth:"480px" }}>7 focused questions. One at a time. AI-powered analysis at the end.</p>
            <button onClick={() => setPhase("questions")}
              style={{ alignSelf:"flex-start", background:C.red, border:"none", color:C.white, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"13px", letterSpacing:"4px", padding:"16px 40px", cursor:"pointer", fontWeight:700 }}
              onMouseEnter={e => e.currentTarget.style.background = C.crimson}
              onMouseLeave={e => e.currentTarget.style.background = C.red}>
              BEGIN ANALYSIS
            </button>
          </div>
        )}

        {phase === "questions" && (
          <div style={{ maxWidth:"680px", margin:"0 auto", padding:"60px 24px 80px" }}>
            <ProgressBar current={idx} total={QS.length} />
            {idx > 0 && (
              <div style={{ marginBottom:"40px" }}>
                {Array.from({ length: idx }).map((_, i) => <Collapsed key={i} q={QS[i]} answer={answers[i]} />)}
              </div>
            )}
            <div key={idx} className="qa">
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"10px", letterSpacing:"4px", color:C.red, marginBottom:"12px", fontWeight:700 }}>
                {String(idx+1).padStart(2,"0")} / {String(QS.length).padStart(2,"0")} {q.label}
              </div>
              <h2 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"clamp(24px,4vw,36px)", fontWeight:700, color:C.white, lineHeight:1.2, marginBottom:"12px" }}>{q.question}</h2>
              <p style={{ fontSize:"12px", color:C.mid, lineHeight:1.7, marginBottom:"28px" }}>{q.sub}</p>
              <textarea ref={taRef} value={cur} onChange={e => setCur(e.target.value)} onKeyDown={onKey} placeholder={q.placeholder} rows={5}
                style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderTop:`2px solid ${C.red}`, color:C.white, fontFamily:"'DM Mono',monospace", fontSize:"13px", lineHeight:1.7, padding:"20px", resize:"vertical", marginBottom:"20px", caretColor:C.red }} />
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontSize:"11px", color:C.mid }}>Ctrl / Cmd + Enter to submit</span>
                <button onClick={submit} disabled={!cur.trim()}
                  style={{ background: cur.trim() ? C.red : C.border, border:"none", color: cur.trim() ? C.white : C.mid, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"12px", letterSpacing:"3px", padding:"14px 32px", cursor: cur.trim() ? "pointer" : "default", fontWeight:700 }}
                  onMouseEnter={e => { if (cur.trim()) e.currentTarget.style.background = C.crimson; }}
                  onMouseLeave={e => { if (cur.trim()) e.currentTarget.style.background = C.red; }}>
                  {idx < QS.length - 1 ? "NEXT" : "ANALYZE"}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === "loading" && <Loader />}

        {phase === "results" && results && (
          <Results data={results} onReset={reset} onPrint={() => setPrintMode(true)} onCopy={() => setCopyMode(true)} />
        )}

        {phase === "error" && (
          <div style={{ maxWidth:"480px", margin:"0 auto", padding:"80px 24px", textAlign:"center" }}>
            <div style={{ fontSize:"32px", marginBottom:"16px" }}>!</div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"20px", color:C.red, marginBottom:"12px", letterSpacing:"1px" }}>ANALYSIS FAILED</div>
            <div style={{ fontSize:"12px", color:C.mid, marginBottom:"32px" }}>{errMsg}</div>
            <button onClick={() => { setPhase("loading"); analyze(answers); }}
              style={{ background:"transparent", border:`1px solid ${C.red}`, color:C.red, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"12px", letterSpacing:"3px", padding:"12px 32px", cursor:"pointer", marginRight:"16px" }}>
              RETRY
            </button>
            <button onClick={reset}
              style={{ background:"transparent", border:`1px solid ${C.mid}`, color:C.mid, fontFamily:"'Barlow Condensed',sans-serif", fontSize:"12px", letterSpacing:"3px", padding:"12px 32px", cursor:"pointer" }}>
              START OVER
            </button>
          </div>
        )}
      </div>
    </>
  );
}