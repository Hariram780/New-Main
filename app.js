// Echo Knowledge Workspace frontend.
// Supports Emails, Messages, Docs, PDFs, Images, and Notes.
(function () {
  "use strict";

  var STORAGE_KEY = "echo-workspace-v2";
  var THEME_KEY = "echo-theme";
  var HISTORY_KEY = "echo-history";

  var STOP = new Set([
    "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with",
    "from", "by", "at", "is", "are", "was", "were", "be", "been", "being",
    "it", "its", "this", "that", "these", "those", "as", "if", "do", "does",
    "did", "not", "no", "nor", "we", "they", "them", "their", "our", "you",
    "your", "i", "me", "my", "he", "she", "his", "her", "after", "before",
    "when", "what", "why", "how", "who", "which", "whom", "can", "could",
    "should", "would", "about", "into", "over", "under", "than", "then",
    "so", "but", "has", "have", "had", "will", "just", "only", "also",
    "more", "most", "other", "another", "any", "all", "there", "here",
    "out", "up", "down", "off", "again", "once", "very", "too", "each",
    "per", "via", "within", "without", "because", "while", "during",
    "where", "inside", "outside", "ask", "asks", "asked", "asking",
    "said", "say", "made", "make", "new", "such", "some", "own", "same",
    "reported", "reporting", "show", "give", "find",
    "into", "onto", "across", "every", "instead", "rather", "whether",
    "between", "through", "until", "note", "notes", "wrote", "write"
  ]);

  var IRREGULAR = {
    woke: "wake",
    waking: "wake",
    lost: "lose",
    loses: "lose",
    kept: "keep",
    keeps: "keep"
  };

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  var SAMPLE_DIAGRAM_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">' +
    '<rect width="640" height="300" fill="#f5efe3"/>' +
    '<rect x="24" y="24" width="592" height="252" rx="14" fill="#fcfaf5" stroke="#c4b7a2" stroke-width="2"/>' +
    '<text x="46" y="60" font-family="Georgia,serif" font-size="20" font-weight="bold" fill="#1f4438">Field Probe Wiring &amp; Wake-Up Sequence</text>' +
    '<rect x="48" y="96" width="150" height="86" rx="10" fill="#e9f0ec" stroke="#1f4438" stroke-width="2"/>' +
    '<text x="123" y="132" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1f4438">Field Probe</text>' +
    '<text x="123" y="154" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5a5046">Pin 1-4 · 4m Sleep</text>' +
    '<line x1="198" y1="139" x2="264" y2="139" stroke="#8c3f16" stroke-width="3"/>' +
    '<polygon points="264,133 276,139 264,145" fill="#8c3f16"/>' +
    '<rect x="276" y="96" width="150" height="86" rx="10" fill="#f9efe7" stroke="#8c3f16" stroke-width="2"/>' +
    '<text x="351" y="132" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#8c3f16">Token Refresh</text>' +
    '<text x="351" y="154" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5a5046">Window: 3 · 800ms</text>' +
    '<line x1="426" y1="139" x2="478" y2="139" stroke="#1f4438" stroke-width="3"/>' +
    '<polygon points="478,133 490,139 478,145" fill="#1f4438"/>' +
    '<rect x="490" y="96" width="104" height="86" rx="10" fill="#e9f0ec" stroke="#1f4438" stroke-width="2"/>' +
    '<text x="542" y="132" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1f4438">Gateway</text>' +
    '<text x="542" y="154" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5a5046">D-19 Build</text>' +
    '<text x="48" y="232" font-family="sans-serif" font-size="13" fill="#5a5046">Calibration check: verify ground shield on Pin 4 before field dispatch.</text>' +
    '</svg>'
  );

  var SEED = [
    {
      id: "seed-2026-03-18-silt-fix",
      sourceType: "Note",
      title: "Silt wake-up fix recorded",
      project: "Silt",
      kind: "Project update",
      date: "2026-03-18",
      added: false,
      pinned: false,
      seq: 1,
      tags: ["silt", "wake", "token", "fix"],
      body: "The Silt fix is in the gateway build labeled D-19. The failure is that the radio wakes, packets arrive out of order, the session token is stale, and the gateway drops the sample. The fix refreshes the session token before sleep, keeps a sequence window of three, and waits 800 milliseconds."
    },
    {
      id: "seed-2026-06-14-calibration-doc",
      sourceType: "Doc",
      title: "Silt & Gleam Radio Calibration Spec v2.4",
      project: "Engineering",
      kind: "Doc",
      date: "2026-06-14",
      added: false,
      pinned: false,
      seq: 2,
      fileName: "calibration-spec-v2.4.md",
      fileSize: 18420,
      mimeType: "text/markdown",
      tags: ["calibration", "spec", "radio", "sequence"],
      body: "Calibration Spec v2.4 covers baseline sensor drift and radio wake-up timing. Every handheld spectrometer must complete a two-point calibration check and keep a sequence window of three packets during wake transitions."
    },
    {
      id: "seed-2026-08-22-wiring-image",
      sourceType: "Image",
      title: "Field Probe Wiring & Pinout Diagram",
      project: "Hardware",
      kind: "Image",
      date: "2026-08-22",
      added: false,
      pinned: true,
      seq: 3,
      fileName: "probe-wiring-diagram.svg",
      fileSize: 4120,
      mimeType: "image/svg+xml",
      mediaDataUrl: SAMPLE_DIAGRAM_SVG,
      tags: ["wiring", "diagram", "pinout", "calibration", "image"],
      body: "Annotated field wiring diagram showing the 4-pin probe harness, token refresh handshake, 800ms wait window, and ground shield verification on Pin 4 before calibration."
    },
    {
      id: "seed-2026-10-03-budget-pdf",
      sourceType: "PDF",
      title: "Q4 Firmware Budget & Field Hardware Breakdown",
      project: "Finance",
      kind: "PDF",
      date: "2026-10-03",
      added: false,
      pinned: false,
      seq: 4,
      fileName: "q4-firmware-budget.pdf",
      fileSize: 428190,
      mimeType: "application/pdf",
      tags: ["budget", "q4", "firmware", "pdf", "hardware"],
      body: "Q4 Firmware Budget allocates $42,500 for Gleam gateway firmware testing, $18,000 for replacement field calibration rigs, and $9,400 for November field trial logistics."
    },
    {
      id: "seed-2026-10-19-invoice-email",
      sourceType: "Email",
      title: "Vendor Invoice #INV-4092 for Gleam calibration rigs",
      project: "Finance",
      kind: "Email",
      date: "2026-10-19",
      added: false,
      pinned: false,
      seq: 5,
      sender: "billing@nordicsensors.io",
      recipient: "ops@quellovar.io",
      fileName: "inv-4092.eml",
      tags: ["invoice", "budget", "gleam", "calibration"],
      body: "Hi Ops team, attached is invoice #INV-4092 totaling $18,000 for six Gleam calibration rigs under the Q4 firmware budget. Net-30 payment terms apply upon delivery inspection."
    },
    {
      id: "seed-2026-11-05-budget-email",
      sourceType: "Email",
      title: "Re: Q4 Firmware & Gateway Budget Approval",
      project: "Finance",
      kind: "Email",
      date: "2026-11-05",
      added: false,
      pinned: true,
      seq: 6,
      sender: "mira@quellovar.io",
      recipient: "engineering@quellovar.io",
      tags: ["budget", "q4", "firmware", "approval"],
      body: "Approved the Q4 firmware budget PDF breakdown. Please prioritize the Gleam session token refresh patch and settle the Nordic Sensors invoice before the November trial."
    },
    {
      id: "seed-2026-11-18-wiring-msg",
      sourceType: "Message",
      title: "Calibration rig wiring check before field dispatch",
      project: "Hardware",
      kind: "Message",
      date: "2026-11-18",
      added: false,
      pinned: false,
      seq: 7,
      sender: "@asha",
      channel: "#hardware",
      tags: ["wiring", "calibration", "diagram"],
      body: "Posted the updated field wiring diagram image in the workspace. Double-check Pin 4 shield continuity against the calibration spec before packing the kits."
    },
    {
      id: "seed-2026-11-20-gleam-bug",
      sourceType: "Note",
      title: "Gleam session drops when the probe wakes",
      project: "Gleam",
      kind: "Bug report",
      date: "2026-11-20",
      added: false,
      pinned: false,
      seq: 8,
      tags: ["gleam", "probe", "wake", "bug"],
      body: "Current issue on Gleam. After the probe sleeps, it wakes and the first packets arrive out of order. The gateway marks the session token as stale and drops the survey samples. Joss Harven filed this from the November field trial."
    },
    {
      id: "seed-2026-11-21-debrief-msg",
      sourceType: "Message",
      title: "Session token drop reproduced on Gleam probe",
      project: "Gleam",
      kind: "Message",
      date: "2026-11-21",
      added: false,
      pinned: false,
      seq: 9,
      sender: "@joss",
      channel: "#field-ops",
      tags: ["gleam", "probe", "session", "wake"],
      body: "Confirmed on unit #7: Gleam loses the first two samples whenever the probe wakes after a four-minute idle sleep. Looks identical to the stale session token drop we logged yesterday."
    }
  ];

  function stem(word) {
    if (IRREGULAR[word]) return IRREGULAR[word];
    var w = word;
    if (w.length > 5 && w.endsWith("ing")) {
      w = undouble(w.slice(0, -3));
    } else if (w.length > 4 && w.endsWith("ed")) {
      w = undouble(w.slice(0, -2));
    } else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) {
      w = w.slice(0, -1);
    }
    return w;
  }

  function undouble(word) {
    if (word.length > 3 && word[word.length - 1] === word[word.length - 2] && "aeiou".indexOf(word[word.length - 1]) === -1) {
      return word.slice(0, -1);
    }
    return word;
  }

  function wordKey(raw) {
    var lower = String(raw).toLowerCase();
    if (STOP.has(lower)) return null;
    var word = stem(lower);
    if (STOP.has(word)) return null;
    if (word.length < 3 && !/^\d{2,}$/.test(word)) return null;
    return word;
  }

  function contentTokens(text) {
    var found = [];
    var seen = new Set();
    var matches = String(text).toLowerCase().match(/[a-z0-9]+/g) || [];
    for (var i = 0; i < matches.length; i += 1) {
      var key = wordKey(matches[i]);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      found.push(key);
    }
    return found;
  }

  function sourceTypeOf(item) {
    return item.sourceType || "Note";
  }

  function noteBlob(note) {
    return [
      note.title,
      note.project,
      sourceTypeOf(note),
      note.kind,
      note.sender || "",
      note.recipient || "",
      note.channel || "",
      note.fileName || "",
      Array.isArray(note.tags) ? note.tags.join(" ") : "",
      note.body
    ].join(" ");
  }

  function recordsFix(note) {
    return /\bfix\b/i.test(note.title + " " + note.body);
  }

  function rankNotes(text, noteList, excludeId, scopeType) {
    var tokens = contentTokens(text);
    var min = tokens.length <= 1 ? 1 : 2;
    var scored = [];
    for (var i = 0; i < noteList.length; i += 1) {
      var note = noteList[i];
      if (excludeId && note.id === excludeId) continue;
      if (scopeType && scopeType !== "all" && sourceTypeOf(note) !== scopeType) continue;
      var have = new Set(contentTokens(noteBlob(note)));
      var shared = [];
      for (var t = 0; t < tokens.length; t += 1) {
        if (have.has(tokens[t])) shared.push(tokens[t]);
      }
      if (shared.length >= min) scored.push({ note: note, shared: shared });
    }
    scored.sort(function (a, b) {
      if (b.shared.length !== a.shared.length) return b.shared.length - a.shared.length;
      var titleGap = titleHits(b, tokens) - titleHits(a, tokens);
      if (titleGap) return titleGap;
      if (a.note.date !== b.note.date) return a.note.date < b.note.date ? 1 : -1;
      return seqOf(b.note) - seqOf(a.note);
    });
    if (!scored.length) return { tokens: tokens, top: null, forgotten: [] };
    var top = scored[0];
    var forgotten = scored.slice(1).filter(function (item) {
      return item.note.date < top.note.date;
    });
    forgotten.sort(function (a, b) {
      if (b.shared.length !== a.shared.length) return b.shared.length - a.shared.length;
      var fixGap = (recordsFix(b.note) ? 1 : 0) - (recordsFix(a.note) ? 1 : 0);
      if (fixGap) return fixGap;
      if (a.note.date !== b.note.date) return a.note.date < b.note.date ? -1 : 1;
      return seqOf(a.note) - seqOf(b.note);
    });
    return { tokens: tokens, top: top, forgotten: forgotten };
  }

  function titleHits(item, tokens) {
    var have = new Set(contentTokens(item.note.title));
    var count = 0;
    for (var i = 0; i < tokens.length; i += 1) {
      if (have.has(tokens[i])) count += 1;
    }
    return count;
  }

  function seqOf(note) {
    return typeof note.seq === "number" && isFinite(note.seq) ? note.seq : 0;
  }

  function excerptSentences(note, queryTokens) {
    var wanted = new Set(queryTokens);
    var sentences = note.body.split(/(?<=[.!?])\s+/).map(function (part) {
      return part.trim();
    }).filter(Boolean);
    var ranked = sentences.map(function (text, index) {
      var score = contentTokens(text).filter(function (token) {
        return wanted.has(token);
      }).length;
      return { text: text, index: index, score: score };
    }).filter(function (item) {
      return item.score > 0;
    });
    if (!ranked.length) return [note.body || note.title];
    ranked.sort(function (a, b) {
      return b.score - a.score || a.index - b.index;
    });
    return ranked.slice(0, 2).sort(function (a, b) {
      return a.index - b.index;
    }).map(function (item) {
      return item.text;
    });
  }

  function wordList(words) {
    if (words.length === 1) return words[0];
    if (words.length === 2) return words[0] + " and " + words[1];
    return words.slice(0, -1).join(", ") + ", and " + words[words.length - 1];
  }

  function whyItMatters(item, top) {
    var shown = item.shared.slice(0, 4);
    var listed = wordList(shown);
    var shares = item.shared.length === 1
      ? "Shares the keyword " + listed
      : (item.shared.length > shown.length
        ? "Shares keywords including " + listed
        : "Shares the keywords " + listed);
    var st = sourceTypeOf(item.note);
    var where = "an earlier " + st + " in " + item.note.project;
    var tail = "which may hold context missing from the top match";
    if (item.note.kind === "Decision") {
      tail = "containing a recorded decision relevant to this topic";
    } else if (recordsFix(item.note)) {
      tail = "recording a previous fix that may apply here";
    } else if (st === "Email") {
      tail = "with earlier email correspondence on this topic";
    } else if (st === "PDF" || st === "Doc") {
      tail = "with supporting documentation on this subject";
    } else if (st === "Image") {
      tail = "with a visual reference related to this query";
    }
    return shares + "; " + where + ", " + tail + ".";
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!match) return String(iso || "");
    var month = MONTHS[Number(match[2]) - 1];
    if (!month) return String(iso);
    return Number(match[3]) + " " + month + " " + match[1];
  }

  function formatBytes(bytes) {
    if (!bytes || typeof bytes !== "number") return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function todayISO() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function cloneNotes(list) {
    return list.map(function (note) {
      return sanitizeNote(note);
    });
  }

  function isNote(note) {
    return !!note
      && typeof note.id === "string"
      && note.id.length > 0
      && typeof note.title === "string"
      && typeof note.project === "string"
      && typeof note.body === "string"
      && typeof note.date === "string"
      && /^\d{4}-\d{2}-\d{2}$/.test(note.date)
      && typeof note.added === "boolean";
  }

  var persistOk = true;
  var backendReady = false;
  var backendOnline = null;
  var backendChangeVersion = 0;
  var backendWriteQueue = Promise.resolve();

  function readStore(key) {
    try {
      return localStorage.getItem(key || STORAGE_KEY);
    } catch (err) {
      if (!key || key === STORAGE_KEY) persistOk = false;
      return null;
    }
  }

  function writeStore(list) {
    backendChangeVersion += 1;
    try {
      var serializable = list.map(function (item) {
        var copy = sanitizeNote(item);
        delete copy.runtimeUrl;
        return copy;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
      persistOk = true;
      if (backendReady) queueBackendSave(serializable);
      return true;
    } catch (err) {
      // If storage quota is exceeded by large attached files, retry stripping oversized mediaDataUrl
      try {
        var slim = list.map(function (item) {
          var copy = sanitizeNote(item);
          delete copy.runtimeUrl;
          if (copy.mediaDataUrl && copy.mediaDataUrl.length > 180000) {
            delete copy.mediaDataUrl;
          }
          return copy;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
        persistOk = true;
        if (backendReady) queueBackendSave(slim);
        return true;
      } catch (err2) {
        persistOk = false;
        return false;
      }
    }
  }

  function queueBackendSave(items) {
    var snapshot = JSON.stringify(items);
    backendWriteQueue = backendWriteQueue.then(function () {
      return fetch("/api/items", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: snapshot
      }).then(function (response) {
        if (!response.ok) throw new Error("Backend save failed.");
        backendOnline = true;
        showStorageWarning();
      });
    }).catch(function () {
      backendOnline = false;
      showStorageWarning();
    });
  }

  function connectBackend() {
    var startingVersion = backendChangeVersion;
    fetch("/api/items").then(function (response) {
      if (!response.ok) throw new Error("Backend unavailable.");
      return response.json();
    }).then(function (remoteItems) {
      if (!Array.isArray(remoteItems)) throw new Error("Invalid backend response.");
      backendOnline = true;
      backendReady = true;
      if (backendChangeVersion !== startingVersion) {
        queueBackendSave(notes);
      } else if (remoteItems.length) {
        notes = remoteItems.filter(isNote).map(sanitizeNote).filter(function (note) {
          return note.title && note.project && (note.body || note.fileName);
        });
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
          persistOk = true;
        } catch (err) {
          persistOk = false;
        }
        fillProjects();
        renderStats();
        renderLibrary();
      } else {
        queueBackendSave(notes);
      }
      showStorageWarning();
    }).catch(function () {
      backendOnline = false;
      showStorageWarning();
    });
  }

  function writeKey(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function sanitizeNote(note) {
    var st = note.sourceType || "Note";
    var tags = Array.isArray(note.tags)
      ? note.tags.map(function (t) { return String(t).trim(); }).filter(Boolean)
      : [];
    var out = {
      id: note.id,
      sourceType: st,
      title: String(note.title || "").trim(),
      project: String(note.project || "").trim(),
      kind: String(note.kind || st).trim(),
      body: String(note.body || "").trim(),
      date: note.date,
      added: !!note.added,
      pinned: !!note.pinned,
      seq: seqOf(note),
      tags: tags
    };
    if (note.sender) out.sender = String(note.sender).trim();
    if (note.recipient) out.recipient = String(note.recipient).trim();
    if (note.channel) out.channel = String(note.channel).trim();
    if (note.fileName) out.fileName = String(note.fileName).trim();
    if (typeof note.fileSize === "number" && isFinite(note.fileSize)) out.fileSize = note.fileSize;
    if (note.mimeType) out.mimeType = String(note.mimeType).trim();
    if (note.mediaDataUrl) out.mediaDataUrl = note.mediaDataUrl;
    if (note.runtimeUrl) out.runtimeUrl = note.runtimeUrl;
    return out;
  }

  function loadNotes() {
    var raw = readStore(STORAGE_KEY);
    if (!persistOk) return cloneNotes(SEED);
    if (!raw) {
      var fresh = cloneNotes(SEED);
      writeStore(fresh);
      return fresh;
    }
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("not a list");
      var clean = parsed.filter(isNote).map(sanitizeNote).filter(function (note) {
        return note.title && note.project && (note.body || note.fileName);
      });
      if (!clean.length) throw new Error("empty");
      return clean;
    } catch (err) {
      var seed = cloneNotes(SEED);
      writeStore(seed);
      return seed;
    }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    SEED: SEED,
    stem: stem,
    contentTokens: contentTokens,
    rankNotes: rankNotes,
    whyItMatters: whyItMatters,
    excerptSentences: excerptSentences,
    formatDate: formatDate
  };

  try {
    if (typeof module !== "undefined" && module.exports) {
      module.exports = api;
    }
  } catch (err) {
    // Ignore host module object
  }

  if (typeof window === "undefined" || !window.document) return;

  var notes = [];
  var pendingDeleteId = null;
  var resetArmed = false;
  var viewMode = "grid";
  var filterPinnedOnly = false;
  var filterAddedOnly = false;
  var filterSourceType = "";
  var askScope = "all";
  var captureType = "Email";
  var pendingAttachment = null;
  var currentTopAnswer = null;
  var currentModalNoteId = null;
  var recentHistory = [];
  var aiChatHistory = [];
  var aiChatAttachment = null;

  var questionInput;
  var clearQuestionBtn;
  var answerBody;
  var answerActions;
  var copyAnswerBtn;
  var openAnswerBtn;
  var forgottenBody;
  var forgottenCount;
  var libraryList;
  var libraryCount;
  var libraryStatus;
  var filterInput;
  var filterProject;
  var sortOrder;
  var filterPinnedBtn;
  var filterAddedBtn;
  var clearFiltersBtn;
  var formError;
  var saveStatus;
  var resetButton;
  var resetCancel;
  var resetHelp;
  var storageWarning;
  var projectList;
  var themeToggle;
  var themeLabel;
  var titleInput;
  var titleLabel;
  var bodyInput;
  var bodyLabel;
  var bodyCounter;
  var liveOverlapHint;
  var emailFields;
  var messageFields;
  var noteKindWrap;
  var tagsWrap;
  var senderInput;
  var recipientInput;
  var msgSenderInput;
  var msgChannelInput;
  var tagsInput;
  var dropZone;
  var captureFileInput;
  var attachmentPreview;
  var recentWrap;
  var recentQueries;
  var viewGridBtn;
  var viewTimelineBtn;
  var modalEl;
  var modalMeta;
  var modalTitle;
  var modalSubmeta;
  var modalMedia;
  var modalDownloadBtn;
  var modalBodyText;
  var modalRelatedList;
  var modalPinBtn;
  var modalEditToggle;
  var modalView;
  var modalEditForm;
  var editTitle;
  var editProject;
  var editTags;
  var editBody;
  var editError;
  var toastRegion;

  function init() {
    notes = loadNotes();
    recentHistory = loadHistory();
    applySavedTheme();

    questionInput = document.getElementById("question");
    clearQuestionBtn = document.getElementById("clear-question");
    answerBody = document.getElementById("answer-body");
    answerActions = document.getElementById("answer-actions");
    copyAnswerBtn = document.getElementById("copy-answer");
    openAnswerBtn = document.getElementById("open-answer-note");
    forgottenBody = document.getElementById("forgotten-body");
    forgottenCount = document.getElementById("forgotten-count");
    libraryList = document.getElementById("library-list");
    libraryCount = document.getElementById("library-count");
    libraryStatus = document.getElementById("library-status");
    filterInput = document.getElementById("filter");
    filterProject = document.getElementById("filter-project");
    sortOrder = document.getElementById("sort-order");
    filterPinnedBtn = document.getElementById("filter-pinned");
    filterAddedBtn = document.getElementById("filter-added");
    clearFiltersBtn = document.getElementById("clear-filters");
    formError = document.getElementById("form-error");
    saveStatus = document.getElementById("save-status");
    resetButton = document.getElementById("reset-library");
    resetCancel = document.getElementById("reset-cancel");
    resetHelp = document.getElementById("reset-help");
    storageWarning = document.getElementById("storage-warning");
    projectList = document.getElementById("projects");
    themeToggle = document.getElementById("theme-toggle");
    themeLabel = document.getElementById("theme-label");
    titleInput = document.getElementById("note-title");
    titleLabel = document.getElementById("title-label");
    bodyInput = document.getElementById("note-body");
    bodyLabel = document.getElementById("body-label");
    bodyCounter = document.getElementById("body-counter");
    liveOverlapHint = document.getElementById("live-overlap-hint");
    emailFields = document.getElementById("email-fields");
    messageFields = document.getElementById("message-fields");
    noteKindWrap = document.getElementById("note-kind-wrap");
    tagsWrap = document.getElementById("tags-wrap");
    senderInput = document.getElementById("note-sender");
    recipientInput = document.getElementById("note-recipient");
    msgSenderInput = document.getElementById("msg-sender");
    msgChannelInput = document.getElementById("msg-channel");
    tagsInput = document.getElementById("note-tags");
    dropZone = document.getElementById("drop-zone");
    captureFileInput = document.getElementById("capture-file");
    attachmentPreview = document.getElementById("attachment-preview");
    recentWrap = document.getElementById("recent-wrap");
    recentQueries = document.getElementById("recent-queries");
    viewGridBtn = document.getElementById("view-grid");
    viewTimelineBtn = document.getElementById("view-timeline");
    modalEl = document.getElementById("note-modal");
    modalMeta = document.getElementById("modal-meta");
    modalTitle = document.getElementById("modal-title");
    modalSubmeta = document.getElementById("modal-submeta");
    modalMedia = document.getElementById("modal-media");
    modalDownloadBtn = document.getElementById("modal-download");
    modalBodyText = document.getElementById("modal-body-text");
    modalRelatedList = document.getElementById("modal-related-list");
    modalPinBtn = document.getElementById("modal-pin");
    modalEditToggle = document.getElementById("modal-edit-toggle");
    modalView = document.getElementById("modal-view");
    modalEditForm = document.getElementById("modal-edit-form");
    editTitle = document.getElementById("edit-title");
    editProject = document.getElementById("edit-project");
    editTags = document.getElementById("edit-tags");
    editBody = document.getElementById("edit-body");
    editError = document.getElementById("edit-error");
    toastRegion = document.getElementById("toast-region");

    document.getElementById("ai-chat-form").addEventListener("submit", onAiChatSubmit);
    document.getElementById("new-ai-chat").addEventListener("click", clearAiChat);
    document.getElementById("ai-chat-attach").addEventListener("click", function () {
      document.getElementById("ai-chat-file").click();
    });
    document.getElementById("ai-chat-file").addEventListener("change", onAiChatFileSelect);
    document.getElementById("ai-chat-remove-file").addEventListener("click", clearAiChatAttachment);

    document.getElementById("ask-form").addEventListener("submit", function (event) {
      event.preventDefault();
      submitQueryAttachments();
    });
    initQueryAttachments();
    questionInput.addEventListener("input", updateClearQuestion);
    clearQuestionBtn.addEventListener("click", function () {
      questionInput.value = "";
      updateClearQuestion();
      questionInput.focus();
    });

    var scopePills = document.querySelectorAll(".scope-pill");
    for (var s = 0; s < scopePills.length; s += 1) {
      scopePills[s].addEventListener("click", onScopeClick);
    }

    var sourceTabs = document.querySelectorAll(".source-tab");
    for (var st = 0; st < sourceTabs.length; st += 1) {
      sourceTabs[st].addEventListener("click", function (event) {
        setCaptureType(event.currentTarget.getAttribute("data-type"));
      });
    }

    var typePills = document.querySelectorAll(".type-pill");
    for (var tp = 0; tp < typePills.length; tp += 1) {
      typePills[tp].addEventListener("click", onTypeFilterClick);
    }

    dropZone.addEventListener("click", function () { captureFileInput.click(); });
    dropZone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        captureFileInput.click();
      }
    });
    dropZone.addEventListener("dragover", function (event) {
      event.preventDefault();
      dropZone.classList.add("is-dragover");
    });
    dropZone.addEventListener("dragleave", function () {
      dropZone.classList.remove("is-dragover");
    });
    dropZone.addEventListener("drop", function (event) {
      event.preventDefault();
      dropZone.classList.remove("is-dragover");
      if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
        handleCapturedFile(event.dataTransfer.files[0]);
      }
    });
    captureFileInput.addEventListener("change", function (event) {
      if (event.target.files && event.target.files[0]) {
        handleCapturedFile(event.target.files[0]);
      }
      event.target.value = "";
    });

    document.getElementById("add-form").addEventListener("submit", onSave);
    titleInput.addEventListener("input", updateDraftSignals);
    bodyInput.addEventListener("input", updateDraftSignals);

    var examples = document.querySelectorAll(".example");
    for (var i = 0; i < examples.length; i += 1) {
      examples[i].addEventListener("click", onExample);
    }

    document.getElementById("clear-history").addEventListener("click", function () {
      recentHistory = [];
      writeKey(HISTORY_KEY, JSON.stringify(recentHistory));
      renderHistory();
      showToast("Search history cleared.");
    });

    copyAnswerBtn.addEventListener("click", onCopyAnswer);
    openAnswerBtn.addEventListener("click", function () {
      if (currentTopAnswer) openNoteModal(currentTopAnswer.note.id);
    });

    themeToggle.addEventListener("click", toggleTheme);

    filterInput.addEventListener("input", onFilterChange);
    filterProject.addEventListener("change", onFilterChange);
    sortOrder.addEventListener("change", renderLibrary);
    filterPinnedBtn.addEventListener("click", function () {
      filterPinnedOnly = !filterPinnedOnly;
      filterPinnedBtn.setAttribute("aria-pressed", String(filterPinnedOnly));
      onFilterChange();
    });
    filterAddedBtn.addEventListener("click", function () {
      filterAddedOnly = !filterAddedOnly;
      filterAddedBtn.setAttribute("aria-pressed", String(filterAddedOnly));
      onFilterChange();
    });
    clearFiltersBtn.addEventListener("click", clearAllFilters);

    viewGridBtn.addEventListener("click", function () { setViewMode("grid"); });
    viewTimelineBtn.addEventListener("click", function () { setViewMode("timeline"); });

    document.getElementById("export-json").addEventListener("click", exportJSON);
    document.getElementById("export-md").addEventListener("click", exportMarkdown);
    document.getElementById("import-file").addEventListener("change", onImportJSON);

    libraryList.addEventListener("click", onLibraryClick);
    resetButton.addEventListener("click", onReset);
    resetCancel.addEventListener("click", function () {
      resetArmed = false;
      updateResetUi();
    });

    modalEl.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-close-modal")) closeNoteModal();
    });
    document.getElementById("modal-close").addEventListener("click", closeNoteModal);
    modalPinBtn.addEventListener("click", function () {
      if (currentModalNoteId) togglePin(currentModalNoteId);
    });
    modalEditToggle.addEventListener("click", enterModalEdit);
    modalDownloadBtn.addEventListener("click", onDownloadModalFile);
    document.getElementById("edit-cancel").addEventListener("click", exitModalEdit);
    modalEditForm.addEventListener("submit", onSaveModalEdit);

    document.addEventListener("keydown", onGlobalKeyDown);

    setCaptureType("Email");
    showStorageWarning();
    updateClearQuestion();
    updateDraftSignals();
    fillProjects();
    renderStats();
    renderHistory();
    renderLibrary();
    connectBackend();
  }

  function applySavedTheme() {
    var saved = readStore(THEME_KEY);
    var isDark = saved === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    var btn = document.getElementById("theme-toggle");
    var label = document.getElementById("theme-label");
    if (btn && label) {
      btn.setAttribute("aria-pressed", String(isDark));
      label.textContent = isDark ? "Light mode" : "Dark mode";
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute("data-theme") === "dark";
    var next = current ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    writeKey(THEME_KEY, next);
    themeToggle.setAttribute("aria-pressed", String(next === "dark"));
    themeLabel.textContent = next === "dark" ? "Light mode" : "Dark mode";
  }

  function onGlobalKeyDown(event) {
    if (event.key === "Escape" && !modalEl.classList.contains("is-hidden")) {
      closeNoteModal();
      return;
    }
    var tag = document.activeElement ? document.activeElement.tagName : "";
    if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
      event.preventDefault();
      questionInput.focus();
    }
  }

  function showToast(message) {
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastRegion.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2600);
  }

  function renderAiChat() {
    var container = document.getElementById("ai-chat-messages");
    container.replaceChildren();
    if (!aiChatHistory.length) {
      var hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = "Start a conversation with Echo AI.";
      container.appendChild(hint);
      return;
    }
    aiChatHistory.forEach(function (message, index) {
      var bubble = document.createElement("article");
      bubble.className = "ai-chat-message " + (message.role === "user" ? "is-user" : "is-assistant");
      var speaker = document.createElement("strong");
      speaker.className = "ai-chat-speaker";
      speaker.textContent = message.role === "user" ? "You" : "Echo AI";
      var content = document.createElement("p");
      content.textContent = message.content;
      bubble.append(speaker, content);
      if (message.role === "assistant") {
        var previousMessage = aiChatHistory[index - 1];
        var question = previousMessage && previousMessage.role === "user" ? previousMessage.content : "";
        var pdfButton = document.createElement("button");
        pdfButton.type = "button";
        pdfButton.className = "btn-ghost btn-sm ai-chat-pdf-action";
        pdfButton.textContent = "Save as PDF";
        pdfButton.addEventListener("click", function () {
          printAiReply(question, message.content);
        });
        bubble.appendChild(pdfButton);
      }
      container.appendChild(bubble);
    });
    container.scrollTop = container.scrollHeight;
  }

  function escapeHtml(text) {
    return String(text || "").replace(/[&<>\"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[character];
    });
  }

  function printAiReply(question, answer) {
    var printWindow = window.open("", "_blank");
    if (!printWindow) {
      document.getElementById("ai-chat-status").textContent = "Allow pop-ups for this site, then choose Save as PDF again.";
      return;
    }
    var attachmentMatch = /\[Attached file: ([^\]]+)\]/.exec(question || "");
    var cleanQuestion = String(question || "").replace(/\s*\[Attached file: [^\]]+\]/, "").trim();
    var attachmentLine = attachmentMatch
      ? "<p class=\"attachment\"><strong>Attached file:</strong> " + escapeHtml(attachmentMatch[1]) + "</p>"
      : "";
    var html = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Echo AI answer</title>"
      + "<style>@page{size:A4;margin:20mm}*{box-sizing:border-box}body{font:12pt/1.6 Arial,'Nirmala UI',sans-serif;color:#1f1a15;max-width:760px;margin:0 auto}h1{font-size:22pt;color:#1f4438;margin:0 0 4px}h2{font-size:13pt;color:#1f4438;margin:24px 0 6px}.date{color:#5a5046;font-size:10pt;margin:0 0 20px}.answer,.question{white-space:pre-wrap;overflow-wrap:anywhere}.attachment{font-size:10pt;color:#5a5046}footer{border-top:1px solid #d9cfbe;margin-top:30px;padding-top:10px;color:#5a5046;font-size:9pt}@media print{body{max-width:none}}</style></head><body>"
      + "<h1>Echo AI Answer</h1><p class=\"date\">Created " + escapeHtml(new Date().toLocaleString()) + "</p>"
      + "<h2>Your question</h2><div class=\"question\">" + escapeHtml(cleanQuestion || "(No question recorded)") + "</div>"
      + attachmentLine + "<h2>AI response</h2><div class=\"answer\">" + escapeHtml(answer) + "</div>"
      + "<footer>Generated by Echo AI Chat</footer></body></html>";
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(function () {
      printWindow.focus();
      printWindow.print();
    }, 300);
    document.getElementById("ai-chat-status").textContent = "In the print window, choose Save as PDF.";
  }

  function clearAiChat() {
    aiChatHistory = [];
    clearAiChatAttachment();
    document.getElementById("ai-chat-status").textContent = "";
    renderAiChat();
  }

  function clearAiChatAttachment() {
    aiChatAttachment = null;
    var fileInput = document.getElementById("ai-chat-file");
    var fileName = document.getElementById("ai-chat-attachment-name");
    var removeButton = document.getElementById("ai-chat-remove-file");
    fileInput.value = "";
    fileName.textContent = "";
    fileName.classList.add("is-hidden");
    removeButton.classList.add("is-hidden");
  }

  function onAiChatFileSelect(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    var isImage = ["image/png", "image/jpeg", "image/webp"].indexOf(file.type) !== -1;
    if (!isPdf && !isImage) {
      document.getElementById("ai-chat-status").textContent = "Choose a PDF, PNG, JPG, or WebP image.";
      event.target.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      document.getElementById("ai-chat-status").textContent = "Keep the PDF or image under 8 MB.";
      event.target.value = "";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || "");
      var base64 = dataUrl.indexOf(",") === -1 ? "" : dataUrl.slice(dataUrl.indexOf(",") + 1);
      if (!base64 || (!isPdf && !dataUrl.startsWith("data:image/"))) {
        document.getElementById("ai-chat-status").textContent = "Could not read that file. Try another one.";
        return;
      }
      aiChatAttachment = {
        name: file.name.slice(0, 200),
        isPdf: isPdf,
        dataUrl: isPdf ? "data:application/pdf;base64," + base64 : dataUrl
      };
      var fileName = document.getElementById("ai-chat-attachment-name");
      fileName.textContent = "Attached: " + aiChatAttachment.name + " (kept for this chat)";
      fileName.classList.remove("is-hidden");
      document.getElementById("ai-chat-remove-file").classList.remove("is-hidden");
      document.getElementById("ai-chat-status").textContent = "";
    };
    reader.onerror = function () {
      document.getElementById("ai-chat-status").textContent = "Could not read that file. Try another one.";
    };
    reader.readAsDataURL(file);
  }

  function onAiChatSubmit(event) {
    event.preventDefault();
    var input = document.getElementById("ai-chat-input");
    var sendButton = document.getElementById("ai-chat-send");
    var status = document.getElementById("ai-chat-status");
    var message = input.value.trim();
    if (!message || sendButton.disabled) return;

    var attachment = aiChatAttachment;
    var historyText = message + (attachment ? " [Attached file: " + attachment.name + "]" : "");
    aiChatHistory.push({ role: "user", content: historyText });
    if (aiChatHistory.length > 20) aiChatHistory = aiChatHistory.slice(-20);
    input.value = "";
    renderAiChat();
    sendButton.disabled = true;
    status.textContent = "Echo AI is thinking...";

    var requestHistory = aiChatHistory.slice(0, -1);
    var currentContent = [{ type: "text", text: message }];
    if (attachment && attachment.isPdf) {
      currentContent.push({ type: "file", file: { file_data: attachment.dataUrl, filename: attachment.name } });
    } else if (attachment) {
      currentContent.push({ type: "image_url", image_url: { url: attachment.dataUrl, detail: "auto" } });
    }
    requestHistory.push({ role: "user", content: currentContent });

    fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: requestHistory })
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || "Could not get a reply.");
        return data;
      });
    }).then(function (data) {
      aiChatHistory.push({ role: "assistant", content: data.reply });
      if (aiChatHistory.length > 20) aiChatHistory = aiChatHistory.slice(-20);
      renderAiChat();
      status.textContent = "";
    }).catch(function (error) {
      status.textContent = error.message || "Could not reach Echo AI. Try again.";
    }).finally(function () {
      sendButton.disabled = false;
      input.focus();
    });
  }

  function showStorageWarning() {
    if (backendOnline === false) {
      storageWarning.classList.remove("is-hidden");
      storageWarning.textContent = "Backend offline. Changes are saved in this browser until the server is available.";
      return;
    }
    if (persistOk) {
      storageWarning.classList.add("is-hidden");
      storageWarning.textContent = "";
      return;
    }
    storageWarning.classList.remove("is-hidden");
    storageWarning.textContent = "Browser storage quota reached or disabled. Very large files will remain available for this session.";
  }

  function onScopeClick(event) {
    var scope = event.currentTarget.getAttribute("data-scope");
    askScope = scope || "all";
    var pills = document.querySelectorAll(".scope-pill");
    for (var i = 0; i < pills.length; i += 1) {
      var active = pills[i].getAttribute("data-scope") === askScope;
      pills[i].classList.toggle("is-active", active);
      pills[i].setAttribute("aria-pressed", String(active));
    }
    if (questionInput.value.trim()) {
      ask(questionInput.value);
    }
  }

  function setCaptureType(type) {
    captureType = type;
    var tabs = document.querySelectorAll(".source-tab");
    for (var i = 0; i < tabs.length; i += 1) {
      var active = tabs[i].getAttribute("data-type") === type;
      tabs[i].classList.toggle("is-active", active);
      tabs[i].setAttribute("aria-selected", String(active));
    }

    emailFields.classList.toggle("is-hidden", type !== "Email");
    messageFields.classList.toggle("is-hidden", type !== "Message");
    noteKindWrap.classList.toggle("is-hidden", type !== "Note");
    tagsWrap.classList.toggle("is-hidden", type === "Note");

    if (type === "Email") {
      titleLabel.textContent = "Email Subject";
      titleInput.placeholder = "e.g. Re: Q4 vendor invoice approval";
      bodyLabel.textContent = "Email body";
      bodyInput.placeholder = "Paste email content or upload an .eml file above...";
    } else if (type === "Message") {
      titleLabel.textContent = "Message Summary / Topic";
      titleInput.placeholder = "e.g. Hardware calibration check";
      bodyLabel.textContent = "Message text";
      bodyInput.placeholder = "Paste chat or Slack/Teams message...";
    } else if (type === "Doc") {
      titleLabel.textContent = "Document Title";
      titleInput.placeholder = "e.g. Architecture spec v2";
      bodyLabel.textContent = "Document text or summary";
      bodyInput.placeholder = "Drop a .txt, .md, .csv, or .doc/.docx file above, or paste text...";
    } else if (type === "PDF") {
      titleLabel.textContent = "PDF Title";
      titleInput.placeholder = "e.g. Q4 Firmware Budget PDF";
      bodyLabel.textContent = "Extracted text / key notes";
      bodyInput.placeholder = "Drop a .pdf above and add summary keywords so Echo can match it...";
    } else if (type === "Image") {
      titleLabel.textContent = "Image Title";
      titleInput.placeholder = "e.g. Field Probe Wiring Diagram";
      bodyLabel.textContent = "Caption / visual description";
      bodyInput.placeholder = "Drop an image above and describe what it shows for search...";
    } else {
      titleLabel.textContent = "Note Title";
      titleInput.placeholder = "Short descriptive title";
      bodyLabel.textContent = "Note body";
      bodyInput.placeholder = "What was said, decided, or found...";
    }
  }

  function handleCapturedFile(file) {
    var name = file.name || "attachment";
    var lower = name.toLowerCase();
    var mime = file.type || "";
    var runtimeUrl = URL.createObjectURL(file);

    var detectedType = "Doc";
    if (mime.indexOf("image/") === 0 || /\.(png|jpe?g|webp|gif|svg)$/i.test(lower)) {
      detectedType = "Image";
    } else if (mime === "application/pdf" || /\.pdf$/i.test(lower)) {
      detectedType = "PDF";
    } else if (/\.eml$/i.test(lower)) {
      detectedType = "Email";
    }

    setCaptureType(detectedType);
    if (!titleInput.value.trim()) {
      titleInput.value = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    }

    pendingAttachment = {
      fileName: name,
      fileSize: file.size,
      mimeType: mime || (detectedType === "PDF" ? "application/pdf" : "application/octet-stream"),
      runtimeUrl: runtimeUrl,
      mediaDataUrl: null
    };

    if (detectedType === "Image") {
      var imgReader = new FileReader();
      imgReader.onload = function () {
        resizeImageIfNeeded(String(imgReader.result || ""), mime, function (dataUrl) {
          if (pendingAttachment) {
            pendingAttachment.mediaDataUrl = dataUrl;
            renderAttachmentPreview();
          }
        });
      };
      imgReader.readAsDataURL(file);
    } else if (detectedType === "PDF") {
      if (file.size <= 1400000) {
        var pdfReader = new FileReader();
        pdfReader.onload = function () {
          if (pendingAttachment) {
            pendingAttachment.mediaDataUrl = String(pdfReader.result || "");
            renderAttachmentPreview();
          }
        };
        pdfReader.readAsDataURL(file);
      } else {
        renderAttachmentPreview();
      }
      if (!bodyInput.value.trim()) {
        bodyInput.value = "Attached PDF file: " + name + " (" + formatBytes(file.size) + ").";
        updateDraftSignals();
      }
    } else if (/\.(txt|md|csv|json|eml|html|htm|xml|log)$/i.test(lower) || mime.indexOf("text/") === 0) {
      var textReader = new FileReader();
      textReader.onload = function () {
        var rawText = String(textReader.result || "").slice(0, 3900).trim();
        if (detectedType === "Email") {
          parseEmlHeaders(rawText);
        } else if (rawText) {
          bodyInput.value = rawText;
        }
        updateDraftSignals();
      };
      textReader.readAsText(file);
      renderAttachmentPreview();
    } else {
      if (!bodyInput.value.trim()) {
        bodyInput.value = "Attached document: " + name + " (" + formatBytes(file.size) + ").";
        updateDraftSignals();
      }
      renderAttachmentPreview();
    }

    showToast("Attached " + name + " as " + detectedType + ".");
  }

  function parseEmlHeaders(rawText) {
    var fromMatch = /^From:\s*(.+)$/im.exec(rawText);
    var toMatch = /^To:\s*(.+)$/im.exec(rawText);
    var subjMatch = /^Subject:\s*(.+)$/im.exec(rawText);
    if (fromMatch && !senderInput.value.trim()) senderInput.value = fromMatch[1].trim().slice(0, 80);
    if (toMatch && !recipientInput.value.trim()) recipientInput.value = toMatch[1].trim().slice(0, 80);
    if (subjMatch) titleInput.value = subjMatch[1].trim().slice(0, 140);
    var splitIdx = rawText.search(/\r?\n\r?\n/);
    bodyInput.value = (splitIdx !== -1 ? rawText.slice(splitIdx).trim() : rawText).slice(0, 3900);
  }

  function resizeImageIfNeeded(dataUrl, mime, callback) {
    if (dataUrl.length < 220000 || mime === "image/svg+xml") {
      callback(dataUrl);
      return;
    }
    var img = new Image();
    img.onload = function () {
      var maxDim = 960;
      var w = img.width;
      var h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w >= h) {
          h = Math.round(h * (maxDim / w));
          w = maxDim;
        } else {
          w = Math.round(w * (maxDim / h));
          h = maxDim;
        }
      }
      var canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      try {
        callback(canvas.toDataURL("image/jpeg", 0.82));
      } catch (err) {
        callback(dataUrl);
      }
    };
    img.onerror = function () { callback(dataUrl); };
    img.src = dataUrl;
  }

  function renderAttachmentPreview() {
    attachmentPreview.replaceChildren();
    if (!pendingAttachment) {
      attachmentPreview.classList.add("is-hidden");
      return;
    }
    attachmentPreview.classList.remove("is-hidden");

    if (pendingAttachment.mediaDataUrl && pendingAttachment.mimeType.indexOf("image/") === 0) {
      var thumb = document.createElement("img");
      thumb.className = "attachment-thumb";
      thumb.src = pendingAttachment.mediaDataUrl;
      thumb.alt = pendingAttachment.fileName;
      attachmentPreview.appendChild(thumb);
    } else {
      var icon = document.createElement("div");
      icon.className = "attachment-icon";
      icon.textContent = captureType.toUpperCase();
      attachmentPreview.appendChild(icon);
    }

    var info = document.createElement("div");
    info.className = "attachment-info";
    var nameEl = document.createElement("div");
    nameEl.className = "attachment-name";
    nameEl.textContent = pendingAttachment.fileName;
    var sizeEl = document.createElement("div");
    sizeEl.className = "attachment-size";
    sizeEl.textContent = formatBytes(pendingAttachment.fileSize) || "Attached";
    info.append(nameEl, sizeEl);

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-ghost btn-sm";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function () {
      pendingAttachment = null;
      renderAttachmentPreview();
    });

    attachmentPreview.append(info, removeBtn);
  }

  function updateClearQuestion() {
    clearQuestionBtn.classList.toggle("is-hidden", !questionInput.value.trim());
  }

  function updateDraftSignals() {
    var len = bodyInput.value.length;
    bodyCounter.textContent = len + " / 4000";
    var combined = (titleInput.value + " " + bodyInput.value).trim();
    if (combined.length < 12) {
      liveOverlapHint.classList.add("is-hidden");
      liveOverlapHint.textContent = "";
      return;
    }
    var ranked = rankNotes(combined, notes, null, "all");
    if (!ranked.top) {
      liveOverlapHint.classList.add("is-hidden");
      liveOverlapHint.textContent = "";
      return;
    }
    var count = 1 + ranked.forgotten.length;
    liveOverlapHint.classList.remove("is-hidden");
    liveOverlapHint.textContent = "Live match: overlaps " + count + (count === 1 ? " workspace item" : " workspace items") + " (closest: \"" + ranked.top.note.title + "\").";
  }

  function loadHistory() {
    var raw = readStore(HISTORY_KEY);
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(function (q) { return typeof q === "string" && q.trim(); }).slice(0, 6) : [];
    } catch (err) {
      return [];
    }
  }

  function pushHistory(question) {
    var q = question.trim();
    if (!q) return;
    recentHistory = [q].concat(recentHistory.filter(function (item) {
      return item.toLowerCase() !== q.toLowerCase();
    })).slice(0, 6);
    writeKey(HISTORY_KEY, JSON.stringify(recentHistory));
    renderHistory();
  }

  function renderHistory() {
    recentQueries.replaceChildren();
    if (!recentHistory.length) {
      recentWrap.classList.add("is-hidden");
      return;
    }
    recentWrap.classList.remove("is-hidden");
    recentHistory.forEach(function (q) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-chip";
      btn.textContent = q;
      btn.addEventListener("click", function () {
        questionInput.value = q;
        updateClearQuestion();
        ask(q);
      });
      recentQueries.appendChild(btn);
    });
  }

  function onExample(event) {
    questionInput.value = event.currentTarget.textContent.trim();
    updateClearQuestion();
    ask(questionInput.value);
  }

  var queryAttachments = [];
  var queryBusy = false;
  function initQueryAttachments() {
    var menu = document.getElementById("query-menu"), toggle = document.getElementById("query-attach"), picker = document.getElementById("query-file"), paste = document.getElementById("query-paste"), kind = "Message";
    function closeMenu() { menu.classList.add("is-hidden"); toggle.setAttribute("aria-expanded", "false"); }
    toggle.onclick = function () { var open = menu.classList.toggle("is-hidden"); toggle.setAttribute("aria-expanded", String(!open)); };
    document.addEventListener("click", function(e) { if (!e.target.closest(".query-attach-wrap")) closeMenu(); });
    document.addEventListener("keydown", function(e) { if (e.key === "Escape") closeMenu(); });
    menu.querySelectorAll("button").forEach(function(b) { b.onclick = function() { picker.accept = b.dataset.accept; closeMenu(); if (b.dataset.paste) { kind = b.dataset.paste; paste.classList.remove("is-hidden"); document.getElementById("query-paste-text").focus(); } else { paste.classList.add("is-hidden"); picker.click(); } }; });
    document.getElementById("query-paste-browse").onclick = function() { picker.click(); };
    document.getElementById("query-paste-add").onclick = function() { var t = document.getElementById("query-paste-text"); if (t.value.trim() && addQueryAttachment({name: kind, text: t.value.trim()})) { t.value = ""; paste.classList.add("is-hidden"); } };
    picker.onchange = function() { Array.from(picker.files).forEach(addQueryFile); picker.value = ""; };
    var form = document.getElementById("ask-form");
    form.addEventListener("dragover", function(e) { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); });
    form.addEventListener("drop", function(e) { if (e.dataTransfer.files.length) { e.preventDefault(); Array.from(e.dataTransfer.files).forEach(addQueryFile); } });
    questionInput.addEventListener("paste", function(e) { var files = Array.from(e.clipboardData.files); if (files.length) { e.preventDefault(); files.forEach(addQueryFile); } });
  }
  function addQueryAttachment(a) {
    if (queryBusy || queryAttachments.length >= 5) { document.getElementById("query-status").textContent = "Wait for search or keep at most five attachments."; return false; }
    queryAttachments.push(a); renderQueryAttachments(); return true;
  }
  function addQueryFile(file) {
    if (!/\.(pdf|png|jpe?g|webp|docx|txt|md|eml|json|log|csv)$/i.test(file.name) || file.size > 8*1024*1024 || !file.size) { document.getElementById("query-status").textContent = "Unsupported or empty file, or larger than 8 MB."; return; }
    addQueryAttachment({name:file.name, file:file});
  }
  function renderQueryAttachments() {
    var root = document.getElementById("query-files"); root.replaceChildren();
    queryAttachments.forEach(function(a,i) { var chip = document.createElement("div"); chip.className = "query-chip"; var label = document.createElement("span"); label.textContent = a.name + (a.file ? " · " + formatBytes(a.file.size) : " · pasted text"); chip.append(label); var b = document.createElement("button"); b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", "Remove " + a.name); b.disabled = queryBusy; b.onclick = function() { queryAttachments.splice(i,1); renderQueryAttachments(); }; chip.append(b); root.append(chip); });
  }
  async function submitQueryAttachments() {
    if (queryBusy) return;
    if (!queryAttachments.length) { ask(questionInput.value); return; }
    var status = document.getElementById("query-status"), button = document.querySelector("#ask-form button[type=submit]"), query = questionInput.value.trim();
    queryBusy = true; button.disabled = true; renderQueryAttachments();
    try {
      var texts = [];
      for (var a of queryAttachments) {
        status.textContent = "Reading " + a.name + "…";
        if (a.text) { texts.push(a.text); continue; }
        if (/\.(txt|md|eml|json|log|csv)$/i.test(a.name)) { texts.push((await a.file.slice(0, 120000).text()).slice(0,12000)); continue; }
        var data = await new Promise(function(resolve,reject) { var r = new FileReader(); r.onload = function() { resolve(r.result); }; r.onerror = reject; r.readAsDataURL(a.file); });
        var res = await fetch("/api/query-extract", {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:a.name,data:String(data).split(",")[1]})});
        var result = await res.json(); if (!res.ok) throw new Error(result.error || "Extraction failed."); texts.push(result.text);
      }
      var combined = [query].concat(texts).join(" ").trim(); if (!combined) throw new Error("No searchable text found.");
      var ranked = rankNotes(combined, notes, null, askScope); renderComparison(ranked, "ask"); revealAnswer();
      status.textContent = "Searched workspace using " + texts.length + " attachment(s).";
    } catch(e) { status.textContent = e.message || "Attachment search failed."; } finally { queryBusy = false; button.disabled = false; renderQueryAttachments(); }
  }

  function ask(text) {
    var question = String(text || "").trim();
    if (!question) {
      questionInput.focus();
      return;
    }
    pushHistory(question);
    var ranked = rankNotes(question, notes, null, askScope);
    renderComparison(ranked, "ask");
    revealAnswer();
  }

  function onSave(event) {
    event.preventDefault();
    var title = titleInput.value.trim();
    var project = document.getElementById("note-project").value.trim() || "General";
    var kind = captureType === "Note" ? document.getElementById("note-kind").value.trim() : captureType;
    var body = bodyInput.value.trim();

    if (!title || (!body && !pendingAttachment)) {
      formError.textContent = "Add a title and content (or attach a file).";
      saveStatus.textContent = "";
      if (!title) titleInput.focus();
      else bodyInput.focus();
      return;
    }
    formError.textContent = "";

    var rawTags = tagsInput.value.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
    var item = {
      id: newId(),
      sourceType: captureType,
      title: title,
      project: project,
      kind: kind,
      body: body || (pendingAttachment ? "Attached " + pendingAttachment.fileName : ""),
      date: todayISO(),
      added: true,
      pinned: false,
      seq: Date.now(),
      tags: rawTags
    };

    if (captureType === "Email") {
      if (senderInput.value.trim()) item.sender = senderInput.value.trim();
      if (recipientInput.value.trim()) item.recipient = recipientInput.value.trim();
    } else if (captureType === "Message") {
      if (msgSenderInput.value.trim()) item.sender = msgSenderInput.value.trim();
      if (msgChannelInput.value.trim()) item.channel = msgChannelInput.value.trim();
    }

    if (pendingAttachment) {
      item.fileName = pendingAttachment.fileName;
      item.fileSize = pendingAttachment.fileSize;
      item.mimeType = pendingAttachment.mimeType;
      if (pendingAttachment.mediaDataUrl) item.mediaDataUrl = pendingAttachment.mediaDataUrl;
      if (pendingAttachment.runtimeUrl) item.runtimeUrl = pendingAttachment.runtimeUrl;
    }

    notes.push(item);
    writeStore(notes);
    showStorageWarning();
    document.getElementById("add-form").reset();
    pendingAttachment = null;
    renderAttachmentPreview();
    setCaptureType(captureType);
    updateDraftSignals();
    saveStatus.textContent = captureType + " added to workspace.";
    libraryStatus.textContent = "";
    fillProjects();
    renderStats();
    renderLibrary();

    var ranked = rankNotes(noteBlob(item), notes, item.id, "all");
    renderComparison(ranked, "add");
    revealAnswer();
    showToast(captureType + " saved.");
  }

  function newId() {
    var time = Date.now().toString(36);
    var rand = Math.random().toString(36).slice(2, 8);
    return "item-" + time + "-" + rand;
  }

  function renderStats() {
    var commsCount = 0;
    var filesCount = 0;
    var imagesCount = 0;
    var pinnedCount = 0;
    notes.forEach(function (note) {
      var st = sourceTypeOf(note);
      if (st === "Email" || st === "Message") commsCount += 1;
      if (st === "Doc" || st === "PDF") filesCount += 1;
      if (st === "Image") imagesCount += 1;
      if (note.pinned) pinnedCount += 1;
    });
    document.getElementById("stat-total").textContent = String(notes.length);
    document.getElementById("stat-comms").textContent = String(commsCount);
    document.getElementById("stat-files").textContent = String(filesCount);
    document.getElementById("stat-images").textContent = String(imagesCount);
    document.getElementById("stat-pinned").textContent = String(pinnedCount);
  }

  function renderSourceSubline(item) {
    var st = sourceTypeOf(item);
    var parts = [];
    if (st === "Email" && (item.sender || item.recipient)) {
      if (item.sender) parts.push(["From:", item.sender]);
      if (item.recipient) parts.push(["To:", item.recipient]);
    } else if (st === "Message" && (item.sender || item.channel)) {
      if (item.sender) parts.push(["Sender:", item.sender]);
      if (item.channel) parts.push(["Channel:", item.channel]);
    }
    if (item.fileName) {
      var sizeStr = formatBytes(item.fileSize);
      parts.push(["File:", item.fileName + (sizeStr ? " (" + sizeStr + ")" : "")]);
    }
    if (!parts.length) return null;

    var bar = document.createElement("div");
    bar.className = "source-subline";
    parts.forEach(function (pair) {
      var span = document.createElement("span");
      var strong = document.createElement("strong");
      strong.textContent = pair[0] + " ";
      span.appendChild(strong);
      span.appendChild(document.createTextNode(pair[1]));
      bar.appendChild(span);
    });
    return bar;
  }

  function renderComparison(ranked, mode) {
    answerBody.replaceChildren();
    forgottenBody.replaceChildren();
    currentTopAnswer = ranked.top ? { note: ranked.top.note, sentences: excerptSentences(ranked.top.note, ranked.tokens), shared: ranked.top.shared } : null;

    if (!ranked.top) {
      answerActions.classList.add("is-hidden");
      forgottenCount.classList.add("is-hidden");
      var empty = document.createElement("p");
      empty.textContent = mode === "add"
        ? "No existing emails, docs, PDFs, messages, images, or notes share enough keywords with this item yet."
        : "No matching item found in the selected scope. Try switching to 'All sources' or different keywords.";
      answerBody.appendChild(empty);
      var noForgotten = document.createElement("p");
      noForgotten.className = "hint";
      noForgotten.textContent = "No earlier related items matched.";
      forgottenBody.appendChild(noForgotten);
      return;
    }

    answerActions.classList.remove("is-hidden");

    var topNote = ranked.top.note;
    answerBody.appendChild(buildMetaRow(topNote));

    var matchBar = document.createElement("div");
    matchBar.className = "match-bar";
    var strength = document.createElement("span");
    strength.className = "match-strength";
    var n = ranked.top.shared.length;
    strength.textContent = n + (n === 1 ? " keyword match" : " keyword matches");
    matchBar.appendChild(strength);
    ranked.top.shared.forEach(function (tok) {
      var pill = document.createElement("span");
      pill.className = "token-pill";
      pill.textContent = tok;
      matchBar.appendChild(pill);
    });
    answerBody.appendChild(matchBar);

    var subline = renderSourceSubline(topNote);
    if (subline) answerBody.appendChild(subline);

    if (sourceTypeOf(topNote) === "Image" && (topNote.mediaDataUrl || topNote.runtimeUrl)) {
      var mediaBox = document.createElement("div");
      mediaBox.className = "card-media-box";
      var img = document.createElement("img");
      img.className = "card-thumb";
      img.src = topNote.mediaDataUrl || topNote.runtimeUrl;
      img.alt = topNote.title;
      mediaBox.appendChild(img);
      answerBody.appendChild(mediaBox);
    }

    var quote = document.createElement("blockquote");
    fillQuote(quote, currentTopAnswer.sentences, ranked.tokens);
    var source = document.createElement("p");
    source.className = "source";
    appendSource(source, topNote);
    answerBody.append(quote, source);

    if (!ranked.forgotten.length) {
      forgottenCount.classList.add("is-hidden");
      var none = document.createElement("p");
      none.className = "hint";
      none.textContent = "No earlier overlapping items beyond the top match.";
      forgottenBody.appendChild(none);
      return;
    }

    forgottenCount.classList.remove("is-hidden");
    forgottenCount.textContent = String(ranked.forgotten.length);

    var list = document.createElement("div");
    list.className = "forget-list";
    ranked.forgotten.forEach(function (item) {
      list.appendChild(forgottenCard(item, ranked));
    });
    forgottenBody.appendChild(list);
  }

  function onCopyAnswer() {
    if (!currentTopAnswer) return;
    var note = currentTopAnswer.note;
    var text = "\"" + currentTopAnswer.sentences.join(" ") + "\"\n— " + note.title + " (" + sourceTypeOf(note) + " · " + note.project + " · " + formatDate(note.date) + ")";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Excerpt copied.");
      }).catch(function () {
        showToast("Copy unavailable in this browser.");
      });
    } else {
      showToast("Clipboard API unavailable.");
    }
  }

  function forgottenCard(item, ranked) {
    var card = document.createElement("article");
    card.className = "forget-card";

    var head = document.createElement("div");
    head.className = "forget-head";
    head.appendChild(buildMetaRow(item.note));

    var openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn-ghost btn-sm";
    openBtn.textContent = "Open";
    openBtn.addEventListener("click", function () {
      openNoteModal(item.note.id);
    });
    head.appendChild(openBtn);

    var title = document.createElement("h3");
    title.textContent = item.note.title;
    card.append(head, title);

    var subline = renderSourceSubline(item.note);
    if (subline) card.appendChild(subline);

    var quote = document.createElement("blockquote");
    fillQuote(quote, excerptSentences(item.note, ranked.tokens), ranked.tokens);
    var why = document.createElement("p");
    why.className = "why";
    why.textContent = whyItMatters(item, ranked.top);
    var source = document.createElement("p");
    source.className = "source";
    appendSource(source, item.note);
    card.append(quote, why, source);
    return card;
  }

  function typeBadgeClass(st) {
    var k = String(st).toLowerCase();
    if (k === "email") return "type-email";
    if (k === "message") return "type-message";
    if (k === "doc") return "type-doc";
    if (k === "pdf") return "type-pdf";
    if (k === "image") return "type-image";
    return "type-note";
  }

  function buildMetaRow(note) {
    var st = sourceTypeOf(note);
    var meta = document.createElement("div");
    meta.className = "meta-row";

    var typeBadge = document.createElement("span");
    typeBadge.className = "type-badge " + typeBadgeClass(st);
    typeBadge.textContent = st;
    meta.appendChild(typeBadge);

    var proj = document.createElement("span");
    proj.className = "project-tag";
    proj.textContent = note.project;
    meta.appendChild(proj);

    if (st === "Note" && note.kind && note.kind !== "Note") {
      var kindChip = document.createElement("span");
      kindChip.textContent = note.kind;
      meta.appendChild(kindChip);
    }

    meta.appendChild(timeEl(note.date));

    if (note.pinned) {
      var pin = document.createElement("span");
      pin.className = "pin-badge";
      pin.textContent = "★ Pinned";
      meta.appendChild(pin);
    }
    if (note.added) {
      var badge = document.createElement("span");
      badge.className = "you";
      badge.textContent = "Added";
      meta.appendChild(badge);
    }
    return meta;
  }

  function fillQuote(blockquote, sentences, tokens) {
    sentences.forEach(function (sentence) {
      var p = document.createElement("p");
      fillHighlighted(p, sentence, tokens);
      blockquote.appendChild(p);
    });
  }

  function fillHighlighted(node, text, tokens) {
    var wanted = new Set(tokens);
    var parts = String(text).match(/[A-Za-z0-9]+|[^A-Za-z0-9]+/g) || [String(text)];
    parts.forEach(function (part) {
      var key = /^[A-Za-z0-9]+$/.test(part) ? wordKey(part) : null;
      if (key && wanted.has(key)) {
        var mark = document.createElement("mark");
        mark.textContent = part;
        node.appendChild(mark);
      } else {
        node.appendChild(document.createTextNode(part));
      }
    });
  }

  function appendSource(parent, note) {
    parent.appendChild(document.createTextNode("Source: "));
    var cite = document.createElement("cite");
    cite.textContent = note.title;
    parent.appendChild(cite);
    parent.appendChild(document.createTextNode(" · " + sourceTypeOf(note) + " · " + note.project + " · "));
    parent.appendChild(timeEl(note.date));
  }

  function timeEl(iso) {
    var time = document.createElement("time");
    time.dateTime = iso;
    time.textContent = formatDate(iso);
    return time;
  }

  function revealAnswer() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("answer-heading").scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "nearest"
    });
  }

  function fillProjects() {
    var names = [];
    notes.forEach(function (note) {
      if (names.indexOf(note.project) === -1) names.push(note.project);
    });
    names.sort(function (a, b) {
      return a.localeCompare(b);
    });
    projectList.replaceChildren.apply(projectList, names.map(function (name) {
      var option = document.createElement("option");
      option.value = name;
      return option;
    }));

    var previous = filterProject.value;
    var projectOpts = [new Option("All projects", "")].concat(names.map(function (name) {
      return new Option(name, name);
    }));
    filterProject.replaceChildren.apply(filterProject, projectOpts);
    filterProject.value = names.indexOf(previous) !== -1 ? previous : "";
  }

  function onTypeFilterClick(event) {
    filterSourceType = event.currentTarget.getAttribute("data-filter-type") || "";
    var pills = document.querySelectorAll(".type-pill");
    for (var i = 0; i < pills.length; i += 1) {
      var active = (pills[i].getAttribute("data-filter-type") || "") === filterSourceType;
      pills[i].classList.toggle("is-active", active);
    }
    onFilterChange();
  }

  function setViewMode(mode) {
    viewMode = mode;
    viewGridBtn.classList.toggle("is-active", mode === "grid");
    viewGridBtn.setAttribute("aria-pressed", String(mode === "grid"));
    viewTimelineBtn.classList.toggle("is-active", mode === "timeline");
    viewTimelineBtn.setAttribute("aria-pressed", String(mode === "timeline"));
    libraryList.classList.toggle("is-timeline", mode === "timeline");
  }

  function onFilterChange() {
    pendingDeleteId = null;
    updateClearFiltersBtn();
    renderLibrary();
  }

  function updateClearFiltersBtn() {
    var active = !!(filterInput.value.trim() || filterProject.value || filterSourceType || filterPinnedOnly || filterAddedOnly);
    clearFiltersBtn.classList.toggle("is-hidden", !active);
  }

  function clearAllFilters() {
    filterInput.value = "";
    filterProject.value = "";
    filterSourceType = "";
    filterPinnedOnly = false;
    filterAddedOnly = false;
    filterPinnedBtn.setAttribute("aria-pressed", "false");
    filterAddedBtn.setAttribute("aria-pressed", "false");
    var pills = document.querySelectorAll(".type-pill");
    for (var i = 0; i < pills.length; i += 1) {
      pills[i].classList.toggle("is-active", (pills[i].getAttribute("data-filter-type") || "") === "");
    }
    onFilterChange();
  }

  function renderLibrary() {
    var query = filterInput.value.trim().toLowerCase();
    var proj = filterProject.value;
    var sort = sortOrder.value;

    var visible = notes.filter(function (note) {
      if (filterSourceType && sourceTypeOf(note) !== filterSourceType) return false;
      if (proj && note.project !== proj) return false;
      if (filterPinnedOnly && !note.pinned) return false;
      if (filterAddedOnly && !note.added) return false;
      if (!query) return true;
      var hay = (noteBlob(note) + " " + note.date + " " + formatDate(note.date)).toLowerCase();
      return hay.indexOf(query) !== -1;
    });

    visible.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sort === "oldest") {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return seqOf(a) - seqOf(b);
      }
      if (sort === "title") {
        return a.title.localeCompare(b.title);
      }
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return seqOf(b) - seqOf(a);
    });

    libraryCount.textContent = (visible.length !== notes.length ? visible.length + " of " + notes.length : String(notes.length)) + " items";
    libraryList.replaceChildren();
    if (!visible.length) {
      var empty = document.createElement("p");
      empty.className = "hint";
      empty.textContent = notes.length ? "No workspace item matches those filters." : "The workspace is empty.";
      libraryList.appendChild(empty);
      return;
    }
    visible.forEach(function (note) {
      libraryList.appendChild(noteCard(note));
    });
  }

  function noteCard(note) {
    var st = sourceTypeOf(note);
    var card = document.createElement("article");
    card.className = "note" + (note.pinned ? " is-pinned" : "");

    var meta = buildMetaRow(note);
    var title = document.createElement("h3");
    title.textContent = note.title;
    card.append(meta, title);

    var subline = renderSourceSubline(note);
    if (subline) card.appendChild(subline);

    if (st === "Image" && (note.mediaDataUrl || note.runtimeUrl)) {
      var mediaBox = document.createElement("div");
      mediaBox.className = "card-media-box";
      var img = document.createElement("img");
      img.className = "card-thumb";
      img.src = note.mediaDataUrl || note.runtimeUrl;
      img.alt = note.title;
      mediaBox.appendChild(img);
      card.appendChild(mediaBox);
    }

    var body = document.createElement("p");
    body.className = "note-body-preview";
    body.textContent = note.body;
    card.appendChild(body);

    if (Array.isArray(note.tags) && note.tags.length) {
      var tagRow = document.createElement("div");
      tagRow.className = "tag-row";
      note.tags.slice(0, 5).forEach(function (tag) {
        var pill = document.createElement("span");
        pill.className = "tag-pill";
        pill.textContent = "#" + tag;
        tagRow.appendChild(pill);
      });
      card.appendChild(tagRow);
    }

    var actions = document.createElement("div");
    actions.className = "note-actions";

    var openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn-ghost btn-sm";
    openBtn.setAttribute("data-open", note.id);
    openBtn.textContent = st === "PDF" || st === "Image" ? "Preview & connections" : "Open & connections";
    actions.appendChild(openBtn);

    var pinBtn = document.createElement("button");
    pinBtn.type = "button";
    pinBtn.className = "btn-ghost btn-sm";
    pinBtn.setAttribute("data-pin", note.id);
    pinBtn.textContent = note.pinned ? "Unpin" : "Pin";
    actions.appendChild(pinBtn);

    if (note.added) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "delete";
      button.setAttribute("data-delete", note.id);
      var pending = pendingDeleteId === note.id;
      button.textContent = pending ? "Confirm delete" : "Delete";
      button.setAttribute("aria-label", (pending ? "Confirm delete " : "Delete ") + note.title);
      actions.appendChild(button);
    }

    card.appendChild(actions);
    return card;
  }

  function togglePin(id) {
    var note = notes.filter(function (item) { return item.id === id; })[0];
    if (!note) return;
    note.pinned = !note.pinned;
    writeStore(notes);
    showStorageWarning();
    renderStats();
    renderLibrary();
    if (currentModalNoteId === id) renderModalContents(note);
    showToast(note.pinned ? "Item pinned." : "Item unpinned.");
  }

  function onLibraryClick(event) {
    var openBtn = event.target.closest("button[data-open]");
    if (openBtn) {
      openNoteModal(openBtn.getAttribute("data-open"));
      return;
    }

    var pinBtn = event.target.closest("button[data-pin]");
    if (pinBtn) {
      togglePin(pinBtn.getAttribute("data-pin"));
      return;
    }

    var delBtn = event.target.closest("button[data-delete]");
    if (!delBtn) return;
    var id = delBtn.getAttribute("data-delete");
    var note = notes.filter(function (item) { return item.id === id; })[0];
    if (!note || !note.added) return;
    if (pendingDeleteId !== id) {
      pendingDeleteId = id;
      renderLibrary();
      return;
    }
    notes = notes.filter(function (item) { return item.id !== id; });
    pendingDeleteId = null;
    writeStore(notes);
    showStorageWarning();
    fillProjects();
    renderStats();
    renderLibrary();
    libraryStatus.textContent = "Item deleted.";
    saveStatus.textContent = "";
    showToast("Item deleted.");
  }

  function openNoteModal(id) {
    var note = notes.filter(function (item) { return item.id === id; })[0];
    if (!note) return;
    currentModalNoteId = id;
    exitModalEdit();
    renderModalContents(note);
    modalEl.classList.remove("is-hidden");
    document.getElementById("modal-close").focus();
  }

  function closeNoteModal() {
    modalEl.classList.add("is-hidden");
    modalMedia.replaceChildren();
    currentModalNoteId = null;
  }

  function renderModalContents(note) {
    var st = sourceTypeOf(note);
    modalMeta.replaceChildren(buildMetaRow(note));
    modalTitle.textContent = note.title;
    modalBodyText.textContent = note.body;
    modalPinBtn.textContent = note.pinned ? "Unpin" : "Pin";
    modalPinBtn.setAttribute("aria-pressed", String(!!note.pinned));
    modalEditToggle.textContent = note.added ? "Edit" : "Copy & edit";

    var subline = renderSourceSubline(note);
    modalSubmeta.replaceChildren();
    if (subline) {
      modalSubmeta.appendChild(subline);
      modalSubmeta.classList.remove("is-hidden");
    } else {
      modalSubmeta.classList.add("is-hidden");
    }

    var mediaSrc = note.runtimeUrl || note.mediaDataUrl || "";
    modalMedia.replaceChildren();
    if (st === "Image" && mediaSrc) {
      var img = document.createElement("img");
      img.src = mediaSrc;
      img.alt = note.title;
      modalMedia.appendChild(img);
      modalMedia.classList.remove("is-hidden");
    } else if (st === "PDF" && mediaSrc) {
      var frame = document.createElement("iframe");
      frame.className = "pdf-frame";
      frame.src = mediaSrc;
      frame.title = note.title;
      modalMedia.appendChild(frame);
      modalMedia.classList.remove("is-hidden");
    } else {
      modalMedia.classList.add("is-hidden");
    }

    modalDownloadBtn.classList.toggle("is-hidden", !(mediaSrc || note.fileName));

    modalRelatedList.replaceChildren();
    var ranked = rankNotes(noteBlob(note), notes, note.id, "all");
    var related = [];
    if (ranked.top) related.push(ranked.top);
    ranked.forgotten.forEach(function (item) {
      if (related.length < 4) related.push(item);
    });

    if (!related.length) {
      var none = document.createElement("p");
      none.className = "hint";
      none.textContent = "No other workspace items share enough keywords with this item.";
      modalRelatedList.appendChild(none);
      return;
    }

    related.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "related-item";
      var topLine = document.createElement("strong");
      topLine.textContent = "[" + sourceTypeOf(item.note) + "] " + item.note.title;
      var subLine = document.createElement("span");
      subLine.className = "meta";
      subLine.textContent = item.note.project + " · " + formatDate(item.note.date) + " · Shared: " + item.shared.slice(0, 4).join(", ");
      btn.append(topLine, subLine);
      btn.addEventListener("click", function () {
        openNoteModal(item.note.id);
      });
      modalRelatedList.appendChild(btn);
    });
  }

  function onDownloadModalFile() {
    var note = notes.filter(function (item) { return item.id === currentModalNoteId; })[0];
    if (!note) return;
    var mediaSrc = note.runtimeUrl || note.mediaDataUrl;
    var filename = note.fileName || (note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".txt");
    if (mediaSrc) {
      var a = document.createElement("a");
      a.href = mediaSrc;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Downloading " + filename);
      return;
    }
    triggerDownload(filename, note.body, "text/plain;charset=utf-8");
    showToast("Downloaded " + filename);
  }

  function enterModalEdit() {
    var note = notes.filter(function (item) { return item.id === currentModalNoteId; })[0];
    if (!note) return;
    editTitle.value = note.added ? note.title : note.title + " (Copy)";
    editProject.value = note.project;
    editTags.value = Array.isArray(note.tags) ? note.tags.join(", ") : "";
    editBody.value = note.body;
    editError.textContent = "";
    modalView.classList.add("is-hidden");
    modalEditForm.classList.remove("is-hidden");
    editTitle.focus();
  }

  function exitModalEdit() {
    modalEditForm.classList.add("is-hidden");
    modalView.classList.remove("is-hidden");
    editError.textContent = "";
  }

  function onSaveModalEdit(event) {
    event.preventDefault();
    var note = notes.filter(function (item) { return item.id === currentModalNoteId; })[0];
    if (!note) return;
    var title = editTitle.value.trim();
    var project = editProject.value.trim();
    var body = editBody.value.trim();
    var tags = editTags.value.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
    if (!title || !project || !body) {
      editError.textContent = "Title, project, and content are required.";
      return;
    }

    if (note.added) {
      note.title = title;
      note.project = project;
      note.tags = tags;
      note.body = body;
      showToast("Item updated.");
    } else {
      var copy = sanitizeNote(note);
      copy.id = newId();
      copy.title = title;
      copy.project = project;
      copy.tags = tags;
      copy.body = body;
      copy.date = todayISO();
      copy.added = true;
      copy.pinned = false;
      copy.seq = Date.now();
      notes.push(copy);
      currentModalNoteId = copy.id;
      note = copy;
      showToast("Saved as editable copy.");
    }

    writeStore(notes);
    showStorageWarning();
    fillProjects();
    renderStats();
    renderLibrary();
    exitModalEdit();
    renderModalContents(note);
  }

  function triggerDownload(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportJSON() {
    var filename = "echo-workspace-" + todayISO() + ".json";
    var exportable = notes.map(function (item) {
      var copy = sanitizeNote(item);
      delete copy.runtimeUrl;
      return copy;
    });
    triggerDownload(filename, JSON.stringify(exportable, null, 2), "application/json");
    showToast("Exported " + filename);
  }

  function exportMarkdown() {
    var lines = ["# Echo Workspace Export", "", "Exported: " + formatDate(todayISO()), ""];
    var ordered = notes.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return seqOf(b) - seqOf(a);
    });
    ordered.forEach(function (note) {
      lines.push("## [" + sourceTypeOf(note) + "] " + note.title);
      lines.push("- **Project:** " + note.project);
      lines.push("- **Date:** " + formatDate(note.date));
      if (note.sender) lines.push("- **Sender:** " + note.sender);
      if (note.recipient) lines.push("- **To:** " + note.recipient);
      if (note.channel) lines.push("- **Channel:** " + note.channel);
      if (note.fileName) lines.push("- **File:** " + note.fileName);
      if (note.tags && note.tags.length) lines.push("- **Tags:** " + note.tags.join(", "));
      lines.push("");
      lines.push(note.body);
      lines.push("");
    });
    var filename = "echo-workspace-" + todayISO() + ".md";
    triggerDownload(filename, lines.join("\n"), "text/markdown;charset=utf-8");
    showToast("Exported " + filename);
  }

  function onImportJSON(event) {
    var file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ""));
        if (!Array.isArray(parsed)) throw new Error("Expected a JSON array.");
        var existingIds = new Set(notes.map(function (n) { return n.id; }));
        var imported = 0;
        parsed.filter(isNote).map(sanitizeNote).forEach(function (item) {
          if (!item.title || !item.project || (!item.body && !item.fileName)) return;
          if (existingIds.has(item.id)) return;
          existingIds.add(item.id);
          notes.push(item);
          imported += 1;
        });
        if (!imported) {
          showToast("No new valid items found.");
          return;
        }
        writeStore(notes);
        showStorageWarning();
        fillProjects();
        renderStats();
        renderLibrary();
        libraryStatus.textContent = "Imported " + imported + (imported === 1 ? " item." : " items.");
        showToast("Imported " + imported + (imported === 1 ? " item." : " items."));
      } catch (err) {
        showToast("Could not import JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function onReset() {
    if (!resetArmed) {
      resetArmed = true;
      updateResetUi();
      return;
    }
    notes = cloneNotes(SEED);
    writeStore(notes);
    showStorageWarning();
    resetArmed = false;
    pendingDeleteId = null;
    currentTopAnswer = null;
    answerActions.classList.add("is-hidden");
    forgottenCount.classList.add("is-hidden");
    clearAllFilters();
    updateResetUi();
    fillProjects();
    renderStats();
    renderLibrary();
    answerBody.replaceChildren();
    forgottenBody.replaceChildren();
    var answerHint = document.createElement("p");
    answerHint.className = "hint";
    answerHint.textContent = "Ask a question or add an email, document, PDF, message, image, or note to see the closest match here.";
    var forgottenHint = document.createElement("p");
    forgottenHint.className = "hint";
    forgottenHint.textContent = "Earlier emails, documents, PDFs, messages, images, or notes that overlap your query will appear here.";
    answerBody.appendChild(answerHint);
    forgottenBody.appendChild(forgottenHint);
    libraryStatus.textContent = "Default sample workspace restored.";
    saveStatus.textContent = "";
    formError.textContent = "";
    showToast("Sample workspace restored.");
  }

  function updateResetUi() {
    resetButton.textContent = resetArmed ? "Confirm reset" : "Reset samples";
    resetCancel.classList.toggle("is-hidden", !resetArmed);
    resetHelp.classList.toggle("is-hidden", !resetArmed);
  }

  init();
})();
