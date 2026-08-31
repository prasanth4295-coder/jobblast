import React, { useState, useEffect, useMemo, useRef } from "react";
import * as mammoth from "mammoth";
import {
  Search, LayoutDashboard, KanbanSquare, FileText, User, Users, Settings as SettingsIcon,
  ChevronRight, ChevronDown, CheckCircle2, AlertTriangle, ExternalLink, Sparkles, X, Upload,
  MapPin, Building2, Clock, ShieldCheck, ShieldAlert, ShieldX, TrendingUp, ArrowRight, Plus,
  Trash2, Wand2, Mail, Briefcase, IndianRupee, Target, Radar, ChevronLeft, Check, Edit3,
  RefreshCw, Loader2, Send, Bell, Filter, ArrowUpRight, BadgeCheck, CircleSlash,
} from "lucide-react";

/* ============================================================================
   FONTS + BASE STYLE
   Design language: "The Case File" — a recruiter's dossier / intelligence
   briefing aesthetic. Paper-ink palette, a stamped circular fit-score, and
   folder-tab category headers (High Probability / Medium / Stretch) stand in
   for the "case" JobBlast is building on the user's behalf.
============================================================================ */
const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
    .jb-root { font-family: 'IBM Plex Sans', sans-serif; background: #F6F4EE; color: #171B21; }
    .jb-display { font-family: 'Fraunces', serif; }
    .jb-mono { font-family: 'IBM Plex Mono', monospace; }
    .jb-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
    .jb-scrollbar::-webkit-scrollbar-thumb { background: #D8D3C4; border-radius: 4px; }
    @keyframes jb-pulse { 0%,100% { opacity:1 } 50% { opacity:.4 } }
    @keyframes jb-scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(320%); } }
    .jb-scan-bar { animation: jb-scan 1.4s ease-in-out infinite; }
  `}</style>
);

/* ============================================================================
   MOCK DATA / DEMO ENGINE
   Every function below is written to be swapped for a real call:
     - resume parsing / profile extraction  -> Supabase Edge Fn + Claude API
     - job generation                        -> JobSource adapters (Greenhouse,
                                                 Lever, Ashby, Adzuna, RemoteOK...)
     - scoring                                -> Claude semantic matching fn
     - hiring contacts                        -> Apollo.io / enrichment provider
   All data here is clearly DEMO DATA and never presented as a live listing.
============================================================================ */

const COMPANIES = [
  { name: "Meridian Analytics", sector: "Analytics / SaaS", size: "Scale-up", hq: "Bengaluru", ats: "Greenhouse" },
  { name: "Solstice Fintech", sector: "Fintech", size: "Scale-up", hq: "Mumbai", ats: "Lever" },
  { name: "Northbridge Systems", sector: "Enterprise Software", size: "MNC", hq: "Hyderabad", ats: "Workable" },
  { name: "Verve Digital", sector: "Consumer Internet", size: "Startup", hq: "Bengaluru", ats: "Ashby" },
  { name: "Pallet & Co", sector: "D2C / Retail", size: "Startup", hq: "Delhi NCR", ats: "Greenhouse" },
  { name: "Cobalt Health", sector: "Healthtech", size: "Scale-up", hq: "Pune", ats: "Lever" },
  { name: "Harborline Logistics", sector: "Supply Chain", size: "MNC", hq: "Chennai", ats: "SmartRecruiters" },
  { name: "Quorum Consulting", sector: "Consulting", size: "Consulting", hq: "Gurugram", ats: "Company site" },
  { name: "Zenith Manufacturing", sector: "Industrial", size: "Non-tech", hq: "Pune", ats: "Company site" },
  { name: "Fernhill Capital", sector: "Financial Services", size: "MNC", hq: "Mumbai", ats: "Workable" },
  { name: "Kiln Robotics", sector: "Deep Tech", size: "Startup", hq: "Bengaluru", ats: "Ashby" },
  { name: "Loom Commerce", sector: "E-commerce", size: "Scale-up", hq: "Bengaluru", ats: "Greenhouse" },
  { name: "Bracket Energy", sector: "Clean Energy", size: "Scale-up", hq: "Ahmedabad", ats: "Lever" },
  { name: "Highfield Education", sector: "Edtech", size: "Startup", hq: "Delhi NCR", ats: "Ashby" },
  { name: "Anchorage Insurance", sector: "Insurance", size: "MNC", hq: "Mumbai", ats: "SmartRecruiters" },
];

const ROLE_POOL = [
  { title: "Strategy Manager", dept: "Corporate Strategy", tier: "ideal", skills: ["Market sizing", "Strategic planning", "Stakeholder management", "Competitive analysis"] },
  { title: "Senior Business Analyst", dept: "Business Ops", tier: "ideal", skills: ["Data analysis", "SQL", "Process design", "Stakeholder management"] },
  { title: "Product Manager, Growth", dept: "Product", tier: "adjacent", skills: ["Product strategy", "A/B testing", "SQL", "Roadmapping"] },
  { title: "Category Manager", dept: "Category Ops", tier: "ideal", skills: ["P&L ownership", "Vendor negotiation", "Strategic planning"] },
  { title: "Program Manager, Ops Excellence", dept: "Operations", tier: "adjacent", skills: ["Process design", "Cross-functional leadership", "Six Sigma"] },
  { title: "Chief of Staff", dept: "CEO Office", tier: "stretch", skills: ["Strategic planning", "Executive communication", "Board reporting"] },
  { title: "Finance Manager, Corporate Strategy", dept: "Finance", tier: "adjacent", skills: ["Financial modeling", "Strategic planning", "Valuation"] },
  { title: "Growth Marketing Lead", dept: "Marketing", tier: "stretch", skills: ["Growth loops", "Paid acquisition", "A/B testing"] },
  { title: "Operations Manager", dept: "Operations", tier: "ideal", skills: ["Process design", "Vendor management", "P&L ownership"] },
  { title: "Customer Success Lead", dept: "Customer Success", tier: "stretch", skills: ["Account management", "Renewals", "Stakeholder management"] },
  { title: "Director - New Initiatives", dept: "Strategy", tier: "stretch", skills: ["Strategic planning", "0-to-1 execution", "Market sizing"] },
  { title: "Business Development Manager", dept: "BD", tier: "adjacent", skills: ["Partnerships", "Negotiation", "Market sizing"] },
  { title: "Supply Chain Manager", dept: "Supply Chain", tier: "adjacent", skills: ["Vendor negotiation", "Process design", "Forecasting"] },
  { title: "Senior Manager - Strategy & Ops", dept: "Strategy & Ops", tier: "ideal", skills: ["Strategic planning", "Data analysis", "Cross-functional leadership"] },
  { title: "Data & Insights Manager", dept: "Analytics", tier: "adjacent", skills: ["SQL", "Data analysis", "Stakeholder management"] },
];

const MASTER_RESUME_BULLETS = [
  "Led strategic planning process across 4 business units, driving a 12% improvement in resource allocation efficiency.",
  "Built and maintained a market-sizing model used by leadership to prioritize 3 new market entries.",
  "Managed a cross-functional team of 6 to redesign the vendor onboarding process, cutting cycle time by 35%.",
  "Partnered with finance and product to build the annual operating plan, presented directly to the CEO.",
  "Ran competitive analysis on 12 peer companies to inform pricing strategy, contributing to a 8% margin improvement.",
  "Mentored 3 junior analysts on data modeling and stakeholder communication.",
];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function randInt(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }

// Reads an actual uploaded file into the shape claude-recruiter's
// "parse_resume" action expects: PDFs go through as base64 (Claude reads
// PDFs natively); DOCX is converted to plain text client-side with mammoth
// first, since Claude's document blocks only support PDF/images.
async function extractResumeInput(file) {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const buf = await file.arrayBuffer();
  if (isPdf) {
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return { fileType: "pdf", base64: btoa(binary) };
  }
  const result = await mammoth.extractRawText({ arrayBuffer: buf });
  return { fileType: "text", text: result.value };
}

function defaultProfile() {
  return {
    name: "Aditi Rao",
    currentTitle: "Senior Strategy Manager",
    totalExperience: "7 years",
    relevantExperience: "6 years",
    currentCompany: "Vantage Consumer Group",
    previousCompanies: ["Lighthouse Consulting", "Meru Retail Ventures"],
    industries: ["Consumer / Retail", "Consulting", "D2C"],
    functions: ["Strategy", "Business Operations", "Corporate Planning"],
    skills: ["Strategic planning", "Market sizing", "Stakeholder management", "Data analysis", "Competitive analysis", "P&L ownership", "Process design"],
    technicalSkills: ["SQL", "Excel / Financial modeling", "Tableau"],
    tools: ["PowerPoint", "Tableau", "SQL", "Notion"],
    education: "MBA, Indian Institute of Management",
    certifications: [],
    leadership: "Managed teams of up to 6; presented directly to CXOs",
    quantifiedAchievements: [
      "Drove 12% improvement in resource allocation efficiency across 4 business units",
      "Cut vendor onboarding cycle time by 35% through process redesign",
      "Contributed to an 8% margin improvement via competitive pricing analysis",
    ],
    keyStrengths: ["Executive communication", "Structured problem-solving", "Cross-functional leadership"],
    potentialWeaknesses: ["Limited hands-on product management experience", "No direct P&L ownership above ₹50 Cr scale"],
    seniority: "Manager / Senior Manager",
    careerTrajectory: "Consulting → in-house strategy, trending toward Director-level scope",
    resumeBullets: MASTER_RESUME_BULLETS,
    targetRolesIdeal: ["Strategy Manager", "Senior Business Analyst", "Senior Manager - Strategy & Ops", "Category Manager", "Operations Manager"],
    targetRolesAdjacent: ["Product Manager, Growth", "Program Manager, Ops Excellence", "Finance Manager, Corporate Strategy", "Business Development Manager", "Supply Chain Manager", "Data & Insights Manager"],
    targetRolesStretch: ["Chief of Staff", "Director - New Initiatives", "Growth Marketing Lead", "Customer Success Lead"],
  };
}

function defaultComp() {
  return { currentCTC: "24 LPA", targetCTC: "32", targetCTCMax: "38", minCTC: "28", considerUndisclosed: true };
}

function defaultLocation() {
  return { cities: ["Bengaluru", "Mumbai", "Delhi NCR"], remote: true, hybrid: true, relocate: false };
}

function defaultPreferences() {
  return {
    excludedCompanies: [],
    preferredIndustries: ["Consumer / Retail", "Fintech", "SaaS"],
    excludedIndustries: [],
    companyStage: ["Scale-up", "MNC"],
    experienceRangeMin: 5,
    experienceRangeMax: 9,
    noticePeriod: "60 days",
    remoteHybrid: "Hybrid preferred",
  };
}

function assessmentFor(profile) {
  const rows = [
    { role: "Strategy Manager", fit: 94, why: ["Strong strategic planning background", "Direct market-sizing experience", "Executive stakeholder exposure"], gap: "Limited exposure to consumer-tech specific GTM", rec: "HIGH PRIORITY", seniority: "Manager / Senior Manager", comp: "₹28–36 LPA" },
    { role: "Senior Business Analyst", fit: 90, why: ["Deep data analysis experience", "SQL proficiency", "Process redesign track record"], gap: "Titles skew slightly senior for pure IC analyst roles", rec: "HIGH PRIORITY", seniority: "Senior / Lead", comp: "₹24–30 LPA" },
    { role: "Category Manager", fit: 82, why: ["P&L ownership experience", "Vendor negotiation track record"], gap: "No direct category P&L above current scale", rec: "STRONG FIT", seniority: "Manager", comp: "₹26–34 LPA" },
    { role: "Program Manager, Ops Excellence", fit: 74, why: ["Process design expertise", "Cross-functional leadership"], gap: "Less formal Six Sigma / Lean certification", rec: "CONSIDER", seniority: "Manager", comp: "₹22–28 LPA" },
    { role: "Chief of Staff", fit: 61, why: ["Executive communication", "Strategic planning"], gap: "No prior Chief of Staff or founder's-office experience", rec: "STRETCH", seniority: "Senior Manager+", comp: "₹30–40 LPA" },
  ];
  return rows;
}

function generateJobs(profile, comp, location, seed = 42) {
  const rng = seededRandom(seed);
  const jobs = [];
  const tierScoreRange = { ideal: [78, 97], adjacent: [62, 85], stretch: [48, 74] };
  const cities = location.cities.length ? location.cities : ["Bengaluru", "Mumbai", "Delhi NCR"];
  let n = 0;
  const roleCycles = [...ROLE_POOL, ...ROLE_POOL];
  for (const role of roleCycles) {
    if (n >= 46) break;
    const company = pick(rng, COMPANIES);
    const [lo, hi] = tierScoreRange[role.tier];
    const score = randInt(rng, lo, hi);
    const daysAgo = randInt(rng, 1, 34);
    const city = location.remote && rng() < 0.15 ? "Remote" : pick(rng, cities);
    const workModel = city === "Remote" ? "Remote" : (rng() < 0.55 ? "Hybrid" : "Onsite");
    const ctcBase = randInt(rng, 20, 42);
    const ctcHigh = ctcBase + randInt(rng, 4, 10);
    const undisclosed = rng() < 0.12;
    const verificationRoll = rng();
    const verification = verificationRoll < 0.6 ? "VERIFIED" : verificationRoll < 0.82 ? "UNVERIFIED" : verificationRoll < 0.93 ? "EXPIRED" : "BROKEN";
    const sourceConfidence = verification === "VERIFIED" ? randInt(rng, 88, 99) : randInt(rng, 55, 84);

    const subRole = 25 * (score / 100) * (0.85 + rng() * 0.3);
    const subExp = 20 * (score / 100) * (0.85 + rng() * 0.3);
    const subSkill = 15 * (score / 100) * (0.85 + rng() * 0.3);
    const subIndustry = 10 * (score / 100) * (0.85 + rng() * 0.3);
    const subSeniority = 10 * (score / 100) * (0.85 + rng() * 0.3);
    const subLocation = cities.includes(city) || city === "Remote" ? 5 : 3;
    const subCTC = undisclosed && !comp.considerUndisclosed ? 1 : 5 * (score / 100);
    const subEdu = 3 * (score / 100);
    const subTraj = 4 * (score / 100);
    const subFresh = daysAgo <= 30 ? 3 : 1;

    const matchReasons = [];
    if (role.tier === "ideal") matchReasons.push(`${profile.relevantExperience} of directly relevant experience`);
    matchReasons.push(`Strong overlap on ${role.skills[0].toLowerCase()}`);
    if (profile.industries.some((i) => company.sector.toLowerCase().includes(i.toLowerCase().split(" ")[0]))) {
      matchReasons.push(`Industry match: ${company.sector}`);
    } else {
      matchReasons.push("Transferable industry experience");
    }
    matchReasons.push(profile.leadership);

    const gaps = [];
    if (role.tier !== "ideal") gaps.push(`Direct hands-on experience with ${role.title.toLowerCase()} scope not clearly evident`);
    if (rng() < 0.4) gaps.push(`Limited demonstrated experience in ${pick(rng, role.skills).toLowerCase()}`);

    jobs.push({
      id: `job-${n}-${company.name.slice(0, 3)}`,
      company: company.name,
      sector: company.sector,
      companySize: company.size,
      title: role.title,
      dept: role.dept,
      tier: role.tier,
      location: city,
      workModel,
      ctcMin: undisclosed ? null : ctcBase,
      ctcMax: undisclosed ? null : ctcHigh,
      ctcEstimated: rng() < 0.3 && !undisclosed,
      undisclosed,
      postedDaysAgo: daysAgo,
      postedDateKnown: rng() > 0.08,
      source: company.ats,
      atsProvider: company.ats,
      sourceConfidence,
      verification,
      fitScore: score,
      subscores: {
        "Role / function match": Math.round(subRole),
        "Relevant experience": Math.round(subExp),
        "Required skills": Math.round(subSkill),
        "Industry / domain": Math.round(subIndustry),
        "Seniority": Math.round(subSeniority),
        "Location": Math.round(subLocation),
        "CTC compatibility": Math.round(subCTC),
        "Education / certifications": Math.round(subEdu),
        "Career trajectory": Math.round(subTraj),
        "Freshness / viability": Math.round(subFresh),
      },
      matchReasons,
      gaps,
      skills: role.skills,
      jobUrl: `https://boards.${company.ats.toLowerCase().replace(/\s+/g, "")}.example/${company.name.toLowerCase().replace(/[^a-z]+/g, "-")}/${n}`,
      companyCareersUrl: `https://${company.name.toLowerCase().replace(/[^a-z]+/g, "")}.example/careers`,
      jobId: `${company.name.slice(0, 3).toUpperCase()}-${1000 + n}`,
      description: `${role.title} role within ${role.dept} at ${company.name}, a ${company.size.toLowerCase()} ${company.sector.toLowerCase()} company headquartered in ${company.hq}. Focused on ${role.skills.slice(0, 2).join(" and ").toLowerCase()}.`,
    });
    n++;
  }
  // Sort by score desc, then classify with caps 10/12/8, never padding with weak matches.
  const sorted = [...jobs].sort((a, b) => b.fitScore - a.fitScore);
  const high = sorted.filter((j) => j.fitScore >= 85).slice(0, 10);
  const usedIds = new Set(high.map((j) => j.id));
  const medium = sorted.filter((j) => !usedIds.has(j.id) && j.fitScore >= 70).slice(0, 12);
  medium.forEach((j) => usedIds.add(j.id));
  const stretch = sorted.filter((j) => !usedIds.has(j.id) && j.fitScore >= 55).slice(0, 8);
  high.forEach((j) => (j.category = "High probability"));
  medium.forEach((j) => (j.category = "Medium probability"));
  stretch.forEach((j) => (j.category = "Stretch"));
  return { high, medium, stretch, total: high.length + medium.length + stretch.length };
}

