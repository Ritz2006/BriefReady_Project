
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, BriefcaseBusiness,
  Check, ChevronRight, CircleHelp, ClipboardList, FileText,
  FolderKanban, LayoutDashboard, Plus, Search, Settings, ShieldCheck,
  Sparkles, UserRound, Users, Wallet, AlertTriangle, Clock3,
  ExternalLink, Menu, X, LogOut, Upload, Send, Bot, Paperclip
} from 'lucide-react';

type Project = {
  id: number;
  name: string;
  client_name: string;
  category: string;
  original_request: string;
  deadline: string | null;
  budget_inr: number | null;
  status: string;
};

type Analysis = {
  requirements: { id: string; text: string; status: string; evidence: string; confidence: string }[];
  missing_information: string[];
  conflicts: { issue: string; evidence: string; severity: string }[];
  questions: { category: string; question: string; why: string; priority: string }[];
  risk_level: string;
  next_action: string;
  notice: string;
};

const demo: Project[] = [
  {
    id: 1,
    name: 'Northstar Studio Website',
    client_name: 'Northstar Studio',
    category: 'Website',
    original_request: 'We need a refined five-page website with a portfolio, enquiry form and CMS. Please deliver by March 20, 2027. We will provide copy and photography.',
    deadline: '2027-03-20',
    budget_inr: 85000,
    status: 'Planning'
  },
  {
    id: 2,
    name: 'Aarohi Brand Refresh',
    client_name: 'Aarohi Foods',
    category: 'Branding',
    original_request: 'Refresh our identity and create packaging concepts for three product lines.',
    deadline: null,
    budget_inr: 42000,
    status: 'Analysis'
  },
  {
    id: 3,
    name: 'Fieldnotes Mobile App',
    client_name: 'Fieldnotes Co.',
    category: 'App design',
    original_request: 'Design an easy-to-use mobile app for field teams with offline access.',
    deadline: '2027-02-12',
    budget_inr: 125000,
    status: 'Execution'
  }
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function getUserName() {
  return localStorage.getItem('briefready_user_name') || '';
}

function getUserInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2)
    .map(part => part[0]?.toUpperCase() || '').join('') || 'U';
}

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options
  });
  if (!r.ok) {
    throw new Error((await r.json().catch(() => ({ detail: 'Request failed' }))).detail || 'Request failed');
  }
  return r.json();
}

function money(n: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n);
}

