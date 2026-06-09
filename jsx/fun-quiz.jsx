/* ============================================================
   fun-quiz.jsx — Mixed quiz: random questions from ALL sections
   ============================================================ */

function buildQuizPool(count) {
  const pool = [];
  if (!window.GEO_DATA) return pool;
  for (let sid = 1; sid <= 9; sid++) {
    const sec = window.GEO_DATA[sid];
    if (!sec) continue;
    sec.topics.forEach((topic, ti) => {
      // MCQ questions
      if (topic.mcq) topic.mcq.forEach((q, qi) => {
        pool.push({ type:'mcq', q: q.q, opts: q.opts, correct: q.correct,
          source: `S${sid} · ${topic.title}`, color: sec.color });
      });
      // True/false
      if (topic.truefalse) topic.truefalse.forEach((s, si) => {
        pool.push({ type:'tf', statement: s.s, answer: s.a, correction: s.c,
          source: `S${sid} · ${topic.title}`, color: sec.color });
      });
    });
  }
  // Shuffle and take count
  return pool.sort(() => Math.random() - .5).slice(0, count);
}

const COLOR_HEX_Q = { p1:'#0891b2', p2:'#4f46e5', p3:'#e11d48', ps:'#d97706' };
const LETTERS = ['A','B','C','D'];

function QuizMCQ({ q, onAnswer }) {
  const [selected, setSelected] = React.useState(null);
  function choose(i) {
    if (selected !== null) return;
    setSelected(i);
  }
  const c = COLOR_HEX_Q[q.color] || '#4f46e5';
  return (
    <div className="fade-up">
      <div className="mcq-question">{q.q}</div>
      <div className="mcq-options">
        {q.opts.map((opt, i) => {
          let cls="mcq-opt";
          if (selected!==null) { if(i===q.correct) cls+=" correct"; else if(i===selected) cls+=" wrong"; }
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={selected!==null}>
              <span className="mcq-opt-letter">{LETTERS[i]}</span>{opt}
            </button>
          );
        })}
      </div>
      {selected!==null && (
        <>
          <div className={"mcq-feedback"+(selected===q.correct?" correct":" wrong")}>
            {selected===q.correct?"✓ Correct!":"✗ Incorrect — answer: "+q.opts[q.correct]}
          </div>
          <div style={{marginTop:'.8rem',textAlign:'right'}}>
            <button className="btn btn-primary" onClick={() => onAnswer(selected===q.correct)}>Next →</button>
          </div>
        </>
      )}
    </div>
  );
}

function QuizTF({ q, onAnswer }) {
  const [answered, setAns] = React.useState(null);
  function answer(val) {
    if (answered!==null) return;
    setAns(val);
  }
  const correct = answered === q.answer;
  return (
    <div className="fade-up">
      <div className="tf-statement" style={{minHeight:80}}>{q.statement}</div>
      <div className="tf-buttons">
        <button className={"tf-btn true-btn"+(answered!==null?(q.answer===true?" correct":answered===true?" wrong":""):"")}
          onClick={()=>answer(true)} disabled={answered!==null}>TRUE</button>
        <button className={"tf-btn false-btn"+(answered!==null?(q.answer===false?" correct":answered===false?" wrong":""):"")}
          onClick={()=>answer(false)} disabled={answered!==null}>FALSE</button>
      </div>
      {answered!==null && !correct && q.correction && (
        <div className="tf-correction">💡 {q.correction}</div>
      )}
      {answered!==null && (
        <div style={{marginTop:'1rem',textAlign:'right'}}>
          <button className="btn btn-primary" onClick={() => onAnswer(correct)}>Next →</button>
        </div>
      )}
    </div>
  );
}