function generateHiringContacts(job, seed) {
  const rng = seededRandom(seed + job.title.length);
  if (rng() < 0.3) return [];
  const firstNames = ["Ananya", "Rohan", "Priya", "Karthik", "Neha", "Vikram", "Ishaan", "Meera"];
  const lastNames = ["Menon", "Kapoor", "Iyer", "Bhatt", "Chatterjee", "Nair", "Reddy", "Sharma"];
  const titles = ["Head of " + job.dept, `${job.dept} Lead`, "Talent Acquisition Partner", "VP, " + job.dept];
  const count = randInt(rng, 1, 2);
  const contacts = [];
  for (let i = 0; i < count; i++) {
    contacts.push({
      name: `${pick(rng, firstNames)} ${pick(rng, lastNames)}`,
      title: pick(rng, titles),
      company: job.company,
      location: job.location === "Remote" ? "India (Remote)" : job.location,
      confidence: randInt(rng, 62, 95),
      why: i === 0 ? `Function owner for ${job.dept} at ${job.company}` : "Recruiter handling this requisition",
      source: pick(rng, ["Apollo.io", "Public company page"]),
    });
  }
  return contacts;
}

function tailorResumeBullets(profile, job) {
  // Reorders + lightly rewords EXISTING bullets only. Never invents content.
  const scored = profile.resumeBullets.map((b) => {
    const hitCount = job.skills.filter((s) => b.toLowerCase().includes(s.toLowerCase().split(" ")[0])).length;
    return { text: b, hitCount };
  });
  scored.sort((a, b) => b.hitCount - a.hitCount);
  return scored.map((s) => s.text);
}

function coverLetterFor(profile, job, tone) {
  const openers = {
    Professional: `I am writing to express my interest in the ${job.title} position at ${job.company}.`,
    Concise: `I'd like to apply for the ${job.title} role at ${job.company}.`,
    Confident: `I'm confident I'd make an immediate impact as ${job.company}'s next ${job.title}.`,
    Conversational: `I came across the ${job.title} opening at ${job.company} and had to reach out.`,
  };
  const body = `In my current role as ${profile.currentTitle} at ${profile.currentCompany}, I have spent ${profile.relevantExperience} focused on ${profile.functions.slice(0, 2).join(" and ").toLowerCase()}. Most recently, I ${profile.quantifiedAchievements[0].toLowerCase()}, and I believe this experience translates directly to the ${job.dept} team at ${job.company}.`;
  const closers = {
    Professional: "I would welcome the opportunity to discuss how my background aligns with your team's goals.",
    Concise: "Happy to share more detail — let me know a good time to connect.",
    Confident: "I'd love the chance to walk you through exactly how I'd approach this role in the first 90 days.",
    Conversational: "Would love to chat if this seems like a fit on your end too!",
  };
  return `${openers[tone]}\n\n${body}\n\n${closers[tone]}\n\n${profile.name}`;
}

/* ============================================================================
   SMALL UI PRIMITIVES
============================================================================ */

const COLORS = {
  ink: "#171B21",
  inkSoft: "#5B6472",
  paper: "#F6F4EE",
  panel: "#FFFFFF",
  line: "#E4E0D3",
  gold: "#B5842A",
  goldSoft: "#F3E7C9",
  navy: "#1F3A5F",
  navySoft: "#E7EDF4",
  teal: "#2F8F72",
  tealSoft: "#DFF0E8",
  coral: "#BE5138",
  coralSoft: "#F5E4DD",
  slate: "#7C8797",
  slateSoft: "#EDEEEA",
};

