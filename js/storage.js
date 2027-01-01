/* GRON SIGNAL - LAGRING, MINNESMOTOR OCH STATISTIK (js/storage.js) */
(function () {
  "use strict";

  var STORAGE_KEY = "gron_signal_state_v1";
  var PROFILES = ["Fru", "Son", "Jag"];
  var HOUR_MS = 3600 * 1000;
  var DAY_MS = 24 * HOUR_MS;
  var NORMAL_COOLDOWN_MS = 18 * HOUR_MS;
  var SHARP_COOLDOWN_MS = 4 * HOUR_MS;
  var SHARP_MIN_GAP_QUESTIONS = 15;
  var REFRESH_AFTER_MS = 14 * DAY_MS;
  var IDLE_TIMEOUT_MS = 2 * 60 * 1000;

  var memoryFallback = null;
  var lastActivityAt = Date.now();
  var unsavedSeconds = 0;

  function pad2(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function localDateStr(date) {
    var dt = date || new Date();
    var y = dt.getFullYear();
    var m = pad2(dt.getMonth() + 1);
    var d = pad2(dt.getDate());
    return y + "-" + m + "-" + d;
  }

  function daysUntilDate(dateStr) {
    if (!dateStr) return null;
    var parts = dateStr.split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var target = new Date(y, m - 1, d);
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
    var profiles = {};
    for (var i = 0; i < PROFILES.length; i += 1) {
      profiles[PROFILES[i]] = createEmptyProfile();
    }
    return { activeProfile: "Fru", profiles: profiles };
  }

  function saveState(nextState) {
    memoryFallback = nextState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {}
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.profiles) {
        return createDefaultState();
      }
      for (var i = 0; i < PROFILES.length; i += 1) {
        var pName = PROFILES[i];
        if (!parsed.profiles[pName]) {
          parsed.profiles[pName] = createEmptyProfile();
        }
      }
      if (PROFILES.indexOf(parsed.activeProfile) === -1) {
        parsed.activeProfile = "Fru";
      }
      return parsed;
    } catch (e) {
      if (!memoryFallback) memoryFallback = createDefaultState();
      return memoryFallback;
    }
  }

  var state = loadState();

  function activeProfileObj() {
    return state.profiles[state.activeProfile];
  }

  function getActiveProfileName() {
    return state.activeProfile;
  }

  function setActiveProfile(name) {
    if (PROFILES.indexOf(name) === -1) return;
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

  function getExamPlan(totalBankCount, masteredCount) {
    var total = totalBankCount || 0;
    var mastered = masteredCount || 0;
    var daysLeft = daysUntilDate(getExamDate());
    var remaining = Math.max(0, total - mastered);

    if (daysLeft === null) {
      var readyToBook = total > 0 && mastered / total >= 0.8;
      return {
        mode: "calm",
        label: "Lugnt l\u00e4ge",
        pillClass: "mode-calm",
        daysLeft: null,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget: 15,
        hint: readyToBook
          ? "Du har n\u00e5tt \u00f6ver 80 % Gr\u00f6n Signal! Klara ett par \u00f6vningsprov s\u00e5 \u00e4r du redo att boka tid."
          : "Inte bokat \u00e4n? Ingen fara \u2013 appen s\u00e4ger till n\u00e4r du har Gr\u00f6n Signal att boka."
      };
    }

    if (daysLeft < 0) {
      return {
        mode: "calm",
        label: "Datum passerat",
        pillClass: "mode-calm",
        daysLeft: daysLeft,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget: 15,
        hint: "Valt provdatum har passerat. V\u00e4lj ett nytt datum eller klicka p\u00e5 'Ej bokat'."
      };
    }

    if (daysLeft <= 7) {
      var hint =
        daysLeft +
        " dagar kvar \u2013 skarpt l\u00e4ge: fokus p\u00e5 provniv\u00e5, felsvar och tyngsta omr\u00e5dena.";
      if (daysLeft === 0) {
        hint =
          "Provdag idag! K\u00f6r bara n\u00e5gra lugna repetitionsfr\u00e5gor och lita p\u00e5 din kunskap.";
      } else if (daysLeft === 1) {
        hint =
          "1 dag kvar \u2013 ta en l\u00e4tt repetition av dina felsvar och sov gott inatt.";
      }
      return {
        mode: "sharp",
        label: "Skarpt l\u00e4ge",
        pillClass: "mode-sharp",
        daysLeft: daysLeft,
        cooldownMs: SHARP_COOLDOWN_MS,
        minQuestionsBetween: SHARP_MIN_GAP_QUESTIONS,
        dailyTarget: Math.max(20, remaining),
        hint: hint
      };
    }

    if (daysLeft <= 14) {
      var focusTarget = Math.max(15, Math.ceil(remaining / Math.max(1, daysLeft - 1)));
      return {
        mode: "focus",
        label: "Fokusl\u00e4ge",
        pillClass: "mode-focus",
        daysLeft: daysLeft,
        cooldownMs: NORMAL_COOLDOWN_MS,
        minQuestionsBetween: 0,
        dailyTarget: focusTarget,
        hint:
          daysLeft +
          " dagar kvar \u2013 fokus p\u00e5 dina svagaste omr\u00e5den (m\u00e5l: ca " +
          focusTarget +
          " fr\u00e5gor/dag)."
      };
    }

    var planTarget = Math.max(10, Math.ceil(remaining / Math.max(1, daysLeft - 2)));
    return {
      mode: "plan",
      label: "Planerat l\u00e4ge",
      pillClass: "mode-calm",
      daysLeft: daysLeft,
      cooldownMs: NORMAL_COOLDOWN_MS,
      minQuestionsBetween: 0,
      dailyTarget: planTarget,
      hint:
        daysLeft +
        " dagar kvar till provet \u2013 lagom takt \u00e4r ca " +
        planTarget +
        " fr\u00e5gor/dag."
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
    var prof = activeProfileObj();
    if (!prof.questions[qId]) prof.questions[qId] = defaultRecord();
    return prof.questions[qId];
  }

  function getQuestionRecord(qId) {
    var rec = activeProfileObj().questions[qId];
    return rec ? Object.assign({}, rec) : defaultRecord();
  }

  function isReadyForGreen(qId, totalBankCount, masteredCount) {
    var prof = activeProfileObj();
    var rec = prof.questions[qId];
    if (!rec || rec.status !== "learning") return false;
    if (Date.now() < (rec.nextEligibleAt || 0)) return false;
    var plan = getExamPlan(totalBankCount || 0, masteredCount || 0);
    if (plan.minQuestionsBetween > 0) {
      if ((prof.answerSeq || 0) - (rec.seqAtLearning || 0) < plan.minQuestionsBetween) {
        return false;
      }
    }
    return true;
  }

  function needsRefresh(qId) {
    var rec = activeProfileObj().questions[qId];
    return Boolean(
      rec &&
        rec.status === "mastered" &&
        Date.now() - (rec.lastAnsweredAt || 0) > REFRESH_AFTER_MS
    );
  }

  function toggleFlag(qId) {
    var rec = ensureQuestionRecord(qId);
    rec.flagged = !rec.flagged;
    saveState(state);
    return rec.flagged;
  }

  function updateStudyStreak(prof) {
    var today = localDateStr();
    if (prof.lastStudyDate === today) {
      if (!prof.streakDays) prof.streakDays = 1;
      return;
    }
    var yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    prof.streakDays =
      prof.lastStudyDate === localDateStr(yDate) ? (prof.streakDays || 0) + 1 : 1;
    prof.lastStudyDate = today;
  }

  function formatRemainingWait(rec, prof, plan) {
    var msLeft = Math.max(0, (rec.nextEligibleAt || 0) - Date.now());
    var hoursLeft = Math.ceil(msLeft / HOUR_MS);
    if (plan.minQuestionsBetween > 0) {
      var gap = (prof.answerSeq || 0) - (rec.seqAtLearning || 0);
      var qLeft = Math.max(0, plan.minQuestionsBetween - gap);
      if (hoursLeft > 0 && qLeft > 0) {
        return "om ca " + hoursLeft + " tim (och efter " + qLeft + " andra fr\u00e5gor)";
      }
      if (qLeft > 0) return "efter " + qLeft + " andra fr\u00e5gor";
    }
    if (hoursLeft <= 1) return "om mindre \u00e4n 1 timme";
    if (hoursLeft >= 12) return "efter en natts s\u00f6mn (imorgon)";
    return "om ca " + hoursLeft + " timmar";
  }

  function recordAnswer(qId, isCorrect, opts) {
    var options = opts || {};
    var prof = activeProfileObj();
    var rec = ensureQuestionRecord(qId);
    var prevStatus = rec.status;
    var now = Date.now();
    var plan = getExamPlan(options.totalBankCount || 0, options.masteredCount || 0);

    prof.answerSeq = (prof.answerSeq || 0) + 1;
    rec.attempts += 1;
    rec.lastAnsweredAt = now;
    updateStudyStreak(prof);

    var memoryNote = "";
    var upgradedToGreen = false;
    var heldAtYellow = false;

    if (!isCorrect) {
      prof.totalWrong += 1;
      rec.wrongCount += 1;
      rec.status = "wrong";
      rec.streak = 0;
      rec.nextEligibleAt = 0;
      memoryNote =
        "Felsvar (R\u00f6d) \u2013 sparad i Mina fr\u00e5gor s\u00e5 du enkelt kan tr\u00e4na bort den.";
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
            ? "P\u00e5 v\u00e4g (1/2 Gul) \u2013 i skarpt l\u00e4ge kan den bli Gr\u00f6n Signal om 4 timmar (och 15 andra fr\u00e5gor)."
            : "P\u00e5 v\u00e4g (1/2 Gul) \u2013 vilar nu s\u00e5 hj\u00e4rnan sparar regeln i s\u00f6mnen. Kan bli Gr\u00f6n Signal imorgon.";
      } else if (prevStatus === "learning") {
        var timeOk = now >= (rec.nextEligibleAt || 0);
        var gapOk =
          plan.minQuestionsBetween === 0 ||
          prof.answerSeq - (rec.seqAtLearning || 0) >= plan.minQuestionsBetween;

        if (timeOk && gapOk && !options.isSameSessionRetry) {
          rec.status = "mastered";
          rec.streak = 2;
          rec.masteredAt = now;
          upgradedToGreen = true;
          memoryNote =
            "Gr\u00f6n Signal (2/2)! Du kom ih\u00e5g regeln efter vila \u2013 nu \u00e4r fr\u00e5gan beh\u00e4rskad.";
        } else {
          heldAtYellow = true;
          memoryNote =
            "R\u00e4tt! F\u00f6r att bli helt Gr\u00f6n Signal (2/2) beh\u00f6ver du klara fr\u00e5gan igen " +
            formatRemainingWait(rec, prof, plan) +
            ".";
        }
      } else {
        rec.status = "mastered";
        rec.streak = 2;
        memoryNote = "Gr\u00f6n Signal (2/2) \u2013 starkt, kunskapen sitter fortfarande!";
      }
    }

    saveState(state);
    return {
      status: rec.status,
      prevStatus: prevStatus,
      upgradedToGreen: upgradedToGreen,
      heldAtYellow: heldAtYellow,
      memoryNote: memoryNote
    };
  }

  function recordExamResult(exam) {
    var prof = activeProfileObj();
    var examSetId = exam.examSetId || "set_" + Date.now();
    var hadPrev = prof.examHistory.some(function (e) {
      return e.examSetId === examSetId;
    });
    var entry = {
      id: "exam_" + Date.now(),
      examSetId: examSetId,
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
    if (prof.examHistory.length > 30) {
      prof.examHistory = prof.examHistory.slice(0, 30);
    }
    saveState(state);
    return entry;
  }

  function getSummary(questions) {
    var qList = questions || [];
    var prof = activeProfileObj();
    var totalBank = qList.length;
    var exploredCount = 0;
    var masteredCount = 0;
    var wrongCount = 0;
    var learningCount = 0;
    var flaggedCount = 0;
    var byCategory = {};

    for (var i = 0; i < qList.length; i += 1) {
      var q = qList[i];
      if (!byCategory[q.category]) {
        byCategory[q.category] = {
          total: 0,
          explored: 0,
          mastered: 0,
          wrong: 0,
          learning: 0
        };
      }
      var cat = byCategory[q.category];
      cat.total += 1;
      var rec = prof.questions[q.id];
      if (!rec) continue;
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
    }

    var readyGreenCount = 0;
    var restingYellowCount = 0;
    for (var j = 0; j < qList.length; j += 1) {
      var qItem = qList[j];
      var r = prof.questions[qItem.id];
      if (r && r.status === "learning") {
        if (isReadyForGreen(qItem.id, totalBank, masteredCount)) readyGreenCount += 1;
        else restingYellowCount += 1;
      }
    }

    return {
      totalBank: totalBank,
      exploredCount: exploredCount,
      masteredCount: masteredCount,
      wrongCount: wrongCount,
      learningCount: learningCount,
      readyGreenCount: readyGreenCount,
      restingYellowCount: restingYellowCount,
      flaggedCount: flaggedCount,
      exploredPct: totalBank > 0 ? Math.round((exploredCount / totalBank) * 100) : 0,
      masteredPct: totalBank > 0 ? Math.round((masteredCount / totalBank) * 100) : 0,
      byCategory: byCategory
    };
  }

  function getActiveStreakDays(prof) {
    if (!prof.lastStudyDate || !prof.streakDays) return 0;
    var today = localDateStr();
    var yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    return prof.lastStudyDate === today || prof.lastStudyDate === localDateStr(yDate)
      ? prof.streakDays
      : 0;
  }

  function getWeekSeconds(prof) {
    var sum = 0;
    var now = new Date();
    for (var i = 0; i < 7; i += 1) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      sum += prof.dailySeconds[localDateStr(d)] || 0;
    }
    return sum;
  }

  function getStats(questions) {
    var prof = activeProfileObj();
    var summary = getSummary(questions || []);
    var totalAnswers = (prof.totalCorrect || 0) + (prof.totalWrong || 0);
    var passedList = prof.examHistory.filter(function (e) {
      return e.passed;
    });
    var firstTryList = prof.examHistory.filter(function (e) {
      return e.firstTryPass;
    });

    return {
      totalSeconds: prof.totalSeconds || 0,
      weekSeconds: getWeekSeconds(prof),
      totalCorrect: prof.totalCorrect || 0,
      totalWrong: prof.totalWrong || 0,
      accuracyPct:
        totalAnswers > 0 ? Math.round((prof.totalCorrect / totalAnswers) * 100) : null,
      examsTotal: prof.examHistory.length,
      examsPassed: passedList.length,
      firstTryPassed: firstTryList.length,
      streakDays: getActiveStreakDays(prof),
      examHistory: prof.examHistory.slice(0, 10),
      byCategory: summary.byCategory
    };
  }

  function formatDuration(seconds) {
    var sec = seconds || 0;
    var mins = Math.floor(sec / 60);
    if (mins < 1 && sec > 0) return "under 1 min";
    if (mins < 60) return mins + " min";
    var h = Math.floor(mins / 60);
    var rem = mins % 60;
    return rem > 0 ? h + " tim " + rem + " min" : h + " tim";
  }

  function saveFeedbackReport(report) {
    var prof = activeProfileObj();
    var entry = {
      id: "fb_" + Date.now(),
      profile: state.activeProfile,
      questionId: report.questionId || "okand",
      type: report.type || "sprak",
      comment: String(report.comment || "").trim(),
      createdAt: new Date().toISOString()
    };
    prof.feedbackReports.unshift(entry);
    saveState(state);
    return entry;
  }

  function pingActivity() {
    lastActivityAt = Date.now();
  }

  var events = ["pointerdown", "keydown", "touchstart", "scroll"];
  for (var eIdx = 0; eIdx < events.length; eIdx += 1) {
    window.addEventListener(events[eIdx], pingActivity, { passive: true });
  }

  setInterval(function () {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - lastActivityAt > IDLE_TIMEOUT_MS) return;
    var prof = activeProfileObj();
    var today = localDateStr();
    prof.totalSeconds = (prof.totalSeconds || 0) + 1;
    prof.dailySeconds[today] = (prof.dailySeconds[today] || 0) + 1;
    unsavedSeconds += 1;
    if (unsavedSeconds >= 10) {
      unsavedSeconds = 0;
      saveState(state);
    }
  }, 1000);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible" && unsavedSeconds > 0) {
      unsavedSeconds = 0;
      saveState(state);
    } else if (document.visibilityState === "visible") {
      pingActivity();
    }
  });

  window.GronStorage = {
    PROFILES: PROFILES,
    getActiveProfileName: getActiveProfileName,
    setActiveProfile: setActiveProfile,
    resetActiveProfile: resetActiveProfile,
    getExamDate: getExamDate,
    setExamDate: setExamDate,
    getExamPlan: getExamPlan,
    getQuestionRecord: getQuestionRecord,
    isReadyForGreen: isReadyForGreen,
    needsRefresh: needsRefresh,
    toggleFlag: toggleFlag,
    recordAnswer: recordAnswer,
    recordExamResult: recordExamResult,
    getSummary: getSummary,
    getStats: getStats,
    formatDuration: formatDuration,
    saveFeedbackReport: saveFeedbackReport,
    pingActivity: pingActivity
  };
})();
