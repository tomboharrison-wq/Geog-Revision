/* ============================================================
   fun-home.jsx — Revision website home page
   ============================================================ */

const SECTION_META = [
  { id:1, title:"Global Climate & Weather Hazards", color:"p1", paper:"Paper 1 · Physical", icon:"🌍", blurb:"Atmospheric circulation, climate change, tropical cyclones & drought." },
  { id:2, title:"Coastal Landscapes", color:"p1", paper:"Paper 1 · Physical", icon:"🌊", blurb:"Erosion, transportation, landforms & coastal management at Holderness." },
  { id:3, title:"River Landscapes", color:"p1", paper:"Paper 1 · Physical", icon:"🏞", blurb:"Drainage basins, waterfalls, meanders, oxbow lakes & flooding." },
  { id:4, title:"Ecosystems & Biodiversity", color:"p1", paper:"Paper 1 · Physical", icon:"🌿", blurb:"Global biomes, tropical rainforests, deciduous woodland & Costa Rica." },
  { id:5, title:"Changing Cities", color:"p2", paper:"Paper 2 · Human", icon:"🏙", blurb:"Urbanisation, Hull's development, Rio's favelas & inequality." },
  { id:6, title:"Global Development & Nigeria", color:"p2", paper:"Paper 2 · Human", icon:"🌐", blurb:"Development indicators, causes of inequality & Nigeria case study." },
  { id:7, title:"Energy Resource Management", color:"p2", paper:"Paper 2 · Human", icon:"⚡", blurb:"Renewable energy, fracking, and Norway & Bhutan case studies." },
  { id:8, title:"Geographical Investigations", color:"p3", paper:"Paper 3 · Applied", icon:"🔬", blurb:"Fieldwork methods, enquiry process & UK challenges." },
  { id:9, title:"Skills Appendix", color:"ps", paper:"Skills · All Papers", icon:"📐", blurb:"Maps, graphs, grid references & statistical skills." },
];

/* ── Animated progress ring ── */
function ProgressRing({ pct, size, stroke, color }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{display:'block'}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{transition:'stroke-dashoffset .6s ease'}}/>
      <text x={size/2} y={size/2} dominantBaseline="middle" textAnchor="middle"
        fill="#fff" fontSize={size*.18} fontWeight={900} fontFamily="Nunito Sans,sans-serif">
        {pct}%
      </text>
    </svg>
  );
}

/* ── Section card ── */
function SectionCard({ meta, progress }) {
  const colorMap = { p1:'#0891b2', p2:'#4f46e5', p3:'#e11d48', ps:'#d97706' };
  const grdMap   = {
    p1:'linear-gradient(135deg,#0891b2,#0d9488)',
    p2:'linear-gradient(135deg,#4f46e5,#7c3aed)',
    p3:'linear-gradient(135deg,#e11d48,#f97316)',
    ps:'linear-gradient(135deg,#d97706,#ca8a04)',
  };
  const c = meta.color;
  return (
    <a className={"section-card " + c} href={"fun-s" + meta.id + ".html"}>
      <div className={"section-card-header " + c}>
        <div className="section-num">{meta.id}</div>
        <div className="paper-badge">{meta.paper}</div>
        <h3>{meta.icon} {meta.title}</h3>
        <p>{meta.blurb}</p>
      </div>
      <div className="section-card-body">
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <span className="topic-count">{progress.done}/{progress.total} topics done</span>
          <span style={{fontSize:'.8rem',fontWeight:800,color:colorMap[c]}}>{progress.pct}%</span>
        </div>
        <div className="section-progress-bar">
          <div className={"section-progress-fill " + c} style={{width: progress.pct + '%'}}></div>
        </div>
        <div className={"section-card-cta " + c}>
          {progress.done === 0 ? "Start →" : progress.done === progress.total ? "✓ Complete" : "Continue →"}
        </div>
      </div>
    </a>
  );
}

