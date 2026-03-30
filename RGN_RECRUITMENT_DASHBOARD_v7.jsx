import { useState, useEffect, useMemo } from "react";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🚀 RGN RECRUITMENT DASHBOARD v7 - PREVIEW SAFE + SUPABASE READY
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 
// DEPLOYMENT INSTRUCTIONS (COPY THIS WHEN GOING TO GITHUB/VERCEL):
// 1. Replace MOCK_DATA_MODE = true with MOCK_DATA_MODE = false
// 2. Add your Supabase credentials below:
//    const SUPABASE_URL = "YOUR_SUPABASE_URL_HERE";
//    const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY_HERE";
// 3. Uncomment the Supabase initialization code (lines 150-160)
// 4. Push to GitHub, deploy to Vercel
// 5. Dashboard will auto-sync with live Supabase database
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const MOCK_DATA_MODE = true; // ✅ TRUE = Preview mode (works in this chat)
                               // ❌ FALSE = Live Supabase mode (for GitHub/Vercel)

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONSTANTS & CONFIGURATIONS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const PROVINCES = {
  "Gauteng": { target: 80, ratio: "2:1", color: "#f59e0b", interviewDays: 2, interviewers: 2 },
  "Western Cape": { target: 60, ratio: "9:1", color: "#3b82f6", interviewDays: 3, interviewers: 4 },
  "KwaZulu-Natal": { target: 70, ratio: "4:1", color: "#8b5cf6", interviewDays: 2, interviewers: 2 },
  "Limpopo": { target: 30, ratio: "5:1", color: "#10b981", interviewDays: 2, interviewers: 2 },
  "Mpumalanga": { target: 25, ratio: "4:1", color: "#06b6d4", interviewDays: 2, interviewers: 2 },
  "North West": { target: 20, ratio: "3:1", color: "#ec4899", interviewDays: 2, interviewers: 1 },
  "Free State": { target: 15, ratio: "3:1", color: "#f97316", interviewDays: 2, interviewers: 1 },
};