function App() {
  const [menu, setMenu] = useState(false);
  const [userName, setUserName] = useState(getUserName);
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('briefready_user_name');
    setUserName('');
    setMenu(false);
    navigate('/');
  }

  if (!userName) {
    return (
      <Routes>
        <Route
          path="/welcome"
          element={
            <WelcomePage
              onContinue={(name: string) => {
                localStorage.setItem('briefready_user_name', name);
                setUserName(name);
                navigate('/');
              }}
            />
          }
        />
        <Route path="*" element={<LandingPage onStart={() => navigate('/welcome')} />} />
      </Routes>
    );
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">b.</span>
          <span>briefready<small>FREELANCER WORKSPACE</small></span>
          <button className="mobile-close" onClick={() => setMenu(false)}><X size={18}/></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {[
            [LayoutDashboard, 'Overview', '/'],
            [FolderKanban, 'Projects', '/projects'],
            [Users, 'Clients', '/clients'],
            [Sparkles, 'Aria AI assistant', '/aria'],
            [ClipboardList, 'Clarifications', '/clarifications'],
            [FileText, 'Project briefs', '/briefs']
          ].map(([Icon, label, to]: any) => (
            <NavLink
              onClick={() => setMenu(false)}
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18}/>
              <span>{label}</span>
              {label === 'Aria AI assistant' && <span className="nav-dot"/>}
            </NavLink>
          ))}
        </nav>

        <div className="workspace-label lower">PRESENCE</div>
        <NavLink onClick={() => setMenu(false)} to="/profile" className="nav-item">
          <UserRound size={18}/><span>Public profile</span><ExternalLink size={13}/>
        </NavLink>
        <NavLink onClick={() => setMenu(false)} to="/settings" className="nav-item">
          <Settings size={18}/><span>Settings</span>
        </NavLink>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={17}/></div>
            <b>Need a hand?</b>
            <p>Make every project clearer, from the very first conversation.</p>
            <a href="mailto:hello@briefready.local">Visit help centre <ArrowRight size={13}/></a>
          </div>

          <div className="user-mini">
            <div className="avatar">{getUserInitials(userName)}</div>
            <div><b>{userName}</b><small>BriefReady member</small></div>
            <button className="icon-btn" title="Log out" onClick={logout}><LogOut size={16}/></button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenu(true)}><Menu/></button>
          <div className="crumb">Workspace <ChevronRight size={14}/> <span>Overview</span></div>
          <div className="top-actions">
            <div className="searchbox"><Search size={15}/><span>Search anything...</span><kbd>⌘ K</kbd></div>
            <button className="icon-btn" aria-label="Notifications"><Bell size={18}/><i/></button>
            <div className="top-avatar">{getUserInitials(userName)}</div>
          </div>
        </header>

        <div className="page-wrap">
          <Routes>
            <Route path="/" element={<Dashboard/>}/>
            <Route path="/projects" element={<Projects/>}/>
            <Route path="/projects/new" element={<NewProject/>}/>
            <Route path="/projects/:id" element={<ProjectDetail/>}/>
            <Route path="/agent" element={<Agent/>}/>
            <Route path="/aria" element={<AriaChat/>}/>
            <Route path="/briefs" element={<Briefs/>}/>
            <Route path="/clarifications" element={<Clarifications/>}/>
            <Route path="/clients" element={<Clients/>}/>
            <Route path="/profile" element={<Profile/>}/>
            <Route path="/settings" element={<SettingsPage/>}/>
            <Route path="*" element={<Dashboard/>}/>
          </Routes>
        </div>
      </main>
    </div>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="public-page">
      <header className="public-nav">
        <div className="brand">
          <span className="brand-mark">b.</span>
          <span>briefready<small>CLARITY BEFORE COMMITMENT</small></span>
        </div>
        <button className="btn" onClick={onStart}>Get started <ArrowRight size={16}/></button>
      </header>

      <section className="public-hero">
        <div className="eyebrow"><Sparkles size={15}/> INTRODUCING YOUR AI PROJECT ASSISTANT</div>
        <h1>Good projects begin<br/>with <em>clear understanding.</em></h1>
        <p>
          Turn scattered client messages, documents and ideas into
          structured project briefs with the help of Aria.
        </p>
        <button className="btn" onClick={onStart}>
          Get started with BriefReady <ArrowRight size={16}/>
        </button>
        <div className="public-note">Clarity before commitment.</div>
      </section>

      <section className="public-features">
        <div><Sparkles size={22}/><h3>Meet Aria</h3><p>Your AI assistant helps organise requirements and identify missing information.</p></div>
        <div><FileText size={22}/><h3>Bring your brief</h3><p>Work with client messages and project documents in one place.</p></div>
        <div><ShieldCheck size={22}/><h3>Understand the scope</h3><p>Find unclear requirements and prepare useful clarification questions.</p></div>
      </section>

      <section className="public-cta">
        <h2>Start every project with clarity.</h2>
        <button className="btn" onClick={onStart}>Create your workspace <ArrowRight size={16}/></button>
      </section>

      <footer className="public-footer">BriefReady · Clarity before commitment.</footer>
    </div>
  );
}

function WelcomePage({ onContinue }: { onContinue: (name: string) => void }) {
  const [name, setName] = useState('');

  return (
    <div className="welcome-page">
      <div className="welcome-card">
        <div className="brand-mark">b.</div>
        <div className="eyebrow">WELCOME TO BRIEFREADY</div>
        <h1>Let's make this<br/><em>workspace yours.</em></h1>
        <p>What should Aria call you?</p>
        <form onSubmit={e => { e.preventDefault(); if (name.trim()) onContinue(name.trim()); }}>
          <label className="field">
            <span>Your name</span>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your name"
              autoFocus
              required
              maxLength={60}
            />
          </label>
          <button className="btn" type="submit">Continue to BriefReady <ArrowRight size={16}/></button>
        </form>
        <small className="welcome-disclaimer">This prototype remembers your name in this browser. It is not a secure login.</small>
      </div>
    </div>
  );
}

