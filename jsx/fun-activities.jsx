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

/* ── Exam Question ── */
function ExamQuestion({ exam, color }) {
  const [answer, setAnswer] = React.useState('');
  const [revealed, setRevealed] = React.useState(false);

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
        onChange={e => setAnswer(e.target.value)}
        placeholder="Write your answer here..."
        rows={6}
      />
      <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',marginTop:'.5rem'}}>
        <button className="reveal-btn" onClick={() => setRevealed(r => !r)}>
          {revealed ? "Hide Model Answer" : "Show Model Answer"}
        </button>
        {answer.length > 10 && <button className={"btn btn-ghost"} onClick={() => setAnswer('')}>Clear</button>}
      </div>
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
