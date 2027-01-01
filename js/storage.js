/* GRÖN SIGNAL – LAGRING, MINNESMOTOR & STATISTIK (js/storage.js) */
(function () {
  "use strict";

  const STORAGE_KEY = "gron_signal_state_v1";
  const PROFILES = ["Fru", "Son", "Jag"];
  const HOUR_MS = 3600 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const NORMAL_COOLDOWN_MS = 18 * HOUR_MS;
  const SHARP_COOLDOWN_MS = 4 * HOUR_MS;
  const SHARP_MIN_GAP_QUESTIONS = 15;
  const REFRESH_AFTER_MS = 14 * DAY_MS;
  const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

  let memoryFallback = null;
  let lastActivityAt = Date.now();
  let unsavedSeconds = 0;

  function localDateStr(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function daysUntilDate(dateStr) {
    if (!dateStr) return null;
    const parts = dateStr.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    return Math.round((target - today) / DAY_MS);
  }

  function createEmptyProfile() {
    return {
      examDate: "",
      answerSeq: 0,
      totalCorrect: 0,
      totalWrong: 0,
      totalSeconds: 0,
      dailySeconds: {},
      streakDays: 0,
      lastStudyDate: "",
      questions: {},
      examHistory: [],
      feedbackReports: []
    };
  }

  function createDefaultState() {
    const profiles = {};
    PROFILES.forEach((name) => {
      profiles[name] = createEmptyProfile();
    });
    return { activeProfile: "Fru", profiles };
  }

  function saveState(nextState) {
    memoryFallback = nextState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {}
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.profiles) {
        return createDefaultState();
      }
      PROFILES.forEach((name) => {
        if (!parsed.profiles[name]) parsed.profiles[name] = createEmptyProfile();
      });
      if (!PROFILES.includes(parsed.activeProfile)) parsed.activeProfile = "Fru";
      return parsed;
    } catch (e) {
      if (!memoryFallback) memoryFallback = createDefaultState();
      return memoryFallback;
    }
  }

  let state = loadState();

  function activeProfileObj() {
    return state.profiles[state.activeProfile];
  }

  function getActiveProfileName() {
    return state.activeProfile;
  }

  function setActiveProfile(name) {
    if (!PROFILES.includes(name)) return;
    state.activeProfile = name;
    saveState(state);
  }

  function resetActiveProfile() {
    state.profiles[state.activeProfile] = createEmptyProfile();
    saveState(state);
  }

  function getExamDate() {
    return activeProfileObj().examDate || "";
  }

  function setExamDate(dateStr) {
    activeProfileObj().examDate = dateStr || "";
    saveState(state);
  }

  function getExamPlan(totalBankCount = 0, masteredCount = 0) {
    const daysLeft = daysUntilDate(getExamDate());
    const remaining = Math.max(0, totalBankCount - masteredCount);

    if (daysLeft === null) {
      const readyToBook = totalBankCount > 0 && masteredCount / totalBankCount >= 0.8;
      return {
        mode: "calm",
        label: "Lugnt läge",
        pillClass: "mode-calm",
        daysLeft: null,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget: 15,
        hint: readyToBook
          ? "Du har nått över 80 % Grön Signal! Klara ett par övningsprov så är du redo att boka tid."
          : "Inte bokat än? Ingen fara – appen säger till när du har Grön Signal att boka."
      };
    }

    if (daysLeft < 0) {
      return {
        mode: "calm",
        label: "Datum passerat",
        pillClass: "mode-calm",
        daysLeft,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget: 15,
        hint: "Valt provdatum har passerat. Välj ett nytt datum eller klicka på 'Ej bokat'."
      };
    }

    if (daysLeft <= 7) {
      let hint = `${daysLeft} dagar kvar – skarpt läge: fokus på provnivå, felsvar och tyngsta områdena.`;
      if (daysLeft === 0) hint = "Provdag idag! Kör bara några lugna repetitionsfrågor och lita på din kunskap.";
      else if (daysLeft === 1) hint = "1 dag kvar – ta en lätt repetition av dina felsvar och sov gott inatt.";
      return {
        mode: "sharp",
        label: "Skarpt läge",
        pillClass: "mode-sharp",
        daysLeft,
        cooldownMs: SHARP_COOLDOWN_MS,
        minQuestionsBetween: SHARP_MIN_GAP_QUESTIONS,
        dailyTarget: Math.max(20, remaining),
        hint
      };
    }

    if (daysLeft <= 14) {
      const dailyTarget = Math.max(15, Math.ceil(remaining / Math.max(1, daysLeft - 1)));
      return {
        mode: "focus",
        label: "Fokusläge",
        pillClass: "mode-focus",
        daysLeft,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget,
        hint: `${daysLeft} dagar kvar – fokus på dina svagaste områden (mål: ca ${dailyTarget} frågor/dag).`
      };
    }

    const dailyTarget = Math.max(10, Math.ceil(remaining / Math.max(1, daysLeft - 2)));
    return {
      mode: "plan",
      label: "Planerat läge",
      pillClass: "mode-calm",
      daysLeft,
      cooldownMs: NORMAL_COOLDOWN_MS,
      minQuestionsBetween: 0,
      dailyTarget,
      hint: `${daysLeft} dagar kvar till provet – lagom takt är ca ${dailyTarget} frågor/dag.`
    };
  }

  function defaultRecord() {
    return {
      status: "unseen",
      streak: 0,
      attempts: 0,
      correctCount: 0,
      wrongCount: 0,
      lastAnsweredAt: 0,
      nextEligibleAt: 0,
      seqAtLearning: 0,
      masteredAt: 0,
      flagged: false
    };
  }

  function ensureQuestionRecord(qId) {
    const prof = activeProfileObj();
    if (!prof.questions[qId]) prof.questions[qId] = defaultRecord();
    return prof.questions[qId];
  }

  function getQuestionRecord(qId) {
    const rec = activeProfileObj().questions[qId];
    return rec ? Object.assign({}, rec) : defaultRecord();
  }

  function isReadyForGreen(qId, totalBankCount = 0, masteredCount = 0) {
    const prof = activeProfileObj();
    const rec = prof.questions[qId];
    if (!rec || rec.status !== "learning") return false;
    if (Date.now() < (rec.nextEligibleAt || 0)) return false;
    const plan = getExamPlan(totalBankCount, masteredCount);
    if (plan.minQuestionsBetween > 0) {
      if ((prof.answerSeq || 0) - (rec.seqAtLearning || 0) < plan.minQuestionsBetween) return false;
    }
    return true;
  }

  function needsRefresh(qId) {
    const rec = activeProfileObj().questions[qId];
    return Boolean(rec && rec.status === "mastered" && Date.now() - (rec.lastAnsweredAt || 0) > REFRESH_AFTER_MS);
  }

  function toggleFlag(qId) {
    const rec = ensureQuestionRecord(qId);
    rec.flagged = !rec.flagged;
    saveState(state);
    return rec.flagged;
  }

  function updateStudyStreak(prof) {
    const today = localDateStr();
    if (prof.lastStudyDate === today) {
      if (!prof.streakDays) prof.streakDays = 1;
      return;
    }
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    prof.streakDays = prof.lastStudyDate === localDateStr(yDate) ? (prof.streakDays || 0) + 1 : 1;
    prof.lastStudyDate = today;
  }

  function formatRemainingWait(rec, prof, plan) {
    const hoursLeft = Math.ceil(Math.max(0, (rec.nextEligibleAt || 0) - Date.now()) / HOUR_MS);
    if (plan.minQuestionsBetween > 0) {
      const qLeft = Math.max(0, plan.minQuestionsBetween - ((prof.answerSeq || 0) - (rec.seqAtLearning || 0)));
      if (hoursLeft > 0 && qLeft > 0) return `om ca ${hoursLeft} tim (och efter ${qLeft} andra frågor)`;
      if (qLeft > 0) return `efter ${qLeft} andra frågor`;
    }
    if (hoursLeft <= 1) return "om mindre än 1 timme";
    if (hoursLeft >= 12) return "efter en natts sömn (imorgon)";
    return `om ca ${hoursLeft} timmar`;
  }

  function recordAnswer(qId, isCorrect, opts = {}) {
    const prof = activeProfileObj();
    const rec = ensureQuestionRecord(qId);
    const prevStatus = rec.status;
    const now = Date.now();
    const plan = getExamPlan(opts.totalBankCount || 0, opts.masteredCount || 0);

    prof.answerSeq = (prof.answerSeq || 0) + 1;
    rec.attempts += 1;
    rec.lastAnsweredAt = now;
    updateStudyStreak(prof);

    let memoryNote = "";
    let upgradedToGreen = false;
    let heldAtYellow = false;

    if (!isCorrect) {
      prof.totalWrong += 1;
      rec.wrongCount += 1;
      rec.status = "wrong";
      rec.streak = 0;
      rec.nextEligibleAt = 0;
      memoryNote = "Felsvar (Röd) – sparad i Mina frågor så du enkelt kan träna bort den.";
    } else {
      prof.totalCorrect += 1;
      rec.correctCount += 1;

      if (prevStatus === "unseen" || prevStatus === "wrong") {
        rec.status = "learning";
        rec.streak = 1;
        rec.seqAtLearning = prof.answerSeq;
        rec.nextEligibleAt = now + plan.cooldownMs;
        memoryNote =
          plan.mode === "sharp"
            ? "På väg (1/2 Gul) – i skarpt läge kan den bli Grön Signal om 4 timmar (och 15 andra frågor)."
            : "På väg (1/2 Gul) – vilar nu så hjärnan sparar regeln i sömnen. Kan bli Grön Signal imorgon.";
      } else if (prevStatus === "learning") {
        const timeOk = now >= (rec.nextEligibleAt || 0);
        const gapOk =
          plan.minQuestionsBetween === 0 ||
          prof.answerSeq - (rec.seqAtLearning || 0) >= plan.minQuestionsBetween;

        if (timeOk && gapOk && !opts.isSameSessionRetry) {
          rec.status = "mastered";
          rec.streak = 2;
          rec.masteredAt = now;
          upgradedToGreen = true;
          memoryNote = "Grön Signal (2/2)! Du kom ihåg regeln efter vila – nu är frågan behärskad.";
        } else {
          heldAtYellow = true;
          memoryNote = `Rätt! För att bli helt Grön Signal (2/2) behöver du klara frågan igen ${formatRemainingWait(rec, prof, plan)}.`;
        }
      } else {
        rec.status = "mastered";
        rec.streak = 2;
        memoryNote = "Grön Signal (2/2) – starkt, kunskapen sitter fortfarande!";
      }
    }

    saveState(state);
    return { status: rec.status, prevStatus, upgradedToGreen, heldAtYellow, memoryNote };
  }

  function recordExamResult(exam) {
    const prof = activeProfileObj();
    const examSetId = exam.examSetId || `set_${Date.now()}`;
    const hadPrev = prof.examHistory.some((e) => e.examSetId === examSetId);
    const entry = {
      id: `exam_${Date.now()}`,
      examSetId,
      dateStr: localDateStr(),
      timestamp: Date.now(),
      score: exam.score,
      maxScore: exam.maxScore,
      totalQuestions: exam.totalQuestions || exam.maxScore,
      percent: exam.percent,
      passed: Boolean(exam.passed),
      firstTryPass: Boolean(exam.passed && !hadPrev),
      durationSec: exam.durationSec || 0
    };
    prof.examHistory.unshift(entry);
    if (prof.examHistory.length > 30) prof.examHistory = prof.examHistory.slice(0, 30);
    saveState(state);
    return entry;
  }

  function getSummary(questions = []) {
    const prof = activeProfileObj();
    const totalBank = questions.length;
    let exploredCount = 0;
    let masteredCount = 0;
    let wrongCount = 0;
    let learningCount = 0;
    let flaggedCount = 0;
    const byCategory = {};

    questions.forEach((q) => {
      if (!byCategory[q.category]) {
        byCategory[q.category] = { total: 0, explored: 0, mastered: 0, wrong: 0, learning: 0 };
      }
      const cat = byCategory[q.category];
      cat.total += 1;
      const rec = prof.questions[q.id];
      if (!rec) return;
      if (rec.flagged) flaggedCount += 1;
      if (rec.attempts > 0) {
        exploredCount += 1;
        cat.explored += 1;
      }
      if (rec.status === "mastered") {
        masteredCount += 1;
        cat.mastered += 1;
      } else if (rec.status === "wrong") {
        wrongCount += 1;
        cat.wrong += 1;
      } else if (rec.status === "learning") {
        learningCount += 1;
        cat.learning += 1;
      }
    });

    let readyGreenCount = 0;
    let restingYellowCount = 0;
    questions.forEach((q) => {
      const rec = prof.questions[q.id];
      if (rec && rec.status === "learning") {
        if (isReadyForGreen(q.id, totalBank, masteredCount)) readyGreenCount += 1;
        else restingYellowCount += 1;
      }
    });

    return {
      totalBank,
      exploredCount,
      masteredCount,
      wrongCount,
      learningCount,
      readyGreenCount,
      restingYellowCount,
      flaggedCount,
      exploredPct: totalBank > 0 ? Math.round((exploredCount / totalBank) * 100) : 0,
      masteredPct: totalBank > 0 ? Math.round((masteredCount / totalBank) * 100) : 0,
      byCategory
    };
  }

  function getActiveStreakDays(prof) {
    if (!prof.lastStudyDate || !prof.streakDays) return 0;
    const today = localDateStr();
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    return prof.lastStudyDate === today || prof.lastStudyDate === localDateStr(yDate) ? prof.streakDays : 0;
  }

  function getWeekSeconds(prof) {
    let sum = 0;
    const now = new Date();
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      sum += prof.dailySeconds[localDateStr(d)] || 0;
    }
    return sum;
  }

  function getStats(questions = []) {
    const prof = activeProfileObj();
    const summary = getSummary(questions);
    const totalAnswers = (prof.totalCorrect || 0) + (prof.totalWrong || 0);
    return {
      totalSeconds: prof.totalSeconds || 0,
      weekSeconds: getWeekSeconds(prof),
      totalCorrect: prof.totalCorrect || 0,
      totalWrong: prof.totalWrong || 0,
      accuracyPct: totalAnswers > 0 ? Math.round((prof.totalCorrect / totalAnswers) * 100) : null,
      examsTotal: prof.examHistory.length,
      examsPassed: prof.examHistory.filter((e) => e.passed).length,
      firstTryPassed: prof.examHistory.filter((e) => e.firstTryPass).length,
      streakDays: getActiveStreakDays(prof),
      examHistory: prof.examHistory.slice(0, 10),
      byCategory: summary.byCategory
    };
  }

  function formatDuration(seconds = 0) {
    const mins = Math.floor(seconds / 60);
    if (mins < 1 && seconds > 0) return "under 1 min";
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0 ? `${h} tim ${rem} min` : `${h} tim`;
  }

  function saveFeedbackReport(report) {
    const prof = activeProfileObj();
    const entry = {
      id: `fb_${Date.now()}`,
      profile: state.activeProfile,
      questionId: report.questionId || "okand",
      type: report.type || "sprak",
      comment: (report.comment || "").trim(),
      createdAt: new Date().toISOString()
    };
    prof.feedbackReports.unshift(entry);
    saveState(state);
    return entry;
  }

  function pingActivity() {
    lastActivityAt = Date.now();
  }

  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((evt) => {
    window.addEventListener(evt, pingActivity, { passive: true });
  });

  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - lastActivityAt > IDLE_TIMEOUT_MS) return;
    const prof = activeProfileObj();
    const today = localDateStr();
    prof.totalSeconds = (prof.totalSeconds || 0) + 1;
    prof.dailySeconds[today] = (prof.dailySeconds[today] || 0) + 1;
    unsavedSeconds += 1;
    if (unsavedSeconds >= 10) {
      unsavedSeconds = 0;
      saveState(state);
    }
  }, 1000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" && unsavedSeconds > 0) {
      unsavedSeconds = 0;
      saveState(state);
    } else if (document.visibilityState === "visible") {
      pingActivity();
    }
  });

  window.GronStorage = {
    PROFILES,
    getActiveProfileName,
    setActiveProfile,
    resetActiveProfile,
    getExamDate,
    setExamDate,
    getExamPlan,
    getQuestionRecord,
    isReadyForGreen,
    needsRefresh,
    toggleFlag,
    recordAnswer,
    recordExamResult,
    getSummary,
    getStats,
    formatDuration,
    saveFeedbackReport,
    pingActivity
  };
})();