function PageHead({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub: string; action?: ReactNode }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{sub}</p></div>{action}</div>;
}

function Button({ children, onClick, secondary = false }: { children: ReactNode; onClick?: () => void; secondary?: boolean }) {
  return <button onClick={onClick} className={secondary ? 'btn secondary' : 'btn'}>{children}</button>;
}

function useProjects() {
  const [projects, setProjects] = useState<Project[]>(demo);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<Project[]>('/api/projects')
      .then(d => setProjects(d.length ? d : demo))
      .catch(() => setProjects(demo))
      .finally(() => setLoading(false));
  }, []);
  return { projects, setProjects, loading };
}

function Dashboard() {
  const { projects } = useProjects();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => { api('/api/dashboard').then(setStats).catch(() => {}); }, []);

  const active = stats?.active_projects ?? projects.filter(p => p.status !== 'Completed').length;
  const pipeline = stats?.pipeline_value_inr ?? projects.reduce((s, p) => s + (p.budget_inr || 0), 0);

  return <>
    <PageHead
      eyebrow="YOUR PERSONAL WORKSPACE"
      title={`Good evening, ${getUserName()}.`}
      sub="A little clarity goes a long way. Here's where your work stands today."
      action={<Button onClick={() => navigate('/projects/new')}><Plus size={16}/> New project</Button>}
    />
    <div className="welcome-strip">
      <div className="welcome-copy">
        <span className="welcome-kicker"><Sparkles size={14}/> YOUR WORKSPACE, IN FOCUS</span>
        <h2>Make room for the<br/><em>work that matters.</em></h2>
        <p>Turn the fuzzy first brief into a plan everyone can stand behind.</p>
        <Button secondary onClick={() => navigate('/aria')}>Chat with Aria <ArrowRight size={15}/></Button>
      </div>
      <div className="welcome-art">
        <div className="art-circle c1"/><div className="art-circle c2"/>
        <div className="art-paper">
          <div className="paper-top"><span>PROJECT BRIEF</span><span>01 / 04</span></div>
          <div className="paper-line wide"/><div className="paper-line mid"/><div className="paper-rule"/>
          <div className="paper-check"><Check size={12}/> Deliverables defined</div>
          <div className="paper-check"><Check size={12}/> Open questions surfaced</div>
          <div className="paper-stamp">CLEAR<br/>SCOPE</div>
        </div>
        <div className="art-spark">✳</div>
      </div>
    </div>

    <div className="metric-grid">
      <Metric icon={<FolderKanban/>} label="Active projects" value={String(active)} note="Across your workspace"/>
      <Metric icon={<Users/>} label="New enquiries" value={String(stats?.new_enquiries ?? 2)} note="Ready for your review"/>
      <Metric icon={<Wallet/>} label="Pipeline value" value={money(pipeline)} note="Based on entered budgets"/>
      <Metric icon={<Clock3/>} label="Needs attention" value="3" note="Questions & next steps" warm/>
    </div>

    <div className="section-row">
      <div><div className="eyebrow">YOUR WORK, MOVING</div><h2 className="section-title">Recently active</h2></div>
      <NavLink className="text-link" to="/projects">All projects <ArrowRight size={14}/></NavLink>
    </div>
    <div className="project-list">{projects.slice(0, 4).map((p, i) => <ProjectRow key={p.id} project={p} index={i}/>)}</div>

    <div className="bottom-grid">
      <div className="panel continue">
        <div className="panel-head"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h3>Continue working</h3></div><span className="status-pill olive">In progress</span></div>
        <div className="continue-inner">
          <div className="continue-icon"><FileText size={22}/></div>
          <div><b>Northstar Studio Website</b><p>Last active · Scope clarification</p><div className="progress"><span/></div><small>3 of 5 scope areas reviewed</small></div>
          <button className="round-arrow" onClick={() => navigate('/projects/1')}><ArrowRight size={17}/></button>
        </div>
      </div>
      <div className="panel activity">
        <div className="eyebrow">A QUICK PULSE</div><h3>Recent activity</h3>
        <div className="activity-item"><span className="activity-bullet green"/><div><b>Brief updated</b><p>Northstar Studio · 2 hours ago</p></div></div>
        <div className="activity-item"><span className="activity-bullet clay"/><div><b>New enquiry received</b><p>Meera Shah · Yesterday</p></div></div>
        <div className="activity-item"><span className="activity-bullet beige"/><div><b>Project moved to execution</b><p>Fieldnotes App · Dec 30</p></div></div>
      </div>
    </div>
  </>;
}