function CategoryTab({ category }) {
  const map = {
    "High probability": { bg: COLORS.tealSoft, fg: "#1E6B52", label: "High probability" },
    "Medium probability": { bg: COLORS.slateSoft, fg: "#565F6E", label: "Medium probability" },
    "Stretch": { bg: COLORS.coralSoft, fg: "#8C3B27", label: "Stretch" },
  };
  const c = map[category] || map["Medium probability"];
  return (
    <span className="jb-mono" style={{ background: c.bg, color: c.fg, fontSize: 11, letterSpacing: 0.4, padding: "3px 8px", borderRadius: 3, fontWeight: 600, textTransform: "uppercase" }}>
      {c.label}
    </span>
  );
}

function ScoreStamp({ score, size = 56 }) {
  const color = score >= 85 ? COLORS.teal : score >= 70 ? COLORS.gold : COLORS.coral;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 56 56" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="28" cy="28" r="24" fill="none" stroke={COLORS.line} strokeWidth="3" />
        <circle cx="28" cy="28" r="24" fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${(score / 100) * 150.8} 150.8`} strokeLinecap="round" />
      </svg>
      <div className="jb-mono" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: size > 48 ? 15 : 12, fontWeight: 600, color: COLORS.ink, lineHeight: 1 }}>{score}</span>
      </div>
    </div>
  );
}

function VerificationBadge({ status }) {
  const map = {
    VERIFIED: { icon: ShieldCheck, color: COLORS.teal, bg: COLORS.tealSoft, label: "Application URL verified" },
    UNVERIFIED: { icon: ShieldAlert, color: COLORS.gold, bg: COLORS.goldSoft, label: "Application URL unverified" },
    EXPIRED: { icon: ShieldAlert, color: COLORS.coral, bg: COLORS.coralSoft, label: "Listing may be expired" },
    BROKEN: { icon: ShieldX, color: COLORS.coral, bg: COLORS.coralSoft, label: "Application URL broken" },
  };
  const c = map[status];
  const Icon = c.icon;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: c.bg, color: c.color, padding: "3px 8px", borderRadius: 3, fontSize: 12, fontWeight: 500 }}>
      <Icon size={13} /> {c.label}
    </div>
  );
}

function Btn({ children, onClick, variant = "secondary", icon: Icon, style, disabled, small }) {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
    fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 500, fontSize: small ? 13 : 14,
    padding: small ? "6px 12px" : "9px 16px", borderRadius: 4, cursor: disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent", transition: "all .12s ease", opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    primary: { background: COLORS.navy, color: "#fff" },
    gold: { background: COLORS.gold, color: "#fff" },
    secondary: { background: COLORS.panel, color: COLORS.ink, border: `1px solid ${COLORS.line}` },
    ghost: { background: "transparent", color: COLORS.inkSoft, border: `1px solid transparent` },
    danger: { background: "transparent", color: COLORS.coral, border: `1px solid ${COLORS.coralSoft}` },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...style }}>
      {Icon && <Icon size={small ? 14 : 15} />}
      {children}
    </button>
  );
}

function Field({ label, children, hint }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: COLORS.ink, marginBottom: 6 }}>{label}</label>
      {children}
      {hint && <p style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 4 }}>{hint}</p>}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 11px", borderRadius: 4, border: `1px solid ${COLORS.line}`,
  fontSize: 14, fontFamily: "'IBM Plex Sans', sans-serif", background: "#fff", color: COLORS.ink, outline: "none",
};

function Chip({ children, onRemove, tone = "navy" }) {
  const tones = {
    navy: { bg: COLORS.navySoft, fg: COLORS.navy },
    gold: { bg: COLORS.goldSoft, fg: "#8A6318" },
    coral: { bg: COLORS.coralSoft, fg: COLORS.coral },
    slate: { bg: COLORS.slateSoft, fg: COLORS.inkSoft },
  };
  const t = tones[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: t.bg, color: t.fg, fontSize: 12.5, fontWeight: 500, padding: "5px 9px", borderRadius: 4, marginRight: 6, marginBottom: 6 }}>
      {children}
      {onRemove && <X size={12} style={{ cursor: "pointer" }} onClick={onRemove} />}
    </span>
  );
}

function ChipInput({ items, setItems, placeholder, tone }) {
  const [val, setVal] = useState("");
  const add = () => {
    if (val.trim()) { setItems([...items, val.trim()]); setVal(""); }
  };
  return (
    <div>
      <div style={{ marginBottom: items.length ? 8 : 0 }}>
        {items.map((it, i) => <Chip key={i} tone={tone} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>{it}</Chip>)}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input style={inputStyle} value={val} onChange={(e) => setVal(e.target.value)} placeholder={placeholder}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <Btn variant="secondary" icon={Plus} onClick={add}>Add</Btn>
      </div>
    </div>
  );
}

function DemoBadge() {
  return (
    <span className="jb-mono" style={{ fontSize: 10, letterSpacing: 0.5, background: "#171B21", color: "#F6F4EE", padding: "2px 6px", borderRadius: 2, fontWeight: 600 }}>DEMO DATA</span>
  );
}

/* ============================================================================
   ONBOARDING
============================================================================ */

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [resumeState, setResumeState] = useState("idle"); // idle | analyzing | done
  const [profile, setProfile] = useState(null);
  const [comp, setComp] = useState(defaultComp());
  const [location, setLocation] = useState(defaultLocation());
  const [preferences, setPreferences] = useState(defaultPreferences());
  const [claudeUrl, setClaudeUrl] = useState("");
  const [profileSource, setProfileSource] = useState("demo"); // "demo" | "claude"
  const [resumeError, setResumeError] = useState(null);
  const fileRef = useRef(null);

  const steps = ["Resume", "Compensation", "Location", "Target roles", "Preferences", "Recruiter assessment"];

  const useSample = () => {
    setResumeState("analyzing");
    setResumeError(null);
    setTimeout(() => {
      setProfile(defaultProfile());
      setProfileSource("demo");
      setResumeState("done");
    }, 1400);
  };

  const analyze = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeState("analyzing");
    setResumeError(null);

    if (!claudeUrl) {
      // No Claude function connected yet — fall back to the sample profile,
      // but say so clearly rather than pretending the file was read.
      setTimeout(() => {
        setProfile(defaultProfile());
        setProfileSource("demo");
        setResumeState("done");
      }, 1400);
      return;
    }

    try {
      const { fileType, base64, text } = await extractResumeInput(file);
      const res = await fetch(claudeUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "parse_resume", fileType, base64, text }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`Claude responded with ${res.status}`);
      setProfile({ ...defaultProfile(), ...data.profile }); // fill any gaps rather than crash on a missing key
      setProfileSource("claude");
      setResumeState("done");
    } catch (err) {
      setResumeError(`Couldn't parse your resume with Claude (${err.message}). Showing a sample profile instead — you can edit every field below.`);
      setProfile(defaultProfile());
      setProfileSource("demo");
      setResumeState("done");
    }
  };

  const canAdvance = () => {
    if (step === 0) return resumeState === "done";
    return true;
  };

  return (
    <div className="jb-root" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <FontStyles />
      <div style={{ borderBottom: `1px solid ${COLORS.line}`, padding: "18px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Radar size={20} color={COLORS.gold} />
          <span className="jb-display" style={{ fontSize: 19, fontWeight: 600 }}>JobBlast</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ width: 28, height: 4, borderRadius: 2, background: i <= step ? COLORS.gold : COLORS.line }} />
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", justifyContent: "center", padding: "48px 24px" }}>
        <div style={{ width: 620, maxWidth: "100%" }}>
          <p className="jb-mono" style={{ fontSize: 11, letterSpacing: 1, color: COLORS.gold, marginBottom: 6, textTransform: "uppercase" }}>Step {step + 1} of {steps.length}</p>
          <h1 className="jb-display" style={{ fontSize: 30, fontWeight: 600, marginBottom: 24 }}>{steps[step]}</h1>

          {step === 0 && (
            <div>
              {resumeState !== "done" && (
                <div style={{ border: `1.5px dashed ${COLORS.line}`, borderRadius: 8, padding: 36, textAlign: "center", background: COLORS.panel }}>
                  <Upload size={26} color={COLORS.inkSoft} style={{ marginBottom: 10 }} />
                  <p style={{ fontSize: 14, color: COLORS.inkSoft, marginBottom: 16 }}>Upload your resume as PDF or DOCX. JobBlast extracts your experience and builds a candidate profile.</p>
                  <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: "none" }} onChange={analyze} />
                  <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                    <Btn variant="primary" icon={Upload} onClick={() => fileRef.current?.click()} disabled={resumeState === "analyzing"}>Upload resume</Btn>
                    <Btn variant="secondary" onClick={useSample} disabled={resumeState === "analyzing"}>Use sample resume</Btn>
                  </div>
                  <div style={{ marginTop: 20, textAlign: "left", background: COLORS.paper, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 12 }}>
                    <p style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>Optional: connect your backend for real extraction</p>
                    <p style={{ fontSize: 11.5, color: COLORS.inkSoft, marginBottom: 8 }}>
                      Without this, "Upload resume" shows a sample profile rather than reading your file. Paste your deployed <code>jobblast-backend</code> function URL to actually extract your real experience. (You can also skip this and connect it later in Settings, then re-upload from the Resume tab.)
                    </p>
                    <input style={{ ...inputStyle, fontSize: 12.5 }} placeholder="https://your-project.supabase.co/functions/v1/jobblast-backend"
                      value={claudeUrl} onChange={(e) => setClaudeUrl(e.target.value)} />
                  </div>
                  {resumeState === "analyzing" && (
                    <div style={{ marginTop: 20 }}>
                      <div style={{ height: 3, width: 220, background: COLORS.line, margin: "0 auto", borderRadius: 2, overflow: "hidden", position: "relative" }}>
                        <div className="jb-scan-bar" style={{ position: "absolute", height: "100%", width: "30%", background: COLORS.gold }} />
                      </div>
                      <p className="jb-mono" style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 10 }}>Extracting experience, skills, and achievements with Claude…</p>
                    </div>
                  )}
                </div>
              )}
              {resumeState === "done" && profile && (
                <div>
                  {resumeError && (
                    <div style={{ background: COLORS.coralSoft, border: `1px solid ${COLORS.coral}55`, borderRadius: 6, padding: "10px 14px", marginBottom: 14, fontSize: 12.5, color: COLORS.coral }}>{resumeError}</div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <CheckCircle2 size={16} color={COLORS.teal} />
                    <span style={{ fontSize: 13.5, fontWeight: 500 }}>Candidate Intelligence Profile generated. Review and edit below.</span>
                    {profileSource === "claude" ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><Sparkles size={13} /> Extracted from your resume by Claude</span>
                    ) : (
                      <DemoBadge />
                    )}
                  </div>
                  <ProfileEditor profile={profile} setProfile={setProfile} compact />
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Current CTC"><input style={inputStyle} value={comp.currentCTC} onChange={(e) => setComp({ ...comp, currentCTC: e.target.value })} placeholder="e.g. 24 LPA" /></Field>
                <Field label="Minimum acceptable CTC (LPA)"><input style={inputStyle} value={comp.minCTC} onChange={(e) => setComp({ ...comp, minCTC: e.target.value })} /></Field>
                <Field label="Target CTC — from (LPA)"><input style={inputStyle} value={comp.targetCTC} onChange={(e) => setComp({ ...comp, targetCTC: e.target.value })} /></Field>
                <Field label="Target CTC — to (LPA)"><input style={inputStyle} value={comp.targetCTCMax} onChange={(e) => setComp({ ...comp, targetCTCMax: e.target.value })} /></Field>
              </div>
              <div style={{ marginTop: 8, padding: 14, background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6 }}>
                <p style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 8 }}>Should jobs with undisclosed compensation be considered?</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <Btn variant={comp.considerUndisclosed ? "primary" : "secondary"} small onClick={() => setComp({ ...comp, considerUndisclosed: true })}>Yes</Btn>
                  <Btn variant={!comp.considerUndisclosed ? "primary" : "secondary"} small onClick={() => setComp({ ...comp, considerUndisclosed: false })}>No</Btn>
                </div>
                <p style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 8 }}>AI-estimated compensation is always labeled "Estimated — not confirmed by employer" and never shown as a confirmed figure.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <Field label="Cities"><ChipInput items={location.cities} setItems={(c) => setLocation({ ...location, cities: c })} placeholder="Add a city and press Enter" /></Field>
              <div style={{ display: "flex", gap: 20 }}>
                {["remote", "hybrid", "relocate"].map((k) => (
                  <label key={k} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 14 }}>
                    <input type="checkbox" checked={location[k]} onChange={(e) => setLocation({ ...location, [k]: e.target.checked })} />
                    {k === "remote" ? "Open to remote" : k === "hybrid" ? "Open to hybrid" : "Open to relocation"}
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 3 && profile && (
            <div>
              <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 16 }}>Accept, add, or remove roles across the three tiers JobBlast will search against.</p>
              {[
                { key: "targetRolesIdeal", label: "Ideal", tone: "navy" },
                { key: "targetRolesAdjacent", label: "Adjacent", tone: "gold" },
                { key: "targetRolesStretch", label: "Stretch", tone: "coral" },
              ].map((tier) => (
                <Field key={tier.key} label={tier.label}>
                  <ChipInput items={profile[tier.key]} setItems={(v) => setProfile({ ...profile, [tier.key]: v })} placeholder={`Add a ${tier.label.toLowerCase()} role`} tone={tier.tone} />
                </Field>
              ))}
            </div>
          )}

          {step === 4 && (
            <div>
              <Field label="Excluded companies"><ChipInput items={preferences.excludedCompanies} setItems={(v) => setPreferences({ ...preferences, excludedCompanies: v })} placeholder="Company to exclude" tone="coral" /></Field>
              <Field label="Preferred industries"><ChipInput items={preferences.preferredIndustries} setItems={(v) => setPreferences({ ...preferences, preferredIndustries: v })} placeholder="Industry" /></Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Notice period"><input style={inputStyle} value={preferences.noticePeriod} onChange={(e) => setPreferences({ ...preferences, noticePeriod: e.target.value })} /></Field>
                <Field label="Remote / hybrid preference">
                  <select style={inputStyle} value={preferences.remoteHybrid} onChange={(e) => setPreferences({ ...preferences, remoteHybrid: e.target.value })}>
                    <option>Onsite preferred</option><option>Hybrid preferred</option><option>Remote preferred</option><option>No preference</option>
                  </select>
                </Field>
              </div>
              <Field label="Company stage">
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["Startup", "Scale-up", "MNC", "Consulting", "Non-tech"].map((s) => {
                    const active = preferences.companyStage.includes(s);
                    return (
                      <button key={s} onClick={() => setPreferences({ ...preferences, companyStage: active ? preferences.companyStage.filter((x) => x !== s) : [...preferences.companyStage, s] })}
                        style={{ padding: "6px 12px", borderRadius: 4, fontSize: 13, border: `1px solid ${active ? COLORS.navy : COLORS.line}`, background: active ? COLORS.navySoft : "#fff", color: active ? COLORS.navy : COLORS.inkSoft, cursor: "pointer" }}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </Field>
            </div>
          )}

          {step === 5 && profile && (
            <AssessmentPreview profile={profile} />
          )}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32 }}>
            <Btn variant="ghost" icon={ChevronLeft} onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</Btn>
            {step < steps.length - 1 ? (
              <Btn variant="primary" onClick={() => setStep(step + 1)} disabled={!canAdvance()} style={{ paddingRight: 14 }}>
                Continue <ChevronRight size={15} />
              </Btn>
            ) : (
              <Btn variant="gold" icon={Target} onClick={() => onComplete({ profile, comp, location, preferences, claudeUrl })}>Find my top 30</Btn>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AssessmentPreview({ profile }) {
  const rows = assessmentFor(profile);
  return (
    <div>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 16 }}>Based on your resume, here's what I believe you should target.</p>
      {rows.map((r) => (
        <div key={r.role} style={{ border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 16, marginBottom: 12, background: COLORS.panel }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontWeight: 600, fontSize: 15 }}>{r.role}</p>
              <p className="jb-mono" style={{ fontSize: 11, color: COLORS.inkSoft, marginTop: 2 }}>{r.seniority} · {r.comp}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className="jb-display" style={{ fontSize: 22, fontWeight: 600, color: r.fit >= 85 ? COLORS.teal : r.fit >= 70 ? COLORS.gold : COLORS.coral }}>{r.fit}%</span>
              <p style={{ fontSize: 10.5, fontWeight: 600, color: COLORS.inkSoft, letterSpacing: 0.4 }}>{r.rec}</p>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            {r.why.map((w, i) => <p key={i} style={{ fontSize: 12.5, color: COLORS.ink, marginBottom: 3 }}>· {w}</p>)}
          </div>
          <p style={{ fontSize: 12.5, color: COLORS.coral, marginTop: 6 }}>Potential gap: {r.gap}</p>
        </div>
      ))}
    </div>
  );
}

