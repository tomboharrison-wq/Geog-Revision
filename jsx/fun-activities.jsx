/* ============================================================
   fun-activities.jsx — Flashcards, MCQ, Matching, T/F, Exam
   All components share window scope via Object.assign at bottom
   ============================================================ */

/* ── Flashcard Deck ── */
function FlashcardDeck({ cards, color, onXP }) {
  const [idx, setIdx] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [seen, setSeen] = React.useState([]);

  function next() {
    setFlipped(false);
    setTimeout(() => {
      const ni = (idx + 1) % cards.length;
      setIdx(ni);
      if (!seen.includes(ni)) { setSeen(s => [...s, ni]); if (onXP) onXP(5); }
    }, 150);
  }
  function prev() {
    setFlipped(false);
    setTimeout(() => setIdx(i => (i - 1 + cards.length) % cards.length), 150);
  }

  const card = cards[idx];
  return (
    <div className="flashcard-area fade-up">
      <div className="flashcard-counter">{idx + 1} / {cards.length} &nbsp;·&nbsp; {seen.length} seen</div>
      <div className="flashcard-scene" onClick={() => setFlipped(f => !f)} role="button" aria-label="Flip card">
        <div className={"flashcard-inner" + (flipped ? " flipped" : "")}>
          <div className="flashcard-face flashcard-front">
            <div className="card-q">{card.q}</div>
            <div className="flashcard-hint">Tap to reveal answer</div>
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="card-a">{card.a}</div>
          </div>
        </div>
      </div>
      <div className="flashcard-nav">
        <button className="fc-btn" onClick={prev} disabled={cards.length < 2}>← Prev</button>
        <button className={"btn btn-" + color} onClick={() => { setFlipped(false); setIdx(Math.floor(Math.random()*cards.length)); }}>Shuffle</button>
        <button className="fc-btn" onClick={next} disabled={cards.length < 2}>Next →</button>
      </div>
    </div>
  );
}

