(function (global) {
  "use strict";

  var STORAGE_KEY = "destan_telemetry_v2";
  var memoryLogs = [];

  function loadLogs() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn("TelemetryService: localStorage okunamadı, bellek içi moda geçildi.", err);
      return memoryLogs.slice();
    }
  }

  function saveLogs(logs) {
    memoryLogs = logs.slice();
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch (err) {
      console.warn("TelemetryService: localStorage yazılamadı, veri yalnızca bellekte tutuluyor.", err);
    }
  }

  function getEpicTitle(epicId) {
    var corpus = global.DESTAN_CORPUS;
    if (corpus && corpus.EPICS && corpus.EPICS[epicId]) {
      return corpus.EPICS[epicId].title;
    }
    return epicId;
  }

  function getCharacterName(characterId) {
    var corpus = global.DESTAN_CORPUS;
    if (corpus && Array.isArray(corpus.CHARACTERS)) {
      for (var i = 0; i < corpus.CHARACTERS.length; i += 1) {
        if (corpus.CHARACTERS[i].id === characterId) {
          return corpus.CHARACTERS[i].name;
        }
      }
    }
    return characterId;
  }

  function median(numbers) {
    if (!numbers.length) {
      return 0;
    }
    var sorted = numbers.slice().sort(function (a, b) {
      return a - b;
    });
    var mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 !== 0) {
      return sorted[mid];
    }
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function csvCell(value) {
    var str = value === null || value === undefined ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    return '"' + str.replace(/"/g, '""') + '"';
  }

  var TelemetryService = {
    countAttemptsFor: function (participantId, sessionId, characterId) {
      var logs = loadLogs();
      var count = 0;
      logs.forEach(function (log) {
        if (
          log.participantId === participantId &&
          log.sessionId === sessionId &&
          log.characterId === characterId
        ) {
          count += 1;
        }
      });
      return count;
    },

    record: function (entry) {
      var logs = loadLogs();
      var participantId = entry.participantId || "Misafir";
      var sessionId = entry.sessionId || "default";
      var priorAttempts = 0;

      logs.forEach(function (l) {
        if (
          l.participantId === participantId &&
          l.sessionId === sessionId &&
          l.characterId === entry.characterId
        ) {
          priorAttempts += 1;
        }
      });

      var attemptNo = priorAttempts + 1;
      var item = {
        timestamp: new Date().toISOString(),
        sessionId: sessionId,
        participantId: participantId,
        stateName: entry.stateName || "",
        chapterNo: Number(entry.chapterNo) || 0,
        questionInChapter: Number(entry.questionInChapter) || 0,
        epicId: entry.epicId,
        characterId: entry.characterId,
        attemptNo: attemptNo,
        isFirstAttempt: attemptNo === 1,
        decision: entry.decision,
        selectedOptionKey: entry.selectedOptionKey || "",
        distractorType: entry.distractorType || null,
        reactionTimeMs: Math.max(0, Math.round(Number(entry.reactionTimeMs) || 0)),
        glossaryLookups: Number(entry.glossaryLookups) || 0,
        glossaryTerms: entry.glossaryTerms || "",
        inspectedCount: Number(entry.inspectedCount) || 0,
        sessionStreak: Number(entry.sessionStreak) || 0,
        oksEarned: Number(entry.oksEarned) || 0,
        yaysEarned: Number(entry.yaysEarned) || 0
      };

      logs.push(item);
      saveLogs(logs);
      return item;
    },

    updateParticipantStateName: function (participantId, sessionId, stateName) {
      var logs = loadLogs();
      var updated = false;
      logs.forEach(function (log) {
        if (log.participantId === participantId && log.sessionId === sessionId) {
          log.stateName = stateName;
          updated = true;
        }
      });
      if (updated) {
        saveLogs(logs);
      }
    },

    getAll: function () {
      return loadLogs();
    },

    rapor: function () {
      var logs = loadLogs();
      if (logs.length === 0) {
        console.log("Telemetri kaydı bulunamadı.");
        return [];
      }

      var grouped = {};
      var firstLogs = [];
      var allTimes = [];
      var firstTimes = [];
      var totalCorrect = 0;
      var firstCorrect = 0;
      var totalGlossary = 0;

      logs.forEach(function (log) {
        if (!grouped[log.epicId]) {
          grouped[log.epicId] = {
            epicId: log.epicId,
            attempts: 0,
            correct: 0,
            firstAttempts: 0,
            firstCorrect: 0,
            times: [],
            firstTimes: []
          };
        }
        var g = grouped[log.epicId];
        g.attempts += 1;
        g.times.push(log.reactionTimeMs);
        allTimes.push(log.reactionTimeMs);
        totalGlossary += log.glossaryLookups || 0;

        if (log.decision === "CORRECT") {
          g.correct += 1;
          totalCorrect += 1;
        }
        if (log.isFirstAttempt) {
          g.firstAttempts += 1;
          g.firstTimes.push(log.reactionTimeMs);
          firstLogs.push(log);
          firstTimes.push(log.reactionTimeMs);
          if (log.decision === "CORRECT") {
            g.firstCorrect += 1;
            firstCorrect += 1;
          }
        }
      });

      var summaryRows = Object.keys(grouped).map(function (epicId) {
        var g = grouped[epicId];
        var sumAll = g.times.reduce(function (a, b) { return a + b; }, 0);
        var avgSec = Number((sumAll / g.times.length / 1000).toFixed(2));
        var medFirstSec = g.firstTimes.length
          ? Number((median(g.firstTimes) / 1000).toFixed(2))
          : avgSec;

        return {
          Destan: getEpicTitle(epicId),
          ToplamDeneme: g.attempts,
          IlkDenemeSayisi: g.firstAttempts,
          IlkDenemeDogruluk: g.firstAttempts ? "%" + Math.round((g.firstCorrect / g.firstAttempts) * 100) : "-",
          GenelDogruluk: "%" + Math.round((g.correct / g.attempts) * 100),
          OrtSureSn: avgSec,
          IlkDenemeMedyanSn: medFirstSec
        };
      });

      console.table(summaryRows);

      var firstAvgSec = firstTimes.length
        ? firstTimes.reduce(function (a, b) { return a + b; }, 0) / firstTimes.length / 1000
        : 0;
      var firstMedSec = firstTimes.length ? median(firstTimes) / 1000 : 0;
      var overallAcc = Math.round((totalCorrect / logs.length) * 100);
      var firstAcc = firstLogs.length ? Math.round((firstCorrect / firstLogs.length) * 100) : 0;
      var indexLabel =
        firstMedSec < 3.0
          ? "Otomatikleşmiş Kavrama (< 3.0 sn)"
          : firstMedSec <= 6.0
          ? "Analitik Çözümleme (3.0 - 6.0 sn)"
          : "Bilişsel Zorlanma (> 6.0 sn)";

      console.log(
        "İlk Deneme Doğruluğu: %" + firstAcc + " (" + firstCorrect + "/" + firstLogs.length + ")" +
        " | Genel Doğruluk: %" + overallAcc + " (" + totalCorrect + "/" + logs.length + ")"
      );
      console.log(
        "İlk Deneme Ort.: " + firstAvgSec.toFixed(2) + " sn" +
        " | İlk Deneme Medyan: " + firstMedSec.toFixed(2) + " sn" +
        " | Sözlük Tıklaması: " + totalGlossary
      );
      console.log("Bilişsel İndeks (İlk Deneme Medyanına Göre): " + indexLabel);
      return summaryRows;
    },

    katilimci: function () {
      var logs = loadLogs();
      if (logs.length === 0) {
        console.log("Telemetri kaydı bulunamadı.");
        return [];
      }

      var byParticipant = {};
      logs.forEach(function (log) {
        var key = log.participantId || "Misafir";
        if (!byParticipant[key]) {
          byParticipant[key] = {
            participantId: key,
            stateName: log.stateName || "-",
            attempts: 0,
            correct: 0,
            firstAttempts: 0,
            firstCorrect: 0,
            firstTimes: [],
            glossaryLookups: 0,
            maxOks: 0,
            maxYays: 0
          };
        }
        var p = byParticipant[key];
        if (log.stateName) {
          p.stateName = log.stateName;
        }
        p.attempts += 1;
        p.glossaryLookups += log.glossaryLookups || 0;
        p.maxOks = Math.max(p.maxOks, log.oksEarned || 0);
        p.maxYays = Math.max(p.maxYays, log.yaysEarned || 0);
        if (log.decision === "CORRECT") {
          p.correct += 1;
        }
        if (log.isFirstAttempt) {
          p.firstAttempts += 1;
          p.firstTimes.push(log.reactionTimeMs);
          if (log.decision === "CORRECT") {
            p.firstCorrect += 1;
          }
        }
      });

      var rows = Object.keys(byParticipant).map(function (k) {
        var p = byParticipant[k];
        return {
          Katilimci: p.participantId,
          Ok: p.maxOks + "/20",
          Yay: p.maxYays + "/4",
          KurulanDevlet: p.stateName || "-",
          IlkDenemeDogruluk: p.firstAttempts ? "%" + Math.round((p.firstCorrect / p.firstAttempts) * 100) : "-",
          GenelDogruluk: "%" + Math.round((p.correct / p.attempts) * 100),
          MedyanSureSn: p.firstTimes.length ? Number((median(p.firstTimes) / 1000).toFixed(2)) : 0,
          SozlukBakma: p.glossaryLookups
        };
      });

      console.table(rows);
      return rows;
    },

    hata: function () {
      var logs = loadLogs();
      var errors = logs.filter(function (l) {
        return l.decision === "DISTRACTOR_HIT";
      });

      if (errors.length === 0) {
        console.log("Kayıtlı sapma hatası bulunmuyor.");
        return {};
      }

      var counts = { ANATOMICAL: 0, EQUIPMENT: 0, COSMIC: 0 };
      var byChar = {};

      errors.forEach(function (err) {
        if (err.distractorType && Object.prototype.hasOwnProperty.call(counts, err.distractorType)) {
          counts[err.distractorType] += 1;
        }
        byChar[err.characterId] = (byChar[err.characterId] || 0) + 1;
      });

      var labels = {
        ANATOMICAL: "Anatomik Sapma (D1)",
        EQUIPMENT: "Arkaik Donanım / Mekân Sapması (D2)",
        COSMIC: "Kozmik / Mitolojik Nitelik Sapması (D3)"
      };

      var rows = Object.keys(counts)
        .map(function (key) {
          return {
            Kod: key,
            Kategori: labels[key],
            HataSayisi: counts[key],
            Oran: "%" + Math.round((counts[key] / errors.length) * 100)
          };
        })
        .sort(function (a, b) {
          return b.HataSayisi - a.HataSayisi;
        });

      console.table(rows);

      var topChars = Object.keys(byChar)
        .map(function (cid) {
          return { Kahraman: getCharacterName(cid), HataSayisi: byChar[cid] };
        })
        .sort(function (a, b) { return b.HataSayisi - a.HataSayisi; })
        .slice(0, 5);

      console.log("En Çok Yanlış Yapılan İlk 5 Karakter:");
      console.table(topChars);

      return { kategoriler: rows, zorKarakterler: topChars };
    },

    csv: function () {
      var logs = loadLogs();
      if (logs.length === 0) {
        console.log("İndirilecek telemetri verisi yok.");
        return false;
      }

      var headers = [
        "timestamp",
        "sessionId",
        "participantId",
        "stateName",
        "chapterNo",
        "questionInChapter",
        "epicId",
        "characterId",
        "attemptNo",
        "isFirstAttempt",
        "decision",
        "selectedOptionKey",
        "distractorType",
        "reactionTimeMs",
        "glossaryLookups",
        "glossaryTerms",
        "inspectedCount",
        "sessionStreak",
        "oksEarned",
        "yaysEarned"
      ];

      var rows = [headers.join(",")];
      logs.forEach(function (log) {
        rows.push(
          [
            csvCell(log.timestamp),
            csvCell(log.sessionId),
            csvCell(log.participantId),
            csvCell(log.stateName || ""),
            csvCell(log.chapterNo),
            csvCell(log.questionInChapter),
            csvCell(log.epicId),
            csvCell(log.characterId),
            csvCell(log.attemptNo),
            csvCell(log.isFirstAttempt ? 1 : 0),
            csvCell(log.decision),
            csvCell(log.selectedOptionKey),
            csvCell(log.distractorType || ""),
            csvCell(log.reactionTimeMs),
            csvCell(log.glossaryLookups || 0),
            csvCell(log.glossaryTerms || ""),
            csvCell(log.inspectedCount || 0),
            csvCell(log.sessionStreak),
            csvCell(log.oksEarned),
            csvCell(log.yaysEarned)
          ].join(",")
        );
      });

      var csvContent = "\uFEFF" + rows.join("\r\n");
      var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      var stamp = new Date().toISOString().slice(0, 10);

      link.setAttribute("href", url);
      link.setAttribute("download", "destan_telemetri_" + stamp + ".csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      console.log(logs.length + " kayıt SPSS/Excel uyumlu CSV olarak indirildi.");
      return true;
    },

    sifirla: function () {
      saveLogs([]);
      console.log("Telemetri logları sıfırlandı.");
      return true;
    }
  };

  global.TelemetryService = TelemetryService;
  global.t = TelemetryService;
  global.rapor = function () { return TelemetryService.rapor(); };
  global.katilimci = function () { return TelemetryService.katilimci(); };
  global.hata = function () { return TelemetryService.hata(); };
  global.csv = function () { return TelemetryService.csv(); };
  global.sifirla = function () { return TelemetryService.sifirla(); };
})(window);