function ProfileEditor({ profile, setProfile, compact }) {
  const listFields = [
    ["previousCompanies", "Previous companies"],
    ["industries", "Industries"],
    ["functions", "Functions"],
    ["skills", "Skills"],
    ["technicalSkills", "Technical skills"],
  ];
  return (
    <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Field label="Name"><input style={inputStyle} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
        <Field label="Current title"><input style={inputStyle} value={profile.currentTitle} onChange={(e) => setProfile({ ...profile, currentTitle: e.target.value })} /></Field>
        <Field label="Current company"><input style={inputStyle} value={profile.currentCompany} onChange={(e) => setProfile({ ...profile, currentCompany: e.target.value })} /></Field>
        <Field label="Total experience"><input style={inputStyle} value={profile.totalExperience} onChange={(e) => setProfile({ ...profile, totalExperience: e.target.value })} /></Field>
      </div>
      {!compact && listFields.map(([key, label]) => (
        <Field key={key} label={label}><ChipInput items={profile[key]} setItems={(v) => setProfile({ ...profile, [key]: v })} placeholder={`Add ${label.toLowerCase()}`} /></Field>
      ))}
      {compact && (
        <div style={{ marginTop: 6 }}>
          <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Skills detected</p>
          <div>{profile.skills.map((s, i) => <Chip key={i}>{s}</Chip>)}</div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MAIN APP SHELL
============================================================================ */

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "jobs", label: "Top 30", icon: Target },
  { key: "applications", label: "Applications", icon: KanbanSquare },
  { key: "resume", label: "Resume", icon: FileText },
  { key: "profile", label: "Profile", icon: User },
  { key: "hiring", label: "Hiring intelligence", icon: Users },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

export default function JobBlastApp() {
  const [booted, setBooted] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [comp, setComp] = useState(null);
  const [location, setLocation] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [view, setView] = useState("dashboard");
  const [jobResults, setJobResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchRuns, setSearchRuns] = useState([]);
  const [applications, setApplications] = useState({}); // jobId -> {status, appliedDate, resumeVersion, coverLetterVersion, notes}
  const [activeJob, setActiveJob] = useState(null);
  const [jobFilter, setJobFilter] = useState("all");
  const [liveConfig, setLiveConfig] = useState({ backendUrl: "", enabled: false });
  const [searchError, setSearchError] = useState(null);
  const [dataSource, setDataSource] = useState(null); // "live" | "demo" | null

  useEffect(() => {
    (async () => {
      try {
        const saved = await window.storage.get("jobblast-state");
        if (saved && saved.value) {
          const data = JSON.parse(saved.value);
          if (data.onboarded) {
            setOnboarded(true);
            setProfile(data.profile);
            setComp(data.comp);
            setLocation(data.location);
            setPreferences(data.preferences);
            setJobResults(data.jobResults || null);
            setApplications(data.applications || {});
            setSearchRuns(data.searchRuns || []);
            setLiveConfig(data.liveConfig || { backendUrl: "", enabled: false });
            setDataSource(data.dataSource || null);
          }
        }
      } catch (e) { /* first run, nothing saved */ }
      setBooted(true);
    })();
  }, []);

  const persist = async (patch) => {
    try {
      const payload = { onboarded, profile, comp, location, preferences, jobResults, applications, searchRuns, liveConfig, dataSource, ...patch };
      await window.storage.set("jobblast-state", JSON.stringify(payload));
    } catch (e) { /* storage unavailable, continue in-memory */ }
  };

  const handleOnboardComplete = (data) => {
    setOnboarded(true);
    setProfile(data.profile);
    setComp(data.comp);
    setLocation(data.location);
    setPreferences(data.preferences);
    const nextLiveConfig = data.claudeUrl ? { ...liveConfig, backendUrl: data.claudeUrl } : liveConfig;
    if (data.claudeUrl) setLiveConfig(nextLiveConfig);
    runSearch(data.profile, data.comp, data.location, true);
  };

  // Builds the flat title list a live source should search against.
  const titlesFor = (p) => [
    ...(p.targetRolesIdeal || []),
    ...(p.targetRolesAdjacent || []),
    ...(p.targetRolesStretch || []),
  ];

  // Calls the single deployed jobblast-backend function (action-routed).
  // Falls back to mock data — clearly labeled — if the call fails or no
  // backend URL is configured.
  const fetchLiveJobs = async (p, c, l) => {
    const res = await fetch(liveConfig.backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "search_jobs",
        titles: titlesFor(p),
        locations: l.cities,
        ctcMinLPA: Number(c.minCTC) || undefined,
        maxDaysOld: 30,
        resultsPerTitle: 8,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.error) throw new Error(data.error);
    if (!res.ok) throw new Error(`Live source responded with ${res.status}`);
    return data;
  };

  // Re-scores the live results semantically via Claude instead of relying
  // on the aggregator's keyword heuristic. The backend already returns the
  // final classified/capped {high,medium,stretch,total} shape.
  const rescoreWithClaude = async (results, p) => {
    if (!liveConfig.backendUrl) return { results, scored: false };
    const flat = [...results.high, ...results.medium, ...results.stretch];
    if (flat.length === 0) return { results, scored: false };
    const res = await fetch(liveConfig.backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "score_jobs", profile: p, jobs: flat }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.error) throw new Error(data.error);
    if (!res.ok) throw new Error(`Claude scoring responded with ${res.status}`);
    return { results: data, scored: true };
  };

  const runSearch = async (p = profile, c = comp, l = location, first = false) => {
    setSearching(true);
    setSearchError(null);
    const useLive = liveConfig.enabled && liveConfig.backendUrl;

    if (useLive) {
      try {
        let results = await fetchLiveJobs(p, c, l);
        let source = "live";
        try {
          const rescored = await rescoreWithClaude(results, p);
          if (rescored.scored) { results = rescored.results; source = "live-claude"; }
        } catch (scoreErr) {
          // Live jobs still show — just note scoring fell back to the heuristic.
          setSearchError(`Live jobs loaded, but Claude scoring failed (${scoreErr.message}). Showing keyword-based scores instead.`);
        }
        finishSearch(results, p, c, l, source);
      } catch (err) {
        setSearchError(`Couldn't reach your live job source (${err.message}). Showing demo data instead.`);
        const seed = Date.now() % 100000;
        finishSearch(generateJobs(p, c, l, seed), p, c, l, "demo");
      }
    } else {
      setTimeout(() => {
        const seed = Date.now() % 100000;
        finishSearch(generateJobs(p, c, l, seed), p, c, l, "demo");
      }, first ? 1800 : 1400);
    }
  };

  const finishSearch = (results, p, c, l, source) => {
    const run = { id: `search-${searchRuns.length + 1}`, date: new Date().toISOString(), targetCTC: `₹${c.targetCTC}–${c.targetCTCMax} LPA`, location: l.cities.join(", ") || "India", total: results.total, source };
    const newRuns = [run, ...searchRuns];
    setJobResults(results);
    setSearchRuns(newRuns);
    setDataSource(source);
    setSearching(false);
    persist({ onboarded: true, profile: p, comp: c, location: l, preferences, jobResults: results, applications, searchRuns: newRuns, liveConfig, dataSource: source });
    setView("jobs");
  };

  const updateApplication = (jobId, patch) => {
    const next = { ...applications, [jobId]: { ...(applications[jobId] || {}), ...patch } };
    setApplications(next);
    persist({ applications: next });
  };

  if (!booted) {
    return <div className="jb-root" style={{ minHeight: "100vh" }} />;
  }

  if (!onboarded) {
    return <Onboarding onComplete={handleOnboardComplete} />;
  }

  const allJobs = jobResults ? [...jobResults.high, ...jobResults.medium, ...jobResults.stretch] : [];

  return (
    <div className="jb-root" style={{ minHeight: "100vh", display: "flex" }}>
      <FontStyles />
      <Sidebar view={view} setView={setView} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <TopBar profile={profile} searching={searching} onSearch={() => runSearch()} jobResults={jobResults} />
        <div style={{ padding: "24px 32px", maxWidth: 1180 }}>
          {view === "dashboard" && (
            <Dashboard profile={profile} jobResults={jobResults} applications={applications} searchRuns={searchRuns}
              onFindTop30={() => runSearch()} searching={searching} setView={setView} />
          )}
          {view === "jobs" && (
            <JobsBoard jobResults={jobResults} searching={searching} onOpen={setActiveJob} onSearch={() => runSearch()}
              filter={jobFilter} setFilter={setJobFilter} applications={applications} dataSource={dataSource} searchError={searchError} />
          )}
          {view === "applications" && (
            <ApplicationTracker applications={applications} allJobs={allJobs} updateApplication={updateApplication} onOpen={setActiveJob} />
          )}
          {view === "resume" && <ResumeScreen profile={profile} setProfile={(p) => { setProfile(p); persist({ profile: p }); }} liveConfig={liveConfig} />}
          {view === "profile" && (
            <div>
              <h1 className="jb-display" style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>Candidate profile</h1>
              <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>Edits here refine matching on your next search.</p>
              <ProfileEditor profile={profile} setProfile={(p) => { setProfile(p); persist({ profile: p }); }} />
            </div>
          )}
          {view === "hiring" && <HiringIntelligenceScreen jobs={allJobs.filter((j) => applications[j.id])} applications={applications} onOpen={setActiveJob} />}
          {view === "settings" && <SettingsScreen comp={comp} setComp={(c) => { setComp(c); persist({ comp: c }); }} location={location} setLocation={(l) => { setLocation(l); persist({ location: l }); }} preferences={preferences} setPreferences={(p) => { setPreferences(p); persist({ preferences: p }); }} liveConfig={liveConfig} setLiveConfig={(lc) => { setLiveConfig(lc); persist({ liveConfig: lc }); }} />}
        </div>
      </div>
      {activeJob && (
        <JobDetailModal job={activeJob} profile={profile} onClose={() => setActiveJob(null)} liveConfig={liveConfig}
          application={applications[activeJob.id]} updateApplication={(patch) => updateApplication(activeJob.id, patch)} />
      )}
    </div>
  );
}

function Sidebar({ view, setView }) {
  return (
    <div style={{ width: 224, borderRight: `1px solid ${COLORS.line}`, padding: "20px 14px", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 8px", marginBottom: 28 }}>
        <Radar size={20} color={COLORS.gold} />
        <span className="jb-display" style={{ fontSize: 18, fontWeight: 600 }}>JobBlast</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV.map((n) => {
          const active = view === n.key;
          const Icon = n.icon;
          return (
            <button key={n.key} onClick={() => setView(n.key)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 5, border: "none", cursor: "pointer", textAlign: "left", fontSize: 13.5, fontWeight: 500, background: active ? COLORS.navySoft : "transparent", color: active ? COLORS.navy : COLORS.inkSoft }}>
              <Icon size={16} />{n.label}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: "auto", padding: "10px 8px" }}>
        <p className="jb-mono" style={{ fontSize: 10, color: COLORS.slate, letterSpacing: 0.4 }}>MOCK MODE — connect API keys in Settings to switch to live data.</p>
      </div>
    </div>
  );
}

function TopBar({ profile, searching, onSearch, jobResults }) {
  return (
    <div style={{ borderBottom: `1px solid ${COLORS.line}`, padding: "14px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", background: COLORS.panel }}>
      <div>
        <p className="jb-mono" style={{ fontSize: 11, color: COLORS.inkSoft, letterSpacing: 0.4 }}>Your AI recruiter for the job hunt</p>
        <p style={{ fontSize: 14, fontWeight: 500 }}>Welcome back, {profile?.name?.split(" ")[0]}</p>
      </div>
      <Btn variant="gold" icon={searching ? Loader2 : Target} onClick={onSearch} disabled={searching}>
        {searching ? "Searching…" : "Find my top 30"}
      </Btn>
    </div>
  );
}

/* ============================================================================
   DASHBOARD
============================================================================ */

function Dashboard({ profile, jobResults, applications, searchRuns, onFindTop30, searching, setView }) {
  const apps = Object.entries(applications);
  const applied = apps.filter(([, a]) => a.status && a.status !== "Queued").length;
  const avgFit = jobResults ? Math.round([...jobResults.high, ...jobResults.medium, ...jobResults.stretch].reduce((s, j) => s + j.fitScore, 0) / (jobResults.total || 1)) : 0;
  const responded = apps.filter(([, a]) => ["Responded", "Interview", "Offer"].includes(a.status)).length;
  const interviews = apps.filter(([, a]) => ["Interview", "Offer"].includes(a.status)).length;
  const offers = apps.filter(([, a]) => a.status === "Offer").length;

  const stats = [
    { label: "Applications logged", value: apps.length },
    { label: "Average fit score", value: jobResults ? `${avgFit}/100` : "—" },
    { label: "Response rate", value: apps.length ? `${Math.round((responded / apps.length) * 100)}%` : "—" },
    { label: "Interviews", value: interviews },
  ];

  return (
    <div>
      <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 24 }}>A running brief on your search, not a job board.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {stats.map((s) => (
          <div key={s.label} style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 16 }}>
            <p style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 6 }}>{s.label}</p>
            <p className="jb-display" style={{ fontSize: 24, fontWeight: 600 }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }}>
        <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={{ fontWeight: 600, fontSize: 15 }}>Top 30 search status</p>
            {!searching && <Btn small variant="secondary" icon={RefreshCw} onClick={onFindTop30}>Refresh</Btn>}
          </div>
          {searching ? (
            <p className="jb-mono" style={{ fontSize: 12.5, color: COLORS.inkSoft }}>Scanning company career pages, Greenhouse, Lever, Ashby, and Adzuna…</p>
          ) : jobResults ? (
            <div>
              <p style={{ fontSize: 13.5, marginBottom: 14 }}>
                {jobResults.total === 30 ? "30 opportunities found." : `We found ${jobResults.total} strong opportunities. We did not add low-quality matches just to reach 30.`}
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                {[["High probability", jobResults.high.length, COLORS.teal], ["Medium probability", jobResults.medium.length, COLORS.gold], ["Stretch", jobResults.stretch.length, COLORS.coral]].map(([label, count, color]) => (
                  <div key={label} style={{ flex: 1, textAlign: "center", padding: "12px 8px", background: COLORS.paper, borderRadius: 5 }}>
                    <p className="jb-display" style={{ fontSize: 22, fontWeight: 600, color }}>{count}</p>
                    <p style={{ fontSize: 11.5, color: COLORS.inkSoft }}>{label}</p>
                  </div>
                ))}
              </div>
              <Btn variant="primary" style={{ marginTop: 16 }} icon={ArrowUpRight} onClick={() => setView("jobs")}>View top 30</Btn>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 14 }}>No search run yet. JobBlast will scan career pages and job APIs, then hand you only the strongest matches.</p>
              <Btn variant="gold" icon={Target} onClick={onFindTop30}>Find my top 30</Btn>
            </div>
          )}
        </div>

        <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 20 }}>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 14 }}>Search history</p>
          {searchRuns.length === 0 && <p style={{ fontSize: 13, color: COLORS.inkSoft }}>Your searches will appear here.</p>}
          {searchRuns.slice(0, 5).map((r) => (
            <div key={r.id} style={{ borderBottom: `1px solid ${COLORS.line}`, padding: "9px 0", fontSize: 12.5 }}>
              <p style={{ fontWeight: 500 }}>{r.id.replace("search-", "Search #")}</p>
              <p className="jb-mono" style={{ color: COLORS.inkSoft, fontSize: 11 }}>{new Date(r.date).toLocaleDateString("en-IN")} · {r.targetCTC} · {r.total} jobs returned</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   JOB BOARD (TOP 30)
============================================================================ */

function JobsBoard({ jobResults, searching, onOpen, onSearch, filter, setFilter, applications, dataSource, searchError }) {
  if (searching) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0" }}>
        <Loader2 className="jb-scan-bar" size={0} />
        <div style={{ width: 280, margin: "0 auto" }}>
          <div style={{ height: 3, background: COLORS.line, borderRadius: 2, overflow: "hidden", position: "relative" }}>
            <div className="jb-scan-bar" style={{ position: "absolute", height: "100%", width: "30%", background: COLORS.gold }} />
          </div>
        </div>
        <p className="jb-display" style={{ fontSize: 18, marginTop: 20 }}>Searching broadly, showing you narrowly.</p>
        <p style={{ fontSize: 13, color: COLORS.inkSoft, marginTop: 6 }}>Normalizing listings, removing duplicates, and scoring against your profile.</p>
      </div>
    );
  }

  if (!jobResults) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0" }}>
        <Target size={30} color={COLORS.slate} style={{ marginBottom: 12 }} />
        <p className="jb-display" style={{ fontSize: 18 }}>No search yet</p>
        <p style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 16 }}>Run a search to see your top 30 matched jobs.</p>
        <Btn variant="gold" icon={Target} onClick={onSearch}>Find my top 30</Btn>
      </div>
    );
  }

  const tabs = [
    { key: "all", label: `All (${jobResults.total})` },
    { key: "High probability", label: `High probability (${jobResults.high.length})` },
    { key: "Medium probability", label: `Medium probability (${jobResults.medium.length})` },
    { key: "Stretch", label: `Stretch (${jobResults.stretch.length})` },
  ];
  const byFilter = filter === "all" ? [...jobResults.high, ...jobResults.medium, ...jobResults.stretch] : jobResults[filter === "High probability" ? "high" : filter === "Medium probability" ? "medium" : "stretch"];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
        <div>
          <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Your top {jobResults.total}</h1>
          <p style={{ fontSize: 13.5, color: COLORS.inkSoft }}>Not 500 jobs to sort through — the ones actually worth your time.</p>
        </div>
        <Btn variant="secondary" small icon={RefreshCw} onClick={onSearch}>Search again</Btn>
      </div>
      {searchError && (
        <div style={{ background: COLORS.coralSoft, border: `1px solid ${COLORS.coral}55`, borderRadius: 6, padding: "10px 14px", marginBottom: 14, fontSize: 12.5, color: COLORS.coral, display: "flex", alignItems: "center", gap: 8 }}>
          <AlertTriangle size={14} /> {searchError}
        </div>
      )}
      {dataSource && (
        <div style={{ marginBottom: 14 }}>
          {dataSource === "live-claude" ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><Sparkles size={13} /> Live results, scored semantically by Claude</span>
          ) : dataSource === "live" ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><ShieldCheck size={13} /> Live results — scores are keyword-based (connect Claude in Settings for semantic scoring)</span>
          ) : (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><DemoBadge /><span style={{ fontSize: 12, color: COLORS.inkSoft }}>Fictional companies for demonstration — connect a live source in Settings</span></span>
          )}
        </div>
      )}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, borderBottom: `1px solid ${COLORS.line}` }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setFilter(t.key)}
            style={{ padding: "9px 4px", marginRight: 18, background: "none", border: "none", borderBottom: filter === t.key ? `2px solid ${COLORS.gold}` : "2px solid transparent", fontSize: 13.5, fontWeight: 500, color: filter === t.key ? COLORS.ink : COLORS.inkSoft, cursor: "pointer" }}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {byFilter.map((job) => <JobCard key={job.id} job={job} onOpen={() => onOpen(job)} applied={!!applications[job.id]} />)}
      </div>
    </div>
  );
}