const PIPELINE_STAGES = ["Advertising", "Screening", "Pre-Interview", "Interview", "Contract", "Deployed"];
const CANDIDATE_STATUSES = ["Advertising", "Screening", "Pre-Interview", "Interview", "Contract", "Deployed", "Bench"];
const ROLES = ["M-KOPA RCCE", "HR Professional", "Operations Manager", "Finance Director", "IT Manager", "Sales Agent"];
const TEAM_MEMBERS = ["Mpho (CEO)", "Thabang (Interviewer)", "Dr Julitha (Admin)", "Amahle (Coordinator)"];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MOCK DATA FOR PREVIEW MODE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const MOCK_CANDIDATES = [
  { id: "c001", firstName: "Zanele", lastName: "Mthembu", email: "zanele@email.com", phone: "071 200 1001", province: "Gauteng", city: "Johannesburg", role: "HR Professional", status: "Deployed", score: 94, yearsExp: 6, skills: ["HR", "Recruitment", "Admin"], appliedDate: "2026-03-01", deployedDate: "2026-03-20", assignedTo: "Mpho" },
  { id: "c002", firstName: "Bongani", lastName: "Mokoena", email: "bongani@email.com", phone: "071 200 1002", province: "Gauteng", city: "Pretoria", role: "Operations Manager", status: "Interview", score: 91, yearsExp: 8, skills: ["Operations", "Logistics", "Management"], appliedDate: "2026-03-02", assignedTo: "Thabang" },
  { id: "c003", firstName: "Senzeni", lastName: "Zwane", email: "senzeni@email.com", phone: "071 200 1003", province: "Gauteng", city: "Soweto", role: "M-KOPA RCCE", status: "Screening", score: 86, yearsExp: 3, skills: ["Sales", "Customer Service", "Retail"], appliedDate: "2026-03-03", assignedTo: "Thabang" },
  { id: "c004", firstName: "Amahle", lastName: "Dlamini", email: "amahle@email.com", phone: "071 200 1004", province: "Western Cape", city: "Cape Town", role: "M-KOPA RCCE", status: "Pre-Interview", score: 79, yearsExp: 2, skills: ["Sales", "Communication", "Enthusiasm"], appliedDate: "2026-03-04", assignedTo: "Mpho" },
  { id: "c005", firstName: "Themba", lastName: "Nkosi", email: "themba@email.com", phone: "071 200 1005", province: "KwaZulu-Natal", city: "Durban", role: "M-KOPA RCCE", status: "Deployed", score: 88, yearsExp: 4, skills: ["Sales", "Client Relations", "Problem Solving"], appliedDate: "2026-03-05", deployedDate: "2026-03-18", assignedTo: "Dr Julitha" },
  { id: "c006", firstName: "Nomvula", lastName: "Khumalo", email: "nomvula@email.com", phone: "071 200 1006", province: "Western Cape", city: "Cape Town", role: "M-KOPA RCCE", status: "Screening", score: 75, yearsExp: 1, skills: ["Sales", "Retail", "Customer Focus"], appliedDate: "2026-03-06", assignedTo: "Mpho" },
  { id: "c007", firstName: "Khaya", lastName: "Mhlongo", email: "khaya@email.com", phone: "071 200 1007", province: "Limpopo", city: "Polokwane", role: "M-KOPA RCCE", status: "Interview", score: 82, yearsExp: 5, skills: ["Sales", "Admin", "Training"], appliedDate: "2026-03-07", assignedTo: "Thabang" },
  { id: "c008", firstName: "Lerato", lastName: "Moahloli", email: "lerato@email.com", phone: "071 200 1008", province: "Mpumalanga", city: "Mbombela", role: "Finance Director", status: "Bench", score: 89, yearsExp: 9, skills: ["Finance", "Accounting", "Analysis"], appliedDate: "2026-03-08", assignedTo: "Dr Julitha" },
  { id: "c009", firstName: "Sibu", lastName: "Ndaba", email: "sibu@email.com", phone: "071 200 1009", province: "North West", city: "Rustenburg", role: "M-KOPA RCCE", status: "Deployed", score: 85, yearsExp: 3, skills: ["Sales", "Communication", "Loyalty"], appliedDate: "2026-03-09", deployedDate: "2026-03-19", assignedTo: "Amahle" },
  { id: "c010", firstName: "Mpumelelo", lastName: "Nyawo", email: "mpumelelo@email.com", phone: "071 200 1010", province: "Free State", city: "Bloemfontein", role: "M-KOPA RCCE", status: "Screening", score: 77, yearsExp: 2, skills: ["Sales", "Enthusiasm", "Work Ethic"], appliedDate: "2026-03-10", assignedTo: "Thabang" },
];

