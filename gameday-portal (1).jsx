import { useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// LOBBIE / FHIR INTEGRATION LAYER
// ─────────────────────────────────────────────────────────────────────────────
const LOBBIE_CONFIG = {
  baseUrl: "https://YOUR_CLINIC.my.lobbie.com/fhir/r4",
  clientId: "YOUR_CLIENT_ID",
  clientSecret: "YOUR_CLIENT_SECRET",
  tokenUrl: "https://YOUR_CLINIC.my.lobbie.com/oauth2/token",
};

const lobbieAPI = {
  _token: null, _tokenExpiry: 0,
  async getToken() {
    if (this._token && Date.now() < this._tokenExpiry) return this._token;
    // TODO: POST to LOBBIE_CONFIG.tokenUrl with client_credentials grant
    this._tokenExpiry = Date.now() + 3500_000;
    this._token = "MOCK_TOKEN";
    return this._token;
  },
  async get(resource, params = {}) {
    // TODO: uncomment for live Lobbie FHIR calls
    // const token = await this.getToken();
    // const qs = new URLSearchParams(params).toString();
    // const res = await fetch(`${LOBBIE_CONFIG.baseUrl}/${resource}${qs ? "?" + qs : ""}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/fhir+json" } });
    // return res.json();
    return null;
  },
  async post(resource, body) {
    // TODO: uncomment for live Lobbie FHIR calls
    // const token = await this.getToken();
    // const res = await fetch(`${LOBBIE_CONFIG.baseUrl}/${resource}`, { method:"POST", headers:{ Authorization:`Bearer ${token}`, "Content-Type":"application/fhir+json" }, body: JSON.stringify(body) });
    // return res.json();
    return { resourceType: resource, id: "new-" + Date.now() };
  },
  appointments: (pid) => lobbieAPI.get("Appointment", { patient: pid, _sort: "-date" }),
  medications:  (pid) => lobbieAPI.get("MedicationRequest", { patient: pid }),
  documents:    (pid) => lobbieAPI.get("DocumentReference", { patient: pid, _sort: "-date" }),
  observations: (pid) => lobbieAPI.get("Observation", { patient: pid, category: "vital-signs", _sort: "-date" }),
  messages:     (pid) => lobbieAPI.get("Communication", { subject: pid, _sort: "-sent" }),
  sendMessage:  (payload) => lobbieAPI.post("Communication", payload),
  requestRefill:(medId) => lobbieAPI.post("MedicationRequest", { resourceType:"MedicationRequest", basedOn:[{ reference:`MedicationRequest/${medId}` }], intent:"refill-request" }),
  bookAppt:     (payload) => lobbieAPI.post("Appointment", payload),
};

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
const MOCK = {
  patient: { id: "GD-04821", name: "Marcus Williams", dob: "Jul 22, 1985", provider: "Dr. Ryan Callahan, MD", insurance: "Aetna #771-4482" },
  appointments: [
    { id:"a1", type:"Testosterone Lab Panel",    provider:"Dr. Ryan Callahan", date:"Apr 25, 2026", time:"8:00 AM",  status:"upcoming",  location:"Game Day – Suite 110" },
    { id:"a2", type:"ED Consultation",           provider:"Dr. Ryan Callahan", date:"May 3, 2026",  time:"11:30 AM", status:"upcoming",  location:"Game Day – Suite 110" },
    { id:"a3", type:"Annual Men's Health Exam",  provider:"Dr. Ryan Callahan", date:"Jan 14, 2026", time:"9:00 AM",  status:"completed", location:"Game Day – Suite 110" },
    { id:"a4", type:"TRT Follow-up",             provider:"Dr. Ryan Callahan", date:"Oct 22, 2025", time:"2:00 PM",  status:"completed", location:"Telehealth" },
  ],
  prescriptions: [
    { id:"r1", name:"Testosterone Cypionate", dose:"200mg/mL", freq:"Every 2 weeks (injection)", refills:5, filled:"Apr 1, 2026",  status:"active", cat:"TRT" },
    { id:"r2", name:"Anastrozole",            dose:"0.5mg",    freq:"Twice weekly",              refills:3, filled:"Apr 1, 2026",  status:"active", cat:"TRT" },
    { id:"r3", name:"Sildenafil",             dose:"50mg",     freq:"As needed",                 refills:2, filled:"Mar 15, 2026",status:"active", cat:"Sexual Health" },
    { id:"r4", name:"Clomiphene Citrate",     dose:"25mg",     freq:"Every other day",           refills:0, filled:"Sep 10, 2025",status:"done",   cat:"Fertility" },
  ],
  records: [
    { id:"d1", type:"Lab Results",   date:"Apr 1, 2026",  title:"Total Testosterone + Free T Panel", provider:"Quest Diagnostics" },
    { id:"d2", type:"Visit Summary", date:"Jan 14, 2026", title:"Annual Men's Health Exam",          provider:"Dr. Ryan Callahan" },
    { id:"d3", type:"Lab Results",   date:"Oct 20, 2025", title:"Complete Blood Count (CBC)",        provider:"Quest Diagnostics" },
    { id:"d4", type:"Visit Summary", date:"Oct 22, 2025", title:"TRT Follow-up – Dose Adjustment",  provider:"Dr. Ryan Callahan" },
    { id:"d5", type:"Imaging",       date:"Jul 3, 2025",  title:"Testicular Ultrasound",             provider:"Radiology Partners" },
  ],
  services: [
    { id:1, icon:"⚡", name:"TRT / Hormone Therapy",  desc:"Testosterone optimization, estrogen management, peptides" },
    { id:2, icon:"🏋️", name:"Weight & Body Comp",     desc:"Semaglutide, tirzepatide, body composition analysis" },
    { id:3, icon:"❤️", name:"Sexual Health",           desc:"ED treatment, libido support, low T consultations" },
    { id:4, icon:"🧪", name:"Advanced Lab Work",       desc:"Hormone panels, metabolic markers, genetic screening" },
    { id:5, icon:"😴", name:"Sleep & Energy",          desc:"Sleep studies, fatigue workups, CPAP support" },
    { id:6, icon:"🧠", name:"Mental Performance",      desc:"Nootropics, mood support, stress & cortisol management" },
    { id:7, icon:"💉", name:"IV Therapy & Peptides",   desc:"NAD+, BPC-157, CJC-1295, Myers Cocktail" },
    { id:8, icon:"🩺", name:"Primary Care for Men",    desc:"Physicals, screenings, preventive care" },
  ],
  messages: [
    { id:"m1", from:"Dr. Ryan Callahan",  role:"Physician",     preview:"Your latest testosterone levels came back — total T is at 742 ng/dL, right in our target range. Great progress. No dose changes needed.", time:"Today, 10:22 AM", unread:true,  avatar:"RC" },
    { id:"m2", from:"Game Day Front Desk",role:"Office Staff",   preview:"Your Testosterone Cypionate refill has been sent to Talon Pharmacy. Allow 1–2 business days for processing.",                           time:"Yesterday",       unread:false, avatar:"GD" },
    { id:"m3", from:"Nurse Jessica",      role:"Clinical Staff", preview:"Reminder: Please fast for 10 hours before your Apr 25 lab draw. Water is fine.",                                                        time:"Apr 17",          unread:false, avatar:"NJ" },
  ],
  vitals: [
    { label:"Total Testosterone", value:"742 ng/dL",  trend:"↑", good:true,  date:"Apr 1" },
    { label:"Free Testosterone",  value:"18.4 pg/mL", trend:"↑", good:true,  date:"Apr 1" },
    { label:"Estradiol (E2)",     value:"28 pg/mL",   trend:"→", good:true,  date:"Apr 1" },
    { label:"PSA",                value:"1.1 ng/mL",  trend:"→", good:true,  date:"Jan 14" },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// BRAND TOKENS  — black / Game Day crimson / white
// ─────────────────────────────────────────────────────────────────────────────
const B = {
  black:      "#0A0A0A",
  darkBg:     "#111111",
  card:       "#1A1A1A",
  cardBorder: "#2A2A2A",
  surface:    "#222222",
  red:        "#C0272D",
  redBright:  "#E03035",
  redFaint:   "rgba(192,39,45,0.12)",
  redMid:     "rgba(192,39,45,0.28)",
  white:      "#FFFFFF",
  offWhite:   "#F0F0F0",
  muted:      "#888888",
  dim:        "#444444",
  green:      "#22C55E",
  greenFaint: "rgba(34,197,94,0.12)",
};

// ─────────────────────────────────────────────────────────────────────────────
// GAME DAY LOGO — SVG matching the real brand
// GAME (red) + DAY (white) on line 1 | MEN'S (white) + HEALTH (red) on line 2
// white laurel wreaths on each side
// ─────────────────────────────────────────────────────────────────────────────
function GameDayLogo({ size = "md" }) {
  const w = size === "sm" ? 200 : size === "lg" ? 300 : 248;
  const h = Math.round(w * 0.32);

  // Laurel leaves — drawn as simple leaf shapes fanning outward
  function Laurel({ flip = false }) {
    const leaves = [
      { angle: -60, d: 1.0 }, { angle: -44, d: 1.0 }, { angle: -28, d: 1.0 },
      { angle: -12, d: 1.0 }, { angle:   4, d: 1.0 },
    ];
    const cx = flip ? 18 : 18;
    const cy = 36;
    const baseAngle = flip ? 10 : 10;

    return (
      <g transform={flip ? `translate(${w},0) scale(-1,1)` : ""}>
        {leaves.map((lf, i) => {
          const angle = (baseAngle + lf.angle) * (Math.PI / 180);
          const len = 14 * lf.d;
          const ex = cx + Math.cos(angle) * len;
          const ey = cy + Math.sin(angle) * len;
          const perp = angle + Math.PI / 2;
          const bw = 4;
          const c1x = cx + Math.cos(perp) * bw;
          const c1y = cy + Math.sin(perp) * bw;
          const c2x = cx - Math.cos(perp) * bw;
          const c2y = cy - Math.sin(perp) * bw;
          return (
            <path key={i}
              d={`M${cx},${cy} Q${c1x},${c1y} ${ex},${ey} Q${c2x},${c2y} ${cx},${cy}`}
              fill="white" opacity="0.88"
            />
          );
        })}
        {/* stem */}
        <path d={`M${cx},${cy} Q${cx + (flip?-1:1)*4},${cy - 20} ${cx + (flip?-1:1)*10},${cy - 32}`}
          stroke="white" strokeWidth="1.2" fill="none" opacity="0.6" strokeLinecap="round" />
      </g>
    );
  }

  const fs1 = Math.round(w * 0.165);  // GAMEDAY font size
  const fs2 = Math.round(w * 0.074);  // MEN'S HEALTH font size
  const midX = w / 2;
  const line1Y = h * 0.60;
  const line2Y = h * 0.88;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} xmlns="http://www.w3.org/2000/svg">
      <Laurel flip={false} />
      <Laurel flip={true}  />

      {/* GAME — crimson */}
      <text textAnchor="end" x={midX - 2} y={line1Y}
        fontFamily="'Barlow Condensed', 'Arial Narrow', Impact, sans-serif"
        fontWeight="900" fontSize={fs1} fill={B.red} letterSpacing="1">
        GAME
      </text>

      {/* DAY — white */}
      <text textAnchor="start" x={midX + 2} y={line1Y}
        fontFamily="'Barlow Condensed', 'Arial Narrow', Impact, sans-serif"
        fontWeight="900" fontSize={fs1} fill={B.white} letterSpacing="1">
        DAY
      </text>

      {/* divider line under GAMEDAY */}
      <line x1={midX - 70} y1={line1Y + 3} x2={midX + 70} y2={line1Y + 3} stroke={B.red} strokeWidth="1" opacity="0.4" />

      {/* MEN'S — white */}
      <text textAnchor="end" x={midX - 2} y={line2Y}
        fontFamily="'Barlow Condensed', 'Arial Narrow', Impact, sans-serif"
        fontWeight="700" fontSize={fs2} fill={B.white} letterSpacing="4">
        MEN'S
      </text>

      {/* HEALTH — red */}
      <text textAnchor="start" x={midX + 2} y={line2Y}
        fontFamily="'Barlow Condensed', 'Arial Narrow', Impact, sans-serif"
        fontWeight="700" fontSize={fs2} fill={B.red} letterSpacing="4">
        HEALTH
      </text>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
const RedBar = ({ style = {} }) => (
  <div style={{ height:2, width:40, background:B.red, borderRadius:2, ...style }} />
);

const Chip = ({ children, color = B.red, bg = B.redFaint }) => (
  <span style={{ display:"inline-flex", alignItems:"center", fontSize:9, fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase", color, background:bg, borderRadius:3, padding:"3px 8px", fontFamily:"'Barlow Condensed', sans-serif" }}>
    {children}
  </span>
);

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick}
    style={{ background:B.card, border:`1px solid ${B.cardBorder}`, borderRadius:12, padding:16, cursor:onClick?"pointer":"default", transition:"border-color 0.2s", ...style }}
    onMouseEnter={e => onClick && (e.currentTarget.style.borderColor = B.red + "70")}
    onMouseLeave={e => onClick && (e.currentTarget.style.borderColor = B.cardBorder)}>
    {children}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", style = {}, disabled = false }) => {
  const v = {
    primary: { background:`linear-gradient(135deg,${B.red},${B.redBright})`, color:B.white, border:"none" },
    ghost:   { background:"transparent", color:B.red, border:`1px solid ${B.red}60` },
    danger:  { background:B.redFaint, color:B.redBright, border:`1px solid ${B.red}40` },
    dim:     { background:B.surface, color:B.muted, border:`1px solid ${B.cardBorder}` },
  };
  return (
    <button disabled={disabled} onClick={onClick}
      style={{ ...v[variant], borderRadius:8, padding:"10px 16px", fontSize:13, fontWeight:800, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.07em", cursor:disabled?"not-allowed":"pointer", opacity:disabled?0.4:1, transition:"transform 0.1s", textTransform:"uppercase", ...style }}
      onMouseDown={e => !disabled && (e.currentTarget.style.transform = "scale(0.97)")}
      onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}>
      {children}
    </button>
  );
};

const SectionHead = ({ title, action, onAction }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
    <h3 style={{ margin:0, fontSize:10, fontWeight:800, color:B.dim, letterSpacing:"0.14em", textTransform:"uppercase", fontFamily:"'Barlow Condensed', sans-serif" }}>{title}</h3>
    {action && <button onClick={onAction} style={{ background:"none", border:"none", color:B.red, fontSize:11, fontWeight:800, cursor:"pointer", padding:0, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.06em", textTransform:"uppercase" }}>{action} →</button>}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: HOME
// ─────────────────────────────────────────────────────────────────────────────
function HomeScreen({ setTab }) {
  const next   = MOCK.appointments.find(a => a.status === "upcoming");
  const unread = MOCK.messages.filter(m => m.unread).length;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20, padding:"0 16px 28px" }}>

      {/* HERO */}
      <div style={{ margin:"0 -16px", padding:"44px 24px 28px", background:`linear-gradient(170deg,${B.black} 0%,#160404 55%,#1c0606 100%)`, position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, backgroundImage:`repeating-linear-gradient(65deg,${B.red}07 0px,${B.red}07 1px,transparent 1px,transparent 28px)`, pointerEvents:"none" }} />
        <div style={{ position:"relative", display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center", gap:10 }}>
          <GameDayLogo size="md" />
          <div style={{ width:"80%", height:1, background:`linear-gradient(90deg,transparent,${B.red}50,transparent)` }} />
          <div>
            <p style={{ margin:"0 0 2px", color:B.muted, fontSize:12, fontFamily:"'Barlow', sans-serif" }}>Welcome back,</p>
            <h1 style={{ margin:"0 0 2px", color:B.white, fontSize:26, fontWeight:800, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.03em" }}>{MOCK.patient.name}</h1>
            <p style={{ margin:0, color:B.dim, fontSize:10, letterSpacing:"0.06em", fontFamily:"'Barlow Condensed', sans-serif" }}>ID {MOCK.patient.id} · {MOCK.patient.provider}</p>
          </div>
          {unread > 0 && (
            <div onClick={() => setTab("messages")}
              style={{ display:"inline-flex", alignItems:"center", gap:8, background:B.redFaint, border:`1px solid ${B.red}50`, borderRadius:8, padding:"8px 16px", cursor:"pointer", marginTop:2 }}>
              <div style={{ width:18, height:18, borderRadius:"50%", background:B.red, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color:B.white }}>{unread}</div>
              <span style={{ color:B.offWhite, fontSize:12, fontWeight:700, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.06em" }}>NEW MESSAGE FROM DR. CALLAHAN</span>
            </div>
          )}
        </div>
      </div>

      {/* LAB SNAPSHOT */}
      <div>
        <SectionHead title="Latest Lab Snapshot" action="All Records" onAction={() => setTab("records")} />
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {MOCK.vitals.map(v => (
            <Card key={v.label} style={{ padding:"12px 14px" }}>
              <div style={{ fontSize:9, color:B.dim, marginBottom:4, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.08em", textTransform:"uppercase" }}>{v.label}</div>
              <div style={{ display:"flex", alignItems:"baseline", gap:6 }}>
                <span style={{ fontSize:16, fontWeight:800, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{v.value}</span>
                <span style={{ fontSize:14, color:v.good ? B.green : B.redBright }}>{v.trend}</span>
              </div>
              <div style={{ fontSize:9, color:B.dim, marginTop:2 }}>{v.date}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div>
        <SectionHead title="Quick Actions" />
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {[
            { icon:"📅", label:"Book Visit",       tab:"appointments", bg:B.redFaint,                     color:B.redBright },
            { icon:"💊", label:"Refill Rx",         tab:"prescriptions",bg:"rgba(96,165,250,0.08)",        color:"#60A5FA" },
            { icon:"💬", label:"Message Team",      tab:"messages",     bg:"rgba(34,197,94,0.08)",          color:B.green },
            { icon:"🧪", label:"View Records",      tab:"records",      bg:"rgba(255,255,255,0.05)",        color:B.offWhite },
          ].map(q => (
            <button key={q.label} onClick={() => setTab(q.tab)}
              style={{ background:q.bg, border:`1px solid ${q.color}20`, borderRadius:12, padding:"16px 12px", cursor:"pointer", textAlign:"left" }}
              onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
              onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}>
              <div style={{ fontSize:22, marginBottom:8 }}>{q.icon}</div>
              <div style={{ fontSize:12, fontWeight:800, color:q.color, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.05em", textTransform:"uppercase" }}>{q.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* NEXT APPOINTMENT */}
      {next && (
        <div>
          <SectionHead title="Next Appointment" action="All Visits" onAction={() => setTab("appointments")} />
          <Card style={{ borderLeft:`3px solid ${B.red}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <p style={{ margin:"0 0 4px", fontWeight:800, fontSize:15, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{next.type}</p>
                <p style={{ margin:"0 0 2px", fontSize:13, color:B.muted }}>{next.provider}</p>
                <p style={{ margin:0, fontSize:11, color:B.dim }}>📍 {next.location}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ margin:"0 0 2px", fontWeight:800, fontSize:13, color:B.redBright }}>{next.date}</p>
                <p style={{ margin:0, fontSize:11, color:B.muted }}>{next.time}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* SERVICES STRIP */}
      <div>
        <SectionHead title="Our Programs" action="All Services" onAction={() => setTab("services")} />
        <div style={{ display:"flex", gap:10, overflowX:"auto", paddingBottom:4, scrollbarWidth:"none" }}>
          {MOCK.services.slice(0,5).map(s => (
            <div key={s.id} style={{ minWidth:82, background:B.card, border:`1px solid ${B.cardBorder}`, borderRadius:12, padding:"12px 8px", textAlign:"center", flexShrink:0 }}>
              <div style={{ fontSize:22, marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontSize:9, fontWeight:800, color:B.muted, lineHeight:1.3, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.04em", textTransform:"uppercase" }}>{s.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: APPOINTMENTS
// ─────────────────────────────────────────────────────────────────────────────
function AppointmentsScreen() {
  const [showForm, setShowForm] = useState(false);
  const [done,     setDone]     = useState(false);
  const [form, setForm] = useState({ type:"Testosterone Consult", provider:"Dr. Ryan Callahan", date:"", time:"Morning (8–12)", reason:"" });

  const handleBook = async () => {
    // TODO: await lobbieAPI.bookAppt({ resourceType:"Appointment", status:"proposed", ... });
    setDone(true);
    setTimeout(() => { setShowForm(false); setDone(false); }, 2200);
  };

  if (showForm) return (
    <div style={{ padding:"24px 16px" }}>
      <button onClick={() => setShowForm(false)}
        style={{ background:"none", border:"none", color:B.red, fontSize:12, fontWeight:800, cursor:"pointer", marginBottom:16, padding:0, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.07em", textTransform:"uppercase" }}>← Back</button>
      <GameDayLogo size="sm" />
      <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Request Appointment</h2>
      <p style={{ margin:"0 0 14px", fontSize:11, color:B.dim }}>Syncs directly to the clinic via Lobbie scheduling.</p>
      <RedBar style={{ marginBottom:18 }} />
      {[
        { label:"Visit Type",     key:"type",     type:"select", opts:["Testosterone Consult","TRT Follow-up","ED Consultation","Lab Draw","Weight Loss Consult","Annual Men's Health Exam","Peptide / IV Therapy","Telehealth Visit"] },
        { label:"Provider",       key:"provider", type:"select", opts:["Dr. Ryan Callahan","No Preference"] },
        { label:"Preferred Date", key:"date",     type:"date" },
        { label:"Preferred Time", key:"time",     type:"select", opts:["Morning (8–12)","Afternoon (12–5)","No Preference"] },
        { label:"Reason / Notes", key:"reason",   type:"textarea" },
      ].map(f => (
        <div key={f.key} style={{ marginBottom:14 }}>
          <label style={{ display:"block", fontSize:9, fontWeight:800, color:B.dim, marginBottom:6, textTransform:"uppercase", letterSpacing:"0.1em", fontFamily:"'Barlow Condensed', sans-serif" }}>{f.label}</label>
          {f.type === "select" ? (
            <select value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
              style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${B.cardBorder}`, fontSize:14, color:B.white, background:B.card, fontFamily:"'Barlow', sans-serif", appearance:"none", boxSizing:"border-box" }}>
              {f.opts.map(o => <option key={o}>{o}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea rows={3} value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
              style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${B.cardBorder}`, fontSize:14, color:B.white, background:B.card, resize:"none", fontFamily:"'Barlow', sans-serif", boxSizing:"border-box" }} placeholder="Optional…" />
          ) : (
            <input type="date" value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
              style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${B.cardBorder}`, fontSize:14, color:B.white, background:B.card, boxSizing:"border-box", fontFamily:"'Barlow', sans-serif" }} />
          )}
        </div>
      ))}
      <Btn onClick={handleBook} style={{ width:"100%", padding:15, fontSize:14, borderRadius:10 }}>
        {done ? "✓ Request Sent to Lobbie" : "Submit Request"}
      </Btn>
      <p style={{ textAlign:"center", fontSize:9, color:B.dim, marginTop:10, letterSpacing:"0.06em" }}>POWERED BY LOBBIE · HIPAA-COMPLIANT</p>
    </div>
  );

  return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <GameDayLogo size="sm" />
          <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Appointments</h2>
          <RedBar />
        </div>
        <Btn onClick={() => setShowForm(true)} style={{ fontSize:12, marginTop:4 }}>+ Book</Btn>
      </div>
      <div>
        <SectionHead title="Upcoming" />
        {MOCK.appointments.filter(a => a.status === "upcoming").map(a => (
          <Card key={a.id} style={{ marginBottom:10, borderLeft:`3px solid ${B.red}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <p style={{ margin:"0 0 4px", fontWeight:800, fontSize:15, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{a.type}</p>
                <p style={{ margin:"0 0 2px", fontSize:13, color:B.muted }}>{a.provider}</p>
                <p style={{ margin:0, fontSize:11, color:B.dim }}>📍 {a.location}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ margin:"0 0 2px", fontWeight:800, fontSize:13, color:B.redBright }}>{a.date}</p>
                <p style={{ margin:"0 0 8px", fontSize:11, color:B.muted }}>{a.time}</p>
                <Chip>Upcoming</Chip>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, marginTop:12 }}>
              <Btn variant="ghost"  style={{ flex:1, fontSize:11 }}>Reschedule</Btn>
              <Btn variant="danger" style={{ flex:1, fontSize:11 }}>Cancel</Btn>
            </div>
          </Card>
        ))}
      </div>
      <div>
        <SectionHead title="Past Visits" />
        {MOCK.appointments.filter(a => a.status === "completed").map(a => (
          <Card key={a.id} style={{ marginBottom:8, opacity:0.55 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <p style={{ margin:"0 0 2px", fontWeight:800, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{a.type}</p>
                <p style={{ margin:0, fontSize:11, color:B.muted }}>{a.provider} · {a.date}</p>
              </div>
              <Chip color={B.muted} bg={B.surface}>Done</Chip>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: PRESCRIPTIONS
// ─────────────────────────────────────────────────────────────────────────────
function PrescriptionsScreen() {
  const [requested, setRequested] = useState([]);
  const catColor = { TRT:"#EF4444", "Sexual Health":"#60A5FA", Fertility:B.green };

  return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:20 }}>
      <div>
        <GameDayLogo size="sm" />
        <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Prescriptions</h2>
        <RedBar />
      </div>
      <div>
        <SectionHead title="Active Medications" />
        {MOCK.prescriptions.filter(p => p.status === "active").map(p => {
          const cc = catColor[p.cat] || B.red;
          return (
            <Card key={p.id} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4, flexWrap:"wrap" }}>
                    <p style={{ margin:0, fontWeight:800, fontSize:16, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{p.name}</p>
                    <Chip color={cc} bg={`${cc}18`}>{p.cat}</Chip>
                  </div>
                  <p style={{ margin:0, fontSize:13, color:B.muted }}>{p.dose} · {p.freq}</p>
                </div>
              </div>
              <div style={{ background:B.surface, borderRadius:8, padding:"10px 12px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ margin:0, fontSize:11, color:B.dim }}>Refills left: <strong style={{ color: p.refills > 1 ? B.green : p.refills === 1 ? "#FBBF24" : B.red }}>{p.refills}</strong></p>
                  <p style={{ margin:"2px 0 0", fontSize:10, color:B.dim }}>Last filled: {p.filled}</p>
                </div>
                {requested.includes(p.id)
                  ? <Chip color={B.green} bg={B.greenFaint}>✓ Requested</Chip>
                  : <Btn variant={p.refills > 0 ? "primary" : "dim"} disabled={p.refills === 0}
                      onClick={() => { /* TODO: lobbieAPI.requestRefill(p.id) */ setRequested(r => [...r, p.id]); }}
                      style={{ fontSize:11, padding:"7px 12px" }}>Request Refill</Btn>
                }
              </div>
            </Card>
          );
        })}
      </div>
      <div>
        <SectionHead title="Past Prescriptions" />
        {MOCK.prescriptions.filter(p => p.status === "done").map(p => (
          <Card key={p.id} style={{ marginBottom:8, opacity:0.5 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <p style={{ margin:"0 0 2px", fontWeight:800, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{p.name} — {p.dose}</p>
                <p style={{ margin:0, fontSize:11, color:B.muted }}>Completed · {p.filled}</p>
              </div>
              <Chip color={B.muted} bg={B.surface}>Done</Chip>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: RECORDS
// ─────────────────────────────────────────────────────────────────────────────
function RecordsScreen() {
  const typeIcon  = { "Lab Results":"🧪", "Visit Summary":"📋", "Imaging":"🩻", "Immunization":"💉" };
  const typeColor = {
    "Lab Results":   { c:"#60A5FA", bg:"rgba(96,165,250,0.1)" },
    "Visit Summary": { c:B.red,     bg:B.redFaint },
    "Imaging":       { c:"#FB923C", bg:"rgba(251,146,60,0.1)" },
    "Immunization":  { c:B.green,   bg:B.greenFaint },
  };

  return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:16 }}>
      <div>
        <GameDayLogo size="sm" />
        <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Health Records</h2>
        <RedBar style={{ marginBottom:16 }} />
      </div>
      {/* Patient ID Card */}
      <div style={{ background:`linear-gradient(135deg,${B.black},#1c0404)`, border:`1px solid ${B.red}40`, borderRadius:14, padding:18, position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-24, right:-24, width:90, height:90, borderRadius:"50%", background:B.redFaint, pointerEvents:"none" }} />
        <div style={{ position:"absolute", top:12, right:14 }}><GameDayLogo size="sm" /></div>
        <p style={{ margin:"0 0 6px", fontSize:9, color:B.red, letterSpacing:"0.14em", fontFamily:"'Barlow Condensed', sans-serif", textTransform:"uppercase" }}>Patient Record</p>
        <p style={{ margin:"0 0 14px", fontWeight:800, fontSize:20, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{MOCK.patient.name}</p>
        <div style={{ display:"flex", gap:18, flexWrap:"wrap" }}>
          {[["Patient ID", MOCK.patient.id, B.redBright], ["DOB", MOCK.patient.dob, B.white], ["Insurance", MOCK.patient.insurance, B.white]].map(([l,v,c]) => (
            <div key={l}>
              <p style={{ margin:"0 0 1px", fontSize:8, color:B.dim, letterSpacing:"0.1em", textTransform:"uppercase" }}>{l}</p>
              <p style={{ margin:0, fontSize:12, fontWeight:700, color:c }}>{v}</p>
            </div>
          ))}
        </div>
      </div>
      <SectionHead title="Documents" />
      {MOCK.records.map(r => {
        const tc = typeColor[r.type] || { c:B.red, bg:B.redFaint };
        return (
          <Card key={r.id} style={{ display:"flex", alignItems:"center", gap:14, marginBottom:8 }} onClick={() => {}}>
            <div style={{ width:44, height:44, borderRadius:10, background:tc.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{typeIcon[r.type]}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ margin:"0 0 2px", fontWeight:800, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.title}</p>
              <p style={{ margin:0, fontSize:11, color:B.muted }}>{r.provider} · {r.date}</p>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6 }}>
              <Chip color={tc.c} bg={tc.bg}>{r.type}</Chip>
              <span style={{ color:B.dim, fontSize:16 }}>›</span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: SERVICES
// ─────────────────────────────────────────────────────────────────────────────
function ServicesScreen() {
  return (
    <div style={{ padding:"24px 16px" }}>
      <GameDayLogo size="sm" />
      <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Our Programs</h2>
      <RedBar style={{ marginBottom:8 }} />
      <p style={{ margin:"0 0 20px", fontSize:12, color:B.dim }}>Specialized care built for men's performance and longevity.</p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {MOCK.services.map(s => (
          <Card key={s.id} onClick={() => {}} style={{ cursor:"pointer" }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{s.icon}</div>
            <p style={{ margin:"0 0 4px", fontWeight:800, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{s.name}</p>
            <p style={{ margin:"0 0 10px", fontSize:11, color:B.muted, lineHeight:1.5 }}>{s.desc}</p>
            <span style={{ fontSize:10, color:B.red, fontWeight:800, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.08em", textTransform:"uppercase" }}>Learn More →</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN: MESSAGES
// ─────────────────────────────────────────────────────────────────────────────
function MessagesScreen() {
  const [open,   setOpen]   = useState(null);
  const [draft,  setDraft]  = useState("");
  const [thread, setThread] = useState([]);

  const send = async () => {
    if (!draft.trim()) return;
    // TODO: await lobbieAPI.sendMessage({ resourceType:"Communication", status:"completed", payload:[{contentString:draft}] });
    setThread(t => [...t, { text:draft, time:"Just now" }]);
    setDraft("");
  };

  if (open) return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div style={{ background:B.black, padding:"14px 16px", borderBottom:`1px solid ${B.cardBorder}`, display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={() => { setOpen(null); setThread([]); setDraft(""); }}
          style={{ background:"none", border:"none", color:B.red, fontSize:11, fontWeight:800, cursor:"pointer", padding:0, fontFamily:"'Barlow Condensed', sans-serif", letterSpacing:"0.08em", textTransform:"uppercase" }}>← Back</button>
        <div style={{ width:36, height:36, borderRadius:8, background:B.redFaint, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:12, color:B.redBright, fontFamily:"'Barlow Condensed', sans-serif" }}>{open.avatar}</div>
        <div>
          <p style={{ margin:0, fontWeight:800, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{open.from}</p>
          <p style={{ margin:0, fontSize:10, color:B.dim }}>{open.role}</p>
        </div>
      </div>
      <div style={{ flex:1, padding:16, overflowY:"auto", display:"flex", flexDirection:"column", gap:12, background:B.darkBg }}>
        <div style={{ alignSelf:"flex-start", maxWidth:"82%", background:B.card, border:`1px solid ${B.cardBorder}`, borderRadius:"4px 14px 14px 14px", padding:"12px 14px" }}>
          <p style={{ margin:0, fontSize:14, lineHeight:1.55, color:B.offWhite, fontFamily:"'Barlow', sans-serif" }}>{open.preview}</p>
          <p style={{ margin:"6px 0 0", fontSize:10, color:B.dim }}>{open.time}</p>
        </div>
        {thread.map((m,i) => (
          <div key={i} style={{ alignSelf:"flex-end", maxWidth:"82%", background:`linear-gradient(135deg,${B.red},${B.redBright})`, borderRadius:"14px 4px 14px 14px", padding:"12px 14px" }}>
            <p style={{ margin:0, fontSize:14, lineHeight:1.55, color:B.white, fontFamily:"'Barlow', sans-serif" }}>{m.text}</p>
            <p style={{ margin:"5px 0 0", fontSize:10, color:"rgba(255,255,255,0.5)" }}>{m.time}</p>
          </div>
        ))}
      </div>
      <div style={{ background:B.black, padding:12, borderTop:`1px solid ${B.cardBorder}`, display:"flex", gap:10, alignItems:"flex-end" }}>
        <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={2} placeholder="Message your care team…"
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
          style={{ flex:1, padding:"10px 14px", borderRadius:10, border:`1px solid ${B.cardBorder}`, fontSize:14, resize:"none", fontFamily:"'Barlow', sans-serif", background:B.surface, color:B.white, outline:"none", boxSizing:"border-box" }} />
        <button onClick={send} style={{ background:`linear-gradient(135deg,${B.red},${B.redBright})`, color:B.white, border:"none", borderRadius:10, width:42, height:42, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, flexShrink:0 }}>↑</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:16 }}>
      <div>
        <GameDayLogo size="sm" />
        <h2 style={{ margin:"10px 0 2px", fontFamily:"'Barlow Condensed', sans-serif", fontSize:22, color:B.white }}>Messages</h2>
        <RedBar />
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        {MOCK.messages.map(m => (
          <div key={m.id} onClick={() => setOpen(m)}
            style={{ display:"flex", alignItems:"center", gap:14, padding:14, background:m.unread ? B.redFaint : B.card, border:`1px solid ${m.unread ? B.red+"50" : B.cardBorder}`, borderRadius:12, cursor:"pointer" }}>
            <div style={{ position:"relative", flexShrink:0 }}>
              <div style={{ width:46, height:46, borderRadius:10, background:m.unread ? B.redMid : B.surface, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:12, color:m.unread ? B.white : B.muted, fontFamily:"'Barlow Condensed', sans-serif" }}>{m.avatar}</div>
              {m.unread && <div style={{ position:"absolute", top:-3, right:-3, width:10, height:10, borderRadius:"50%", background:B.red, border:`2px solid ${B.darkBg}` }} />}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                <p style={{ margin:0, fontWeight:m.unread?800:600, fontSize:14, color:B.white, fontFamily:"'Barlow Condensed', sans-serif" }}>{m.from}</p>
                <p style={{ margin:0, fontSize:10, color:B.dim }}>{m.time}</p>
              </div>
              <p style={{ margin:0, fontSize:12, color:B.muted, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontFamily:"'Barlow', sans-serif" }}>{m.preview}</p>
            </div>
          </div>
        ))}
      </div>
      <Btn style={{ width:"100%", padding:14, fontSize:14, borderRadius:10 }}>+ New Message</Btn>
      <p style={{ textAlign:"center", fontSize:9, color:B.dim, margin:0, letterSpacing:"0.08em" }}>MESSAGES SYNC VIA LOBBIE · ENCRYPTED & HIPAA-COMPLIANT</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAV ICONS
// ─────────────────────────────────────────────────────────────────────────────
const navItems = [
  { id:"home",          label:"Home",
    icon: a => <svg width="20" height="20" viewBox="0 0 24 24" fill={a?B.red:"none"} stroke={a?B.red:B.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg> },
  { id:"appointments",  label:"Visits",
    icon: a => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={a?B.red:B.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><rect x="8" y="14" width="3" height="3" fill={a?B.red:"none"}/></svg> },
  { id:"prescriptions", label:"Rx",
    icon: a => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={a?B.red:B.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.5 20.5L3.5 13.5a5 5 0 017.07-7.07l7 7a5 5 0 01-7.07 7.07z"/><line x1="8.5" y1="9.5" x2="15.5" y2="16.5"/></svg> },
  { id:"records",       label:"Records",
    icon: a => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={a?B.red:B.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg> },
  { id:"messages",      label:"Messages",
    icon: a => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={a?B.red:B.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
];

// ─────────────────────────────────────────────────────────────────────────────
// APP SHELL
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("home");
  const unread    = MOCK.messages.filter(m => m.unread).length;
  const activeTab = tab === "services" ? "home" : tab;

  const screens = {
    home:          <HomeScreen setTab={setTab} />,
    appointments:  <AppointmentsScreen />,
    prescriptions: <PrescriptionsScreen />,
    records:       <RecordsScreen />,
    services:      <ServicesScreen />,
    messages:      <MessagesScreen />,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap');
        * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
        body { margin:0; background:#050505; font-family:'Barlow',sans-serif; }
        ::-webkit-scrollbar { display:none; }
        input,select,textarea { outline:none; color-scheme:dark; }
        option { background:#1A1A1A; color:#F0F0F0; }
      `}</style>
      <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh", padding:"20px 0" }}>
        <div style={{
          width:390, height:844,
          background:B.darkBg,
          borderRadius:44,
          overflow:"hidden",
          display:"flex", flexDirection:"column",
          boxShadow:`0 40px 100px rgba(0,0,0,0.85), 0 0 0 10px #050505, 0 0 0 11px ${B.red}40`,
        }}>
          {/* Status bar */}
          <div style={{ background:B.black, padding:"12px 26px 8px", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <span style={{ fontSize:12, fontWeight:700, color:B.dim, fontFamily:"'Barlow Condensed', sans-serif" }}>9:41</span>
            <div style={{ display:"flex", gap:4, alignItems:"center" }}>
              <span style={{ fontSize:10, color:B.dim }}>●●●</span>
              <span style={{ fontSize:12, color:B.red }}>🔋</span>
            </div>
          </div>

          {/* Screen */}
          <div style={{ flex:1, overflowY:"auto", scrollbarWidth:"none", background:B.darkBg }}>
            {screens[tab]}
          </div>

          {/* Bottom nav */}
          <div style={{ background:B.black, borderTop:`1px solid ${B.cardBorder}`, padding:"8px 4px 20px", display:"flex", flexShrink:0 }}>
            {navItems.map(n => {
              const isActive = activeTab === n.id;
              return (
                <button key={n.id} onClick={() => setTab(n.id)}
                  style={{ flex:1, background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"6px 0", position:"relative" }}>
                  {n.icon(isActive)}
                  <span style={{ fontSize:9, fontWeight:isActive?800:500, color:isActive?B.red:B.dim, letterSpacing:"0.07em", textTransform:"uppercase", fontFamily:"'Barlow Condensed', sans-serif" }}>{n.label}</span>
                  {n.id === "messages" && unread > 0 && (
                    <div style={{ position:"absolute", top:2, right:"calc(50% - 16px)", width:14, height:14, borderRadius:"50%", background:B.red, border:`2px solid ${B.black}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <span style={{ fontSize:8, color:B.white, fontWeight:800 }}>{unread}</span>
                    </div>
                  )}
                  {isActive && <div style={{ position:"absolute", bottom:0, width:20, height:2, borderRadius:1, background:B.red }} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