function JobCard({ job, onOpen, applied }) {
  const ctcLabel = job.undisclosed ? "Undisclosed" : `₹${job.ctcMin}–${job.ctcMax} LPA${job.ctcEstimated ? "*" : ""}`;
  return (
    <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 8, padding: 16, cursor: "pointer" }} onClick={onOpen}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 6, background: COLORS.navySoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Building2 size={17} color={COLORS.navy} />
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: 14.5 }}>{job.title}</p>
            <p style={{ fontSize: 12.5, color: COLORS.inkSoft }}>{job.company}</p>
          </div>
        </div>
        <ScoreStamp score={job.fitScore} size={44} />
      </div>
      <div style={{ marginTop: 10 }}><CategoryTab category={job.category} /></div>
      <div style={{ display: "flex", gap: 12, marginTop: 10, fontSize: 12, color: COLORS.inkSoft, flexWrap: "wrap" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} />{job.location} · {job.workModel}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock size={12} />{job.postedDateKnown ? `Posted ${job.postedDaysAgo}d ago` : "Posted date unavailable"}</span>
      </div>
      <p className="jb-mono" style={{ fontSize: 13, marginTop: 8, fontWeight: 600 }}>{ctcLabel}</p>
      {job.ctcEstimated && <p style={{ fontSize: 10.5, color: COLORS.inkSoft }}>*Estimated compensation — not confirmed by employer.</p>}
      <div style={{ marginTop: 10 }}><VerificationBadge status={job.verification} /></div>
      {applied && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: COLORS.teal, fontWeight: 500 }}>
          <CheckCircle2 size={13} /> In your tracker
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   JOB DETAIL MODAL
============================================================================ */