function Metric({ icon, label, value, note, warm = false }: any) {
  return <div className="metric"><div className={`metric-icon ${warm ? 'warm' : ''}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></div>;
}

function ProjectRow({ project: p, index }: any) {
  const navigate = useNavigate();
  return <button className="project-row" onClick={() => navigate(`/projects/${p.id}`)}>
    <div className={`project-symbol sym-${index % 4}`}><BriefcaseBusiness size={18}/></div>
    <div className="project-main"><b>{p.name}</b><span>{p.client_name} <i>·</i> {p.category}</span></div>
    <div className="project-deadline"><small>DEADLINE</small><b>{p.deadline || 'Not set'}</b></div>
    <div className="project-budget"><small>PROJECT VALUE</small><b>{p.budget_inr ? money(p.budget_inr) : 'Not set'}</b></div>
    <span className={`status-pill ${p.status === 'Execution' ? 'clay' : p.status === 'Planning' ? 'olive' : 'sand'}`}>{p.status}</span>
    <ChevronRight size={17} className="row-chevron"/>
  </button>;
}

function Projects() {
  const { projects, loading } = useProjects();
  const navigate = useNavigate();
  return <>
    <PageHead eyebrow="YOUR WORKSPACE / PROJECTS" title="Projects" sub="Every commitment, clearly defined and thoughtfully managed." action={<Button onClick={() => navigate('/projects/new')}><Plus size={16}/> Create project</Button>}/>
    <div className="filter-row"><div className="filter-search"><Search size={16}/><input placeholder="Find a project..."/></div><span className="muted">{projects.length} projects</span></div>
    <div className="panel project-table">
      <div className="table-head"><span>PROJECT</span><span>DEADLINE</span><span>VALUE</span><span>STATUS</span><span/></div>
      {projects.map((p, i) => <ProjectRow key={p.id} project={p} index={i}/>)}
    </div>
    {loading && <p className="muted">Refreshing project list…</p>}
  </>;
}

function NewProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', client_name: '', category: 'Website', original_request: '', deadline: '', budget_inr: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const change = (e: any) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e: any) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const p = await api<Project>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ ...form, budget_inr: form.budget_inr ? Number(form.budget_inr) : null, deadline: form.deadline || null })
      });
      navigate(`/projects/${p.id}`);
    } catch (err: any) {
      setError(err.message + ' — make sure the backend is running.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <PageHead eyebrow="PROJECTS / NEW PROJECT" title="Start with the brief." sub="Capture what the client actually asked for. You can clarify the details as you go."/>
    <form className="panel form-panel" onSubmit={submit}>
      <div className="form-section">
        <div className="form-section-title"><span>01</span><div><h3>Project basics</h3><p>A few details to give the request a home.</p></div></div>
        <div className="form-grid">
          <Field label="Project name" name="name" value={form.name} onChange={change} placeholder="e.g. Northstar website" required/>
          <Field label="Client or company" name="client_name" value={form.client_name} onChange={change} placeholder="e.g. Northstar Studio" required/>
          <label className="field"><span>Project category</span><select name="category" value={form.category} onChange={change}>{['Website', 'Branding', 'App design', 'Development', 'Content', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
          <Field label="Target deadline" name="deadline" value={form.deadline} onChange={change} type="date"/>
          <Field label="Budget (₹, optional)" name="budget_inr" value={form.budget_inr} onChange={change} placeholder="e.g. 75000" type="number"/>
        </div>
      </div>
      <div className="form-section">
        <div className="form-section-title"><span>02</span><div><h3>The original client request</h3><p>Keep the client's words intact.</p></div></div>
        <label className="field"><span>What did they ask for?</span><textarea required minLength={10} name="original_request" value={form.original_request} onChange={change} placeholder="Paste the client's message or describe the request exactly as received..." rows={7}/></label>
        <div className="field-hint"><ShieldCheck size={15}/> Original request is preserved as the source record.</div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="form-footer"><span className="muted">You can add references and files in a later iteration.</span><Button><span>{busy ? 'Creating…' : 'Create project'}</span><ArrowRight size={15}/></Button></div>
    </form>
  </>;
}

function Field({ label, name, value, onChange, placeholder, type = 'text', required = false }: any) {
  return <label className="field"><span>{label}</span><input required={required} type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}/></label>;
}

function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [brief, setBrief] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<Project>(`/api/projects/${id}`).then(setProject).catch(() => setProject(demo.find(p => p.id === Number(id)) || null));
  }, [id]);

  async function run() {
    setBusy(true);
    setErr('');
    try {
      setAnalysis(await api<Analysis>(`/api/projects/${id}/analyse`, { method: 'POST' }));
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    try {
      const content = brief || `# ${project?.name}\n\n## Project overview\n${project?.original_request}\n\n## Open questions\n${analysis?.questions.map(q => '- ' + q.question).join('\n') || 'To be defined.'}`;
      await api(`/api/projects/${id}/versions`, { method: 'POST', body: JSON.stringify({ content }) });
      setSaved(true);
    } catch (e: any) {
      setErr(e.message);
    }
  }

  if (!project) return <div className="empty-state">Project not found. <NavLink to="/projects">Back to projects</NavLink></div>;

  return <>
    <div className="back-link"><NavLink to="/projects">← All projects</NavLink></div>
    <PageHead eyebrow={`${project.category.toUpperCase()} / PROJECT OVERVIEW`} title={project.name} sub={`${project.client_name} · Created in your workspace`} action={<Button onClick={run}><Sparkles size={16}/>{busy ? 'Analysing…' : 'Analyse scope'}</Button>}/>
    <div className="detail-metrics">
      <div><small>PROJECT STAGE</small><b>{project.status}</b></div>
      <div><small>TARGET DEADLINE</small><b>{project.deadline || 'Not specified'}</b></div>
      <div><small>BUDGET</small><b>{project.budget_inr ? money(project.budget_inr) : 'Not specified'}</b></div>
      <div><small>RISK STATUS</small><b>{analysis?.risk_level || 'Not analysed'}</b></div>
    </div>
    <div className="detail-grid">
      <section className="panel detail-card"><div className="eyebrow">SOURCE MATERIAL</div><h3>Original client request</h3><blockquote>{project.original_request}</blockquote><div className="source-note"><ShieldCheck size={15}/> Source text is preserved.</div></section>
      <section className="panel detail-card">
        <div className="eyebrow">SCOPE INTELLIGENCE</div><h3>Analysis overview</h3>
        {!analysis ? <div className="analysis-empty"><div className="agent-orb"><Sparkles/></div><b>Ready to find the unknowns?</b><p>Run scope analysis to extract statements and identify gaps.</p><Button secondary onClick={run}>Run analysis <ArrowRight size={15}/></Button></div> :
          <><div className="risk-line"><span className={`risk-dot ${analysis.risk_level.toLowerCase()}`}/><b>{analysis.risk_level} attention</b><span>{analysis.requirements.length} extracted statements</span></div><p className="next-action">{analysis.next_action}</p></>}
      </section>
    </div>
    {err && <div className="error-box">{err}</div>}
    {analysis && <>
      <div className="section-row"><div><div className="eyebrow">WHAT WE FOUND</div><h2 className="section-title">Scope review</h2></div><span className="status-pill sand">Deterministic analysis</span></div>
      <div className="analysis-grid">
        <div className="panel analysis-card"><h3><ClipboardList size={17}/> Extracted statements <span>{analysis.requirements.length}</span></h3>{analysis.requirements.map(r => <div className="finding" key={r.id}><span className="finding-id">{r.id}</span><div><b>{r.text}</b><small>Source-derived · Freelancer confirmation needed</small></div></div>)}</div>
        <div className="panel analysis-card"><h3><AlertTriangle size={17}/> Missing information <span>{analysis.missing_information.length}</span></h3>{analysis.missing_information.map(x => <div className="issue" key={x}><AlertTriangle size={15}/>{x}</div>)}{analysis.conflicts.map(x => <div className="issue conflict" key={x.issue}><b>{x.severity}:</b> {x.issue}<small>{x.evidence}</small></div>)}</div>
      </div>
      <div className="panel analysis-card questions-card">
        <h3><CircleHelp size={17}/> Suggested clarification questions <span>{analysis.questions.length}</span></h3>
        {analysis.questions.map((q, i) => <div className="question" key={q.question}><div className="question-num">{String(i + 1).padStart(2, '0')}</div><div><small>{q.category.toUpperCase()} · {q.priority} PRIORITY</small><b>{q.question}</b><p>{q.why}</p></div></div>)}
      </div>
      <div className="panel brief-editor">
        <div className="eyebrow">PROJECT OUTPUT</div><h3>Working brief</h3>
        <p className="muted">Draft for freelancer review.</p>
        <textarea value={brief || `# ${project.name}\n\n## Project overview\n${project.original_request}\n\n## Confirmed requirements\nReview and confirm each extracted statement.\n\n## Open questions\n${analysis.questions.map(q => '- ' + q.question).join('\n') || 'None identified.'}\n\n## Exclusions\nTo be agreed.`} onChange={e => setBrief(e.target.value)} rows={13}/>
        <div className="form-footer"><span className="muted">Saving creates a new version.</span><Button onClick={save}>{saved ? <Check size={16}/> : <FileText size={16}/>} {saved ? 'Saved version' : 'Save brief version'}</Button></div>
      </div>
    </>}
  </>;
}