/* ── Home App ── */
function FunHomeApp() {
  const [name, setName] = React.useState(window.GeoProgress ? window.GeoProgress.getName() : '');
  const [inputName, setInputName] = React.useState(name);
  const [xp, setXp] = React.useState(window.GeoProgress ? window.GeoProgress.getXP() : 0);
  const streak = window.GeoProgress ? window.GeoProgress.getStreak() : 0;

  const overall = React.useMemo(() => {
    if (!window.GeoProgress) return { done:0, total:0, pct:0 };
    return window.GeoProgress.overallProgress();
  }, [name]);

  const sectionProgress = React.useMemo(() => {
    if (!window.GeoProgress) return {};
    const out = {};
    for (let i=1;i<=9;i++) out[i] = window.GeoProgress.sectionProgress(i);
    return out;
  }, [name]);

  function saveName(e) {
    e.preventDefault();
    const n = inputName.trim();
    if (!n) return;
    if (window.GeoProgress) window.GeoProgress.setName(n);
    setName(n);
  }

  return (
    <div>
      {/* Nav */}
      <nav className="site-nav">
        <span className="logo">
          <span style={{background:'#0891b2',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:800}}>GEO</span>
          <span>GCSE Geography Revision</span>
        </span>
        <div className="nav-right">
          {name && <span style={{fontSize:13,color:'#94a3b8',fontWeight:600}}>{name}</span>}
          <div className="nav-xp">⭐ {xp} XP</div>
        </div>
      </nav>

      {/* Hero */}
      <div className="home-hero">
        <h1>Your GCSE<br/><span style={{color:'#38bdf8'}}>Geography</span> Revision Hub</h1>
        <p>Edexcel Geography A (1GA0) · Papers 1, 2 &amp; 3 · The Snaith School</p>

        {!name ? (
          <form className="name-form" onSubmit={saveName}>
            <input
              type="text"
              placeholder="Enter your name to start..."
              value={inputName}
              onChange={e => setInputName(e.target.value)}
              maxLength={40}
              autoFocus
            />
            <button type="submit">Let's go →</button>
          </form>
        ) : (
          <div style={{marginTop:'1.5rem'}}>
            <p style={{color:'#94a3b8',marginBottom:'1rem'}}>
              Welcome back, <strong style={{color:'#fff'}}>{name}</strong>! Keep it up.
            </p>
            <div style={{display:'flex',gap:'1.5rem',justifyContent:'center',flexWrap:'wrap',alignItems:'center'}}>
              <div className="progress-ring-wrap" style={{padding:0}}>
                <ProgressRing pct={overall.pct} size={110} stroke={10} color="#38bdf8" />
                <span style={{color:'#64748b',fontSize:'.8rem',fontWeight:600}}>
                  {overall.done} / {overall.total} topics
                </span>
              </div>
              {xp > 0 && (
                <div style={{display:'flex',flexDirection:'column',gap:'.6rem',alignItems:'flex-start'}}>
                  <div style={{background:'rgba(255,255,255,.08)',border:'1px solid rgba(255,255,255,.12)',borderRadius:12,padding:'.6rem 1rem',display:'flex',alignItems:'center',gap:'.5rem'}}>
                    <span style={{fontSize:'1.3rem'}}>⭐</span>
                    <div><div style={{fontSize:'1.2rem',fontWeight:900,color:'#fbbf24'}}>{xp} XP</div><div style={{fontSize:'.7rem',color:'#64748b'}}>earned</div></div>
                  </div>
                  {streak > 0 && (
                    <div style={{background:'rgba(255,255,255,.08)',border:'1px solid rgba(255,255,255,.12)',borderRadius:12,padding:'.6rem 1rem',display:'flex',alignItems:'center',gap:'.5rem'}}>
                      <span style={{fontSize:'1.3rem'}}>🔥</span>
                      <div><div style={{fontSize:'1.2rem',fontWeight:900,color:'#fb923c'}}>{streak} day{streak!==1?'s':''}</div><div style={{fontSize:'.7rem',color:'#64748b'}}>streak</div></div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick action bar */}
      <div style={{background:'var(--card)',borderBottom:'1px solid var(--border)',padding:'.75rem 1.5rem',display:'flex',gap:'.75rem',flexWrap:'wrap',justifyContent:'center'}}>
        <a href="fun-quiz.html" className="btn btn-primary" style={{gap:'.4rem'}}>🎲 Mixed Quiz</a>
        <a href="fun-dashboard.html" className="btn btn-ghost" style={{gap:'.4rem'}}>📊 My Progress</a>
      </div>

      {/* Section grid */}
      <div style={{maxWidth:1200,margin:'0 auto',padding:'0 1.5rem 1rem'}}>
        <h2 style={{padding:'1.5rem 0 .5rem',fontSize:'1.1rem',fontWeight:800,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.06em'}}>
          Choose a Section
        </h2>
      </div>
      <div className="section-grid">
        {SECTION_META.map(meta => (
          <SectionCard
            key={meta.id}
            meta={meta}
            progress={sectionProgress[meta.id] || { done:0, total:0, pct:0 }}
          />
        ))}
      </div>

      {/* Footer */}
      <footer style={{textAlign:'center',padding:'2rem',color:'var(--muted)',fontSize:'.82rem',borderTop:'1px solid var(--border)'}}>
        The Snaith School · GCSE Geography · Edexcel A (1GA0)
        {name && (
          <span> · <button style={{background:'none',border:'none',color:'var(--muted)',cursor:'pointer',fontSize:'.82rem',textDecoration:'underline'}}
            onClick={() => { if(window.GeoProgress) { window.GeoProgress.reset(); window.location.reload(); } }}>
            Reset progress
          </button></span>
        )}
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<FunHomeApp />);