function JobDetailModal({ job, profile, onClose, application, updateApplication, liveConfig }) {
  const [tab, setTab] = useState("overview");
  const [tone, setTone] = useState("Professional");
  const [coverLetter, setCoverLetter] = useState(coverLetterFor(profile, job, "Professional"));
  const [coverLetterSource, setCoverLetterSource] = useState("template"); // "template" | "claude"
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);
  const [coverLetterError, setCoverLetterError] = useState(null);
  const [contacts, setContacts] = useState(null);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactsSource, setContactsSource] = useState("demo"); // "demo" | "apollo"
  const [contactsError, setContactsError] = useState(null);
  const tailored = useMemo(() => tailorResumeBullets(profile, job), [job, profile]);

  const loadContacts = async () => {
    setLoadingContacts(true);
    setContactsError(null);
    if (!liveConfig?.backendUrl) {
      setTimeout(() => { setContacts(generateHiringContacts(job, job.title.length)); setContactsSource("demo"); setLoadingContacts(false); }, 900);
      return;
    }
    try {
      const res = await fetch(liveConfig.backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "hiring_contacts", company: job.company, department: job.dept, location: job.location, jobTitle: job.title }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`Apollo lookup responded with ${res.status}`);
      setContacts(data.contacts || []);
      setContactsSource("apollo");
    } catch (err) {
      setContactsError(`Apollo lookup failed (${err.message}). Showing demo contacts instead.`);
      setContacts(generateHiringContacts(job, job.title.length));
      setContactsSource("demo");
    } finally {
      setLoadingContacts(false);
    }
  };

  const generateCoverLetter = async (t) => {
    setCoverLetterError(null);
    if (!liveConfig?.backendUrl) {
      setCoverLetter(coverLetterFor(profile, job, t));
      setCoverLetterSource("template");
      return;
    }
    setCoverLetterLoading(true);
    try {
      const res = await fetch(liveConfig.backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cover_letter", profile, job, tone: t }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`Claude responded with ${res.status}`);
      setCoverLetter(data.text);
      setCoverLetterSource("claude");
    } catch (err) {
      setCoverLetterError(`Claude generation failed (${err.message}). Showing a template version instead.`);
      setCoverLetter(coverLetterFor(profile, job, t));
      setCoverLetterSource("template");
    } finally {
      setCoverLetterLoading(false);
    }
  };

  useEffect(() => { generateCoverLetter(tone); }, [tone]);

  const recommendation = job.applicationRecommendation
    || (job.fitScore >= 88 ? "APPLY NOW" : job.fitScore >= 75 ? "APPLY" : job.fitScore >= 60 ? "CONSIDER" : "SKIP");
  const recColor = { "APPLY NOW": COLORS.teal, APPLY: COLORS.teal, CONSIDER: COLORS.gold, SKIP: COLORS.coral }[recommendation];

  const tabs = [
    { key: "overview", label: "AI analysis" },
    { key: "resume", label: "Tailor resume" },
    { key: "cover", label: "Cover letter" },
    { key: "hiring", label: "Hiring intelligence" },
    { key: "apply", label: "Application" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(23,27,33,0.5)", display: "flex", justifyContent: "flex-end", zIndex: 50 }} onClick={onClose}>
      <div style={{ width: 720, maxWidth: "94%", background: COLORS.paper, height: "100%", overflowY: "auto" }} className="jb-scrollbar" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: "sticky", top: 0, background: COLORS.panel, borderBottom: `1px solid ${COLORS.line}`, padding: "18px 24px", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: 12.5, color: COLORS.inkSoft }}>{job.company} · {job.dept}</p>
              <h2 className="jb-display" style={{ fontSize: 21, fontWeight: 600 }}>{job.title}</h2>
              <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                <CategoryTab category={job.category} /><VerificationBadge status={job.verification} />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <ScoreStamp score={job.fitScore} size={52} />
              <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} color={COLORS.inkSoft} /></button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 16, overflowX: "auto" }}>
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                style={{ padding: "7px 12px", borderRadius: 4, fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap", border: "none", cursor: "pointer", background: tab === t.key ? COLORS.navy : "transparent", color: tab === t.key ? "#fff" : COLORS.inkSoft }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: 24 }}>
          {tab === "overview" && (
            <div>
              <div style={{ background: recColor + "18", border: `1px solid ${recColor}`, borderRadius: 6, padding: 14, marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: 11, color: COLORS.inkSoft }}>Application recommendation</p>
                  <p className="jb-display" style={{ fontSize: 18, fontWeight: 600, color: recColor }}>{recommendation}</p>
                </div>
                <p style={{ fontSize: 12, maxWidth: 320, textAlign: "right", color: COLORS.ink }}>
                  {recommendation === "APPLY NOW" && "Strong alignment across role, seniority, and skills — prioritize this one."}
                  {recommendation === "APPLY" && "Solid match with minor gaps worth addressing in your cover letter."}
                  {recommendation === "CONSIDER" && "Meaningful gaps exist. Worth applying if this role type interests you."}
                  {recommendation === "SKIP" && "Fit is weak relative to your profile — deprioritize unless the role itself is a priority."}
                </p>
              </div>

              <SectionLabel>Fit score breakdown</SectionLabel>
              <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 14, marginBottom: 18 }}>
                {Object.entries(job.subscores).map(([k, v]) => {
                  const max = { "Role / function match": 25, "Relevant experience": 20, "Required skills": 15, "Industry / domain": 10, "Seniority": 10, "Location": 5, "CTC compatibility": 5, "Education / certifications": 3, "Career trajectory": 4, "Freshness / viability": 3 }[k];
                  return (
                    <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                      <span style={{ fontSize: 12, width: 170, color: COLORS.inkSoft, flexShrink: 0 }}>{k}</span>
                      <div style={{ flex: 1, height: 5, background: COLORS.slateSoft, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(v / max) * 100}%`, background: COLORS.gold }} />
                      </div>
                      <span className="jb-mono" style={{ fontSize: 11.5, width: 40, textAlign: "right" }}>{v}/{max}</span>
                    </div>
                  );
                })}
              </div>

              <SectionLabel>Strong matches</SectionLabel>
              <div style={{ marginBottom: 18 }}>
                {job.matchReasons.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                    <CheckCircle2 size={14} color={COLORS.teal} style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 13 }}>{r}</span>
                  </div>
                ))}
              </div>

              {job.gaps.length > 0 && (
                <>
                  <SectionLabel>Potential gaps</SectionLabel>
                  <div style={{ marginBottom: 18 }}>
                    {job.gaps.map((g, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                        <AlertTriangle size={14} color={COLORS.coral} style={{ marginTop: 2, flexShrink: 0 }} />
                        <span style={{ fontSize: 13 }}>{g}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <SectionLabel>ATS keywords to reflect</SectionLabel>
              <div style={{ marginBottom: 18 }}>{job.skills.map((s, i) => <Chip key={i} tone="gold">{s}</Chip>)}</div>

              <SectionLabel>Compensation assessment</SectionLabel>
              <p style={{ fontSize: 13, marginBottom: 4 }}>
                {job.undisclosed ? "Compensation not disclosed by employer." : `₹${job.ctcMin}–${job.ctcMax} LPA`}
                {job.ctcEstimated && <span style={{ color: COLORS.coral }}> — Estimated compensation, not confirmed by employer.</span>}
              </p>

              <SectionLabel>Job description</SectionLabel>
              <p style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.6 }}>{job.description}</p>
            </div>
          )}

          {tab === "resume" && (
            <div>
              <p style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 16 }}>Bullets are reordered and emphasized from your master resume for this role. Nothing is invented — employers, achievements, and metrics stay exactly as you wrote them.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <SectionLabel>Original</SectionLabel>
                  <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 12 }}>
                    {profile.resumeBullets.map((b, i) => <p key={i} style={{ fontSize: 12.5, marginBottom: 10, lineHeight: 1.5 }}>{b}</p>)}
                  </div>
                </div>
                <div>
                  <SectionLabel>Tailored for this role</SectionLabel>
                  <div style={{ background: COLORS.tealSoft, border: `1px solid ${COLORS.teal}55`, borderRadius: 6, padding: 12 }}>
                    {tailored.map((b, i) => {
                      const isReordered = profile.resumeBullets.indexOf(b) !== i;
                      return <p key={i} style={{ fontSize: 12.5, marginBottom: 10, lineHeight: 1.5, fontWeight: isReordered ? 600 : 400 }}>{b}</p>;
                    })}
                  </div>
                </div>
              </div>
              <Btn variant="primary" icon={Wand2} style={{ marginTop: 16 }} onClick={() => updateApplication({ resumeVersion: `v${Date.now() % 1000}` })}>
                Save tailored version
              </Btn>
              {application?.resumeVersion && <span style={{ marginLeft: 10, fontSize: 12, color: COLORS.teal }}>Saved as {application.resumeVersion}</span>}
            </div>
          )}

          {tab === "cover" && (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                {["Professional", "Concise", "Confident", "Conversational"].map((t) => (
                  <Btn key={t} small variant={tone === t ? "primary" : "secondary"} onClick={() => setTone(t)} disabled={coverLetterLoading}>{t}</Btn>
                ))}
              </div>
              <div style={{ marginBottom: 10 }}>
                {coverLetterSource === "claude" ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><Sparkles size={13} /> Generated by Claude</span>
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: COLORS.inkSoft }}><DemoBadge /> Template-based — connect Claude in Settings for AI generation</span>
                )}
              </div>
              {coverLetterError && (
                <div style={{ background: COLORS.coralSoft, border: `1px solid ${COLORS.coral}55`, borderRadius: 6, padding: "8px 12px", marginBottom: 10, fontSize: 12, color: COLORS.coral }}>{coverLetterError}</div>
              )}
              <textarea value={coverLetterLoading ? "Generating…" : coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={12} disabled={coverLetterLoading}
                style={{ ...inputStyle, fontFamily: "'IBM Plex Sans', sans-serif", lineHeight: 1.6, resize: "vertical", opacity: coverLetterLoading ? 0.6 : 1 }} />
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <Btn variant="secondary" icon={RefreshCw} onClick={() => generateCoverLetter(tone)} disabled={coverLetterLoading}>Regenerate</Btn>
                <Btn variant="primary" icon={Check} onClick={() => updateApplication({ coverLetterVersion: `v${Date.now() % 1000}` })} disabled={coverLetterLoading}>Save version</Btn>
                {application?.coverLetterVersion && <span style={{ alignSelf: "center", fontSize: 12, color: COLORS.teal }}>Saved as {application.coverLetterVersion}</span>}
              </div>
            </div>
          )}

          {tab === "hiring" && (
            <div>
              {!contacts && !loadingContacts && (
                <div>
                  <p style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 12 }}>
                    {liveConfig?.backendUrl ? "Look up likely hiring contacts via Apollo.io." : "Look up likely hiring contacts via authorized B2B enrichment sources."}
                  </p>
                  <Btn variant="primary" icon={Users} onClick={loadContacts}>Find hiring contacts</Btn>
                </div>
              )}
              {loadingContacts && <p className="jb-mono" style={{ fontSize: 12.5, color: COLORS.inkSoft }}>Querying enrichment providers…</p>}
              {contactsError && (
                <div style={{ background: COLORS.coralSoft, border: `1px solid ${COLORS.coral}55`, borderRadius: 6, padding: "8px 12px", marginBottom: 10, fontSize: 12, color: COLORS.coral }}>{contactsError}</div>
              )}
              {contacts && (
                <div style={{ marginBottom: 10 }}>
                  {contactsSource === "apollo" ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><ShieldCheck size={13} /> Live from Apollo.io</span>
                  ) : (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: COLORS.inkSoft }}><DemoBadge /> Demo contacts — connect Apollo.io in Settings for real lookups</span>
                  )}
                </div>
              )}
              {contacts && contacts.length === 0 && (
                <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 16 }}>
                  <p style={{ fontSize: 13.5, fontWeight: 500 }}>No reliable hiring contact identified.</p>
                </div>
              )}
              {contacts && contacts.map((c, i) => (
                <div key={i} style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</p>
                      <p style={{ fontSize: 12.5, color: COLORS.inkSoft }}>{c.title} · {c.company}</p>
                      <p style={{ fontSize: 11.5, color: COLORS.inkSoft, marginTop: 2 }}>{c.location}</p>
                    </div>
                    <span className="jb-mono" style={{ fontSize: 11, color: COLORS.gold, fontWeight: 600 }}>{c.confidence}% confidence</span>
                  </div>
                  <p style={{ fontSize: 12, marginTop: 8, color: COLORS.ink }}>{c.why}</p>
                  <p className="jb-mono" style={{ fontSize: 10.5, color: COLORS.inkSoft, marginTop: 4 }}>Source: {c.source}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "apply" && (
            <ApplicationTab job={job} application={application} updateApplication={updateApplication} onClose={onClose} />
          )}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return <p className="jb-mono" style={{ fontSize: 11, letterSpacing: 0.5, textTransform: "uppercase", color: COLORS.inkSoft, marginBottom: 8, fontWeight: 600 }}>{children}</p>;
}

function ApplicationTab({ job, application, updateApplication, onClose }) {
  const status = application?.status || "Queued";
  const [notes, setNotes] = useState(application?.notes || "");
  return (
    <div>
      <SectionLabel>Verification</SectionLabel>
      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 14, marginBottom: 18 }}>
        <VerificationBadge status={job.verification} />
        <div style={{ marginTop: 12, fontSize: 12.5, color: COLORS.inkSoft }}>
          <p>1. Official company careers page: <a href={job.companyCareersUrl} style={{ color: COLORS.navy }}>{job.companyCareersUrl}</a></p>
          <p>2. ATS listing ({job.atsProvider}): job ID {job.jobId}</p>
          <p style={{ marginTop: 6 }}>Source confidence: {job.sourceConfidence}%</p>
        </div>
      </div>

      <SectionLabel>Workflow</SectionLabel>
      <p style={{ fontSize: 12.5, color: COLORS.inkSoft, marginBottom: 14 }}>You always submit the application yourself — JobBlast never auto-applies on your behalf.</p>

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <Btn variant="secondary" icon={ExternalLink} onClick={() => window.open(job.jobUrl, "_blank")}>Open employer application</Btn>
        <Btn variant={status === "Applied" || status === "Queued" ? "primary" : "secondary"} icon={Send}
          onClick={() => { updateApplication({ status: "Applied", appliedDate: new Date().toISOString(), notes }); onClose(); }}>
          I applied
        </Btn>
      </div>

      <SectionLabel>Status</SectionLabel>
      <select style={inputStyle} value={status} onChange={(e) => updateApplication({ status: e.target.value })}>
        {["Queued", "Approved", "Applied", "Responded", "Interview", "Rejected", "Offer"].map((s) => <option key={s}>{s}</option>)}
      </select>

      <SectionLabel><span style={{ display: "inline-block", marginTop: 14 }}>Notes</span></SectionLabel>
      <textarea rows={3} style={{ ...inputStyle, resize: "vertical" }} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => updateApplication({ notes })} placeholder="Add private notes about this application" />
    </div>
  );
}

/* ============================================================================
   APPLICATION TRACKER (KANBAN)
============================================================================ */

const STATUSES = ["Queued", "Approved", "Applied", "Responded", "Interview", "Rejected", "Offer"];

function ApplicationTracker({ applications, allJobs, updateApplication, onOpen }) {
  const jobMap = Object.fromEntries(allJobs.map((j) => [j.id, j]));
  const entries = Object.entries(applications).filter(([id]) => jobMap[id]);

  if (entries.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0" }}>
        <KanbanSquare size={30} color={COLORS.slate} style={{ marginBottom: 12 }} />
        <p className="jb-display" style={{ fontSize: 18 }}>No applications yet</p>
        <p style={{ fontSize: 13, color: COLORS.inkSoft }}>Open a job from your Top 30 and click "I applied" to start tracking it here.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Application tracker</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>Move a card by changing its status inside the card.</p>
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }} className="jb-scrollbar">
        {STATUSES.map((status) => {
          const cards = entries.filter(([, a]) => (a.status || "Queued") === status);
          return (
            <div key={status} style={{ minWidth: 220, flexShrink: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0 4px", marginBottom: 8 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600 }}>{status}</span>
                <span className="jb-mono" style={{ fontSize: 11, color: COLORS.inkSoft }}>{cards.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {cards.map(([id, a]) => {
                  const job = jobMap[id];
                  return (
                    <div key={id} style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 10, cursor: "pointer" }} onClick={() => onOpen(job)}>
                      <p style={{ fontSize: 12.5, fontWeight: 600 }}>{job.title}</p>
                      <p style={{ fontSize: 11.5, color: COLORS.inkSoft }}>{job.company}</p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                        <span className="jb-mono" style={{ fontSize: 10.5, color: COLORS.gold }}>{job.fitScore} fit</span>
                        <select value={status} onClick={(e) => e.stopPropagation()} onChange={(e) => updateApplication(id, { status: e.target.value })}
                          style={{ fontSize: 10.5, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "2px 4px" }}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   RESUME / HIRING INTELLIGENCE / SETTINGS
============================================================================ */

function ResumeScreen({ profile, setProfile, liveConfig }) {
  const fileRef = useRef(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [newBullet, setNewBullet] = useState("");
  const [reuploadError, setReuploadError] = useState(null);
  const [lastSource, setLastSource] = useState(null); // "claude" | "demo" | null

  const reanalyze = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzing(true);
    setReuploadError(null);

    if (!liveConfig?.backendUrl) {
      setReuploadError("No backend connected — connect one in Settings to actually parse this file. Showing the sample profile instead.");
      setTimeout(() => {
        setProfile({ ...defaultProfile(), name: profile.name });
        setLastSource("demo");
        setAnalyzing(false);
      }, 1000);
      return;
    }

    try {
      const { fileType, base64, text } = await extractResumeInput(file);
      const res = await fetch(liveConfig.backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "parse_resume", fileType, base64, text }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`Claude responded with ${res.status}`);
      setProfile({ ...profile, ...data.profile });
      setLastSource("claude");
    } catch (err) {
      setReuploadError(`Couldn't parse this file with Claude (${err.message}). Profile left unchanged.`);
    } finally {
      setAnalyzing(false);
    }
  };

  const updateBullet = (i, text) => {
    const next = [...profile.resumeBullets];
    next[i] = text;
    setProfile({ ...profile, resumeBullets: next });
  };
  const removeBullet = (i) => setProfile({ ...profile, resumeBullets: profile.resumeBullets.filter((_, idx) => idx !== i) });
  const addBullet = () => {
    if (!newBullet.trim()) return;
    setProfile({ ...profile, resumeBullets: [...profile.resumeBullets, newBullet.trim()] });
    setNewBullet("");
  };

  return (
    <div>
      <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Master resume</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>The source of truth every tailored version is built from. Nothing here is ever altered by AI without your approval.</p>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: 13.5 }}>Replace your resume</p>
            <p style={{ fontSize: 12, color: COLORS.inkSoft }}>
              {liveConfig?.backendUrl ? "Uploading a new file re-runs real extraction via Claude and refreshes your profile below." : "Connect your backend in Settings to have this actually read your file — right now it would only show a sample profile."}
            </p>
          </div>
          <div>
            <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: "none" }} onChange={reanalyze} />
            <Btn variant="primary" icon={Upload} onClick={() => fileRef.current?.click()} disabled={analyzing}>
              {analyzing ? "Analyzing…" : "Upload new resume"}
            </Btn>
          </div>
        </div>
        {reuploadError && (
          <div style={{ background: COLORS.coralSoft, border: `1px solid ${COLORS.coral}55`, borderRadius: 6, padding: "8px 12px", marginTop: 12, fontSize: 12, color: COLORS.coral }}>{reuploadError}</div>
        )}
        {lastSource === "claude" && (
          <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: COLORS.teal }}><Sparkles size={13} /> Profile updated from your actual resume</div>
        )}
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 20 }}>
        <p style={{ fontWeight: 600, fontSize: 16 }}>{profile.name}</p>
        <p style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 16 }}>{profile.currentTitle} · {profile.currentCompany}</p>
        <SectionLabel>Achievements</SectionLabel>
        {profile.resumeBullets.map((b, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8 }}>
            <textarea value={b} onChange={(e) => updateBullet(i, e.target.value)} rows={2}
              style={{ ...inputStyle, flex: 1, fontSize: 13, lineHeight: 1.5, resize: "vertical" }} />
            <button onClick={() => removeBullet(i)} style={{ background: "none", border: "none", cursor: "pointer", marginTop: 8 }}><Trash2 size={15} color={COLORS.coral} /></button>
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, marginTop: 4, marginBottom: 16 }}>
          <input style={inputStyle} value={newBullet} onChange={(e) => setNewBullet(e.target.value)} placeholder="Add an achievement bullet"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addBullet(); } }} />
          <Btn variant="secondary" icon={Plus} onClick={addBullet}>Add</Btn>
        </div>
        <SectionLabel><span style={{ display: "inline-block", marginTop: 8 }}>Education</span></SectionLabel>
        <input style={inputStyle} value={profile.education} onChange={(e) => setProfile({ ...profile, education: e.target.value })} />
      </div>
    </div>
  );
}