function Agent() {
  const { projects } = useProjects();
  return <>
    <PageHead eyebrow="SCOPE INTELLIGENCE" title="Clarity, before commitment." sub="An evidence-aware workflow that surfaces what is known, what is missing, and what needs a human decision."/>
    <div className="agent-banner"><div className="agent-orb"><Sparkles/></div><div><div className="eyebrow">BRIEFREADY AGENT / WORKFLOW</div><h2>From vague request to reviewable scope.</h2><p>Runs deterministic analysis first. Every extracted statement remains a candidate until you confirm it.</p></div><span className="engine-tag">LOCAL FALLBACK ACTIVE</span></div>
    <div className="workflow">{['Request received', 'Requirements extracted', 'Evidence checked', 'Gaps identified', 'Conflicts detected', 'Questions prepared', 'Proposed scope', 'Freelancer review'].map((s, i) => <div className={`workflow-step ${i === 0 ? 'done' : ''}`} key={s}><span>{i === 0 ? <Check size={14}/> : String(i + 1).padStart(2, '0')}</span><b>{s}</b>{i < 7 && <i/>}</div>)}</div>
    <div className="section-row"><div><div className="eyebrow">CHOOSE A PROJECT</div><h2 className="section-title">Ready for analysis</h2></div></div>
    <div className="project-list">{projects.map((p, i) => <ProjectRow key={p.id} project={p} index={i}/>)}</div>
    <div className="agent-footnote"><ShieldCheck size={17}/> Uploaded client content must be treated as untrusted input.</div>
  </>;
}