function FunQuizApp() {
  const [quizSize, setQuizSize] = React.useState(20);
  const [questions, setQuestions] = React.useState(null);
  const [qi, setQi] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const xp    = window.GeoProgress ? window.GeoProgress.getXP()    : 0;
  const name  = window.GeoProgress ? window.GeoProgress.getName()  : '';
  const streak = window.GeoProgress ? window.GeoProgress.getStreak() : 0;

  function startQuiz(n) {
    setQuizSize(n);
    setQuestions(buildQuizPool(n));
    setQi(0); setScore(0); setDone(false);
  }

  function handleAnswer(correct) {
    if (correct) {
      if (window.GeoProgress) window.GeoProgress.addXP(10);
      setScore(s => s+1);
    }
    if (qi+1 >= questions.length) setDone(true);
    else setQi(i=>i+1);
  }

  const q = questions && questions[qi];

  // Landing screen
  if (!questions) return (
    <div>
      <nav className="site-nav">
        <a href="fun-index.html" className="logo">
          <span style={{background:'#0891b2',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:800}}>GEO</span>
          <span>GCSE Geography</span>
        </a>
        <div className="nav-right">
          {streak>0 && <div className="nav-xp" style={{color:'#fb923c'}}>🔥 {streak}</div>}
          <div className="nav-xp">⭐ {xp} XP</div>
        </div>
      </nav>
      <div style={{maxWidth:600,margin:'4rem auto',padding:'0 1.5rem',textAlign:'center'}}>
        <div style={{fontSize:'3rem',marginBottom:'1rem'}}>🎲</div>
        <h1 style={{marginBottom:'.5rem'}}>Mixed Quiz</h1>
        <p style={{color:'var(--muted)',marginBottom:'2rem'}}>Questions pulled randomly from all 9 sections — great for final revision!</p>
        <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',justifyContent:'center'}}>
          {[10,20,30,50].map(n => (
            <button key={n} className="btn btn-primary" style={{fontSize:'1rem',padding:'.9rem 1.8rem'}} onClick={() => startQuiz(n)}>
              {n} Questions
            </button>
          ))}
        </div>
        <div style={{marginTop:'2rem'}}>
          <a href="fun-index.html" className="btn btn-ghost">← Back to Home</a>
        </div>
      </div>
    </div>
  );

  // Done screen
  if (done) {
    const pct = Math.round(score/questions.length*100);
    const stars = pct>=80?3:pct>=50?2:1;
    if (window.GeoProgress) window.GeoProgress.addXP(pct>=80?50:pct>=50?25:10);
    return (
      <div>
        <nav className="site-nav">
          <a href="fun-index.html" className="logo">
            <span style={{background:'#0891b2',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:800}}>GEO</span>
            <span>GCSE Geography</span>
          </a>
          <div className="nav-right"><div className="nav-xp">⭐ {window.GeoProgress?window.GeoProgress.getXP():xp} XP</div></div>
        </nav>
        <div style={{maxWidth:560,margin:'4rem auto',padding:'0 1.5rem',textAlign:'center'}}>
          <div style={{fontSize:'4rem',marginBottom:'1rem'}}>{pct===100?'🏆':pct>=80?'🌟':pct>=50?'👍':'📚'}</div>
          <h1 style={{marginBottom:'.3rem'}}>{score} / {questions.length}</h1>
          <p style={{color:'var(--muted)',marginBottom:'1rem',fontSize:'1.1rem'}}>{pct}% correct</p>
          <div className="stars-row" style={{justifyContent:'center',fontSize:'2rem',marginBottom:'1.5rem'}}>
            {[1,2,3].map(s=><span key={s} className={"star"+(s<=stars?" lit":" unlit")}>★</span>)}
          </div>
          {pct<80 && (
            <p style={{background:'var(--p2-light)',borderRadius:'var(--radius-sm)',padding:'.75rem 1rem',fontSize:'.88rem',color:'var(--p2-dark)',marginBottom:'1.5rem'}}>
              💡 Topics to review: check your <a href="fun-dashboard.html" style={{color:'var(--p2-dark)',fontWeight:800}}>Progress Dashboard</a> to see which areas need work.
            </p>
          )}
          <div style={{display:'flex',gap:'1rem',justifyContent:'center',flexWrap:'wrap'}}>
            <button className="btn btn-primary" onClick={() => startQuiz(quizSize)}>Play Again</button>
            <a href="fun-dashboard.html" className="btn btn-ghost">View Progress</a>
            <a href="fun-index.html" className="btn btn-ghost">← Home</a>
          </div>
        </div>
      </div>
    );
  }

  // Question screen
  const colorHex = COLOR_HEX_Q[q.color] || '#4f46e5';
  return (
    <div>
      <nav className="site-nav">
        <a href="fun-index.html" className="logo">
          <span style={{background:'#0891b2',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:800}}>GEO</span>
          <span>GCSE Geography</span>
        </a>
        <div style={{display:'flex',alignItems:'center',gap:6,fontSize:13,color:'#94a3b8'}}>
          <span style={{opacity:.5}}>›</span>
          <span style={{color:'#fff',fontWeight:600}}>{qi+1} / {questions.length}</span>
        </div>
        <div className="nav-right">
          <div className="nav-xp" style={{color:'#4ade80'}}>✓ {score}</div>
          <div className="nav-xp">⭐ {xp} XP</div>
        </div>
      </nav>

      {/* Progress bar */}
      <div style={{height:5,background:'var(--border)'}}>
        <div style={{height:'100%',width:((qi+1)/questions.length*100)+'%',background:colorHex,transition:'width .3s ease'}}></div>
      </div>

      <div style={{maxWidth:680,margin:'2rem auto',padding:'0 1.5rem'}}>
        {/* Source tag */}
        <div style={{display:'inline-block',background:colorHex+'22',color:colorHex,borderRadius:999,padding:'.25rem .8rem',fontSize:'.72rem',fontWeight:800,marginBottom:'1rem',border:`1.5px solid ${colorHex}44`}}>
          {q.source}
        </div>

        {q.type==='mcq'
          ? <QuizMCQ q={q} onAnswer={handleAnswer} />
          : <QuizTF  q={q} onAnswer={handleAnswer} />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<FunQuizApp />);
