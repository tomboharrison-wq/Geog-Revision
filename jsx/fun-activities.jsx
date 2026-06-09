/* ============================================================
   fun-activities.jsx v2 — Flashcards (spaced rep), MCQ, Match,
   T/F, Auto-Cloze, ExamQuestion (timer + self-mark)
   ============================================================ */

/* ── Stop words for keyword extraction ── */
const ACT_STOP = new Set([
  'the','and','are','but','for','not','that','this','with','have','from','they',
  'which','when','where','more','than','also','into','over','such','been','each',
  'then','its','was','were','can','will','has','had','may','upon','what','some',
  'how','because','about','after','before','most','only','very','both','just',
  'even','their','there','these','those','would','could','should','does','like',
  'make','made','year','your','our','his','her','well','lead','use','give',
  'take','come','long','high','low','see','get','let','end','too','much','while',
  'less','many','through','between','during','without','within','across','against'
]);

function actGetKeywords(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/)
    .filter(w => w.length > 3 && !ACT_STOP.has(w));
}

/* ══════════════════════════════════════════
   FLASHCARD DECK (with spaced repetition)
══════════════════════════════════════════ */
function FlashcardDeck({ cards, color, tid, onXP }) {
  const ratings0 = React.useMemo(() => {
    if (!window.GeoProgress || !tid) return {};
    return window.GeoProgress.getTopicCardRatings(tid);
  }, [tid]);

  // Build ordered deck: 'learning'/'new' first, then 'got'
  function buildDeck(ratings) {
    const learning = [], got = [];
    cards.forEach((c, i) => {
      (ratings[i] === 'got' ? got : learning).push(i);
    });
    return [...learning, ...got];
  }

  const [deck, setDeck]     = React.useState(() => buildDeck(ratings0));
  const [pos, setPos]       = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [ratings, setRatings] = React.useState(ratings0);

  const idx = deck[pos] ?? 0;
  const card = cards[idx];
  const rating = ratings[idx] || 'new';

  function rate(r) {
    const newRatings = { ...ratings, [idx]: r };
    setRatings(newRatings);
    if (window.GeoProgress && tid) window.GeoProgress.setCardRating(tid, idx, r);
    if (r === 'got' && onXP) onXP(5);
    // move to next
    setFlipped(false);
    setTimeout(() => {
      const newDeck = buildDeck(newRatings);
      setDeck(newDeck);
      setPos(p => Math.min(p + 1, newDeck.length - 1));
    }, 150);
  }

  function shuffle() {
    setFlipped(false);
    const newDeck = [...deck].sort(() => Math.random() - .5);
    setDeck(newDeck); setPos(0);
  }

  const gotCount      = Object.values(ratings).filter(r => r === 'got').length;
  const learningCount = cards.length - gotCount;

  return (
    <div className="flashcard-area fade-up">
      {/* progress row */}
      <div style={{ display:'flex', gap:'1rem', alignItems:'center', fontSize:'.8rem', fontWeight:700 }}>
        <span style={{ color:'var(--green)' }}>✓ Got it: {gotCount}</span>
        <span style={{ color:'var(--red)' }}>↺ Learning: {learningCount}</span>
        <span style={{ color:'var(--muted)' }}>{pos+1}/{deck.length}</span>
      </div>

      <div className="flashcard-scene" onClick={() => setFlipped(f => !f)} role="button" aria-label="Flip card">
        <div className={"flashcard-inner" + (flipped ? " flipped" : "")}>
          <div className="flashcard-face flashcard-front">
            {rating === 'got' && <div style={{position:'absolute',top:10,right:12,fontSize:'.7rem',color:'var(--green)',fontWeight:800}}>✓ Got it</div>}
            <div className="card-q">{card.q}</div>
            <div className="flashcard-hint">Tap to reveal answer</div>
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="card-a">{card.a}</div>
          </div>
        </div>
      </div>

      {/* Spaced rep buttons — shown after flip */}
      {flipped && (
        <div className="pop-in" style={{ display:'flex', gap:'.75rem', justifyContent:'center', flexWrap:'wrap' }}>
          <button className="btn btn-success" onClick={() => rate('got')}>✓ Got it</button>
          <button style={{ background:'var(--red)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', padding:'.7rem 1.4rem', fontFamily:'var(--sans)', fontWeight:800, fontSize:'.9rem', cursor:'pointer' }}
            onClick={() => rate('learning')}>↺ Still learning</button>
        </div>
      )}

      <div className="flashcard-nav">
        <button className="fc-btn" onClick={() => { setFlipped(false); setPos(p => Math.max(0,p-1)); }} disabled={pos===0}>← Prev</button>
        <button className={"btn btn-" + color} onClick={shuffle}>Shuffle</button>
        <button className="fc-btn" onClick={() => { setFlipped(false); setPos(p => Math.min(deck.length-1,p+1)); }} disabled={pos>=deck.length-1}>Next →</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MCQ QUIZ
══════════════════════════════════════════ */
function MCQQuiz({ questions, tid, color, onScore }) {
  const [qi, setQi]         = React.useState(0);
  const [selected, setSelected] = React.useState(null);
  const [score, setScore]   = React.useState(0);
  const [done, setDone]     = React.useState(false);
  const letters = ['A','B','C','D'];
  const q = questions[qi];

  function choose(i) {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correct) setScore(s => s+1);
  }

  function next() {
    const isCorrect = selected === q.correct;
    if (qi + 1 >= questions.length) {
      const fs = score + (isCorrect ? 1 : 0);
      if (onScore) onScore(fs, questions.length);
      if (window.GeoProgress) window.GeoProgress.setMCQScore(tid, fs, questions.length);
      setDone(true);
    } else { setSelected(null); setQi(i => i+1); }
  }

  function restart() { setQi(0); setSelected(null); setScore(0); setDone(false); }

  if (done) {
    const pct = Math.round(score/questions.length*100);
    const stars = pct>=80?3:pct>=50?2:1;
    return (
      <div className="fade-up" style={{textAlign:'center',padding:'1rem'}}>
        <div style={{fontSize:'3rem',marginBottom:'.5rem'}}>{pct===100?'🏆':pct>=80?'⭐':pct>=50?'👍':'📚'}</div>
        <div style={{fontSize:'1.5rem',fontWeight:900}}>{score}/{questions.length}</div>
        <div style={{color:'var(--muted)',marginBottom:'1rem'}}>{pct}% correct</div>
        <div className="stars-row" style={{justifyContent:'center',marginBottom:'1rem'}}>
          {[1,2,3].map(s => <span key={s} className={"star"+(s<=stars?" lit":" unlit")}>★</span>)}
        </div>
        <button className={"btn btn-"+color} onClick={restart}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="mcq-question">{qi+1}/{questions.length} — {q.q}</div>
      <div className="mcq-options">
        {q.opts.map((opt, i) => {
          let cls="mcq-opt";
          if (selected!==null) { if(i===q.correct) cls+=" correct"; else if(i===selected) cls+=" wrong"; }
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={selected!==null}>
              <span className="mcq-opt-letter">{letters[i]}</span>{opt}
            </button>
          );
        })}
      </div>
      {selected!==null && (
        <div className={"mcq-feedback"+(selected===q.correct?" correct":" wrong")}>
          {selected===q.correct?"✓ Correct!":"✗ Incorrect — the answer was: "+q.opts[q.correct]}
        </div>
      )}
      <div className="mcq-nav">
        <span className="mcq-score-badge">Score: {score}</span>
        {selected!==null && <button className={"btn btn-"+color} onClick={next}>{qi+1>=questions.length?"See Results":"Next →"}</button>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MATCHING GAME
══════════════════════════════════════════ */
function MatchingGame({ pairs, color, onXP }) {
  const [terms] = React.useState(() => [...pairs.map((p,i)=>({...p,id:'t'+i}))].sort(()=>Math.random()-.5));
  const [defs,  setDefs]  = React.useState(() => [...pairs.map((p,i)=>({...p,id:'d'+i}))].sort(()=>Math.random()-.5));
  const [selTerm, setSelTerm] = React.useState(null);
  const [selDef,  setSelDef]  = React.useState(null);
  const [matched, setMatched] = React.useState([]);
  const [wrong,   setWrong]   = React.useState([]);
  const [complete, setComplete] = React.useState(false);

  React.useEffect(() => {
    if (!selTerm || !selDef) return;
    if (selTerm.term === selDef.term) {
      const nm = [...matched, selTerm.term];
      setMatched(nm);
      if (onXP) onXP(10);
      if (nm.length === pairs.length) setComplete(true);
    } else {
      setWrong([selTerm.id, selDef.id]);
      setTimeout(() => setWrong([]), 700);
    }
    setTimeout(() => { setSelTerm(null); setSelDef(null); }, 700);
  }, [selTerm, selDef]);

  function restart() { setMatched([]); setWrong([]); setComplete(false); setSelTerm(null); setSelDef(null); }

  if (complete) return (
    <div className="fade-up" style={{textAlign:'center',padding:'1.5rem'}}>
      <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>🎯</div>
      <div style={{fontSize:'1.3rem',fontWeight:900}}>All matched!</div>
      <div style={{color:'var(--muted)',margin:'.5rem 0 1rem'}}>Great work</div>
      <button className={"btn btn-"+color} onClick={restart}>Play Again</button>
    </div>
  );

  return (
    <div className="fade-up">
      <div style={{fontSize:'.82rem',color:'var(--muted)',marginBottom:'.8rem',fontWeight:600}}>
        Match each term to its definition — {matched.length}/{pairs.length} matched
      </div>
      <div className="match-grid">
        {[terms, defs].map((list, side) => (
          <div key={side} style={{display:'flex',flexDirection:'column',gap:'.5rem'}}>
            {list.map(item => {
              const isM = matched.includes(item.term);
              const isSel = side===0 ? selTerm?.id===item.id : selDef?.id===item.id;
              const isW = wrong.includes(item.id);
              return (
                <button key={item.id}
                  className={"match-item"+(isM?" matched":isSel?" selected":isW?" wrong":"")}
                  onClick={() => !isM && (side===0 ? setSelTerm(item) : setSelDef(item))}
                  disabled={isM}>
                  {side===0 ? item.term : item.def}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   TRUE / FALSE
══════════════════════════════════════════ */
function TrueFalse({ statements, color, onScore }) {
  const [idx, setIdx]     = React.useState(0);
  const [answered, setAns] = React.useState(null);
  const [results, setRes] = React.useState([]);
  const [done, setDone]   = React.useState(false);
  const s = statements[idx];

  function answer(val) {
    if (answered !== null) return;
    setAns(val);
    const correct = val === s.a;
    const nr = [...results, correct];
    setTimeout(() => {
      if (idx+1 >= statements.length) {
        const sc = nr.filter(Boolean).length;
        if (onScore) onScore(sc, statements.length);
        setRes(nr); setDone(true);
      } else { setRes(nr); setAns(null); setIdx(i=>i+1); }
    }, 900);
  }

  function restart() { setIdx(0); setAns(null); setRes([]); setDone(false); }

  if (done) {
    const sc = results.filter(Boolean).length;
    const pct = Math.round(sc/statements.length*100);
    return (
      <div className="fade-up" style={{textAlign:'center',padding:'1.5rem'}}>
        <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>{pct===100?'🏆':pct>=60?'✅':'📚'}</div>
        <div style={{fontSize:'1.5rem',fontWeight:900}}>{sc}/{statements.length} correct — {pct}%</div>
        <div style={{margin:'.8rem 0 1.2rem'}}><button className={"btn btn-"+color} onClick={restart}>Try Again</button></div>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="tf-progress">
        {statements.map((_,i) => {
          let cls="tf-dot";
          if (i<results.length) cls+=results[i]?" correct":" wrong";
          else if (i===idx) cls+=" current";
          return <div key={i} className={cls}></div>;
        })}
      </div>
      <div className="tf-statement">{s.s}</div>
      <div className="tf-buttons">
        <button className={"tf-btn true-btn"+(answered!==null?(s.a===true?" correct":answered===true?" wrong":""):"")}
          onClick={()=>answer(true)} disabled={answered!==null}>TRUE</button>
        <button className={"tf-btn false-btn"+(answered!==null?(s.a===false?" correct":answered===false?" wrong":""):"")}
          onClick={()=>answer(false)} disabled={answered!==null}>FALSE</button>
      </div>
      {answered!==null && answered!==s.a && s.c && <div className="tf-correction">💡 {s.c}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════
   AUTO-CLOZE (Fill in the Blanks)
   Generated automatically from flashcards
══════════════════════════════════════════ */
function generateCloze(cards) {
  return cards.map((card, ci) => {
    const text = card.a.replace(/<[^>]+>/g,'');
    const kw = [...new Set(actGetKeywords(text))].filter(w => w.length > 4).slice(0, 3);
    if (kw.length === 0) return null;
    // Replace keywords with blanks in the text
    let blanked = text;
    const usedKw = [];
    kw.forEach(w => {
      const re = new RegExp('\\b' + w + '\\b', 'i');
      if (re.test(blanked)) {
        blanked = blanked.replace(re, `[[${w}]]`);
        usedKw.push(w.toLowerCase());
      }
    });
    if (usedKw.length === 0) return null;
    // Distractors from other cards
    const allKw = cards.filter((_,i)=>i!==ci).flatMap(c => actGetKeywords(c.a)).filter(w=>w.length>4 && !usedKw.includes(w));
    const distractors = [...new Set(allKw)].sort(()=>Math.random()-.5).slice(0, 2);
    const wordBank = [...usedKw, ...distractors].sort(()=>Math.random()-.5);
    return { question: card.q, blanked, answers: usedKw, wordBank };
  }).filter(Boolean);
}

function ClozeActivity({ cards, color, onXP }) {
  const clozeCards = React.useMemo(() => generateCloze(cards), []);
  const [ci, setCi]         = React.useState(0);
  const [filled, setFilled] = React.useState({});   // blankIdx → word
  const [selected, setSelected] = React.useState(null); // word from bank
  const [checked, setChecked]   = React.useState(false);
  const [score, setScore]   = React.useState(0);
  const [done, setDone]     = React.useState(false);

  if (!clozeCards.length) return <div style={{color:'var(--muted)',fontSize:'.9rem'}}>No cloze activities for this topic.</div>;
  const c = clozeCards[ci];

  // Parse blanked string into segments
  const parts = c.blanked.split(/\[\[([^\]]+)\]\]/);
  // parts = [text, keyword, text, keyword, ...]
  let blankCount = 0;

  function pickWord(word) {
    if (checked) return;
    if (selected === word) { setSelected(null); return; }
    setSelected(word);
    // Find first unfilled blank
    const blanks = c.answers;
    const unfilledIdx = blanks.findIndex((_,i) => !filled[i]);
    if (unfilledIdx >= 0) {
      setFilled(f => ({ ...f, [unfilledIdx]: word }));
      setSelected(null);
    }
  }

  function clearBlank(bi) {
    if (checked) return;
    setFilled(f => { const n={...f}; delete n[bi]; return n; });
  }

  function check() {
    const correct = c.answers.filter((a,i) => filled[i] && filled[i].toLowerCase() === a.toLowerCase()).length;
    const isAllCorrect = correct === c.answers.length;
    if (isAllCorrect && onXP) onXP(15);
    setScore(s => s + correct);
    setChecked(true);
  }

  function next() {
    setFilled({}); setSelected(null); setChecked(false);
    if (ci+1 >= clozeCards.length) setDone(true);
    else setCi(i=>i+1);
  }

  function restart() { setCi(0); setFilled({}); setSelected(null); setChecked(false); setScore(0); setDone(false); }

  if (done) {
    const total = clozeCards.reduce((t,c)=>t+c.answers.length, 0);
    const pct = Math.round(score/total*100);
    return (
      <div className="fade-up" style={{textAlign:'center',padding:'1.5rem'}}>
        <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>{pct>=80?'🏆':pct>=50?'✅':'📚'}</div>
        <div style={{fontSize:'1.5rem',fontWeight:900}}>{score}/{total} blanks correct — {pct}%</div>
        <div style={{margin:'1rem 0'}}><button className={"btn btn-"+color} onClick={restart}>Try Again</button></div>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div style={{fontSize:'.82rem',color:'var(--muted)',fontWeight:600,marginBottom:'.8rem'}}>{ci+1}/{clozeCards.length} — {c.question}</div>

      {/* Word bank */}
      <div style={{marginBottom:'1rem'}}>
        <div style={{fontSize:'.72rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'.07em',color:'var(--muted)',marginBottom:'.4rem'}}>Word Bank</div>
        <div className="word-bank">
          {c.wordBank.map((w,i) => {
            const isUsed = Object.values(filled).includes(w);
            return (
              <button key={i}
                className={"word-chip"+(selected===w?" selected":isUsed?" used":"")}
                onClick={() => !isUsed && pickWord(w)}
                disabled={isUsed}>
                {w}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentence with blanks */}
      <div className="blanks-sentence">
        {parts.map((part, pi) => {
          if (pi % 2 === 0) return <span key={pi}>{part}</span>;
          const bi = Math.floor(pi/2);
          const val = filled[bi];
          let cls = "blank-slot";
          if (checked) cls += val && val.toLowerCase()===c.answers[bi]?.toLowerCase() ? " correct" : " wrong";
          else if (val) cls += " filled";
          return (
            <span key={pi} className={cls} onClick={() => clearBlank(bi)} title={val ? "Click to remove" : ""}>
              {val || '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}
            </span>
          );
        })}
      </div>

      <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',marginTop:'.8rem',alignItems:'center'}}>
        {!checked && Object.keys(filled).length === c.answers.length && (
          <button className={"btn btn-"+color} onClick={check}>Check Answers</button>
        )}
        {checked && <button className={"btn btn-"+color} onClick={next}>{ci+1>=clozeCards.length?"Finish →":"Next →"}</button>}
        {!checked && <button className="btn btn-ghost" onClick={() => setFilled({})}>Clear</button>}
      </div>

      {checked && (
        <div style={{marginTop:'.8rem',fontSize:'.88rem',fontWeight:600}}>
          {c.answers.map((a,i) => (
            <div key={i} style={{color: filled[i]?.toLowerCase()===a?'var(--green)':'var(--red)', marginBottom:'.2rem'}}>
              {filled[i]?.toLowerCase()===a?'✅':'❌'} "{a}"
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   EXAM QUESTION (with timer + self-marking)
══════════════════════════════════════════ */
function markExamAnswer(studentText, modelText, totalMarks) {
  const sentences = modelText.split(/(?<=[.!\n])/).map(s=>s.trim()).filter(s=>s.length>25);
  const studentKw = new Set(actGetKeywords(studentText));
  const points = sentences.map(sentence => {
    const kw = [...new Set(actGetKeywords(sentence))].slice(0,6);
    const hits = kw.filter(w=>studentKw.has(w));
    const score = kw.length>0 ? hits.length/Math.min(kw.length,4) : 0;
    const label = sentence.replace(/<[^>]+>/g,'').substring(0,72)+(sentence.length>72?'…':'');
    return { label, covered: score>=0.45 };
  });
  const covered = points.filter(p=>p.covered).length;
  const pct = points.length>0 ? covered/points.length : 0;
  return { points, suggestedMark: Math.min(totalMarks, Math.round(pct*totalMarks)), totalMarks };
}

function ExamQuestion({ exam, color }) {
  const [answer, setAnswer]     = React.useState('');
  const [revealed, setRevealed] = React.useState(false);
  const [marking, setMarking]   = React.useState(null);
  const [timerOn, setTimerOn]   = React.useState(false);
  const [timeLeft, setTimeLeft] = React.useState(exam.marks * 120); // 2 min per mark
  const [timerDone, setTimerDone] = React.useState(false);
  const timerRef = React.useRef(null);

  React.useEffect(() => {
    if (!timerOn) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); setTimerDone(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerOn]);

  function resetTimer() { clearInterval(timerRef.current); setTimeLeft(exam.marks*120); setTimerOn(false); setTimerDone(false); }

  const mins = String(Math.floor(timeLeft/60)).padStart(2,'0');
  const secs = String(timeLeft%60).padStart(2,'0');
  const timerPct = timeLeft/(exam.marks*120)*100;
  const timerColor = timerPct>50?'var(--green)':timerPct>25?'var(--yellow)':'var(--red)';

  const markColor = marking
    ? (marking.suggestedMark>=exam.marks*0.8?'var(--green)':marking.suggestedMark>=exam.marks*0.5?'var(--yellow)':'var(--red)')
    : null;

  return (
    <div className="fade-up">
      <div className="exam-q-text">
        {exam.q}
        <span className="exam-marks-badge">[{exam.marks} marks]</span>
      </div>
      {exam.hint && <div className="exam-hint">💡 Hint: {exam.hint}</div>}

      {/* Timer bar */}
      {timerOn && (
        <div style={{margin:'.6rem 0',background:'var(--border)',borderRadius:999,height:8,overflow:'hidden'}}>
          <div style={{height:'100%',width:timerPct+'%',background:timerColor,borderRadius:999,transition:'width 1s linear,background .5s'}}></div>
        </div>
      )}
      {(timerOn || timerDone) && (
        <div style={{fontSize:'1.1rem',fontWeight:900,color:timerColor,marginBottom:'.5rem',fontVariantNumeric:'tabular-nums'}}>
          {timerDone ? '⏰ Time\'s up!' : `⏱ ${mins}:${secs}`}
        </div>
      )}

      <textarea className="exam-textarea" value={answer}
        onChange={e => { setAnswer(e.target.value); setMarking(null); }}
        placeholder="Write your answer here…" rows={6} />

      <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',marginTop:'.5rem',alignItems:'center'}}>
        {answer.trim().length>=20 && !marking && (
          <button className={"btn btn-"+color} onClick={() => setMarking(markExamAnswer(answer,exam.model,exam.marks))}>
            ✏️ Mark My Answer
          </button>
        )}
        <button className="reveal-btn" onClick={() => setRevealed(r=>!r)}>
          {revealed?"Hide Model Answer":"Show Model Answer"}
        </button>
        {!timerOn && !timerDone && (
          <button className="btn btn-ghost" onClick={() => setTimerOn(true)}>⏱ Start Timer ({exam.marks*2} min)</button>
        )}
        {(timerOn || timerDone) && (
          <button className="btn btn-ghost" onClick={resetTimer}>Reset Timer</button>
        )}
        {answer.length>10 && (
          <button className="btn btn-ghost" onClick={() => { setAnswer(''); setMarking(null); }}>Clear</button>
        )}
      </div>

      {/* Self-marking results */}
      {marking && (
        <div className="pop-in" style={{marginTop:'1rem',background:'var(--bg)',borderRadius:'var(--radius-sm)',padding:'1rem',border:'2px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'1rem',marginBottom:'.8rem',flexWrap:'wrap'}}>
            <div style={{fontSize:'1.4rem',fontWeight:900,color:markColor}}>{marking.suggestedMark} / {marking.totalMarks}</div>
            <div style={{fontSize:'.82rem',color:'var(--muted)',fontWeight:600}}>suggested mark based on key points found</div>
          </div>
          <div style={{fontSize:'.78rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'.07em',color:'var(--muted)',marginBottom:'.5rem'}}>Key points checker</div>
          <div style={{display:'flex',flexDirection:'column',gap:'.35rem'}}>
            {marking.points.map((p,i) => (
              <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'.6rem',padding:'.5rem .7rem',borderRadius:8,
                background:p.covered?'var(--green-light)':'var(--red-light)',fontSize:'.84rem',lineHeight:1.4}}>
                <span style={{fontSize:'1rem',flexShrink:0,marginTop:1}}>{p.covered?'✅':'❌'}</span>
                <span style={{color:p.covered?'#166534':'#991b1b'}}>{p.label}</span>
              </div>
            ))}
          </div>
          <div style={{marginTop:'.8rem',fontSize:'.78rem',color:'var(--muted)',fontStyle:'italic'}}>
            Automatic check — always compare carefully with the model answer.
          </div>
        </div>
      )}

      {revealed && (
        <div className="model-answer pop-in">
          <strong>Model Answer:</strong>{exam.model}
        </div>
      )}
    </div>
  );
}

/* export all to window */
Object.assign(window, { FlashcardDeck, MCQQuiz, MatchingGame, TrueFalse, ClozeActivity, ExamQuestion });