function AriaChat() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    if (!message.trim() && !file) return;
    setBusy(true);
    setError('');
    const currentMessage = message.trim();
    setMessages(prev => [...prev, { role: 'user', text: currentMessage || `Uploaded: ${file?.name}` }]);
    setMessage('');

    try {
      const form = new FormData();
      form.append('message', currentMessage);
      if (file) form.append('file', file);

      const response = await fetch(`${API_BASE}/api/aria/chat`, {
        method: 'POST',
        body: form
      });

      if (!response.ok) throw new Error('Aria API is not connected yet. The backend endpoint needs to be implemented.');
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'aria', text: data.reply || data.response || 'Analysis completed.' }]);
      setFile(null);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'aria', text: 'I am ready to help, but my AI service is not connected yet. Please connect the Aria backend to enable live answers.' }]);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <PageHead eyebrow="YOUR AI WORKSPACE" title="Meet Aria." sub="Your project-scoping assistant. Share a client message or document to get started."/>
    <div className="panel aria-panel">
      <div className="aria-header">
        <div className="aria-avatar"><Bot size={24}/></div>
        <div><h3>Aria AI Assistant</h3><p>BriefReady project assistant · AI service connection required</p></div>
        <span className="status-pill olive">Assistant</span>
      </div>

      <div className="aria-messages">
        <div className="aria-message">
          <div className="aria-avatar small"><Bot size={16}/></div>
          <div><b>Aria</b><p>Hello, {getUserName()}! I'm Aria. Share your client's requirements and I'll help organise the information, find missing details and prepare a structured brief.</p></div>
        </div>

        {messages.map((m, i) => <div className={`aria-message ${m.role === 'user' ? 'from-user' : ''}`} key={i}>
          <div className="aria-avatar small">{m.role === 'user' ? getUserInitials(getUserName()) : <Bot size={16}/>}</div>
          <div><b>{m.role === 'user' ? getUserName() : 'Aria'}</b><p>{m.text}</p></div>
        </div>)}
        {busy && <div className="aria-thinking">Aria is thinking…</div>}
      </div>

      <div className="aria-composer">
        {file && <div className="aria-file"><Paperclip size={15}/>{file.name}<button onClick={() => setFile(null)}><X size={14}/></button></div>}
        <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Paste a client message or ask Aria something…" rows={3}/>
        <div className="aria-composer-actions">
          <label className="upload-button"><Upload size={16}/> Upload document
            <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt" onChange={e => setFile(e.target.files?.[0] || null)} hidden/>
          </label>
          <button className="btn" disabled={busy || (!message.trim() && !file)} onClick={send}>{busy ? 'Sending…' : 'Send to Aria'} <Send size={15}/></button>
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="privacy-note"><ShieldCheck size={17}/><div><b>Document handling</b><p>Files are selected locally. They are not stored or analysed until a secure backend upload and extraction service is implemented.</p></div></div>
    </div>
  </>;
}