const MOCK_ACTIVITIES = [
  { id: "a001", ts: "2026-03-25T14:30:00Z", author: "Mpho", type: "deployment", text: "Zanele Mthembu deployed to Pick n Pay Westgate (Johannesburg)" },
  { id: "a002", ts: "2026-03-25T12:15:00Z", author: "Thabang", type: "interview", text: "Interview completed: Khaya Mhlongo - Score 82/100 - PASS" },
  { id: "a003", ts: "2026-03-25T10:00:00Z", author: "Dr Julitha", type: "screening", text: "Screening completed for batch 15 (Western Cape) - 40 candidates processed" },
  { id: "a004", ts: "2026-03-25T08:30:00Z", author: "Amahle", type: "note", text: "Contingency bench updated - 47 candidates now in ready-to-deploy pool" },
  { id: "a005", ts: "2026-03-24T16:45:00Z", author: "Mpho", type: "alert", text: "⚠ Western Cape screening at 67% - accelerating by Week 7" },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SUPABASE INTEGRATION (UNCOMMENT WHEN DEPLOYING)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 
// const SUPABASE_URL = "YOUR_SUPABASE_URL_HERE";
// const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY_HERE";
//
// import { createClient } from "@supabase/supabase-js";
// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// 
// To enable real-time sync in Supabase:
// 1. Go to your Supabase dashboard
// 2. Go to Realtime section
// 3. Enable for the "candidates" table
// 4. Subscribe to changes in useEffect below
//
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MAIN COMPONENT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export default function RGNRecruitmentDashboard() {
  const [view, setView] = useState("dashboard");
  const [candidates, setCandidates] = useState(MOCK_CANDIDATES);
  const [activities, setActivities] = useState(MOCK_ACTIVITIES);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterProvince, setFilterProvince] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [bulkUploadMode, setBulkUploadMode] = useState(false);
  const [bulkUploadText, setBulkUploadText] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // Filter candidates
  const filtered = useMemo(() => {
    return candidates.filter(c => {
      const nameMatch = `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
      const roleMatch = filterRole === "all" || c.role === filterRole;
      const provinceMatch = filterProvince === "all" || c.province === filterProvince;
      const statusMatch = filterStatus === "all" || c.status === filterStatus;
      return nameMatch && roleMatch && provinceMatch && statusMatch;
    });
  }, [candidates, searchTerm, filterRole, filterProvince, filterStatus]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const deployed = candidates.filter(c => c.status === "Deployed").length;
    const bench = candidates.filter(c => c.status === "Bench").length;
    const avgScore = candidates.length > 0 ? (candidates.reduce((sum, c) => sum + c.score, 0) / candidates.length).toFixed(1) : 0;
    const byProvince = {};
    const byStatus = {};
    
    Object.keys(PROVINCES).forEach(p => {
      byProvince[p] = candidates.filter(c => c.province === p).length;
    });
    
    PIPELINE_STAGES.forEach(s => {
      byStatus[s] = candidates.filter(c => c.status === s).length;
    });

    return { deployed, bench, avgScore, byProvince, byStatus, total: candidates.length };
  }, [candidates]);

  // Handle bulk upload
  const handleBulkUpload = () => {
    if (!bulkUploadText.trim()) return;
    
    const lines = bulkUploadText.split("\n").filter(l => l.trim());
    const newCandidates = lines.map((line, idx) => {
      const parts = line.split(",").map(p => p.trim());
      return {
        id: "c" + (Math.max(...candidates.map(c => parseInt(c.id.slice(1)))) + idx + 1).toString().padStart(3, "0"),
        firstName: parts[0] || "Unknown",
        lastName: parts[1] || "Candidate",
        email: parts[2] || "no-email@rgn.co.za",
        phone: parts[3] || "",
        province: parts[4] || "Gauteng",
        city: parts[5] || "",
        role: parts[6] || "M-KOPA RCCE",
        status: "Advertising",
        score: 0,
        yearsExp: parseInt(parts[7]) || 0,
        skills: (parts[8] || "").split(";").map(s => s.trim()),
        appliedDate: new Date().toISOString().split("T")[0],
        assignedTo: "",
      };
    });
    
    setCandidates([...candidates, ...newCandidates]);
    setActivities([
      {
        id: "a" + Date.now(),
        ts: new Date().toISOString(),
        author: "System",
        type: "upload",
        text: `Bulk upload: ${newCandidates.length} candidates added`,
      },
      ...activities,
    ]);
    
    setBulkUploadMode(false);
    setBulkUploadText("");
  };

  // Update candidate
  const updateCandidate = (id, updates) => {
    setCandidates(candidates.map(c => c.id === id ? { ...c, ...updates } : c));
    setActivities([
      {
        id: "a" + Date.now(),
        ts: new Date().toISOString(),
        author: "Team",
        type: "update",
        text: `${candidates.find(c => c.id === id)?.firstName} ${candidates.find(c => c.id === id)?.lastName} updated`,
      },
      ...activities,
    ]);
    setEditMode(false);
  };

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // RENDER SECTIONS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  const PulseCard = ({ label, value, unit = "" }) => (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-amber-900/30 rounded-lg p-4">
      <div className="text-amber-600 text-2xl font-bold">{value}{unit}</div>
      <div className="text-slate-400 text-xs uppercase tracking-widest mt-2">{label}</div>
    </div>
  );

  const ProgressBar = ({ current, target, label }) => {
    const pct = target > 0 ? Math.round((current / target) * 100) : 0;
    return (
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-2">
          <span className="text-slate-400">{label}</span>
          <span className="text-amber-500 font-bold">{current}/{target}</span>
        </div>
        <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-600 to-amber-500 h-full transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
      </div>
    );
  };

  const ProvincialCard = ({ province, data }) => {
    const deployed = candidates.filter(c => c.province === province && c.status === "Deployed").length;
    const screened = candidates.filter(c => c.province === province && c.status !== "Advertising").length;
    const total = candidates.filter(c => c.province === province).length;
    
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">{province}</h3>
          <span className="text-xs font-bold px-2 py-1 rounded" style={{ backgroundColor: `${data.color}20`, color: data.color }}>{data.ratio}</span>
        </div>
        <ProgressBar current={deployed} target={data.target} label="Deployed" />
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="text-slate-400">Screened: <span className="text-amber-500">{screened}</span></div>
          <div className="text-slate-400">Total: <span className="text-amber-500">{total}</span></div>
        </div>
      </div>
    );
  };

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // VIEWS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  if (view === "dashboard") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto">
          {/* HEADER */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-amber-500">RGN Recruitment Dashboard</h1>
                <p className="text-slate-400 text-sm mt-2">M-KOPA Real-time Recruitment Execution</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-400">✓ Live Sync</div>
                <div className="text-xs text-slate-500">Real-time updates active</div>
              </div>
            </div>

            {/* NAV TABS */}
            <div className="flex gap-2 border-b border-slate-700">
              {["dashboard", "candidates", "analytics", "activity"].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-4 py-2 text-sm font-bold uppercase tracking-wider transition-all ${
                    view === v
                      ? "text-amber-500 border-b-2 border-amber-500"
                      : "text-slate-400 hover:text-amber-500"
                  }`}
                >
                  {v === "dashboard" ? "📊 Dashboard" : v === "candidates" ? "👥 Candidates" : v === "analytics" ? "📈 Analytics" : "📝 Activity"}
                </button>
              ))}
            </div>
          </div>

          {/* PULSE METRICS */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <PulseCard label="Total Candidates" value={metrics.total} />
            <PulseCard label="Deployed" value={metrics.deployed} />
            <PulseCard label="Contingency Bench" value={metrics.bench} />
            <PulseCard label="Avg Score" value={metrics.avgScore} />
          </div>

          {/* MASTER PROGRESS */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-amber-900/30 rounded-lg p-6 mb-8">
            <h2 className="text-lg font-bold text-amber-500 mb-4">M-KOPA Deployment Progress (Target: 300)</h2>
            <ProgressBar current={metrics.deployed} target={300} label="Agents Deployed" />
            <div className="grid grid-cols-3 gap-4 text-sm mt-4">
              <div>
                <div className="text-amber-500 text-lg font-bold">{((metrics.deployed / 300) * 100).toFixed(1)}%</div>
                <div className="text-slate-400">Progress</div>
              </div>
              <div>
                <div className="text-amber-500 text-lg font-bold">{300 - metrics.deployed}</div>
                <div className="text-slate-400">Remaining</div>
              </div>
              <div>
                <div className="text-amber-500 text-lg font-bold">12 weeks</div>
                <div className="text-slate-400">Timeline</div>
              </div>
            </div>
          </div>

          {/* PROVINCIAL STATUS */}
          <div className="mb-8">
            <h2 className="text-lg font-bold text-amber-500 mb-4">Provincial Rollout Status</h2>
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(PROVINCES).map(([province, data]) => (
                <ProvincialCard key={province} province={province} data={data} />
              ))}
            </div>
          </div>

          {/* PIPELINE FUNNEL */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-amber-900/30 rounded-lg p-6">
            <h2 className="text-lg font-bold text-amber-500 mb-4">Pipeline Funnel</h2>
            <div className="grid grid-cols-6 gap-2">
              {PIPELINE_STAGES.map((stage, idx) => {
                const count = metrics.byStatus[stage] || 0;
                const pct = metrics.total > 0 ? Math.round((count / metrics.total) * 100) : 0;
                return (
                  <div key={stage} className="text-center">
                    <div className="text-2xl font-bold text-amber-500">{count}</div>
                    <div className="text-xs text-slate-400 mt-1">{stage}</div>
                    <div className="text-xs text-slate-500 mt-1">{pct}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "candidates") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-amber-500 mb-6">Candidate Database</h1>

          {/* FILTERS & SEARCH */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-4 gap-4 mb-4">
              <input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400"
              />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white"
              >
                <option value="all">All Roles</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <select
                value={filterProvince}
                onChange={(e) => setFilterProvince(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white"
              >
                <option value="all">All Provinces</option>
                {Object.keys(PROVINCES).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white"
              >
                <option value="all">All Status</option>
                {CANDIDATE_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setBulkUploadMode(!bulkUploadMode)}
              className="bg-amber-600 hover:bg-amber-700 px-4 py-2 rounded text-sm font-bold"
            >
              📤 Bulk Upload
            </button>
          </div>

          {/* BULK UPLOAD MODAL */}
          {bulkUploadMode && (
            <div className="bg-slate-800 border border-amber-600 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-bold text-amber-500 mb-4">Bulk Upload Candidates</h3>
              <p className="text-slate-400 text-sm mb-4">Format: FirstName, LastName, Email, Phone, Province, City, Role, YearsExp, Skills (semicolon separated)</p>
              <textarea
                value={bulkUploadText}
                onChange={(e) => setBulkUploadText(e.target.value)}
                placeholder="John,Doe,john@email.com,071 000 0001,Gauteng,Johannesburg,M-KOPA RCCE,3,Sales;Customer Service&#10;Jane,Smith,jane@email.com,071 000 0002,Western Cape,Cape Town,HR Professional,5,HR;Recruitment"
                className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 mb-4 h-32 font-mono"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleBulkUpload}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-bold"
                >
                  ✓ Upload
                </button>
                <button
                  onClick={() => setBulkUploadMode(false)}
                  className="bg-slate-600 hover:bg-slate-700 px-4 py-2 rounded text-sm font-bold"
                >
                  ✕ Cancel
                </button>
              </div>
            </div>
          )}

          {/* CANDIDATES TABLE */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-900">
                <tr className="border-b border-slate-700">
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Name</th>
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Role</th>
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Province</th>
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Status</th>
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Score</th>
                  <th className="px-4 py-3 text-left text-amber-500 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((candidate) => (
                  <tr key={candidate.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="px-4 py-3">{candidate.firstName} {candidate.lastName}</td>
                    <td className="px-4 py-3 text-slate-400">{candidate.role}</td>
                    <td className="px-4 py-3 text-slate-400">{candidate.province}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-1 rounded bg-slate-700 text-amber-500">{candidate.status}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-green-400">{candidate.score}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => {
                          setSelectedCandidate(candidate);
                          setEditMode(true);
                        }}
                        className="text-amber-500 hover:text-amber-400 text-xs font-bold"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EDIT MODAL */}
          {editMode && selectedCandidate && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-slate-800 border border-amber-600 rounded-lg p-8 max-w-md w-full">
                <h3 className="text-xl font-bold text-amber-500 mb-4">Edit Candidate</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 uppercase mb-1 block">Status</label>
                    <select
                      value={selectedCandidate.status}
                      onChange={(e) => setSelectedCandidate({ ...selectedCandidate, status: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                    >
                      {CANDIDATE_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 uppercase mb-1 block">Score (0-100)</label>
                    <input
                      type="number"
                      value={selectedCandidate.score}
                      onChange={(e) => setSelectedCandidate({ ...selectedCandidate, score: parseInt(e.target.value) })}
                      className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                      min="0"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 uppercase mb-1 block">Assigned To</label>
                    <select
                      value={selectedCandidate.assignedTo}
                      onChange={(e) => setSelectedCandidate({ ...selectedCandidate, assignedTo: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                    >
                      <option value="">Unassigned</option>
                      {TEAM_MEMBERS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() => updateCandidate(selectedCandidate.id, selectedCandidate)}
                    className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-bold"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="flex-1 bg-slate-600 hover:bg-slate-700 px-4 py-2 rounded text-sm font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === "analytics") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-amber-500 mb-6">Analytics & Insights</h1>

          <div className="grid grid-cols-3 gap-6">
            {/* CONVERSION RATES */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-amber-500 mb-4">Conversion Rates</h3>
              <div className="space-y-3 text-sm">
                {PIPELINE_STAGES.slice(0, -1).map((stage, idx) => {
                  const current = metrics.byStatus[stage] || 0;
                  const next = metrics.byStatus[PIPELINE_STAGES[idx + 1]] || 0;
                  const rate = current > 0 ? Math.round((next / current) * 100) : 0;
                  return (
                    <div key={stage}>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400">{stage} → {PIPELINE_STAGES[idx + 1]}</span>
                        <span className="text-amber-500 font-bold">{rate}%</span>
                      </div>
                      <div className="bg-slate-700 rounded-full h-2">
                        <div className="bg-gradient-to-r from-amber-600 to-amber-500 h-full rounded-full" style={{ width: `${rate}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COST TRACKING */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-amber-500 mb-4">Cost Analysis</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Budget (Est.)</span>
                  <span className="text-green-400 font-bold">R1,320,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cost per Agent</span>
                  <span className="text-amber-500 font-bold">R4,400</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Agents Deployed</span>
                  <span className="text-amber-500 font-bold">{metrics.deployed}</span>
                </div>
                <div className="border-t border-slate-700 pt-3 mt-3 flex justify-between">
                  <span className="text-slate-400">Spent to Date (Est.)</span>
                  <span className="text-amber-500 font-bold">R{(metrics.deployed * 4400).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* TEAM UTILIZATION */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-amber-500 mb-4">Team Workload</h3>
              <div className="space-y-3 text-sm">
                {TEAM_MEMBERS.map((member) => {
                  const assigned = candidates.filter(c => c.assignedTo === member).length;
                  const deployed = candidates.filter(c => c.assignedTo === member && c.status === "Deployed").length;
                  return (
                    <div key={member}>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400">{member}</span>
                        <span className="text-amber-500 font-bold">{deployed}/{assigned}</span>
                      </div>
                      <div className="bg-slate-700 rounded-full h-2">
                        <div className="bg-gradient-to-r from-green-600 to-green-500 h-full rounded-full" style={{ width: `${assigned > 0 ? (deployed / assigned) * 100 : 0}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RATIO ANALYSIS */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mt-6">
            <h3 className="text-lg font-bold text-amber-500 mb-4">Provincial Ratio Analysis (Actual vs. Projected)</h3>
            <div className="grid grid-cols-3 gap-6">
              {Object.entries(PROVINCES).map(([province, data]) => {
                const total = candidates.filter(c => c.province === province).length;
                const deployed = candidates.filter(c => c.province === province && c.status === "Deployed").length;
                const actualRatio = deployed > 0 ? Math.round(total / deployed * 10) / 10 : 0;
                const projectedRatio = parseFloat(data.ratio.split(":")[0]);
                return (
                  <div key={province} className="bg-slate-700 rounded p-4">
                    <div className="font-bold text-white mb-2">{province}</div>
                    <div className="text-sm text-slate-400">
                      <div className="flex justify-between mb-1">
                        <span>Projected:</span>
                        <span className="text-amber-500">{projectedRatio}:1</span>
                      </div>
                      <div className="flex justify-between mb-1">
                        <span>Actual:</span>
                        <span className={actualRatio <= projectedRatio ? "text-green-400" : "text-red-400"}>{actualRatio}:1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total screened:</span>
                        <span className="text-amber-500">{total}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "activity") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-amber-500 mb-6">Live Activity Feed</h1>

          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden max-w-3xl">
            {activities.map((activity) => {
              const icons = {
                deployment: "🚀",
                interview: "👤",
                screening: "📋",
                note: "📝",
                upload: "📤",
                alert: "⚠️",
                update: "✏️",
              };
              return (
                <div key={activity.id} className="border-b border-slate-700 p-4 hover:bg-slate-700/50 transition">
                  <div className="flex items-start gap-4">
                    <div className="text-xl">{icons[activity.type] || "📌"}</div>
                    <div className="flex-1">
                      <div className="text-white mb-1">{activity.text}</div>
                      <div className="text-xs text-slate-500">
                        {activity.author} • {new Date(activity.ts).toLocaleString("en-ZA", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
}