function HiringIntelligenceScreen({ jobs, applications, onOpen }) {
  if (jobs.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0" }}>
        <Users size={30} color={COLORS.slate} style={{ marginBottom: 12 }} />
        <p className="jb-display" style={{ fontSize: 18 }}>No tracked jobs yet</p>
        <p style={{ fontSize: 13, color: COLORS.inkSoft }}>Hiring contacts for jobs you're tracking will surface here.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Hiring intelligence</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>Open a job's "Hiring intelligence" tab to look up contacts.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {jobs.map((j) => (
          <div key={j.id} style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 14, cursor: "pointer" }} onClick={() => onOpen(j)}>
            <p style={{ fontWeight: 600, fontSize: 13.5 }}>{j.title}</p>
            <p style={{ fontSize: 12, color: COLORS.inkSoft }}>{j.company}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsScreen({ comp, setComp, location, setLocation, preferences, setPreferences, liveConfig, setLiveConfig }) {
  const [urlDraft, setUrlDraft] = useState(liveConfig.backendUrl || "");
  return (
    <div style={{ maxWidth: 640 }}>
      <h1 className="jb-display" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Settings</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>Running in demo mode. Connect real credentials to switch any section to live data.</p>

      <div style={{ background: COLORS.panel, border: `1px solid ${liveConfig.backendUrl ? COLORS.teal : COLORS.line}`, borderRadius: 6, padding: 18, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <p style={{ fontWeight: 600, fontSize: 14 }}>Backend function</p>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
            <input type="checkbox" checked={liveConfig.enabled} onChange={(e) => setLiveConfig({ ...liveConfig, enabled: e.target.checked })} />
            Use live job search
          </label>
        </div>
        <p style={{ fontSize: 12.5, color: COLORS.inkSoft, marginBottom: 8 }}>
          One function powers everything: paste the URL of your deployed <code>jobblast-backend</code> Supabase Edge Function. It routes to Adzuna (live jobs), Claude (scoring, cover letters, resume parsing), and Apollo.io (hiring contacts) depending on which secrets you've added — none of your actual API keys are ever entered here or exposed to the browser.
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <input style={inputStyle} placeholder="https://your-project.supabase.co/functions/v1/jobblast-backend"
            value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} />
          <Btn variant="secondary" onClick={() => setLiveConfig({ ...liveConfig, backendUrl: urlDraft })}>Save</Btn>
        </div>
        {liveConfig.backendUrl ? (
          <p style={{ fontSize: 11.5, color: COLORS.teal, marginTop: 6, display: "flex", alignItems: "center", gap: 5 }}><CheckCircle2 size={12} /> Connected — cover letters, resume parsing, and hiring contacts will use it automatically. Check "Use live job search" above to also pull real Adzuna listings.</p>
        ) : (
          <p style={{ fontSize: 11.5, color: COLORS.inkSoft, marginTop: 6 }}>Not configured — everything runs on demo data and templates.</p>
        )}
        {liveConfig.enabled && !liveConfig.backendUrl && (
          <p style={{ fontSize: 11.5, color: COLORS.coral, marginTop: 6 }}>Live search is on, but no backend URL is saved yet — searches will fall back to demo data.</p>
        )}
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18, marginBottom: 16 }}>
        <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Job sources</p>
        {["Greenhouse", "Lever", "Ashby", "Workable", "SmartRecruiters", "RemoteOK", "Adzuna", "Company career pages"].map((s) => (
          <label key={s} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 6 }}>
            <input type="checkbox" defaultChecked /> {s}
          </label>
        ))}
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18, marginBottom: 16 }}>
        <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Compensation</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Current CTC"><input style={inputStyle} value={comp.currentCTC} onChange={(e) => setComp({ ...comp, currentCTC: e.target.value })} placeholder="e.g. 24 LPA" /></Field>
          <Field label="Minimum acceptable CTC (LPA)"><input style={inputStyle} value={comp.minCTC} onChange={(e) => setComp({ ...comp, minCTC: e.target.value })} /></Field>
          <Field label="Target CTC — from (LPA)"><input style={inputStyle} value={comp.targetCTC} onChange={(e) => setComp({ ...comp, targetCTC: e.target.value })} /></Field>
          <Field label="Target CTC — to (LPA)"><input style={inputStyle} value={comp.targetCTCMax} onChange={(e) => setComp({ ...comp, targetCTCMax: e.target.value })} /></Field>
        </div>
        <div style={{ marginTop: 4 }}>
          <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Consider jobs with undisclosed compensation?</p>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn small variant={comp.considerUndisclosed ? "primary" : "secondary"} onClick={() => setComp({ ...comp, considerUndisclosed: true })}>Yes</Btn>
            <Btn small variant={!comp.considerUndisclosed ? "primary" : "secondary"} onClick={() => setComp({ ...comp, considerUndisclosed: false })}>No</Btn>
          </div>
        </div>
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18, marginBottom: 16 }}>
        <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Locations</p>
        <ChipInput items={location.cities} setItems={(c) => setLocation({ ...location, cities: c })} placeholder="Add a city" />
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
        <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Freshness window</p>
        <select style={inputStyle} defaultValue="30">
          <option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days (default)</option>
        </select>
      </div>
    </div>
  );
}
