import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── SUPABASE SETUP ──────────────────────────────────────────────────────
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;
let supabase = null;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
}

// ─── CONSTANTS ───────────────────────────────────────────────────────────
const PROVINCES = {
  'Gauteng': { target: 80, ratio: '2:1', color: '#f59e0b' },
  'Western Cape': { target: 60, ratio: '9:1', color: '#3b82f6' },
  'KwaZulu-Natal': { target: 70, ratio: '4:1', color: '#8b5cf6' },
  'Limpopo': { target: 30, ratio: '5:1', color: '#10b981' },
  'Mpumalanga': { target: 25, ratio: '4:1', color: '#06b6d4' },
  'North West': { target: 20, ratio: '3:1', color: '#ec4899' },
  'Free State': { target: 15, ratio: '3:1', color: '#f97316' },
};

const ASSESSMENT_CRITERIA = [
  { key: 'sales_aptitude', label: 'Sales Aptitude', weight: 40 },
  { key: 'communication', label: 'Communication Skills', weight: 30 },
  { key: 'problem_solving', label: 'Problem-Solving', weight: 20 },
  { key: 'availability', label: 'Availability', weight: 10 },
];

const STAGES = [
  { id: "advertising",    label: "Advertising",    color: "#6366f1", bg: "#1e1b4b" },
  { id: "screening",      label: "Screening",      color: "#f59e0b", bg: "#1c1407" },
  { id: "pre_interview",  label: "Pre-Interview",  color: "#3b82f6", bg: "#0c1a2e" },
  { id: "interview",      label: "Interview",      color: "#8b5cf6", bg: "#1a0f2e" },
  { id: "contract",       label: "Contract",       color: "#10b981", bg: "#062016" },
  { id: "deployed",       label: "Deployed",       color: "#d4af37", bg: "#1a1500" },
];

const ROLES = [
  "M-KOPA RCCE",
  "Sales Agent",
  "Admin Assistant",
  "Customer Service",
  "Call Centre Agent",
  "Retail Assistant",
  "Office Admin",
  "Logistics",
  "IT",
  "Other",
];

const COMPANIES = ["M-KOPA", "Other Client"];
const SOURCES   = ["WhatsApp", "Facebook", "TikTok", "Email", "Walk-in", "Referral"];

const SEED_CANDIDATES = [
  { id: "c1", firstName: "Betty", lastName: "Baloyi", email: "betty@email.com", phone: "071 000 0001", region: "Johannesburg", province: "Gauteng", role: "M-KOPA RCCE", company: "M-KOPA", stage: "screening", source: "WhatsApp", yearsExp: "5+", qualifications: "National Diploma", skills: ["Admin","Customer Service","Sales"], salaryExpectation: "R8,000", assessmentScore: 78, assessmentScores: { sales_aptitude: 8, communication: 8, problem_solving: 7, availability: 8 }, finalScore: 7.9, interviewNotes: "Strong communicator", assignedTo: "Mpho", createdAt: "2026-01-15", updatedAt: "2026-03-20" },
  { id: "c2", firstName: "Sandiso", lastName: "Dlamini", email: "sandiso@email.com", phone: "071 000 0002", region: "Pretoria", province: "Gauteng", role: "M-KOPA RCCE", company: "M-KOPA", stage: "pre_interview", source: "Facebook", yearsExp: "4+", qualifications: "Matric", skills: ["Retail","Cashier","Customer Service"], salaryExpectation: "R7,500", assessmentScore: 71, assessmentScores: { sales_aptitude: 7, communication: 7, problem_solving: 7, availability: 8 }, finalScore: 7.2, interviewNotes: "", assignedTo: "Thabang", createdAt: "2026-01-18", updatedAt: "2026-03-21" },
];

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────
async function storageGet(key) {
  try { const r = await window.storage.get(key, true); return r ? JSON.parse(r.value) : null; }
  catch { return null; }
}

async function storageSet(key, val) {
  try { await window.storage.set(key, JSON.stringify(val), true); } catch {}
}