/* ── MCQ Quiz ── */
function MCQQuiz({ questions, tid, color, onScore }) {
  const [qi, setQi] = React.useState(0);
  const [selected, setSelected] = React.useState(null);
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);

  const q = questions[qi];
  const letters = ['A','B','C','D'];

  function choose(i) {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.correct;
    if (correct) setScore(s => s + 1);
  }

  function next() {
    if (qi + 1 >= questions.length) {
      const finalScore = selected === q.correct ? score + 1 : score;
      if (onScore) onScore(finalScore, questions.length);
      if (window.GeoProgress) window.GeoProgress.setMCQScore(tid, finalScore, questions.length);
      setDone(true);
    } else {
      setSelected(null);
      setQi(i => i + 1);
    }
  }

  function restart() { setQi(0); setSelected(null); setScore(0); setDone(false); }

  if (done) {
    const total = questions.length;
    const finalScore = score;
    const pct = Math.round(finalScore / total * 100);
    const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
    return (
      <div className="fade-up" style={{textAlign:'center',padding:'1rem'}}>
        <div style={{fontSize:'3rem',marginBottom:'.5rem'}}>
          {pct === 100 ? '🏆' : pct >= 80 ? '⭐' : pct >= 50 ? '👍' : '📚'}
        </div>
        <div style={{fontSize:'1.5rem',fontWeight:900,marginBottom:'.3rem'}}>{finalScore} / {total}</div>
        <div style={{fontSize:'1rem',color:'var(--muted)',marginBottom:'1rem'}}>{pct}% correct</div>
        <div className="stars-row" style={{justifyContent:'center',marginBottom:'1rem'}}>
          {[1,2,3].map(s => <span key={s} className={"star" + (s <= stars ? " lit" : " unlit")}>★</span>)}
        </div>
        <button className={"btn btn-" + color} onClick={restart}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="mcq-question">{qi+1}/{questions.length} — {q.q}</div>
      <div className="mcq-options">
        {q.opts.map((opt, i) => {
          let cls = "mcq-opt";
          if (selected !== null) {
            if (i === q.correct) cls += " correct";
            else if (i === selected && selected !== q.correct) cls += " wrong";
          }
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={selected !== null}>
              <span className="mcq-opt-letter">{letters[i]}</span>
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className={"mcq-feedback" + (selected === q.correct ? " correct" : " wrong")}>
          {selected === q.correct ? "✓ Correct!" : "✗ Incorrect — the answer was: " + q.opts[q.correct]}
        </div>
      )}
      <div className="mcq-nav">
        <span className="mcq-score-badge">Score: {score}</span>
        {selected !== null && (
          <button className={"btn btn-" + color} onClick={next}>
            {qi + 1 >= questions.length ? "See Results" : "Next →"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Matching Game ── */
function MatchingGame({ pairs, color, onXP }) {
  const [terms, setTerms] = React.useState(() =>
    [...pairs.map((p,i) => ({...p, id:'t'+i, side:'term'}))].sort(() => Math.random()-.5));
  const [defs, setDefs] = React.useState(() =>
    [...pairs.map((p,i) => ({...p, id:'d'+i, side:'def'}))].sort(() => Math.random()-.5));
  const [selTerm, setSelTerm] = React.useState(null);
  const [selDef, setSelDef]   = React.useState(null);
  const [matched, setMatched] = React.useState([]);
  const [wrong, setWrong]     = React.useState([]);
  const [complete, setComplete] = React.useState(false);

  React.useEffect(() => {
    if (selTerm && selDef) {
      if (selTerm.term === selDef.term) {
        const newMatched = [...matched, selTerm.term];
        setMatched(newMatched);
        if (onXP) onXP(10);
        if (newMatched.length === pairs.length) setComplete(true);
      } else {
        setWrong([selTerm.id, selDef.id]);
        setTimeout(() => setWrong([]), 700);
      }
      setTimeout(() => { setSelTerm(null); setSelDef(null); }, 700);
    }
  }, [selTerm, selDef]);

  function restart() {
    setTerms(t => [...t].sort(() => Math.random()-.5));
    setDefs(d => [...d].sort(() => Math.random()-.5));
    setSelTerm(null); setSelDef(null);
    setMatched([]); setWrong([]); setComplete(false);
  }

  if (complete) return (
    <div className="fade-up" style={{textAlign:'center',padding:'1.5rem'}}>
      <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>🎯</div>
      <div style={{fontSize:'1.3rem',fontWeight:900}}>All matched!</div>
      <div style={{color:'var(--muted)',margin:'.5rem 0 1rem'}}>Great work</div>
      <button className={"btn btn-" + color} onClick={restart}>Play Again</button>
    </div>
  );

  return (
    <div className="fade-up">
      <div style={{fontSize:'.82rem',color:'var(--muted)',marginBottom:'.8rem',fontWeight:600}}>
        Match each term to its definition — {matched.length}/{pairs.length} matched
      </div>
      <div className="match-grid">
        <div style={{display:'flex',flexDirection:'column',gap:'.5rem'}}>
          {terms.map(t => {
            const isMatched = matched.includes(t.term);
            const isSelected = selTerm && selTerm.id === t.id;
            const isWrong = wrong.includes(t.id);
            return (
              <button key={t.id}
                className={"match-item" + (isMatched ? " matched" : isSelected ? " selected" : isWrong ? " wrong" : "")}
                onClick={() => !isMatched && setSelTerm(t)}
                disabled={isMatched}>
                {t.term}
              </button>
            );
          })}
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:'.5rem'}}>
          {defs.map(d => {
            const isMatched = matched.includes(d.term);
            const isSelected = selDef && selDef.id === d.id;
            const isWrong = wrong.includes(d.id);
            return (
              <button key={d.id}
                className={"match-item" + (isMatched ? " matched" : isSelected ? " selected" : isWrong ? " wrong" : "")}
                onClick={() => !isMatched && setSelDef(d)}
                disabled={isMatched}>
                {d.def}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── True / False ── */
function TrueFalse({ statements, color, onScore }) {
  const [idx, setIdx]         = React.useState(0);
  const [answered, setAnswered] = React.useState(null);
  const [results, setResults] = React.useState([]);
  const [done, setDone]       = React.useState(false);

  const s = statements[idx];

  function answer(val) {
    if (answered !== null) return;
    const correct = val === s.a;
    setAnswered(val);
    const newResults = [...results, correct];
    setTimeout(() => {
      if (idx + 1 >= statements.length) {
        const score = newResults.filter(Boolean).length;
        if (onScore) onScore(score, statements.length);
        setResults(newResults);
        setDone(true);
      } else {
        setResults(newResults);
        setAnswered(null);
        setIdx(i => i + 1);
      }
    }, 1000);
  }

  function restart() { setIdx(0); setAnswered(null); setResults([]); setDone(false); }

  if (done) {
    const score = results.filter(Boolean).length;
    const pct = Math.round(score / statements.length * 100);
    return (
      <div className="fade-up" style={{textAlign:'center',padding:'1.5rem'}}>
        <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>{pct===100?'🏆':pct>=60?'✅':'📚'}</div>
        <div style={{fontSize:'1.5rem',fontWeight:900}}>{score} / {statements.length} correct</div>
        <div style={{color:'var(--muted)',margin:'.5rem 0 1.2rem'}}>{pct}%</div>
        <button className={"btn btn-" + color} onClick={restart}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="tf-progress">
        {statements.map((_, i) => {
          let cls = "tf-dot";
          if (i < results.length) cls += results[i] ? " correct" : " wrong";
          else if (i === idx) cls += " current";
          return <div key={i} className={cls}></div>;
        })}
      </div>
      <div className="tf-statement">{s.s}</div>
      <div className="tf-buttons">
        <button
          className={"tf-btn true-btn" + (answered !== null ? (s.a === true ? " correct" : answered === true ? " wrong" : "") : "")}
          onClick={() => answer(true)} disabled={answered !== null}>
          TRUE
        </button>
        <button
          className={"tf-btn false-btn" + (answered !== null ? (s.a === false ? " correct" : answered === false ? " wrong" : "") : "")}
          onClick={() => answer(false)} disabled={answered !== null}>
          FALSE
        </button>
      </div>
      {answered !== null && answered !== s.a && s.c && (
        <div className="tf-correction">💡 {s.c}</div>
      )}
    </div>
  );
}

/* ── Exam self-marking helpers ── */
const STOP_WORDS = new Set([
  'the','and','are','but','for','not','that','this','with','have','from','they',
  'which','when','where','more','than','also','into','over','such','been','each',
  'then','its','was','were','can','will','has','had','may','upon','what','some',
  'how','because','about','after','before','most','only','very','both','just',
  'even','their','there','these','those','would','could','should','does','like',
  'make','made','year','your','our','his','her','its','well','lead','use','give',
  'take','come','long','high','low','see','get','let','end','too','much','while'
]);

function getKeywords(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOP_WORDS.has(w));
}

function markAnswer(studentText, modelText, totalMarks) {
  // Split model into meaningful sentences
  const sentences = modelText
    .split(/(?<=[.!\n])/)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const studentKw = new Set(getKeywords(studentText));

  const points = sentences.map(sentence => {
    const kw = [...new Set(getKeywords(sentence))].slice(0, 6);
    const hits = kw.filter(w => studentKw.has(w));
    const score = kw.length > 0 ? hits.length / Math.min(kw.length, 4) : 0;
    // Short label: first ~70 chars of the sentence
    const label = sentence.replace(/<[^>]+>/g, '').substring(0, 72) + (sentence.length > 72 ? '…' : '');
    return { label, covered: score >= 0.45, hits, kw };
  });

  const covered = points.filter(p => p.covered).length;
  const pct = points.length > 0 ? covered / points.length : 0;
  // Estimate mark: scale coverage to full marks
  const suggestedMark = Math.min(totalMarks, Math.round(pct * totalMarks));

  return { points, suggestedMark, totalMarks };
}

/* ── Exam Question ── */
function ExamQuestion({ exam, color }) {
  const [answer, setAnswer]   = React.useState('');
  const [revealed, setRevealed] = React.useState(false);
  const [marking, setMarking] = React.useState(null);

  function handleMark() {
    if (answer.trim().length < 20) return;
    setMarking(markAnswer(answer, exam.model, exam.marks));
  }

  const markColor = marking
    ? (marking.suggestedMark >= exam.marks * 0.8 ? 'var(--green)'
      : marking.suggestedMark >= exam.marks * 0.5 ? 'var(--yellow)'
      : 'var(--red)')
    : null;

  return (
    <div className="fade-up">
      <div className="exam-q-text">
        {exam.q}
        <span className="exam-marks-badge">[{exam.marks} marks]</span>
      </div>
      {exam.hint && <div className="exam-hint">💡 Hint: {exam.hint}</div>}
      <textarea
        className="exam-textarea"
        value={answer}
        onChange={e => { setAnswer(e.target.value); setMarking(null); }}
        placeholder="Write your answer here…"
        rows={6}
      />
      <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',marginTop:'.5rem',alignItems:'center'}}>
        {answer.trim().length >= 20 && !marking && (
          <button className={"btn btn-" + color} onClick={handleMark}>
            ✏️ Mark My Answer
          </button>
        )}
        <button className="reveal-btn" onClick={() => setRevealed(r => !r)}>
          {revealed ? "Hide Model Answer" : "Show Model Answer"}
        </button>
        {answer.length > 10 && (
          <button className="btn btn-ghost" onClick={() => { setAnswer(''); setMarking(null); setRevealed(false); }}>
            Clear
          </button>
        )}
      </div>

      {/* Self-marking results */}
      {marking && (
        <div className="pop-in" style={{marginTop:'1rem',background:'var(--bg)',borderRadius:'var(--radius-sm)',padding:'1rem',border:'2px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'1rem',marginBottom:'.8rem',flexWrap:'wrap'}}>
            <div style={{fontSize:'1.4rem',fontWeight:900,color:markColor}}>
              {marking.suggestedMark} / {marking.totalMarks}
            </div>
            <div style={{fontSize:'.82rem',color:'var(--muted)',fontWeight:600}}>
              suggested mark based on key points found
            </div>
          </div>
          <div style={{fontSize:'.78rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'.07em',color:'var(--muted)',marginBottom:'.5rem'}}>
            Key points checker
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'.35rem'}}>
            {marking.points.map((p, i) => (
              <div key={i} style={{
                display:'flex', alignItems:'flex-start', gap:'.6rem',
                padding:'.5rem .7rem',
                borderRadius:8,
                background: p.covered ? 'var(--green-light)' : 'var(--red-light)',
                fontSize:'.84rem',
                lineHeight:1.4
              }}>
                <span style={{fontSize:'1rem',flexShrink:0,marginTop:1}}>{p.covered ? '✅' : '❌'}</span>
                <span style={{color: p.covered ? '#166534' : '#991b1b'}}>{p.label}</span>
              </div>
            ))}
          </div>
          <div style={{marginTop:'.8rem',fontSize:'.78rem',color:'var(--muted)',fontStyle:'italic'}}>
            This is an automatic check — always compare carefully with the model answer below.
          </div>
        </div>
      )}

      {revealed && (
        <div className="model-answer pop-in">
          <strong>Model Answer:</strong>
          {exam.model}
        </div>
      )}
    </div>
  );
}

/* export all to window */
Object.assign(window, { FlashcardDeck, MCQQuiz, MatchingGame, TrueFalse, ExamQuestion });
