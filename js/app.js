(function (global) {
  "use strict";

  var PROGRESS_KEY = "destan_progress_v2";
  var ROMAN_INDEX = ["I", "II", "III", "IV"];
  var QUESTIONS_PER_CHAPTER = 5;
  var FALLBACK_SVG =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
        '<rect width="400" height="400" fill="#EAE5DA"/>' +
        '<rect x="16" y="16" width="368" height="368" fill="none" stroke="#9A7228" stroke-opacity="0.45"/>' +
        '<text x="200" y="200" text-anchor="middle" fill="#595249" font-family="monospace" font-size="14">GÖRSEL YÜKLENEMEDİ</text>' +
      "</svg>"
    );

  var corpus = global.DESTAN_CORPUS;
  var telemetry = global.TelemetryService;

  var characterMap = {};
  corpus.CHARACTERS.forEach(function (ch) {
    characterMap[ch.id] = ch;
  });

  var state = {
    progress: loadProgress(),
    activeChapterIndex: 0,
    chapterChars: [],
    questionIndex: 0,
    sessionStreak: 0,
    questionStartMs: 0,
    isQuestionLocked: false,
    inspectedIndex: null,
    inspectedCount: 0,
    currentGlossaryTerms: [],
    lastPointerType: "mouse",
    currentOptions: [],
    soundEnabled: true,
    audioCtx: null,
    audioOut: null,
    knowledgeTimer: null,
    currentModalChar: null,
    modalMode: "arena",
    archiveFilter: "ALL",
    sancakFilter: "ALL"
  };

  var dom = {
    views: {
      atlas: document.getElementById("view-atlas"),
      arena: document.getElementById("view-arena"),
      victory: document.getElementById("view-victory"),
      sancak: document.getElementById("view-sancak"),
      archive: document.getElementById("view-archive")
    },
    uiArrows: document.getElementById("ui-arrows"),
    uiBows: document.getElementById("ui-bows"),
    uiSancakBadge: document.getElementById("ui-sancak-badge"),
    uiArchiveCount: document.getElementById("ui-archive-count"),
    uiParticipant: document.getElementById("ui-participant"),
    uiMasteredText: document.getElementById("ui-mastered-text"),
    uiMasteredBar: document.getElementById("ui-mastered-bar"),
    uiMasteredFill: document.getElementById("ui-mastered-fill"),
    uiBestStreak: document.getElementById("ui-best-streak"),
    uiStatePill: document.getElementById("ui-state-pill"),
    uiStateName: document.getElementById("ui-state-name"),
    campaignList: document.getElementById("campaign-list"),

    btnSoundToggle: document.getElementById("btn-sound-toggle"),
    iconSoundOn: document.getElementById("icon-sound-on"),
    iconSoundOff: document.getElementById("icon-sound-off"),

    arenaCampaignTitle: document.getElementById("arena-campaign-title"),
    arenaDots: document.getElementById("arena-dots"),
    arenaStepText: document.getElementById("arena-step-text"),
    arenaStreakText: document.getElementById("arena-streak-text"),
    textStage: document.getElementById("text-stage"),
    qCircle: document.getElementById("q-circle"),
    qCharName: document.getElementById("q-char-name"),
    qQuote: document.getElementById("q-quote"),
    qAttributes: document.getElementById("q-attributes"),
    qCitation: document.getElementById("q-citation"),
    glossaryBox: document.getElementById("glossary-box"),
    glossaryTerm: document.getElementById("glossary-term"),
    glossaryDef: document.getElementById("glossary-def"),
    feedbackBox: document.getElementById("feedback-box"),
    feedbackType: document.getElementById("feedback-type"),
    feedbackMessage: document.getElementById("feedback-message"),

    knowledgeModal: document.getElementById("knowledge-modal"),
    knowledgeBackdrop: document.getElementById("knowledge-backdrop"),
    btnCloseKnowledge: document.getElementById("btn-close-knowledge"),
    kcStatusBadge: document.getElementById("kc-status-badge"),
    kcPhotoBtn: document.getElementById("kc-photo-btn"),
    kcImg: document.getElementById("kc-img"),
    kcEpicTag: document.getElementById("kc-epic-tag"),
    kcTitle: document.getElementById("kc-title"),
    kcText: document.getElementById("kc-text"),
    kcEpicPanel: document.getElementById("kc-epic-panel"),
    kcEpicHeading: document.getElementById("kc-epic-heading"),
    kcEpicSummary: document.getElementById("kc-epic-summary"),
    btnToggleEpicInfo: document.getElementById("btn-toggle-epic-info"),
    btnNextQuestion: document.getElementById("btn-next-question"),
    photoLightbox: document.getElementById("photo-lightbox"),
    lightboxBackdrop: document.getElementById("lightbox-backdrop"),
    btnCloseLightbox: document.getElementById("btn-close-lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),

    galleryPromptText: document.getElementById("gallery-prompt-text"),
    choicesGrid: document.getElementById("choices-grid"),

    victoryTitle: document.getElementById("victory-title"),
    victorySubtitle: document.getElementById("victory-subtitle"),
    victoryRelicName: document.getElementById("victory-relic-name"),
    victoryRelicDesc: document.getElementById("victory-relic-desc"),
    btnNextChapter: document.getElementById("btn-next-chapter"),

    stateForm: document.getElementById("state-form"),
    inputStateName: document.getElementById("input-state-name"),
    stateSavedMsg: document.getElementById("state-saved-msg"),
    sancakEpicChips: document.getElementById("sancak-epic-chips"),
    sancakEpicsGrid: document.getElementById("sancak-epics-grid"),
    sancakCardsGrid: document.getElementById("sancak-cards-grid"),

    archiveSubtitle: document.getElementById("archive-subtitle"),
    btnArchiveSancak: document.getElementById("btn-archive-sancak"),
    archiveEpicChips: document.getElementById("archive-epic-chips"),
    archiveEpicsGrid: document.getElementById("archive-epics-grid"),
    archiveCardsGrid: document.getElementById("archive-cards-grid"),

    transitionOverlay: document.getElementById("transition-overlay"),
    transitionVideo: document.getElementById("transition-video"),
    transitionCaption: document.getElementById("transition-caption"),

    sessionModal: document.getElementById("session-modal"),
    sessionForm: document.getElementById("session-form"),
    inputParticipant: document.getElementById("input-participant"),
    chkResetProgress: document.getElementById("chk-reset-progress")
  };

  function shuffle(array) {
    var copy = array.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function createSessionId() {
    return "s_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  function buildShuffledChapters() {
    var ids = shuffle(
      corpus.CHARACTERS.map(function (c) {
        return c.id;
      })
    );
    var chapters = [];
    for (var i = 0; i < corpus.CHAPTERS.length; i += 1) {
      chapters.push(ids.slice(i * QUESTIONS_PER_CHAPTER, (i + 1) * QUESTIONS_PER_CHAPTER));
    }
    return chapters;
  }

  function isValidChapterAssignments(chapters) {
    if (!Array.isArray(chapters) || chapters.length !== corpus.CHAPTERS.length) {
      return false;
    }
    var seen = {};
    for (var i = 0; i < chapters.length; i += 1) {
      if (!Array.isArray(chapters[i]) || chapters[i].length !== QUESTIONS_PER_CHAPTER) {
        return false;
      }
      for (var j = 0; j < chapters[i].length; j += 1) {
        var id = chapters[i][j];
        if (!characterMap[id] || seen[id]) {
          return false;
        }
        seen[id] = true;
      }
    }
    return Object.keys(seen).length === corpus.CHARACTERS.length;
  }

  function defaultProgress(participantId) {
    return {
      sessionId: createSessionId(),
      participantId: participantId || "Misafir",
      chapterAssignments: buildShuffledChapters(),
      solvedCharacterIds: [],
      completedChapters: [],
      bestStreak: 0,
      stateName: ""
    };
  }

  function loadProgress() {
    try {
      var raw = global.localStorage.getItem(PROGRESS_KEY);
      if (!raw) {
        var fresh = defaultProgress("Misafir");
        global.localStorage.setItem(PROGRESS_KEY, JSON.stringify(fresh));
        return fresh;
      }
      var parsed = JSON.parse(raw);
      var assignments = isValidChapterAssignments(parsed.chapterAssignments)
        ? parsed.chapterAssignments
        : buildShuffledChapters();

      return {
        sessionId: typeof parsed.sessionId === "string" && parsed.sessionId ? parsed.sessionId : createSessionId(),
        participantId:
          typeof parsed.participantId === "string" && parsed.participantId.trim()
            ? parsed.participantId.trim()
            : "Misafir",
        chapterAssignments: assignments,
        solvedCharacterIds: Array.isArray(parsed.solvedCharacterIds)
          ? parsed.solvedCharacterIds.filter(function (id) { return Boolean(characterMap[id]); })
          : [],
        completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
        bestStreak: Number(parsed.bestStreak) || 0,
        stateName: typeof parsed.stateName === "string" ? parsed.stateName : ""
      };
    } catch (err) {
      console.warn("İlerleme verisi okunamadı.", err);
      return defaultProgress("Misafir");
    }
  }

  function saveProgress() {
    try {
      global.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress));
    } catch (err) {
      console.warn("İlerleme verisi yazılamadı.", err);
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  function replayAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  function isTouchEnvironment() {
    return (
      state.lastPointerType === "touch" ||
      state.lastPointerType === "pen" ||
      (global.matchMedia && global.matchMedia("(hover: none), (pointer: coarse)").matches)
    );
  }

  function hasEarnedSancak() {
    return state.progress.completedChapters.length >= corpus.CHAPTERS.length;
  }

  function isChapterUnlocked(index) {
    if (index === 0) {
      return true;
    }
    return state.progress.completedChapters.indexOf(index) !== -1;
  }

  function getAudioOutput() {
    if (!state.soundEnabled) {
      return null;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!state.audioCtx) {
      state.audioCtx = new AudioCtx();
      var master = state.audioCtx.createGain();
      master.gain.value = 0.96;
      var comp = state.audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 14;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      master.connect(comp);
      comp.connect(state.audioCtx.destination);
      state.audioOut = master;
    }
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume().catch(function () {});
    }
    return { ctx: state.audioCtx, out: state.audioOut };
  }

  function playTone(audio, freq, startOffset, duration, type, peakGain, maxCutoffHz) {
    var ctx = audio.ctx;
    var start = ctx.currentTime + 0.015 + startOffset;
    var end = start + duration;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0025, end - 0.035);
    gain.gain.linearRampToValueAtTime(0, end);

    if (maxCutoffHz) {
      var filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(maxCutoffHz, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(audio.out);
    osc.start(start);
    osc.stop(end + 0.04);
  }

  function playCorrectSound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      playTone(audio, 293.66, 0.0, 0.34, "triangle", 0.28, 2800);
      playTone(audio, 369.99, 0.07, 0.34, "triangle", 0.26, 2800);
      playTone(audio, 440.0, 0.14, 0.42, "sine", 0.30);
      playTone(audio, 587.33, 0.21, 0.54, "sine", 0.25);
    } catch (e) {}
  }

  function playWrongSound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      playTone(audio, 210.0, 0.0, 0.20, "triangle", 0.30, 820);
      playTone(audio, 155.0, 0.12, 0.30, "triangle", 0.34, 700);
    } catch (e) {}
  }

  function playVictorySound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      playTone(audio, 293.66, 0.0, 0.44, "triangle", 0.25, 2600);
      playTone(audio, 440.0, 0.10, 0.44, "triangle", 0.26, 2600);
      playTone(audio, 587.33, 0.20, 0.62, "sine", 0.30);
      playTone(audio, 739.99, 0.32, 0.82, "sine", 0.26);
    } catch (e) {}
  }

  function playChapterStartSound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      var ctx = audio.ctx;
      var start = ctx.currentTime + 0.015;

      playTone(audio, 146.83, 0.0, 0.40, "sine", 0.34);
      playTone(audio, 220.00, 0.02, 0.38, "triangle", 0.22, 920);
      playTone(audio, 293.66, 0.07, 0.35, "triangle", 0.18, 1350);

      var length = Math.floor(ctx.sampleRate * 0.32);
      var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      var data = buffer.getChannelData(0);
      var last = 0;
      for (var i = 0; i < length; i += 1) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.08 * white) / 1.08;
        data[i] = last * 3.2;
      }
      var noise = ctx.createBufferSource();
      noise.buffer = buffer;

      var bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.Q.setValueAtTime(1.8, start);
      bandpass.frequency.setValueAtTime(220, start);
      bandpass.frequency.exponentialRampToValueAtTime(1450, start + 0.20);
      bandpass.frequency.exponentialRampToValueAtTime(680, start + 0.32);

      var nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0, start);
      nGain.gain.linearRampToValueAtTime(0.32, start + 0.05);
      nGain.gain.exponentialRampToValueAtTime(0.003, start + 0.29);
      nGain.gain.linearRampToValueAtTime(0, start + 0.32);

      noise.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(audio.out);
      noise.start(start);
      noise.stop(start + 0.34);
    } catch (e) {}
  }

  function playBackSound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      /* Temiz, tok ve net iki adımlı "dı - dıp" geri dönüş sesi (E4 -> B3) */
      playTone(audio, 329.63, 0.0, 0.105, "sine", 0.30);
      playTone(audio, 164.81, 0.0, 0.105, "triangle", 0.18, 780);
      playTone(audio, 246.94, 0.095, 0.19, "sine", 0.36);
      playTone(audio, 246.94, 0.095, 0.19, "triangle", 0.20, 760);
    } catch (e) {}
  }

  function playUnmuteSound() {
    try {
      var audio = getAudioOutput();
      if (!audio) return;
      playTone(audio, 440.0, 0.0, 0.09, "sine", 0.20);
    } catch (e) {}
  }