// ─── CLAUDE CV PARSER ────────────────────────────────────────────────────
async function parseCVWithClaude(base64Data, mimeType) {
  const prompt = `Extract ALL information from this CV and return ONLY a valid JSON object:
{
  "firstName": "",
  "lastName": "",
  "email": "",
  "phone": "",
  "region": "",
  "province": "",
  "yearsExp": "",
  "qualifications": "",
  "skills": [],
  "salaryExpectation": ""
}
Return ONLY the JSON object, no markdown.`;

  const isImage = mimeType.startsWith("image/");
  const contentBlock = isImage
    ? { type: "image", source: { type: "base64", media_type: mimeType, data: base64Data } }
    : { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64Data } };

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: [contentBlock, { type: "text", text: prompt }] }],
    }),
  });

  const data = await res.json();
  const text = data.content?.find(b => b.type === "text")?.text || "{}";
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
  catch { return null; }
}

// ─── STYLES ──────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --gold: #d4af37;
    --gold-light: #f0d060;
    --gold-dim: rgba(212,175,55,0.15);
    --black: #0a0a0a;
    --dark: #111111;
    --card: #161616;
    --border: rgba(212,175,55,0.2);
    --text: #e8e0d0;
    --muted: #7a7268;
  }
  body { font-family: 'DM Sans', sans-serif; background: var(--black); color: var(--text); }
  .rgn-app { display: flex; min-height: 100vh; background: var(--black); }
  .sidebar {
    width: 240px; flex-shrink: 0; background: var(--dark);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column; padding: 0;
    position: sticky; top: 0; height: 100vh;
  }
  .sidebar-logo { padding: 28px 24px 20px; border-bottom: 1px solid var(--border); }
  .sidebar-logo .brand { font-family: 'Cormorant Garamond', serif; font-size: 22px; font-weight: 700; color: var(--gold); letter-spacing: 1px; }
  .sidebar-logo .sub { font-size: 10px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }
  .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
  .nav-btn {
    display: flex; align-items: center; gap: 12px; padding: 10px 14px;
    border-radius: 8px; border: none; background: transparent;
    color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 13px;
    cursor: pointer; transition: all 0.2s; text-align: left; width: 100%;
  }
  .nav-btn:hover { background: var(--gold-dim); color: var(--text); }
  .nav-btn.active { background: var(--gold-dim); color: var(--gold); font-weight: 600; }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; }
  .sidebar-bottom { padding: 16px 12px; border-top: 1px solid var(--border); font-size: 11px; color: var(--muted); }
  .sync-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #10b981; margin-right: 6px; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  .main { flex: 1; overflow-y: auto; }
  .page-header { padding: 32px 36px 20px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start; }
  .page-title { font-family: 'Cormorant Garamond', serif; font-size: 30px; font-weight: 600; color: var(--gold); }
  .page-sub { font-size: 13px; color: var(--muted); margin-top: 4px; }
  .sync-status { font-size: 11px; color: var(--muted); display: flex; align-items: center; gap: 6px; }
  .page-content { padding: 28px 36px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
  .stat-number { font-family: 'Cormorant Garamond', serif; font-size: 36px; font-weight: 700; color: var(--gold); }
  .stat-label { font-size: 11px; color: var(--muted); margin-top: 6px; text-transform: uppercase; }
  .progress-bar { background: rgba(255,255,255,0.07); border-radius: 99px; height: 6px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--gold), var(--gold-light)); transition: width 0.6s ease; }
  .stage-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
  .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .data-table th { padding: 10px 14px; text-align: left; color: var(--muted); font-size: 11px; text-transform: uppercase; border-bottom: 1px solid var(--border); }
  .data-table td { padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.04); }
  .data-table tr:hover td { background: rgba(212,175,55,0.03); }
  .form-input, .form-select, .form-textarea {
    background: rgba(255,255,255,0.05); border: 1px solid var(--border);
    border-radius: 8px; padding: 10px 14px; color: var(--text);
    font-family: 'DM Sans', sans-serif; font-size: 13px; width: 100%;
    transition: border-color 0.2s;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus { outline: none; border-color: var(--gold); }
  .form-select option { background: #1a1a1a; }
  .form-label { font-size: 11px; color: var(--muted); text-transform: uppercase; margin-bottom: 6px; display: block; }
  .form-group { margin-bottom: 16px; }
  .form-row { display: grid; gap: 16px; }
  .form-row-2 { grid-template-columns: 1fr 1fr; }
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; transition: all 0.2s; }
  .btn-gold { background: var(--gold); color: #000; }
  .btn-gold:hover { background: var(--gold-light); }
  .btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text); }
  .btn-outline:hover { border-color: var(--gold); color: var(--gold); }
  .btn-ghost { background: transparent; color: var(--muted); padding: 6px 10px; }
  .btn-ghost:hover { color: var(--gold); }
  .btn-sm { padding: 6px 14px; font-size: 12px; }
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding: 40px 20px; overflow-y: auto; }
  .modal { background: var(--dark); border: 1px solid var(--border); border-radius: 16px; width: 100%; max-width: 800px; }
  .modal-header { padding: 24px 28px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
  .modal-title { font-family: 'Cormorant Garamond', serif; font-size: 22px; color: var(--gold); }
  .modal-body { padding: 28px; max-height: 70vh; overflow-y: auto; }
  .modal-footer { padding: 20px 28px; border-top: 1px solid var(--border); display: flex; gap: 12px; justify-content: flex-end; }
  .activity-item { display: flex; gap: 14px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
  .activity-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--gold-dim); border: 1px solid var(--gold); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--gold); flex-shrink: 0; }
  .activity-text { font-size: 13px; color: var(--text); }
  .activity-meta { font-size: 11px; color: var(--muted); margin-top: 3px; }
  .upload-zone { border: 2px dashed var(--border); border-radius: 12px; padding: 40px; text-align: center; cursor: pointer; transition: all 0.2s; }
  .upload-zone:hover, .upload-zone.dragover { border-color: var(--gold); background: var(--gold-dim); }
  .upload-icon { font-size: 40px; margin-bottom: 12px; }
  .cv-parsing-status { padding: 12px 16px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }
  .cv-parsing-status.loading { background: rgba(99,102,241,0.15); color: #a5b4fc; }
  .cv-parsing-status.success { background: rgba(16,185,129,0.15); color: #6ee7b7; }
  .cv-parsing-status.error { background: rgba(239,68,68,0.15); color: #fca5a5; }
  .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
  .tab-btn { padding: 10px 20px; border: none; background: transparent; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.2s; }
  .tab-btn.active { color: var(--gold); border-bottom-color: var(--gold); font-weight: 600; }
  .tab-btn:hover:not(.active) { color: var(--text); }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; }
  .mb-8 { margin-bottom: 8px; }
  .mb-16 { margin-bottom: 16px; }
  .mb-24 { margin-bottom: 24px; }
  .mb-28 { margin-bottom: 28px; }
  .text-gold { color: var(--gold); }
  .text-muted { color: var(--muted); font-size: 12px; }
  .section-title { font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 600; color: var(--text); margin-bottom: 16px; }
  .divider { border: none; border-top: 1px solid var(--border); margin: 20px 0; }
  .full-width { grid-column: 1 / -1; }
  .score-badge { display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 700; }
  .score-high { background: rgba(16,185,129,0.2); color: #10b981; }
  .score-mid { background: rgba(245,158,11,0.2); color: #f59e0b; }
  .score-low { background: rgba(239,68,68,0.2); color: #ef4444; }
  .score-none { background: rgba(255,255,255,0.07); color: var(--muted); }
  .funnel-row { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
  .funnel-label { font-size: 12px; width: 130px; color: var(--muted); }
  .funnel-bar-wrap { flex: 1; background: rgba(255,255,255,0.05); border-radius: 4px; height: 28px; overflow: hidden; }
  .funnel-bar { height: 100%; display: flex; align-items: center; padding-left: 12px; font-size: 12px; font-weight: 700; border-radius: 4px; color: #000; }
  @media (max-width: 1024px) {
    .sidebar { width: 200px; }
    .page-content { padding: 20px; }
    .page-header { padding: 24px 20px 16px; flex-direction: column; }
    .grid-2, .grid-3, .form-row-2 { grid-template-columns: 1fr; }
  }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────
const uid = () => "c" + Date.now() + Math.random().toString(36).slice(2, 6);
const uid2 = () => "a" + Date.now() + Math.random().toString(36).slice(2, 6);

function stageStyle(stageId) {
  const s = STAGES.find(s => s.id === stageId);
  return s ? { color: s.color, background: s.bg + "cc", border: `1px solid ${s.color}44` } : {};
}

function scoreClass(score) {
  if (!score) return "score-none";
  if (score >= 80) return "score-high";
  if (score >= 60) return "score-mid";
  return "score-low";
}

function calculateWeightedScore(assessments) {
  if (!assessments) return 0;
  let totalWeight = 0, totalScore = 0;
  ASSESSMENT_CRITERIA.forEach(c => {
    const score = assessments[c.key];
    if (score) {
      totalScore += score * c.weight;
      totalWeight += c.weight;
    }
  });
  return totalWeight > 0 ? (totalScore / totalWeight).toFixed(1) : 0;
}

function initials(c) {
  return ((c.firstName?.[0] || "") + (c.lastName?.[0] || "")).toUpperCase();
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────
export default function RGNDashboard() {
  const [view, setView] = useState("dashboard");
  const [candidates, setCandidates] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCVParser, setShowCVParser] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterProvince, setFilterProvince] = useState("all");
  const [syncStatus, setSyncStatus] = useState("connecting");
  const subscriptionsRef = useRef([]);

  // Initialize and sync with Supabase
  useEffect(() => {
    const init = async () => {
      // First load from local storage
      const saved = await storageGet("rgn:candidates");
      const savedActivity = await storageGet("rgn:activity");
      setCandidates(saved ?? SEED_CANDIDATES);
      setActivity(savedActivity ?? []);

      // Try to sync with Supabase
      if (supabase) {
        try {
          setSyncStatus("connected");
          const { data } = await supabase.from('candidates').select('*').order('created_at', { ascending: false });
          if (data && data.length > 0) {
            const mapped = data.map(d => ({
              id: d.id,
              firstName: d.first_name,
              lastName: d.last_name,
              email: d.email,
              phone: d.phone,
              province: d.province || 'Gauteng',
              region: d.city,
              role: "M-KOPA RCCE",
              company: "M-KOPA",
              stage: d.status || 'advertising',
              source: "Email",
              yearsExp: d.years_of_experience || '',
              qualifications: d.extracted_skills || '',
              skills: Array.isArray(d.extracted_skills) ? d.extracted_skills : [],
              salaryExpectation: d.salary_expectation_min ? `R${d.salary_expectation_min}` : '',
              assessmentScores: d.assessment_scores || {},
              finalScore: d.final_score || 0,
              interviewNotes: '',
              assignedTo: '',
              createdAt: d.created_at,
              updatedAt: d.updated_at,
            }));
            setCandidates(mapped);
          }

          // Subscribe to real-time updates
          const sub = supabase.channel('public:candidates')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (payload) => {
              setSyncStatus('synced');
              if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
                setCandidates(prev => {
                  const existing = prev.findIndex(c => c.id === payload.new.id);
                  if (existing >= 0) {
                    const updated = [...prev];
                    updated[existing] = payload.new;
                    return updated;
                  }
                  return [...prev, payload.new];
                });
              }
            })
            .subscribe();

          subscriptionsRef.current.push(sub);
        } catch (err) {
          console.log('Supabase sync note:', err.message);
          setSyncStatus('offline');
        }
      } else {
        setSyncStatus('offline');
      }

      setLoading(false);
    };

    init();

    return () => {
      subscriptionsRef.current.forEach(sub => sub?.unsubscribe());
    };
  }, []);

  const saveCandidates = useCallback(async (list) => {
    setCandidates(list);
    await storageSet("rgn:candidates", list);
  }, []);

  const saveActivity = useCallback(async (list) => {
    setActivity(list);
    await storageSet("rgn:activity", list);
  }, []);

  const addActivity = useCallback(async (text, candidateId = null) => {
    const entry = { id: uid2(), text, by: "Team", time: new Date().toISOString().slice(0, 16).replace("T", " "), candidateId };
    const current = await storageGet("rgn:activity") || activity;
    const updated = [entry, ...current].slice(0, 100);
    await saveActivity(updated);

    if (supabase) {
      supabase.from('activity_log').insert([{
        user_name: "Team",
        action: "update",
        details: text,
        timestamp: new Date().toISOString(),
      }]).catch(() => {});
    }
  }, [activity, saveActivity]);

  const addCandidate = useCallback(async (data) => {
    const newC = {
      id: uid(),
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      stage: "advertising",
      assessmentScores: {},
      finalScore: 0,
      interviewNotes: "",
      ...data
    };
    const updated = [...candidates, newC];
    await saveCandidates(updated);
    await addActivity(`${newC.firstName} ${newC.lastName} added (${newC.role})`);
    return newC;
  }, [candidates, saveCandidates, addActivity]);

  const updateCandidate = useCallback(async (id, changes) => {
    const updated = candidates.map(c =>
      c.id === id ? { ...c, ...changes, updatedAt: new Date().toISOString().slice(0, 10) } : c
    );
    await saveCandidates(updated);
    const cand = candidates.find(c => c.id === id);
    if (changes.stage) await addActivity(`${cand?.firstName} moved to ${changes.stage}`);
    if (changes.assessmentScores) await addActivity(`Assessment updated for ${cand?.firstName}`);
  }, [candidates, saveCandidates, addActivity]);

  const deleteCandidate = useCallback(async (id) => {
    const updated = candidates.filter(c => c.id !== id);
    await saveCandidates(updated);
  }, [candidates, saveCandidates]);

  // Filter candidates
  const filtered = candidates.filter(c => {
    if (search && !`${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStage !== "all" && c.stage !== filterStage) return false;
    if (filterProvince !== "all" && c.province !== filterProvince) return false;
    return true;
  });

  // Calculate metrics
  const metrics = {
    total: candidates.length,
    byStage: STAGES.reduce((acc, s) => ({ ...acc, [s.id]: candidates.filter(c => c.stage === s.id).length }), {}),
    byProvince: Object.fromEntries(Object.keys(PROVINCES).map(p => [p, candidates.filter(c => c.province === p).length])),
    avgScore: candidates.length > 0 ? (candidates.filter(c => c.finalScore).reduce((s, c) => s + parseFloat(c.finalScore || 0), 0) / candidates.length).toFixed(1) : 0,
    deploymentReady: candidates.filter(c => (c.stage === "interview" || c.stage === "contract") && c.finalScore >= 7).length,
  };

  if (loading) return <div style={{ ...styles.root, justifyContent: 'center', alignItems: 'center' }}><div style={{ color: '#d4af37' }}>Loading...</div></div>;

  return (
    <div className="rgn-app">
      <style>{css}</style>

      {/* SIDEBAR */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="brand">RGN</div>
          <div className="sub">Recruitment</div>
        </div>
        <nav className="sidebar-nav">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'candidates', label: 'Candidates', icon: '👥' },
            { id: 'analytics', label: 'Analytics', icon: '📈' },
            { id: 'activity', label: 'Activity Log', icon: '📝' },
          ].map(item => (
            <button
              key={item.id}
              className={`nav-btn ${view === item.id ? 'active' : ''}`}
              onClick={() => setView(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sync-status">
            <span className="sync-dot" style={{ background: syncStatus === 'connected' ? '#10b981' : '#ef4444' }} />
            {syncStatus === 'connected' ? 'Synced' : syncStatus === 'synced' ? 'Live' : 'Offline'}
          </div>
          <div style={{ marginTop: '8px', fontSize: '10px' }}>M-KOPA Project</div>
        </div>
      </div>

      {/* MAIN */}
      <div className="main">
        <div className="page-header">
          <div>
            <div className="page-title">
              {view === 'dashboard' && 'Dashboard'}
              {view === 'candidates' && 'Candidates'}
              {view === 'analytics' && 'Analytics'}
              {view === 'activity' && 'Activity Log'}
            </div>
            <div className="page-sub">Real-time recruitment tracking for M-KOPA</div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => setShowAddModal(true)}>+ Add Candidate</button>
        </div>

        <div className="page-content">
          {view === 'dashboard' && <DashboardView metrics={metrics} candidates={candidates} />}
          {view === 'candidates' && (
            <CandidatesView
              candidates={filtered}
              search={search}
              setSearch={setSearch}
              filterStage={filterStage}
              setFilterStage={setFilterStage}
              filterProvince={filterProvince}
              setFilterProvince={setFilterProvince}
              onViewDetails={c => { setSelectedCandidate(c); setShowAssessmentModal(true); }}
              onDelete={deleteCandidate}
              onUpdateStage={(id, stage) => updateCandidate(id, { stage })}
            />
          )}
          {view === 'analytics' && <AnalyticsView metrics={metrics} candidates={candidates} />}
          {view === 'activity' && <ActivityView logs={activity} />}
        </div>
      </div>

      {/* MODALS */}
      {showAddModal && (
        <AddCandidateModal
          onClose={() => setShowAddModal(false)}
          onAdd={addCandidate}
          onShowCVParser={() => { setShowAddModal(false); setShowCVParser(true); }}
        />
      )}

      {showCVParser && (
        <CVParserModal
          onClose={() => setShowCVParser(false)}
          onSave={async (data) => {
            await addCandidate(data);
            setShowCVParser(false);
          }}
        />
      )}

      {showAssessmentModal && selectedCandidate && (
        <AssessmentModal
          candidate={selectedCandidate}
          onClose={() => { setShowAssessmentModal(false); setSelectedCandidate(null); }}
          onUpdate={(assessmentScores) => {
            const finalScore = calculateWeightedScore(assessmentScores);
            updateCandidate(selectedCandidate.id, { assessmentScores, finalScore });
            setShowAssessmentModal(false);
          }}
        />
      )}
    </div>
  );
}

// ─── DASHBOARD VIEW ──────────────────────────────────────────────────────
function DashboardView({ metrics, candidates }) {
  const totalTarget = 300;
  const deployed = metrics.byStage.deployed || 0;
  const progress = ((deployed / totalTarget) * 100).toFixed(1);

  return (
    <div>
      {/* M-KOPA Progress */}
      <div className="card mb-28">
        <h3 className="section-title">M-KOPA Deployment Progress (Target: {totalTarget})</h3>
        <div style={{ marginBottom: '16px' }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="text-gold" style={{ fontSize: '28px', fontWeight: '700' }}>{deployed}/300</div>
            <div className="text-muted">Agents Deployed</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#d4af37' }}>{progress}%</div>
            <div className="text-muted">{totalTarget - deployed} remaining</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stat-grid mb-28">
        <div className="stat-card">
          <div className="stat-number">{metrics.total}</div>
          <div className="stat-label">Total CVs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{metrics.avgScore}</div>
          <div className="stat-label">Avg Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{metrics.deploymentReady}</div>
          <div className="stat-label">Ready for Interview</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{metrics.byStage.contract || 0}</div>
          <div className="stat-label">In Contract</div>
        </div>
      </div>

      {/* Pipeline */}
      <div className="grid-2 mb-28">
        <div className="card">
          <h3 className="section-title">Pipeline Funnel</h3>
          {STAGES.map(stage => {
            const count = metrics.byStage[stage.id] || 0;
            const pct = metrics.total > 0 ? ((count / metrics.total) * 100).toFixed(0) : 0;
            return (
              <div key={stage.id} className="funnel-row">
                <div className="funnel-label" style={{ color: stage.color }}>{stage.label}</div>
                <div className="funnel-bar-wrap">
                  <div className="funnel-bar" style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: stage.color }}>
                    {pct > 10 && `${pct}%`}
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#7a7268', minWidth: '40px', textAlign: 'right' }}>{count}</div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <h3 className="section-title">Provincial Breakdown</h3>
          <table className="data-table" style={{ fontSize: '12px' }}>
            <thead>
              <tr>
                <th>Province</th>
                <th style={{ textAlign: 'right' }}>Target</th>
                <th style={{ textAlign: 'right' }}>CVs</th>
                <th style={{ textAlign: 'right' }}>Deployed</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(PROVINCES).map(([prov, data]) => (
                <tr key={prov}>
                  <td>{prov}</td>
                  <td style={{ textAlign: 'right' }}>{data.target}</td>
                  <td style={{ textAlign: 'right', color: '#d4af37' }}>{metrics.byProvince[prov] || 0}</td>
                  <td style={{ textAlign: 'right', color: '#10b981' }}>
                    {candidates.filter(c => c.province === prov && c.stage === 'deployed').length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── CANDIDATES VIEW ─────────────────────────────────────────────────────
function CandidatesView({ candidates, search, setSearch, filterStage, setFilterStage, filterProvince, setFilterProvince, onViewDetails, onDelete, onUpdateStage }) {
  return (
    <div>
      {/* Filters */}
      <div className="card mb-24">
        <div className="grid-3" style={{ marginBottom: '0' }}>
          <div className="form-group">
            <label className="form-label">Search</label>
            <input
              className="form-input"
              placeholder="Name, email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Stage</label>
            <select className="form-select" value={filterStage} onChange={e => setFilterStage(e.target.value)}>
              <option value="all">All Stages</option>
              {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Province</label>
            <select className="form-select" value={filterProvince} onChange={e => setFilterProvince(e.target.value)}>
              <option value="all">All Provinces</option>
              {Object.keys(PROVINCES).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {candidates.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#7a7268', padding: '40px' }}>
            No candidates found
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Province</th>
                <th>Stage</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map(c => (
                <tr key={c.id}>
                  <td style={{ color: '#d4af37', fontWeight: '600' }}>{c.firstName} {c.lastName}</td>
                  <td>{c.email}</td>
                  <td>{c.province}</td>
                  <td>
                    <select
                      className="form-select"
                      value={c.stage}
                      onChange={e => onUpdateStage(c.id, e.target.value)}
                      style={{ fontSize: '12px', padding: '4px 8px' }}
                    >
                      {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </td>
                  <td>
                    {c.finalScore ? (
                      <span className={`score-badge ${scoreClass(c.finalScore * 10)}`}>
                        {c.finalScore}/10
                      </span>
                    ) : (
                      <span style={{ color: '#7a7268' }}>-</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => onViewDetails(c)}>Assess</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => onDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── ANALYTICS VIEW ──────────────────────────────────────────────────────
function AnalyticsView({ metrics, candidates }) {
  return (
    <div>
      <div className="grid-2 mb-28">
        {STAGES.map(stage => {
          const count = metrics.byStage[stage.id] || 0;
          const pct = metrics.total > 0 ? ((count / metrics.total) * 100).toFixed(1) : 0;
          return (
            <div key={stage.id} className="stat-card">
              <div style={{ color: stage.color, fontSize: '14px', fontWeight: '700', textTransform: 'uppercase' }}>
                {stage.label}
              </div>
              <div className="stat-number" style={{ color: stage.color, marginTop: '8px' }}>{count}</div>
              <div className="text-muted">{pct}% of total</div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3 className="section-title">Conversion Rates</h3>
        {STAGES.map((stage, idx) => {
          const current = metrics.byStage[stage.id] || 0;
          const next = idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
          const nextCount = next ? metrics.byStage[next.id] || 0 : 0;
          const rate = current > 0 ? ((nextCount / current) * 100).toFixed(0) : 0;

          return next ? (
            <div key={stage.id} style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', marginBottom: '4px' }}>
                {stage.label} → {next.label}: <span style={{ color: stage.color, fontWeight: '700' }}>{rate}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${rate}%`, backgroundColor: stage.color }} />
              </div>
            </div>
          ) : null;
        })}
      </div>
    </div>
  );
}

