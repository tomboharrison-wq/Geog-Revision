/* ============================================================
   progress.js — Game store: XP, topic completion, RAG, scores
   ============================================================ */
(function () {
  const KEY = 'geo_progress_v1';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }

  window.GeoProgress = {

    getName() { return localStorage.getItem('geo_name') || ''; },
    setName(n) { localStorage.setItem('geo_name', n); },

    getXP() { return (load().xp || 0); },
    addXP(n) {
      const d = load(); d.xp = (d.xp || 0) + n; save(d);
      return d.xp;
    },

    // topic completion: topicId e.g. "1-0"
    isTopicDone(tid) { return !!(load().done || {})[tid]; },
    markTopicDone(tid) {
      const d = load();
      d.done = d.done || {};
      if (!d.done[tid]) { d.done[tid] = Date.now(); this.addXP(50); }
      save(d);
    },

    // RAG rating per topic
    getRAG(tid) { return (load().rag || {})[tid] || null; },
    setRAG(tid, val) {
      const d = load(); d.rag = d.rag || {}; d.rag[tid] = val; save(d);
    },

    // MCQ scores per topic
    getMCQScore(tid) { return (load().mcq || {})[tid] || null; },
    setMCQScore(tid, correct, total) {
      const d = load(); d.mcq = d.mcq || {};
      d.mcq[tid] = { correct, total }; save(d);
    },

    // section progress: how many topics done
    sectionProgress(sectionNum) {
      const d = load();
      const done = d.done || {};
      const sec = window.GEO_DATA && window.GEO_DATA[sectionNum];
      if (!sec) return { done: 0, total: 0, pct: 0 };
      const total = sec.topics.length;
      let count = 0;
      sec.topics.forEach((t, i) => {
        if (done[`${sectionNum}-${i}`]) count++;
      });
      return { done: count, total, pct: Math.round(count / total * 100) };
    },

    // overall progress
    overallProgress() {
      let totalTopics = 0, doneTopic = 0;
      for (let s = 1; s <= 9; s++) {
        const p = this.sectionProgress(s);
        totalTopics += p.total;
        doneTopic   += p.done;
      }
      return { done: doneTopic, total: totalTopics,
               pct: totalTopics ? Math.round(doneTopic / totalTopics * 100) : 0 };
    },

    reset() { localStorage.removeItem(KEY); }
  };
})();