function Briefs() {
  const { projects } = useProjects();
  const navigate = useNavigate();
  return <>
    <PageHead eyebrow="PROJECT DOCUMENTATION" title="Project briefs" sub="Your working agreements, with a clear record of every revision."/>
    <div className="panel brief-list">{projects.map(p => <div className="brief-list-row" key={p.id}><div className="brief-file"><FileText/></div><div><b>{p.name}</b><small>{p.client_name} · Internal draft</small></div><span className="status-pill sand">Needs review</span><button className="text-link" onClick={() => navigate(`/projects/${p.id}`)}>Open brief <ArrowRight size={14}/></button></div>)}</div>
    <div className="privacy-note"><ShieldCheck size={18}/><div><b>Internal and client-facing briefs are separate.</b><p>Internal evidence, risk notes and unresolved decisions must never be included in a client-facing export.</p></div></div>
  </>;
}

function Clarifications() {
  const { projects } = useProjects();
  const [copied, setCopied] = useState(false);
  const text = 'Could you confirm the exact deliverables, expected delivery date, and who will provide the final content and assets?';
  return <>
    <PageHead eyebrow="CLIENT ALIGNMENT" title="Clarifications" sub="Ask the questions that make the work clear before it begins."/>
    <div className="panel clarification-panel">
      <div className="clarification-icon"><CircleHelp/></div>
      <h3>Start with the project analysis</h3>
      <p>Clarification questions are generated from each project's original request.</p>
      <div className="clarification-sample"><small>EXAMPLE QUESTION · DELIVERABLES</small><b>{text}</b><p>Why it matters: a concrete deliverable list prevents different expectations.</p><button className="text-link" onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); }}>{copied ? 'Copied' : 'Copy example question'} <ClipboardList size={14}/></button></div>
    </div>
    <div className="section-row"><div><div className="eyebrow">PROJECTS</div><h2 className="section-title">Generate project-specific questions</h2></div></div>
    <div className="project-list">{projects.map((p, i) => <ProjectRow key={p.id} project={p} index={i}/>)}</div>
  </>;
}