// ─── ACTIVITY VIEW ───────────────────────────────────────────────────────
function ActivityView({ logs }) {
  return (
    <div className="card">
      <h3 className="section-title">Recent Activity</h3>
      {logs.length === 0 ? (
        <div className="text-muted">No activity yet</div>
      ) : (
        logs.map(log => (
          <div key={log.id} className="activity-item">
            <div className="activity-avatar">{log.by[0]}</div>
            <div>
              <div className="activity-text">{log.text}</div>
              <div className="activity-meta">{log.time} by {log.by}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ─── ADD CANDIDATE MODAL ─────────────────────────────────────────────────
function AddCandidateModal({ onClose, onAdd, onShowCVParser }) {
  const [form, setForm] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.firstName || !form.email) return alert("First name and email required");
    await onAdd(form);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">Add New Candidate</div>
            <div className="text-muted mt-4">Manually or upload CV</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" value={form.firstName || ""} onChange={e => set("firstName", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" value={form.lastName || ""} onChange={e => set("lastName", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email || ""} onChange={e => set("email", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone || ""} onChange={e => set("phone", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Province</label>
              <select className="form-select" value={form.province || "Gauteng"} onChange={e => set("province", e.target.value)}>
                {Object.keys(PROVINCES).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Region/City</label>
              <input className="form-input" value={form.region || ""} onChange={e => set("region", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role || "M-KOPA RCCE"} onChange={e => set("role", e.target.value)}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Years Experience</label>
              <input className="form-input" value={form.yearsExp || ""} onChange={e => set("yearsExp", e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-outline btn-sm" onClick={onShowCVParser}>Upload CV</button>
          <button className="btn btn-gold btn-sm" onClick={handleSave}>Add Candidate</button>
        </div>
      </div>
    </div>
  );
}

// ─── ASSESSMENT MODAL ────────────────────────────────────────────────────
function AssessmentModal({ candidate, onClose, onUpdate }) {
  const [scores, setScores] = useState(candidate.assessmentScores || {});

  const handleUpdate = () => {
    onUpdate(scores);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">Assessment</div>
            <div className="text-muted mt-4">{candidate.firstName} {candidate.lastName}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="divider" />
          {ASSESSMENT_CRITERIA.map(criterion => (
            <div key={criterion.key} className="form-group">
              <label className="form-label">{criterion.label} (Weight: {criterion.weight}%)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={scores[criterion.key] || ""}
                onChange={e => setScores(s => ({ ...s, [criterion.key]: parseFloat(e.target.value) }))}
                placeholder="0-10"
              />
            </div>
          ))}
          <div className="divider" />
          {Object.keys(scores).length > 0 && (
            <div style={{ padding: '16px', background: 'rgba(212,175,55,0.1)', borderRadius: '8px', marginBottom: '16px' }}>
              <div className="text-muted">Final Weighted Score</div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#d4af37' }}>
                {calculateWeightedScore(scores)}/10
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-gold btn-sm" onClick={handleUpdate}>Save Assessment</button>
        </div>
      </div>
    </div>
  );
}

// ─── CV PARSER MODAL ─────────────────────────────────────────────────────
function CVParserModal({ onClose, onSave }) {
  const [status, setStatus] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const processFile = async (file) => {
    if (!file) return;
    setStatus("loading");
    try {
      const base64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.onerror = () => rej();
        r.readAsDataURL(file);
      });
      const data = await parseCVWithClaude(base64, file.type);
      if (!data) throw new Error("Parsing failed");
      const merged = {
        role: "M-KOPA RCCE",
        company: "M-KOPA",
        stage: "advertising",
        source: "Email",
        assessmentScores: {},
        finalScore: 0,
        assignedTo: "",
        interviewNotes: "",
        ...data,
        skills: Array.isArray(data.skills) ? data.skills : [],
      };
      setParsed(merged);
      setForm(merged);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleSave = async () => {
    if (!form.firstName) return alert("First name is required.");
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">AI CV Parser</div>
            <div className="text-muted mt-4">Upload CV — Claude AI extracts data automatically</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {!parsed && (
            <div
              className="upload-zone"
              onClick={() => fileRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add("dragover"); }}
              onDragLeave={e => e.currentTarget.classList.remove("dragover")}
            >
              <div className="upload-icon">📄</div>
              <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>Drop CV here or click</div>
              <div className="text-muted">PDF, DOC, PNG, JPG</div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                style={{ display: "none" }}
                onChange={e => processFile(e.target.files[0])}
              />
            </div>
          )}

          {status === "loading" && <div className="cv-parsing-status loading">⏳ Parsing CV...</div>}
          {status === "error" && <div className="cv-parsing-status error">⚠ Could not parse. Fill manually below.</div>}

          {status === "success" && parsed && (
            <>
              <div className="cv-parsing-status success">✓ CV parsed successfully!</div>
              <div className="form-row form-row-2">
                {[
                  { label: "First Name", key: "firstName" },
                  { label: "Last Name", key: "lastName" },
                  { label: "Email", key: "email" },
                  { label: "Phone", key: "phone" },
                  { label: "Province", key: "province" },
                  { label: "Region", key: "region" },
                  { label: "Years Exp", key: "yearsExp" },
                  { label: "Salary", key: "salaryExpectation" },
                ].map(({ label, key }) => (
                  <div className="form-group" key={key}>
                    <label className="form-label">{label}</label>
                    <input className="form-input" value={form[key] || ""} onChange={e => set(key, e.target.value)} />
                  </div>
                ))}
              </div>
              <button className="btn btn-outline btn-sm mb-16" onClick={() => { setStatus(null); setParsed(null); setForm({}); }}>⬅ Different CV</button>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          {(status === "success" || status === "error") && (
            <button className="btn btn-gold btn-sm" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Add to Database"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', minHeight: '100vh' },
};