function switchView(name) {
    document.body.classList.toggle("in-arena", name === "arena");
    Object.keys(dom.views).forEach(function (key) {
      var view = dom.views[key];
      var active = key === name;
      view.classList.toggle("is-active", active);
      view.setAttribute("aria-hidden", active ? "false" : "true");
    });
    global.scrollTo(0, 0);
  }

  function renderHeader() {
    var p = state.progress;
    var okCount = p.solvedCharacterIds.length;
    var bowCount = p.completedChapters.length;
    var totalChars = corpus.CHARACTERS.length;

    dom.uiArrows.textContent = okCount + "/" + totalChars;
    dom.uiBows.textContent = bowCount + "/" + corpus.CHAPTERS.length;
    dom.uiArchiveCount.textContent = okCount + "/" + totalChars;
    dom.uiParticipant.textContent = p.participantId;

    if (hasEarnedSancak()) {
      dom.uiSancakBadge.textContent = p.stateName ? "Sancak · " + p.stateName : "Sancak Kazanıldı";
      dom.uiSancakBadge.classList.add("is-earned");
    } else {
      dom.uiSancakBadge.textContent = "Sancak Bekleniyor";
      dom.uiSancakBadge.classList.remove("is-earned");
    }
  }

  function renderAtlas() {
    renderHeader();

    var totalChars = corpus.CHARACTERS.length;
    var okCount = state.progress.solvedCharacterIds.length;
    var bowCount = state.progress.completedChapters.length;
    var pct = Math.round((okCount / totalChars) * 100);

    dom.uiMasteredText.textContent = okCount + " / " + totalChars + " Ok (" + bowCount + " / 4 Yay)";
    dom.uiMasteredFill.style.width = pct + "%";
    dom.uiMasteredBar.setAttribute("aria-valuenow", String(pct));
    dom.uiBestStreak.textContent = String(state.progress.bestStreak);

    if (state.progress.stateName) {
      dom.uiStateName.textContent = state.progress.stateName;
      dom.uiStatePill.hidden = false;
    } else {
      dom.uiStatePill.hidden = true;
    }

    dom.campaignList.innerHTML = "";

    corpus.CHAPTERS.forEach(function (chap, idx) {
      var unlocked = isChapterUnlocked(idx);
      var conquered = state.progress.completedChapters.indexOf(chap.order) !== -1;
      var assignedIds = state.progress.chapterAssignments[idx] || [];
      var solvedInChapter = assignedIds.filter(function (id) {
        return state.progress.solvedCharacterIds.indexOf(id) !== -1;
      }).length;

      var row = el("article", "catalog-row");
      row.setAttribute("role", "listitem");
      row.style.setProperty("--delay", idx * 55 + "ms");

      if (!unlocked) {
        row.classList.add("is-locked");
      } else if (conquered) {
        row.classList.add("is-conquered");
      } else {
        row.classList.add("is-open");
      }

      row.appendChild(el("div", "row-roman", chap.roman));

      var main = el("div", "row-main");
      var metaTop = el("div", "row-meta-top");
      metaTop.appendChild(el("span", "row-circle", "KARIŞIK DESTAN SEÇKİSİ · 5 OK"));

      var stateTag = el("span", "row-state");
      if (conquered) {
        stateTag.textContent = "YAY KAZANILDI";
        stateTag.classList.add("is-done");
      } else if (unlocked) {
        stateTag.textContent = "AÇIK";
        stateTag.classList.add("is-active");
      } else {
        stateTag.textContent = "KİLİTLİ";
      }
      metaTop.appendChild(stateTag);

      main.appendChild(metaTop);
      main.appendChild(el("h2", "row-title", chap.title));
      main.appendChild(
        el(
          "p",
          "row-sub",
          chap.subtitle + " · Açılan Ok: " + solvedInChapter + " / " + QUESTIONS_PER_CHAPTER
        )
      );

      var actions = el("div", "row-actions");
      var btn = el("button", "btn");
      btn.type = "button";

      if (!unlocked) {
        btn.classList.add("btn-outline");
        btn.textContent = "Önceki Yayı Tamamla";
        btn.disabled = true;
      } else if (conquered) {
        btn.classList.add("btn-outline");
        btn.appendChild(document.createTextNode("Tekrar İncele "));
        btn.appendChild(el("span", "row-arrow", "→"));
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          startChapter(idx);
        });
        row.addEventListener("click", function () {
          startChapter(idx);
        });
      } else {
        btn.classList.add("btn-bronze");
        btn.appendChild(document.createTextNode("Bölüme Gir "));
        btn.appendChild(el("span", "row-arrow", "→"));
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          startChapter(idx);
        });
        row.addEventListener("click", function () {
          startChapter(idx);
        });
      }

      actions.appendChild(btn);
      row.appendChild(main);
      row.appendChild(actions);
      dom.campaignList.appendChild(row);
    });

    if (hasEarnedSancak()) {
      var sancakRow = el("article", "catalog-row is-conquered");
      sancakRow.style.setProperty("--delay", "240ms");
      sancakRow.appendChild(el("div", "row-roman", "SANCAK"));

      var sMain = el("div", "row-main");
      var sTop = el("div", "row-meta-top");
      sTop.appendChild(el("span", "row-circle", "4 YAY BİRLEŞTİRİLDİ"));
      sTop.appendChild(el("span", "row-state is-done", "MÜHÜRLÜ"));
      sMain.appendChild(sTop);
      sMain.appendChild(el("h2", "row-title", "Hakanlık Sancağı, Devlet Kurma ve Külliyat"));
      sMain.appendChild(
        el(
          "p",
          "row-sub",
          state.progress.stateName
            ? "Kurulan Devlet: " + state.progress.stateName + " · 20 Kahraman ve 6 Destan Özeti"
            : "Devletinize isim verin ve 20 kahramanın bilgi kartlarını toplu inceleyin."
        )
      );

      var sActions = el("div", "row-actions");
      var sBtn = el("button", "btn btn-bronze");
      sBtn.type = "button";
      sBtn.textContent = "Sancak Ekranını Aç →";
      sBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openSancakView();
      });
      sancakRow.addEventListener("click", openSancakView);
      sActions.appendChild(sBtn);
      sancakRow.appendChild(sMain);
      sancakRow.appendChild(sActions);
      dom.campaignList.appendChild(sancakRow);
    }
  }

  function renderQuoteWithGlossary(quoteText) {
    dom.qQuote.innerHTML = "";
    dom.glossaryBox.hidden = true;

    var regex = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
    var lastIndex = 0;
    var match;

    while ((match = regex.exec(quoteText)) !== null) {
      if (match.index > lastIndex) {
        dom.qQuote.appendChild(document.createTextNode(quoteText.slice(lastIndex, match.index)));
      }
      var term = match[1];
      var def = match[2];
      var termBtn = el("button", "archaic-term", term);
      termBtn.type = "button";
      termBtn.title = "Kavram açıklaması için tıklayın";
      (function (t, d) {
        termBtn.addEventListener("click", function () {
          dom.glossaryTerm.textContent = t;
          dom.glossaryDef.textContent = d;
          dom.glossaryBox.hidden = false;
          if (state.currentGlossaryTerms.indexOf(t) === -1) {
            state.currentGlossaryTerms.push(t);
          }
        });
      })(term, def);
      dom.qQuote.appendChild(termBtn);
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < quoteText.length) {
      dom.qQuote.appendChild(document.createTextNode(quoteText.slice(lastIndex)));
    }
  }

  function setInspectedCard(idx) {
    if (idx !== null && idx !== state.inspectedIndex) {
      state.inspectedCount += 1;
    }
    state.inspectedIndex = idx;
    var cards = dom.choicesGrid.querySelectorAll(".choice-card");
    dom.choicesGrid.classList.toggle("has-inspected", idx !== null);
    cards.forEach(function (card, i) {
      card.classList.toggle("is-inspected", i === idx);
    });
  }

  function startChapter(chapterIdx) {
    var ids = state.progress.chapterAssignments[chapterIdx] || [];
    var chars = ids
      .map(function (id) {
        return characterMap[id];
      })
      .filter(Boolean);

    if (chars.length === 0) {
      return;
    }

    state.activeChapterIndex = chapterIdx;
    state.chapterChars = chars;
    state.questionIndex = 0;
    state.sessionStreak = 0;

    playChapterStartSound();
    switchView("arena");
    renderQuestion();
  }

  function renderQuestion() {
    var chap = corpus.CHAPTERS[state.activeChapterIndex];
    var ch = state.chapterChars[state.questionIndex];
    if (!chap || !ch) {
      return;
    }

    var epic = corpus.EPICS[ch.epicId];

    state.isQuestionLocked = false;
    state.inspectedIndex = null;
    state.inspectedCount = 0;
    state.currentGlossaryTerms = [];
    dom.textStage.classList.remove("has-result");
    dom.feedbackBox.hidden = true;
    closeKnowledgeModal();
    closePhotoLightbox();
    dom.choicesGrid.classList.remove("is-locked", "has-inspected");

    dom.galleryPromptText.textContent = isTouchEnvironment()
      ? "Büyütmek için levhaya dokunun, ardından seçimi onaylayın"
      : "";

    replayAnimation(dom.textStage, "is-entering");

    dom.arenaCampaignTitle.textContent = chap.title;
    dom.arenaStepText.textContent = state.questionIndex + 1 + " / " + state.chapterChars.length;
    dom.arenaStreakText.textContent = String(state.sessionStreak);

    dom.arenaDots.innerHTML = "";
    for (var i = 0; i < state.chapterChars.length; i += 1) {
      var dot = el("span", "step-dot");
      if (i < state.questionIndex) {
        dot.classList.add("is-done");
      } else if (i === state.questionIndex) {
        dot.classList.add("is-current");
      }
      dom.arenaDots.appendChild(dot);
    }

    dom.qCircle.textContent = (epic ? epic.title + " · " + epic.circle : "").toUpperCase();
    dom.qCharName.textContent = ch.name;
    renderQuoteWithGlossary(ch.quote);
    dom.qAttributes.textContent = ch.attributes.join(" · ");
    dom.qCitation.textContent = ch.citation;

    var rawOptions = [
      { key: "T", src: ch.images.T, isTarget: true },
      { key: "D1", src: ch.images.D1, isTarget: false },
      { key: "D2", src: ch.images.D2, isTarget: false },
      { key: "D3", src: ch.images.D3, isTarget: false }
    ];
    state.currentOptions = shuffle(rawOptions);

    dom.choicesGrid.innerHTML = "";
    var imagePromises = [];

    state.currentOptions.forEach(function (opt, idx) {
      var card = el("div", "choice-card");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.style.setProperty("--delay", idx * 45 + "ms");
      card.setAttribute("data-option-index", String(idx));
      card.setAttribute("aria-label", "Levha " + ROMAN_INDEX[idx]);

      var media = el("div", "choice-media");
      var img = el("img", "choice-img");
      img.alt = ch.name + " — Rekonstrüksiyon " + ROMAN_INDEX[idx];

      var loadPromise = new Promise(function (resolve) {
        var settled = false;
        var done = function () {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener(
          "error",
          function () {
            img.src = FALLBACK_SVG;
            done();
          },
          { once: true }
        );
        global.setTimeout(done, 1500);
      });
      imagePromises.push(loadPromise);
      img.src = opt.src;

      media.appendChild(img);
      card.appendChild(media);

      var seal = el("span", "choice-seal", "LEVHA " + ROMAN_INDEX[idx]);
      card.appendChild(seal);

      var touchActions = el("div", "choice-touch-actions");
      var confirmBtn = el("button", "choice-confirm-btn", "Seç →");
      confirmBtn.type = "button";
      confirmBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        handleChoice(idx);
      });

      var dismissBtn = el("button", "choice-dismiss-btn", "Kapat");
      dismissBtn.type = "button";
      dismissBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setInspectedCard(null);
      });

      touchActions.appendChild(confirmBtn);
      touchActions.appendChild(dismissBtn);
      card.appendChild(touchActions);

      card.addEventListener("pointerdown", function (e) {
        if (e && e.pointerType) {
          state.lastPointerType = e.pointerType;
        }
      });

      card.addEventListener("click", function () {
        if (state.isQuestionLocked) {
          return;
        }
        if (isTouchEnvironment() && state.inspectedIndex !== idx) {
          setInspectedCard(idx);
          return;
        }
        handleChoice(idx);
      });

      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleChoice(idx);
        }
      });

      dom.choicesGrid.appendChild(card);
    });

    Promise.all(imagePromises).then(function () {
      state.questionStartMs = global.performance ? global.performance.now() : Date.now();
    });
  }

  function handleChoice(optionIndex) {
    if (state.isQuestionLocked) {
      return;
    }
    var opt = state.currentOptions[optionIndex];
    if (!opt) {
      return;
    }

    state.isQuestionLocked = true;
    setInspectedCard(null);
    dom.choicesGrid.classList.add("is-locked");
    dom.textStage.classList.add("has-result");
    dom.glossaryBox.hidden = true;

    var nowMs = global.performance ? global.performance.now() : Date.now();
    var reactionTimeMs = state.questionStartMs > 0 ? Math.max(50, Math.round(nowMs - state.questionStartMs)) : 0;

    var ch = state.chapterChars[state.questionIndex];
    var epic = corpus.EPICS[ch.epicId];
    var cards = dom.choicesGrid.querySelectorAll(".choice-card");

    if (opt.isTarget) {
      playCorrectSound();
      state.sessionStreak += 1;
      if (state.sessionStreak > state.progress.bestStreak) {
        state.progress.bestStreak = state.sessionStreak;
      }

      if (state.progress.solvedCharacterIds.indexOf(ch.id) === -1) {
        state.progress.solvedCharacterIds.push(ch.id);
      }
      saveProgress();
      renderHeader();
      dom.arenaStreakText.textContent = String(state.sessionStreak);

      telemetry.record({
        sessionId: state.progress.sessionId,
        participantId: state.progress.participantId,
        stateName: state.progress.stateName,
        chapterNo: state.activeChapterIndex + 1,
        questionInChapter: state.questionIndex + 1,
        epicId: ch.epicId,
        characterId: ch.id,
        decision: "CORRECT",
        selectedOptionKey: opt.key,
        distractorType: null,
        reactionTimeMs: reactionTimeMs,
        glossaryLookups: state.currentGlossaryTerms.length,
        glossaryTerms: state.currentGlossaryTerms.join("|"),
        inspectedCount: state.inspectedCount,
        sessionStreak: state.sessionStreak,
        oksEarned: state.progress.solvedCharacterIds.length,
        yaysEarned: state.progress.completedChapters.length
      });

      cards.forEach(function (card, i) {
        card.setAttribute("tabindex", "-1");
        if (i === optionIndex) {
          card.classList.add("is-correct");
          card.querySelector(".choice-seal").textContent = ROMAN_INDEX[i] + " · DOĞRU TASVİR";
        } else {
          card.classList.add("is-dimmed");
        }
      });

      if (state.knowledgeTimer) {
        global.clearTimeout(state.knowledgeTimer);
      }
      state.knowledgeTimer = global.setTimeout(function () {
        openKnowledgeModal(ch, "arena");
      }, 380);
    } else {
      playWrongSound();
      var fb = ch.feedback[opt.key];
      state.sessionStreak = 0;
      dom.arenaStreakText.textContent = "0";

      telemetry.record({
        sessionId: state.progress.sessionId,
        participantId: state.progress.participantId,
        stateName: state.progress.stateName,
        chapterNo: state.activeChapterIndex + 1,
        questionInChapter: state.questionIndex + 1,
        epicId: ch.epicId,
        characterId: ch.id,
        decision: "DISTRACTOR_HIT",
        selectedOptionKey: opt.key,
        distractorType: fb.type,
        reactionTimeMs: reactionTimeMs,
        glossaryLookups: state.currentGlossaryTerms.length,
        glossaryTerms: state.currentGlossaryTerms.join("|"),
        inspectedCount: state.inspectedCount,
        sessionStreak: 0,
        oksEarned: state.progress.solvedCharacterIds.length,
        yaysEarned: state.progress.completedChapters.length
      });

      cards.forEach(function (card, i) {
        card.setAttribute("tabindex", "-1");
        if (i === optionIndex) {
          card.classList.add("is-wrong");
          card.querySelector(".choice-seal").textContent = ROMAN_INDEX[i] + " · SAPMA (" + opt.key + ")";
        } else {
          card.classList.add("is-dimmed");
        }
      });

      dom.feedbackType.textContent = corpus.DISTRACTOR_LABELS[fb.type] || opt.key;
      dom.feedbackMessage.textContent = fb.text;
      dom.feedbackBox.hidden = false;
    }
  }

  function advanceQuestion() {
    if (state.questionIndex < state.chapterChars.length - 1) {
      state.questionIndex += 1;
      renderQuestion();
      return;
    }
    completeChapter();
  }

  function resetChapterToStart() {
    state.questionIndex = 0;
    state.sessionStreak = 0;
    renderQuestion();
  }

  function completeChapter() {
    var chap = corpus.CHAPTERS[state.activeChapterIndex];
    var firstConquest = state.progress.completedChapters.indexOf(chap.order) === -1;

    if (firstConquest) {
      state.progress.completedChapters.push(chap.order);
      saveProgress();
    }

    renderHeader();

    var allDone = hasEarnedSancak();
    dom.transitionCaption.textContent = allDone
      ? "4. YAY TAMAMLANDI · SANCAK AÇILIYOR"
      : chap.roman + " MÜHÜRLENİYOR";

    playVictoryTransition(function () {
      playVictorySound();
      if (allDone) {
        openSancakView();
      } else {
        showChapterVictoryView(chap, firstConquest);
      }
    });
  }

  function playVictoryTransition(onFinished) {
    var overlay = dom.transitionOverlay;
    var video = dom.transitionVideo;
    var completed = false;

    function finish() {
      if (completed) {
        return;
      }
      completed = true;
      video.pause();
      video.onended = null;
      video.onerror = null;
      overlay.hidden = true;
      overlay.setAttribute("aria-hidden", "true");
      onFinished();
    }

    document.getElementById("btn-skip-video").onclick = finish;
    video.onended = finish;
    video.onerror = finish;

    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");

    try {
      video.currentTime = 0;
      video.muted = false;
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          video.muted = true;
          video.play().catch(function () {
            finish();
          });
        });
      }
    } catch (err) {
      console.warn("Geçiş videosu başlatılamadı.", err);
      finish();
    }
  }

  function showChapterVictoryView(chap, firstConquest) {
    dom.victoryTitle.textContent = chap.roman + " Kazanıldı";
    dom.victorySubtitle.textContent = firstConquest
      ? "5 tasviri hatasız çözümleyip 5 Ok topladınız. Bir sonraki bölümün mührü açıldı."
      : "Bölüm tekrar hatasız tamamlandı. Yay nişanınız korunuyor.";

    dom.victoryRelicName.textContent = chap.bowName;
    dom.victoryRelicDesc.textContent = chap.bowDescription;

    var hasNext = state.activeChapterIndex < corpus.CHAPTERS.length - 1;
    dom.btnNextChapter.hidden = !hasNext;
    switchView("victory");
  }

  function renderArchiveContent(chipsContainer, epicsContainer, cardsContainer, activeFilter, onFilterChange, forceUnlockAll) {
    var epicKeys = Object.keys(corpus.EPICS);

    chipsContainer.innerHTML = "";
    var allBtn = el("button", "filter-chip" + (activeFilter === "ALL" ? " is-active" : ""), "Tümü (" + corpus.CHARACTERS.length + ")");
    allBtn.type = "button";
    allBtn.addEventListener("click", function () {
      onFilterChange("ALL");
    });
    chipsContainer.appendChild(allBtn);

    epicKeys.forEach(function (epicId) {
      var ep = corpus.EPICS[epicId];
      var chip = el("button", "filter-chip" + (activeFilter === epicId ? " is-active" : ""), ep.title);
      chip.type = "button";
      chip.addEventListener("click", function () {
        onFilterChange(epicId);
      });
      chipsContainer.appendChild(chip);
    });

    epicsContainer.innerHTML = "";
    epicKeys.forEach(function (epicId) {
      if (activeFilter !== "ALL" && activeFilter !== epicId) {
        return;
      }
      var ep = corpus.EPICS[epicId];
      var eCard = el("article", "epic-archive-card");
      eCard.setAttribute("role", "button");
      eCard.setAttribute("tabindex", "0");
      eCard.appendChild(el("span", "kicker-circle", ep.circle.toUpperCase()));
      eCard.appendChild(el("h3", "", ep.title));
      eCard.appendChild(el("p", "", ep.summary));
      eCard.appendChild(el("span", "archive-card-hint", "Büyük kartta incelemek için tıklayın →"));
      (function (epicObj) {
        eCard.addEventListener("click", function () {
          openEpicModal(epicObj);
        });
        eCard.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openEpicModal(epicObj);
          }
        });
      })(ep);
      epicsContainer.appendChild(eCard);
    });

    cardsContainer.innerHTML = "";
    corpus.CHARACTERS.forEach(function (ch) {
      if (activeFilter !== "ALL" && ch.epicId !== activeFilter) {
        return;
      }
      var unlocked = forceUnlockAll || state.progress.solvedCharacterIds.indexOf(ch.id) !== -1;
      var ep = corpus.EPICS[ch.epicId];

      var card = el("article", "archive-char-card " + (unlocked ? "is-unlocked" : "is-locked"));
      var head = el("div", "archive-char-head");

      if (unlocked) {
        var img = el("img", "archive-char-thumb");
        img.src = ch.images.T;
        img.alt = ch.name;
        head.appendChild(img);
      } else {
        head.appendChild(el("div", "archive-char-placeholder", "KİLİTLİ"));
      }

      var meta = el("div");
      meta.appendChild(el("span", "epic-pill", ep ? ep.title : ""));
      meta.appendChild(el("h3", "archive-char-name", unlocked ? ch.name : "Mühürlü Kahraman"));
      head.appendChild(meta);

      card.appendChild(head);
      card.appendChild(
        el(
          "p",
          "archive-char-text",
          unlocked
            ? ch.roleInfo
            : "Bu kahramanın bilgi kartı, ilgili soruyu doğru eşleştirdiğinizde açılır."
        )
      );

      if (unlocked) {
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.appendChild(el("span", "archive-card-hint", "Detay ve büyük görsel için tıklayın →"));
        (function (characterObj) {
          card.addEventListener("click", function () {
            openKnowledgeModal(characterObj, "archive");
          });
          card.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openKnowledgeModal(characterObj, "archive");
            }
          });
        })(ch);
      }

      cardsContainer.appendChild(card);
    });
  }

  function openKnowledgeModal(ch, mode) {
    if (!ch) {
      return;
    }
    var epic = corpus.EPICS[ch.epicId];
    state.currentModalChar = ch;
    state.modalMode = mode || "arena";

    dom.kcPhotoBtn.hidden = false;
    dom.btnToggleEpicInfo.hidden = false;
    dom.kcImg.src = ch.images.T;
    dom.kcImg.alt = ch.name;
    dom.kcEpicTag.textContent = epic ? epic.title : "";
    dom.kcTitle.textContent = ch.name;
    dom.kcText.textContent = ch.roleInfo || "";

    if (epic) {
      dom.kcEpicHeading.textContent = epic.title + " — Destanın Konusu";
      dom.kcEpicSummary.textContent = epic.summary;
    }

    dom.kcEpicPanel.hidden = true;
    dom.btnToggleEpicInfo.textContent = "Destan ile İlgili Bilgi Al";

    if (state.modalMode === "arena") {
      var isLast = state.questionIndex === state.chapterChars.length - 1;
      dom.kcStatusBadge.textContent = "DOĞRU EŞLEŞTİRME · +1 OK KAZANILDI";
      dom.btnCloseKnowledge.hidden = true;
      dom.btnNextQuestion.hidden = false;
      dom.btnNextQuestion.textContent = isLast ? "Bölümü Mühürle ve Yay Kazan →" : "Sonraki Tasvir →";
    } else {
      dom.kcStatusBadge.textContent = "KAHRAMAN BİLGİ KARTI";
      dom.btnCloseKnowledge.hidden = false;
      dom.btnNextQuestion.hidden = true;
    }

    dom.knowledgeModal.hidden = false;
    dom.knowledgeModal.setAttribute("aria-hidden", "false");
  }

  function openEpicModal(ep) {
    if (!ep) {
      return;
    }
    state.currentModalChar = null;
    state.modalMode = "archive";

    dom.kcStatusBadge.textContent = "DESTAN ÖZETİ";
    dom.kcEpicTag.textContent = ep.circle || "";
    dom.kcPhotoBtn.hidden = true;
    dom.kcTitle.textContent = ep.title;
    dom.kcText.textContent = ep.summary || "";
    dom.kcEpicPanel.hidden = true;
    dom.btnToggleEpicInfo.hidden = true;
    dom.btnCloseKnowledge.hidden = false;
    dom.btnNextQuestion.hidden = true;

    dom.knowledgeModal.hidden = false;
    dom.knowledgeModal.setAttribute("aria-hidden", "false");
  }

  function closeKnowledgeModal() {
    if (state.knowledgeTimer) {
      global.clearTimeout(state.knowledgeTimer);
      state.knowledgeTimer = null;
    }
    if (dom.knowledgeModal) {
      dom.knowledgeModal.hidden = true;
      dom.knowledgeModal.setAttribute("aria-hidden", "true");
    }
  }

  function openPhotoLightbox(src, caption) {
    if (!src) {
      return;
    }
    dom.lightboxImg.src = src;
    dom.lightboxImg.alt = caption || "";
    dom.lightboxCaption.textContent = caption || "";
    dom.photoLightbox.hidden = false;
    dom.photoLightbox.setAttribute("aria-hidden", "false");
  }

  function closePhotoLightbox() {
    if (dom.photoLightbox) {
      dom.photoLightbox.hidden = true;
      dom.photoLightbox.setAttribute("aria-hidden", "true");
    }
  }

  function openSancakView() {
    dom.inputStateName.value = state.progress.stateName || "";
    if (state.progress.stateName) {
      dom.stateSavedMsg.textContent = "Mühürlenen Devlet: " + state.progress.stateName;
      dom.stateSavedMsg.hidden = false;
    } else {
      dom.stateSavedMsg.hidden = true;
    }

    renderSancakArchive();
    switchView("sancak");
  }

  function renderSancakArchive() {
    renderArchiveContent(
      dom.sancakEpicChips,
      dom.sancakEpicsGrid,
      dom.sancakCardsGrid,
      state.sancakFilter,
      function (nextFilter) {
        state.sancakFilter = nextFilter;
        renderSancakArchive();
      },
      true
    );
  }

  function openArchiveView() {
    var solvedCount = state.progress.solvedCharacterIds.length;
    var sancakEarned = hasEarnedSancak();
    dom.archiveSubtitle.textContent = sancakEarned
      ? "Tüm destanları mühürlediniz! 20 kahramanın bilgi kartı ve 6 destan özeti tam erişime açık."
      : "Şu ana kadar " + solvedCount + " / " + corpus.CHARACTERS.length + " kahraman kartı açtınız. Çözdüğünüz tüm kahraman ve destan bilgilerini buradan inceleyebilirsiniz.";
    dom.btnArchiveSancak.hidden = !sancakEarned;

    renderArchiveGrid();
    switchView("archive");
  }

  function renderArchiveGrid() {
    renderArchiveContent(
      dom.archiveEpicChips,
      dom.archiveEpicsGrid,
      dom.archiveCardsGrid,
      state.archiveFilter,
      function (nextFilter) {
        state.archiveFilter = nextFilter;
        renderArchiveGrid();
      },
      hasEarnedSancak()
    );
  }

  function openSessionModal() {
    dom.inputParticipant.value = state.progress.participantId === "Misafir" ? "" : state.progress.participantId;
    dom.chkResetProgress.checked = false;
    dom.sessionModal.hidden = false;
    dom.sessionModal.setAttribute("aria-hidden", "false");
    dom.inputParticipant.focus();
  }

  function closeSessionModal() {
    dom.sessionModal.hidden = true;
    dom.sessionModal.setAttribute("aria-hidden", "true");
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    dom.btnSoundToggle.setAttribute("aria-pressed", state.soundEnabled ? "true" : "false");
    dom.iconSoundOn.hidden = !state.soundEnabled;
    dom.iconSoundOff.hidden = state.soundEnabled;
    if (state.soundEnabled) {
      playUnmuteSound();
    }
  }


  function bindEvents() {
    document.addEventListener("pointerdown", function () {
      if (state.soundEnabled) {
        getAudioOutput();
      }
    }, { once: true });

    document.getElementById("btn-back-atlas").addEventListener("click", playBackSound);

    document.getElementById("btn-home").addEventListener("click", function () {
      switchView("atlas");
      renderAtlas();
    });

    document.getElementById("btn-back-atlas").addEventListener("click", function () {
      switchView("atlas");
      renderAtlas();
    });

    document.getElementById("btn-victory-atlas").addEventListener("click", function () {
      switchView("atlas");
      renderAtlas();
    });

    document.getElementById("btn-victory-archive").addEventListener("click", openArchiveView);
    dom.btnNextChapter.addEventListener("click", function () {
      var nextIdx = state.activeChapterIndex + 1;
      if (nextIdx < corpus.CHAPTERS.length) {
        startChapter(nextIdx);
      }
    });

    document.getElementById("btn-archive").addEventListener("click", openArchiveView);
    document.getElementById("btn-archive-back").addEventListener("click", function () {
      switchView("atlas");
      renderAtlas();
    });
    dom.btnArchiveSancak.addEventListener("click", openSancakView);

    document.getElementById("btn-sancak-atlas").addEventListener("click", function () {
      switchView("atlas");
      renderAtlas();
    });

    dom.stateForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = dom.inputStateName.value.trim();
      if (!val) {
        return;
      }
      state.progress.stateName = val;
      saveProgress();
      telemetry.updateParticipantStateName(state.progress.participantId, state.progress.sessionId, val);
      renderHeader();
      playCorrectSound();
      dom.stateSavedMsg.textContent = "Devletiniz mühürlendi: " + val;
      dom.stateSavedMsg.hidden = false;
    });

    dom.btnToggleEpicInfo.addEventListener("click", function () {
      var willShow = dom.kcEpicPanel.hidden;
      dom.kcEpicPanel.hidden = !willShow;
      dom.btnToggleEpicInfo.textContent = willShow ? "Destan Bilgisini Gizle" : "Destan ile İlgili Bilgi Al";
    });

    dom.btnSoundToggle.addEventListener("click", toggleSound);

    document.getElementById("btn-session").addEventListener("click", openSessionModal);
    document.getElementById("btn-close-session").addEventListener("click", closeSessionModal);
    document.getElementById("session-backdrop").addEventListener("click", closeSessionModal);

    dom.sessionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = dom.inputParticipant.value.trim() || "Misafir";
      if (dom.chkResetProgress.checked) {
        state.progress = defaultProgress(code);
      } else {
        state.progress.participantId = code;
      }
      saveProgress();
      closeSessionModal();
      switchView("atlas");
      renderAtlas();
    });

    document.getElementById("btn-close-glossary").addEventListener("click", function () {
      dom.glossaryBox.hidden = true;
    });

    document.getElementById("btn-reset-campaign").addEventListener("click", resetChapterToStart);
    dom.btnNextQuestion.addEventListener("click", function () {
      closeKnowledgeModal();
      advanceQuestion();
    });

    dom.btnCloseKnowledge.addEventListener("click", closeKnowledgeModal);
    dom.knowledgeBackdrop.addEventListener("click", function () {
      if (state.modalMode === "archive") {
        closeKnowledgeModal();
      }
    });

    dom.kcPhotoBtn.addEventListener("click", function () {
      if (state.currentModalChar) {
        openPhotoLightbox(state.currentModalChar.images.T, state.currentModalChar.name);
      }
    });

    dom.btnCloseLightbox.addEventListener("click", closePhotoLightbox);
    dom.lightboxBackdrop.addEventListener("click", closePhotoLightbox);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!dom.photoLightbox.hidden) {
          closePhotoLightbox();
          return;
        }
        if (!dom.knowledgeModal.hidden && state.modalMode === "archive") {
          closeKnowledgeModal();
          return;
        }
        if (!dom.sessionModal.hidden) {
          closeSessionModal();
        }
        return;
      }

      if (!dom.views.arena.classList.contains("is-active") || !dom.transitionOverlay.hidden) {
        return;
      }

      if (!state.isQuestionLocked && ["1", "2", "3", "4"].indexOf(e.key) !== -1) {
        handleChoice(Number(e.key) - 1);
      } else if (e.key === "Enter" && !dom.knowledgeModal.hidden && dom.photoLightbox.hidden) {
        closeKnowledgeModal();
        advanceQuestion();
      } else if (e.key === "Enter" && !dom.feedbackBox.hidden) {
        resetChapterToStart();
      }
    });
  }

  function createPrng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildIrregularPoints(count, minDist, rand) {
    var pts = [];
    var minDistSq = minDist * minDist;
    var attempts = 0;

    while (pts.length < count && attempts < 600) {
      attempts += 1;
      var cx = rand();
      var cy = rand();
      var ok = true;

      for (var i = 0; i < pts.length; i += 1) {
        var dx = cx - pts[i].x;
        if (dx > 0.5) dx -= 1;
        else if (dx < -0.5) dx += 1;
        var dy = cy - pts[i].y;
        if (dy > 0.5) dy -= 1;
        else if (dy < -0.5) dy += 1;
        if (dx * dx + dy * dy < minDistSq) {
          ok = false;
          break;
        }
      }

      if (ok || attempts > 520) {
        pts.push({
          x: cx,
          y: cy,
          tilt: (rand() - 0.5) * 2
        });
      }
    }
    return pts;
  }

  function sampleIrregularVoronoi(u, v, scale, points) {
    var d1 = 999;
    var d2 = 999;
    var tilt = 0;

    for (var i = 0; i < points.length; i += 1) {
      var p = points[i];
      var dx = u - p.x;
      if (dx > 0.5) dx -= 1;
      else if (dx < -0.5) dx += 1;
      var dy = v - p.y;
      if (dy > 0.5) dy -= 1;
      else if (dy < -0.5) dy += 1;

      var distSq = dx * dx + dy * dy;
      if (distSq < d1) {
        d2 = d1;
        d1 = distSq;
        tilt = p.tilt;
      } else if (distSq < d2) {
        d2 = distSq;
      }
    }

    return { edgeDist: (Math.sqrt(d2) - Math.sqrt(d1)) * scale, tilt: tilt };
  }

  function applyCrumpledPaperTexture() {
    try {
      var size = 320;
      var canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext("2d");
      if (!ctx) {
        return;
      }

      var rand = createPrng(9173521);
      var macroPts = buildIrregularPoints(14, 0.13, rand);
      var minorPts = buildIrregularPoints(34, 0.065, rand);

      var imgData = ctx.createImageData(size, size);
      var data = imgData.data;
      var twoPi = Math.PI * 2;

      for (var y = 0; y < size; y += 1) {
        var v = y / size;
        for (var x = 0; x < size; x += 1) {
          var u = x / size;

          var wu = u + 0.016 * Math.sin(twoPi * v + 0.7) + 0.01 * Math.cos(twoPi * (u * 2 + v) + 1.9);
          var wv = v + 0.016 * Math.sin(twoPi * u + 2.1) + 0.01 * Math.cos(twoPi * (v * 2 - u) + 1.2);
          wu = ((wu % 1) + 1) % 1;
          wv = ((wv % 1) + 1) % 1;

          var macro = sampleIrregularVoronoi(wu, wv, 4.0, macroPts);
          var minor = sampleIrregularVoronoi(wu, wv, 7.2, minorPts);

          var macroCrease = Math.exp(-macro.edgeDist * 32) * 0.62 - Math.exp(-macro.edgeDist * 13) * 0.28;
          var minorCrease = Math.exp(-minor.edgeDist * 40) * 0.36 - Math.exp(-minor.edgeDist * 15) * 0.18;
          var grain = (rand() - 0.5) * 0.16;

          var delta = macro.tilt * 0.28 + minor.tilt * 0.15 + macroCrease + minorCrease + grain;
          var idx = (y * size + x) * 4;

          if (delta >= 0) {
            data[idx] = 255;
            data[idx + 1] = 252;
            data[idx + 2] = 244;
            data[idx + 3] = Math.min(135, Math.round(delta * 135));
          } else {
            data[idx] = 74;
            data[idx + 1] = 56;
            data[idx + 2] = 32;
            data[idx + 3] = Math.min(96, Math.round(-delta * 105));
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      var dataUrl = canvas.toDataURL("image/png");
      document.body.style.backgroundImage = 'url("' + dataUrl + '")';
    } catch (err) {
      console.warn("Prosedürel kâğıt dokusu oluşturulamadı, SVG yedeği aktif.", err);
    }
  }

  function init() {
    applyCrumpledPaperTexture();
    bindEvents();
    renderAtlas();
  }

  init();
})(window);