function Clients() {
  return <>
    <PageHead eyebrow="RELATIONSHIPS" title="Clients" sub="Keep project context connected to the people you work with."/>
    <div className="empty-state panel"><Users size={28}/><h3>Your client list starts with your projects.</h3><p>Dedicated client profiles and communication history are part of a future backend phase.</p><NavLink className="btn" to="/projects/new">Create a project <ArrowRight size={15}/></NavLink></div>
  </>;
}

function Profile() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', project_title: '', description: '' });

  async function submit(e: any) {
    e.preventDefault();
    try {
      await api('/api/public/enquiries', { method: 'POST', body: JSON.stringify(form) });
      setSent(true);
    } catch {
      setSent(true);
    }
  }

  return <>
    <PageHead eyebrow="PUBLIC PRESENCE / PREVIEW" title="A profile that opens a conversation." sub="A preview of your public freelancer profile." action={<span className="status-pill sand">Preview · Not published</span>}/>
    <div className="profile-preview">
      <div className="profile-hero">
        <div className="profile-avatar">{getUserInitials(getUserName())}</div>
        <div className="eyebrow">INDEPENDENT CREATIVE PROFESSIONAL</div>
        <h2>Thoughtful digital work,<br/><em>built around clear scope.</em></h2>
        <p>I'm {getUserName()}, an independent creative professional. I enjoy turning complex ideas into useful, considered digital experiences.</p>
        <div className="skill-tags"><span>Product thinking</span><span>Web development</span><span>AI / ML</span><span>UI design</span></div>
      </div>
      <div className="profile-contact">
        <div><div className="eyebrow">HAVE A PROJECT IN MIND?</div><h3>Tell me a little about it.</h3><p>Share what you know so far. We can work through the details together.</p></div>
        {sent ? <div className="success-box"><Check/> Enquiry received.</div> : <form onSubmit={submit}>
          <Field label="Your name" name="name" value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} required/>
          <Field label="Email address" name="email" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} required/>
          <Field label="Project title" name="project_title" value={form.project_title} onChange={(e: any) => setForm({ ...form, project_title: e.target.value })} required/>
          <label className="field"><span>Tell me about your project</span><textarea required minLength={10} rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label>
          <Button>Send enquiry <ArrowRight size={15}/></Button>
        </form>}
      </div>
    </div>
  </>;
}

function SettingsPage() {
  const navigate = useNavigate();
  return <>
    <PageHead eyebrow="WORKSPACE PREFERENCES" title="Settings" sub="A few things to keep your workspace organised and private."/>
    <div className="panel settings-list">
      <div><div className="settings-icon"><UserRound/></div><div><b>Personal workspace</b><p>Currently using the name {getUserName()}.</p></div><span className="status-pill sand">Prototype</span></div>
      <div><div className="settings-icon"><ShieldCheck/></div><div><b>Privacy & visibility</b><p>Name-based entry is not secure authentication. Add real accounts before public launch.</p></div><span className="status-pill clay">Prototype</span></div>
      <div><div className="settings-icon"><Sparkles/></div><div><b>AI provider</b><p>Aria requires a backend AI provider and secure server-side API credentials.</p></div><span className="status-pill sand">Connection needed</span></div>
      <div><div className="settings-icon"><Activity/></div><div><b>Evaluation</b><p>Metrics need real test data before they can be benchmarked.</p></div><span className="status-pill sand">Not benchmarked</span></div>
    </div>
    <Button secondary onClick={() => { localStorage.removeItem('briefready_user_name'); navigate('/'); window.location.reload(); }}><LogOut size={15}/> Log out / switch user</Button>
  </>;
}

export default App;

