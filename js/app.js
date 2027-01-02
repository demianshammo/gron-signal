/* =========================================================
   GRON SIGNAL - HUVUDAPP, MODULLADDARE & DUBBLETTVAKT
   (js/app.js)
   - Laser in alla fragepaket via data/index.json
   - Kontrollerar dubblett-ID och snarlika fragetexter i Console
   - Forberedd for js/generators.js
   ========================================================= */

(function () {
  "use strict";

  var ADAPTIVE_UNLOCK_COUNT = 50;
  var LETTERS = ["A", "B", "C", "D"];
  var DEFAULT_DATA_FILES = [
    "vagmarken.json",
    "trafikregler.json",
    "sakerhet_risk.json",
    "fordon_slap.json",
    "miljo_person.json"
  ];

  var CATEGORY_META = {
    trafikregler: { name: "1. Trafikregler", short: "Trafikregler" },
    trafiksakerhet: { name: "2. Trafiksäkerhet", short: "Trafiksäkerhet" },
    fordon: { name: "3. Fordon & manövrering", short: "Fordon" },
    miljo: { name: "4. Miljö", short: "Miljö" },
    person: { name: "5. Personliga förutsättningar", short: "Personligt" }
  };

  var LEVEL_INFO = {
    alla: "Blandat: alla svårighetsgrader i naturlig mix.",
    grund: "Grund: en tydlig regel i taget – lugn start om du är ny.",
    medel: "Medel: vardagssituationer där du tillämpar trafikreglerna.",
    prov: "Provnivå: kluriga frågor där flera regler möts samtidigt.",
    anpassad: "Anpassad nivå: ger klurigare frågor där du är stark och extra stöd där du haft felsvar."
  };

  var STARTER_QUESTIONS = [
    {
      id: "tr-001",
      category: "trafikregler",
      level: "prov",
      sceneId: "signal-left-yield",
      animDuration: 8000,
      question: "Du kör blå bil (A) och ska svänga vänster. Trafikljuset visar vanligt grönt ljus (ingen grön pil), men under ljuset sitter en väjningspliktsskylt. Mötande bil (B) har också grönt och kör rakt fram. Vad gäller?",
      options: [
        "Skylten gäller samtidigt – du måste stanna och släppa fram all korsande trafik.",
        "Trafikljus och skylt tar ut varandra, så högerregeln gäller istället.",
        "Grönt ljus ger dig fri väg genom hela vänstersvängen före mötande bil (B).",
        "Trafikljuset gäller före skylten, men vid vänstersväng måste du släppa förbi mötande bil (B)."
      ],
      correctIndex: 3,
      explanation: "Ett fungerande trafikljus gäller före vägmärken om väjningsplikt (skylten är reserv om ljuset slocknar). Men vanligt grönt ljus ger inte fri vänstersväng – du måste släppa förbi mötande bil (B) som kör rakt fram.",
      lawRef: "Trafikförordningen (1998:1276) 2 kap. 2 § (trafiksignal gäller före vägmärke) samt 3 kap. 24 § (sväng i korsning får inte ske till hinder för mötande).",
      voiceScript: "Trafikljuset lyser grönt och gäller före väjningspliktsskylten. Du rullar fram men stannar i ditt körfält och släpper förbi den mötande vita bilen innan du svänger vänster.",
      captions: [
        { at: 0.0, text: "Grönt trafikljus gäller före väjningspliktsskylten på stolpen." },
        { at: 0.25, text: "Vid vänstersväng väntar du och släpper förbi mötande bil B." },
        { at: 0.54, text: "När mötande bil har passerat är vägen fri att svänga vänster." }
      ]
    },
    {
      id: "tr-002",
      category: "trafikregler",
      level: "medel",
      sceneId: "parking-exit",
      animDuration: 7600,
      question: "Du kör rakt fram på en vanlig gata (inte huvudled). Från en parkeringsplats på din högra sida rullar en röd bil ut mot gatan. Vem ska lämna företräde?",
      options: [
        "Du ska väja, eftersom den röda bilen kommer från höger.",
        "Den röda bilen ska väja för dig enligt utfartsregeln.",
        "Den som hinner först ut i körfältet har företräde.",
        "Högerregeln gäller alltid när det saknas väjningspliktsskylt."
      ],
      correctIndex: 1,
      explanation: "När någon kör ut från en parkeringsplats, bensinmack, fastighet eller gågata gäller utfartsregeln – inte högerregeln. Föraren som kör ut har väjningsplikt mot all trafik på gatan.",
      lawRef: "Trafikförordningen (1998:1276) 3 kap. 21 § andra stycket (utfartsregeln från parkeringsplats, fastighet m.m.).",
      voiceScript: "Den röda bilen lämnar en parkeringsplats och har väjningsplikt enligt utfartsregeln. Den stannar före gatan och kör ut först när du har passerat.",
      captions: [
        { at: 0.0, text: "Röd bil lämnar en parkeringsplats – här gäller utfartsregeln." },
        { at: 0.22, text: "Röd bil stannar före utfarten och lämnar dig fri väg på gatan." },
        { at: 0.56, text: "När du passerat rullar röd bil ut bakom dig." }
      ]
    },
    {
      id: "tr-003",
      category: "trafikregler",
      level: "grund",
      sceneId: "bus-50",
      animDuration: 7400,
      question: "Du kör på en väg där hastighetsgränsen är 50 km/h. Framför dig står en buss vid en hållplats och blinkar vänster för att köra ut. Vad måste du göra?",
      options: [
        "Köra om snabbt så att bussen kan åka ut direkt bakom dig.",
        "Sakta ner och stanna om det behövs så att bussen kan lämna hållplatsen.",
        "Fortsätta i samma fart – bussen har alltid väjningsplikt vid hållplats.",
        "Tuta kort för att varna busschauffören innan du passerar."
      ],
      correctIndex: 1,
      explanation: "På vägar med högsta tillåtna hastighet 50 km/h eller lägre ska du sakta ner och vid behov stanna så att bussen kan lämna hållplatsen. (På 60-väg eller högre har bussen väjningsplikt.)",
      lawRef: "Trafikförordningen (1998:1276) 3 kap. 45 § (företräde för buss vid hållplats på väg med högst 50 km/h).",
      voiceScript: "Eftersom hastighetsgränsen är femtio bromsar du mjukt in när bussen blinkar ut från hållplatsen, så att den tryggt kan rulla in i körfältet framför dig.",
      captions: [
        { at: 0.0, text: "På 50-väg har bussen företräde ut från hållplatsen när den blinkar." },
        { at: 0.26, text: "Du saktar in i god tid och ger bussen fri plats." },
        { at: 0.68, text: "Bussen rullar ut i körfältet och du följer lugnt efter." }
      ]
    },
    {
      id: "tr-004",
      category: "trafikregler",
      level: "medel",
      sceneId: "roundabout",
      animDuration: 8200,
      question: "Du närmar dig en cirkulationsplats (rondell) och ska köra ut vid andra utfarten (rakt fram). Vilka två regler gäller för väjning och blinkers?",
      options: [
        "Du har företräde in i rondellen och behöver inte blinka när du kör rakt fram.",
        "Väj för trafiken inne i rondellen när du kör in, och blinka höger när du kör ut.",
        "Väj bara för bilar som kommer från höger och blinka vänster före infart.",
        "Stanna alltid helt före linjen även om rondellen är helt tom."
      ],
      correctIndex: 1,
      explanation: "Vid infart i en cirkulationsplats har du väjningsplikt mot alla fordon som redan är inne i cirkulationen. När du kör ut ur rondellen ska du ge tecken med höger blinkers.",
      lawRef: "Trafikförordningen (1998:1276) 3 kap. 22 § (väjningsplikt vid cirkulationsplats) samt 3 kap. 65 § (tecken vid utfart).",
      voiceScript: "Du väntar före väjningslinjen tills den vita bilen inne i rondellen har passerat. Sedan följer du cirkulationen och blinkar höger när du ska köra ut.",
      captions: [
        { at: 0.0, text: "Väj före hajtänderna för den vita bilen som redan är i rondellen." },
        { at: 0.31, text: "När det är fritt från vänster rullar du mjukt in i cirkulationen." },
        { at: 0.56, text: "Blinka höger efter första utfarten för att visa att du kör ut." }
      ]
    },
    {
      id: "ts-001",
      category: "trafiksakerhet",
      level: "medel",
      sceneId: "sign-speed-90",
      animDuration: 7400,
      question: "Du ökar farten från 30 km/h till 90 km/h på samma torra asfaltväg. Hur mycket längre blir själva bromssträckan?",
      options: [
        "Ungefär 3 gånger längre.",
        "Ungefär 6 gånger längre.",
        "Ungefär 9 gånger längre.",
        "Ungefär 12 gånger längre."
      ],
      correctIndex: 2,
      explanation: "När farten tredubblas (från 30 till 90 km/h, alltså 3 gånger högre fart) ökar bromssträckan med 3 × 3 = 9 gånger. Reaktionssträckan blir 3 gånger längre.",
      lawRef: "Trafikförordningen (1998:1276) 3 kap. 14 § (anpassa farten så att du kan stanna framför varje förutsebart hinder).",
      voiceScript: "När farten tredubblas från trettio till nittio ökar rörelseenergin nio gånger. Bilen i trettio stannar på drygt fyra meter, medan bilen i nittio behöver över fyrtio meter.",
      captions: [
        { at: 0.0, text: "Båda bilarna börjar bromsa vid den gula linjen." },
        { at: 0.38, text: "Vid 30 km/h stannar bilen redan efter ca 4,5 meter." },
        { at: 0.65, text: "Vid 90 km/h (3× farten) blir bromssträckan 3 × 3 = 9 gånger längre!" }
      ]
    },
    {
      id: "ts-002",
      category: "trafiksakerhet",
      level: "grund",
      sceneId: "sign-wildlife",
      question: "När på dygnet är risken för viltolyckor med älg och rådjur som störst, och hur minskar du risken bäst?",
      options: [
        "Mitt på dagen – håll dig nära mittlinjen i full fart.",
        "I gryning och skymning – sänk farten och låt blicken svepa längs skogsbryn och diken.",
        "Bara efter midnatt – kör med varningsblinkers tända genom skogen.",
        "Risken är lika stor hela dygnet – tuta vid varje viltvarningsskylt."
      ],
      correctIndex: 1,
      explanation: "Älg och rådjur rör sig mest i gryning och skymning. Sänkt fart och en rörlig, bred blick mot skogsbryn och diken ger dig tid att stanna – och tänk på att fler djur ofta följer efter.",
      lawRef: "Vägmärkesförordningen (2007:90) 2 kap. 5 § (A19 Varning för djur) samt Trafikförordningen 3 kap. 14–15 §§."
    },
    {
      id: "fo-001",
      category: "fordon",
      level: "grund",
      sceneId: "sign-slippery",
      question: "Det är vinterväglag i januari och du kör en vanlig personbil. Vilket är det minsta tillåtna mönsterdjupet i vinterdäcken?",
      options: [
        "Minst 1,6 millimeter.",
        "Minst 3 millimeter.",
        "Minst 4 millimeter.",
        "Minst 5 millimeter."
      ],
      correctIndex: 1,
      explanation: "Vid vinterväglag (1 december–31 mars) måste personbil ha vinterdäck med minst 3,0 millimeters mönsterdjup. För sommardäck på barmark är gränsen 1,6 millimeter.",
      lawRef: "Trafikförordningen (1998:1276) 4 kap. 18 a § samt Transportstyrelsens föreskrifter (minst 3,0 mm vid vinterväglag)."
    },
    {
      id: "fo-002",
      category: "fordon",
      level: "prov",
      sceneId: "sign-trailer",
      question: "Med vanligt B-körkort får du alltid dra ett lätt släp (totalvikt högst 750 kg). När får du även dra ett släp med totalvikt över 750 kg på vanligt B-körkort?",
      options: [
        "Aldrig – släp över 750 kg kräver alltid utökat B (B96) eller BE-körkort.",
        "När bilens och släpets sammanlagda totalvikt är högst 3 500 kg.",
        "Bara om släpet är olastat när du kör.",
        "När släpets tjänstevikt är lägre än halva bilens vikt."
      ],
      correctIndex: 1,
      explanation: "Med vanligt B-körkort får du dra släp över 750 kg i totalvikt så länge bilens totalvikt + släpets totalvikt tillsammans är högst 3 500 kg.",
      lawRef: "Körkortslagen (1998:488) 2 kap. 5 § (behörighet B upp till 3 500 kg sammanlagd totalvikt)."
    },
    {
      id: "mi-001",
      category: "miljo",
      level: "grund",
      sceneId: "sign-eco",
      question: "Du ser långt fram att trafikljuset slår om till rött. Hur saktar du in för att spara mest bränsle i en modern bil?",
      options: [
        "Tryck ner kopplingen direkt och rulla i friläge fram till ljuset.",
        "Släpp gasen tidigt och låt bilen rulla med växeln i (motorbromsa).",
        "Håll farten uppe och bromsa bestämt de sista 20 metrarna.",
        "Stäng av tändningen medan bilen rullar."
      ],
      correctIndex: 1,
      explanation: "När du släpper gasen med växeln ilagd (motorbromsar) stängs bränsletillförseln av helt – 0,0 liter/mil. I friläge drar motorn däremot bränsle på tomgång.",
      lawRef: "Kursplan för B-körkort (TSFS 2011:20) område Miljö (planerad körning och motorbromsning)."
    },
    {
      id: "pe-001",
      category: "person",
      level: "medel",
      sceneId: "sign-alcohol",
      question: "Var går den lagliga gränsen för rattfylleri i Sverige, och går det att skynda på kroppens förbränning av alkohol?",
      options: [
        "0,5 promille – starkt kaffe och en promenad snabbar på förbränningen.",
        "0,2 promille – och varken kaffe, bastu eller motion gör att alkoholen försvinner snabbare.",
        "0,0 promille – kall dusch och mycket vatten halverar tiden.",
        "0,2 promille – men en rejäl måltid efteråt sänker promillen direkt."
      ],
      correctIndex: 1,
      explanation: "Gränsen för rattfylleri i Sverige är 0,2 promille i blodet (0,10 mg/l i utandningsluften). Levern bränner alkohol i jämn takt – bara tid gör dig nykter.",
      lawRef: "Lag (1951:649) om straff för vissa trafikbrott 4 § (rattfylleri vid 0,2 promille)."
    }
  ];

  var questionBank = STARTER_QUESTIONS.slice();
  var selectedLevel = "alla";
  var selectedQuestionFilter = "alla";
  var session = null;
  var timerInterval = null;
  var trainingTimerEnabled = false;
  var audioCtx = null;
  var resetArmedUntil = 0;
  var exitExamArmedUntil = 0;

  var inlineWb = { active: false, question: null, playing: false, audioOn: true, finished: false };
  var speechToken = 0;
  var activeSpeechMode = "";

  function injectStyles() {
    if (document.getElementById("gs-v4-styles")) return;
    var st = document.createElement("style");
    st.id = "gs-v4-styles";
    st.textContent =
      ".btn:disabled,.inline-wb-btn:disabled{opacity:0.38;cursor:not-allowed;pointer-events:none}" +
      ".option-card.is-selected{background:var(--blue-soft);border-color:var(--blue)}" +
      ".option-card.is-selected .option-letter{background:var(--blue);border-color:var(--blue);color:#fff}" +
      ".option-card.is-reading{border-color:#f59e0b;background:#fffbeb;box-shadow:0 0 0 2px rgba(245,158,11,0.22)}" +
      ".option-card.is-reading .option-letter{background:#f59e0b;border-color:#f59e0b;color:#fff}" +
      ".option-result-tag{margin-left:auto;flex:0 0 auto;font-size:0.74rem;font-weight:800;padding:3px 8px;border-radius:999px;white-space:nowrap}" +
      ".tag-correct{background:#0d7a5f;color:#fff}.tag-wrong{background:#dc2626;color:#fff}" +
      ".law-box{margin-top:10px;padding:10px 12px;border-radius:10px;background:#eef6ff;border-left:4px solid #2563eb;font-size:0.84rem;color:#1e3a8a;line-height:1.45}" +
      ".law-box strong{display:block;font-size:0.74rem;text-transform:uppercase;letter-spacing:0.04em;color:#1d4ed8;margin-bottom:2px}" +
      ".explain-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
      ".explain-actions .btn-whiteboard{margin-top:0;flex:1 1 210px;width:auto}" +
      ".btn-audio-read{background:#fff;border:1.5px solid var(--border-strong);color:var(--text-main)}" +
      ".btn-audio-read.is-speaking{background:var(--warn-soft);border-color:#f59e0b;color:var(--warn)}" +
      ".question-listen-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}" +
      ".btn-listen-q{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--border-strong);background:var(--bg-subtle);font-size:0.8rem;font-weight:700;color:var(--text-secondary);transition:all 0.14s ease}" +
      ".btn-listen-q:hover{border-color:var(--brand);color:var(--brand);background:#f4fbf8}" +
      ".btn-listen-q.is-speaking{background:var(--warn-soft);border-color:#f59e0b;color:var(--warn)}" +
      ".study-visual-zone{position:relative;flex-direction:column;gap:8px}" +
      ".study-visual-zone.has-player{height:auto;min-height:275px;max-height:49dvh}" +
      "@media(min-width:900px){.study-visual-zone.has-player{max-height:none}}" +
      ".stage-anim-badge{position:absolute;top:12px;left:14px;z-index:5;background:rgba(15,23,42,0.86);border:1px solid #334155;color:#fde68a;font-size:0.73rem;font-weight:700;padding:4px 10px;border-radius:999px;pointer-events:none}" +
      ".inline-wb-bar{width:100%;max-width:720px;background:#1e293b;border:1px solid #334155;border-radius:12px;padding:9px 12px;color:#f8fafc}" +
      ".inline-wb-caption{margin:0 0 7px;font-size:0.85rem;line-height:1.35;color:#fde68a;font-weight:600;min-height:1.25em}" +
      ".inline-wb-progress{width:100%;height:5px;background:#0f172a;border-radius:999px;overflow:hidden;margin-bottom:8px}" +
      ".inline-wb-fill{height:100%;width:0%;background:#10b981;border-radius:999px}" +
      ".inline-wb-controls{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
      ".inline-wb-btn{border:1px solid #475569;background:#0f172a;color:#e2e8f0;padding:5px 11px;border-radius:8px;font-size:0.78rem;font-weight:700}" +
      ".inline-wb-btn.is-active{background:var(--brand);border-color:var(--brand-bright);color:#fff}" +
      ".level-help-line{width:100%;font-size:0.82rem;color:var(--text-muted);margin:6px 0 12px}" +
      ".chip-btn.is-locked{opacity:0.72;border-style:dashed}" +
      ".info-tip-btn{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;margin-left:4px;border-radius:50%;border:1px solid var(--border-strong);background:#fff;color:var(--brand);font-size:0.76rem;font-weight:800;line-height:1;vertical-align:middle;padding:0}" +
      ".info-tip-btn:hover{background:var(--brand);color:#fff;border-color:var(--brand)}" +
      ".info-tip-pill{display:inline-flex;align-items:center;gap:4px;padding:5px 11px;border-radius:999px;border:1px dashed var(--brand);background:var(--brand-soft);color:var(--brand);font-size:0.79rem;font-weight:700}" +
      ".gs-popover{position:fixed;z-index:150;width:min(320px,calc(100vw - 24px));background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;padding:12px 14px;box-shadow:0 16px 36px rgba(15,23,42,0.35);font-size:0.84rem;line-height:1.45}" +
      ".gs-popover-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}" +
      ".gs-popover-title{font-weight:800;color:#6ee7b7;font-size:0.85rem}" +
      ".gs-popover-close{background:none;border:none;color:#94a3b8;font-size:0.95rem;padding:2px 4px;line-height:1}" +
      ".overview-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:8px;margin:14px 0}" +
      ".ov-tile{position:relative;height:42px;border-radius:10px;border:1.5px solid var(--border-strong);background:#fff;font-weight:800;font-size:0.86rem;display:flex;align-items:center;justify-content:center}" +
      ".ov-tile.is-answered{background:var(--blue-soft);border-color:var(--blue);color:var(--blue)}" +
      ".ov-tile.is-skipped{border-style:dashed;background:var(--bg-subtle);color:var(--text-muted)}" +
      ".ov-tile.is-right{background:var(--brand-soft);border-color:var(--brand-bright);color:var(--brand)}" +
      ".ov-tile.is-wrong{background:var(--danger-soft);border-color:var(--danger);color:var(--danger)}" +
      ".ov-tile.is-current{outline:2.5px solid #0f172a;outline-offset:1px}" +
      ".ov-flag{position:absolute;top:2px;right:4px;font-size:0.65rem;color:#d97706}" +
      ".review-banner{background:var(--bg-subtle);border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:14px}" +
      ".gs-toast{position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:120;background:#0f172a;color:#f8fafc;padding:10px 16px;border-radius:999px;font-size:0.85rem;font-weight:600;box-shadow:0 10px 25px rgba(15,23,42,0.3);max-width:calc(100vw - 24px);text-align:center}" +
      "body.in-study-mode .gs-toast{bottom:20px}";
    document.head.appendChild(st);
  }

  // =========================================================
  // INFO-BUBBLOR (MUSPEKARE PA DATOR + TRYCK PA MOBIL)
  // =========================================================
  function initInfoTooltips() {
    var pop = document.createElement("div");
    pop.id = "gs-info-popover";
    pop.className = "gs-popover hidden";
    pop.setAttribute("role", "tooltip");
    pop.innerHTML =
      '<div class="gs-popover-head">' +
        '<span id="gs-pop-title" class="gs-popover-title"></span>' +
        '<button type="button" id="gs-pop-close" class="gs-popover-close" aria-label="Stäng">✕</button>' +
      "</div>" +
      '<div id="gs-pop-body"></div>';
    document.body.appendChild(pop);

    var pinnedBtn = null;

    function hidePop() {
      pinnedBtn = null;
      pop.classList.add("hidden");
    }

    function showPopFor(btn) {
      var title = btn.getAttribute("data-tip-title") || "Förklaring";
      var body = btn.getAttribute("data-tip") || "";
      document.getElementById("gs-pop-title").textContent = title;
      document.getElementById("gs-pop-body").textContent = body;
      pop.classList.remove("hidden");

      var rect = btn.getBoundingClientRect();
      var pw = pop.offsetWidth || 300;
      var ph = pop.offsetHeight || 110;
      var left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));

      var top = rect.bottom + 8;
      if (top + ph > window.innerHeight - 12) {
        top = Math.max(12, rect.top - ph - 8);
      }
      pop.style.left = left + "px";
      pop.style.top = top + "px";
    }

    document.getElementById("gs-pop-close").addEventListener("click", function (e) {
      e.stopPropagation();
      hidePop();
    });

    document.addEventListener("click", function (e) {
      var tipBtn = e.target.closest("[data-tip]");
      if (tipBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (pinnedBtn === tipBtn) {
          hidePop();
        } else {
          pinnedBtn = tipBtn;
          showPopFor(tipBtn);
        }
        return;
      }
      if (!e.target.closest("#gs-info-popover")) {
        hidePop();
      }
    });

    document.addEventListener("mouseover", function (e) {
      if (pinnedBtn) return;
      if (!window.matchMedia || !window.matchMedia("(hover: hover)").matches) return;
      var tipBtn = e.target.closest("[data-tip]");
      if (tipBtn) showPopFor(tipBtn);
    });

    document.addEventListener("mouseout", function (e) {
      if (pinnedBtn) return;
      var tipBtn = e.target.closest("[data-tip]");
      if (tipBtn && !tipBtn.contains(e.relatedTarget)) {
        pop.classList.add("hidden");
      }
    });

    window.addEventListener("scroll", function () {
      if (!pop.classList.contains("hidden")) hidePop();
    }, { passive: true });
  }

  // =========================================================
  // SVENSK ROSTMOTOR + FRAGE- & SVARSUPPLASNING
  // =========================================================
  function playTone(ok) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.type = ok ? "sine" : "triangle";
      osc.frequency.setValueAtTime(ok ? 523 : 300, now);
      osc.frequency.setValueAtTime(ok ? 659 : 240, now + 0.11);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch (e) {}
  }

  function pickBestSwedishVoice() {
    if (!("speechSynthesis" in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var best = null;
    var bestScore = -999;

    for (var i = 0; i < voices.length; i += 1) {
      var v = voices[i];
      var lang = (v.lang || "").toLowerCase();
      if (lang.indexOf("sv") !== 0) continue;

      var name = (v.name || "").toLowerCase();
      var score = 10;
      if (lang === "sv-se" || lang === "sv_se") score += 5;
      if (name.indexOf("natural") !== -1 || name.indexOf("neural") !== -1 || name.indexOf("online") !== -1) score += 45;
      if (name.indexOf("enhanced") !== -1 || name.indexOf("premium") !== -1) score += 35;
      if (name.indexOf("sofie") !== -1 || name.indexOf("mattias") !== -1 || name.indexOf("hillevi") !== -1) score += 28;
      if (name.indexOf("alva") !== -1 || name.indexOf("klara") !== -1 || name.indexOf("google") !== -1) score += 22;
      if (name.indexOf("espeak") !== -1 || name.indexOf("compact") !== -1) score -= 20;

      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    return best;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = function () {
        window.speechSynthesis.getVoices();
      };
    }
  }

  function clearReadingHighlights() {
    document.querySelectorAll(".option-card.is-reading").forEach(function (c) {
      c.classList.remove("is-reading");
    });
    var qBtn = document.getElementById("btn-listen-question");
    if (qBtn) {
      qBtn.classList.remove("is-speaking");
      qBtn.textContent = "🔊 Lyssna på fråga & svar";
    }
    var expBtn = document.getElementById("btn-speak-exp");
    if (expBtn) {
      expBtn.classList.remove("is-speaking");
      expBtn.textContent = "🔊 Läs upp förklaring";
    }
  }

  function stopSpeech() {
    speechToken += 1;
    activeSpeechMode = "";
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    clearReadingHighlights();
  }

  function cleanTextForSpeech(raw) {
    return String(raw || "")
      .replace(/km\/h/g, "kilometer i timmen")
      .replace(/L\/mil/g, "liter per mil")
      .replace(/mg\/l/g, "milligram per liter")
      .replace(/1:a/g, "första")
      .replace(/2:a/g, "andra")
      .replace(/\u00d7/g, " gånger ")
      .replace(/\u2030/g, " promille ");
  }

  function speakSingleSegment(text, myToken, onDone) {
    if (!("speechSynthesis" in window) || !text) {
      if (onDone) setTimeout(onDone, 1200);
      return;
    }
    var spoken = cleanTextForSpeech(text);
    try {
      var u = new SpeechSynthesisUtterance(spoken);
      var bestVoice = pickBestSwedishVoice();
      if (bestVoice) u.voice = bestVoice;
      u.lang = "sv-SE";
      u.rate = 0.93;
      u.pitch = 1.0;

      var finished = false;
      function done() {
        if (finished) return;
        finished = true;
        if (speechToken === myToken && onDone) onDone();
      }
      u.onend = done;
      u.onerror = done;
      setTimeout(done, Math.max(2600, Math.min(14000, spoken.length * 80)));
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (onDone) setTimeout(onDone, 1500);
    }
  }

  function speakSegmentsQueue(segments, modeName) {
    stopSpeech();
    var myToken = (speechToken += 1);
    activeSpeechMode = modeName;

    try {
      if ("speechSynthesis" in window) window.speechSynthesis.resume();
    } catch (e) {}

    var idx = 0;
    function nextSeg() {
      if (speechToken !== myToken) return;
      if (idx >= segments.length) {
        stopSpeech();
        return;
      }
      var seg = segments[idx];
      idx += 1;
      if (seg.onStart) seg.onStart();
      speakSingleSegment(seg.text, myToken, function () {
        if (speechToken !== myToken) return;
        setTimeout(nextSeg, 200);
      });
    }

    setTimeout(nextSeg, 50);
  }

  function toggleListenQuestionAndOptions(item) {
    if (activeSpeechMode === "question") {
      stopSpeech();
      return;
    }
    if (inlineWb.playing && inlineWb.audioOn) {
      stopSpeech();
    }

    var q = item.question;
    var cards = document.querySelectorAll("#options-list .option-card");
    var qBtn = document.getElementById("btn-listen-question");

    var segs = [
      {
        text: q.question,
        onStart: function () {
          if (qBtn) {
            qBtn.classList.add("is-speaking");
            qBtn.textContent = "⏹ Stoppa uppläsning";
          }
          cards.forEach(function (c) { c.classList.remove("is-reading"); });
        }
      }
    ];

    item.optionOrder.forEach(function (canIdx, dispIdx) {
      segs.push({
        text: "Alternativ " + LETTERS[dispIdx] + ". " + q.options[canIdx],
        onStart: function () {
          cards.forEach(function (c, i) {
            c.classList.toggle("is-reading", i === dispIdx);
          });
        }
      });
    });

    speakSegmentsQueue(segs, "question");
  }

  function showToast(msg) {
    var old = document.querySelector(".gs-toast");
    if (old) old.remove();
    var d = document.createElement("div");
    d.className = "gs-toast";
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 3300);
  }

  function shuffle(arr) {
    var c = arr.slice();
    for (var i = c.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = c[i]; c[i] = c[j]; c[j] = t;
    }
    return c;
  }

  function getTotalAnsweredCount() {
    var st = window.GronStorage.getStats(questionBank);
    return (st.totalCorrect || 0) + (st.totalWrong || 0);
  }

  // =========================================================
  // RORLIG FORKLARING DIREKT I BILDRUTAN
  // =========================================================
  function updateStageAnimBadge(showBadge) {
    var vz = document.querySelector(".study-visual-zone");
    if (!vz) return;
    var old = document.getElementById("stage-anim-badge");
    if (old) old.remove();
    if (showBadge) {
      var b = document.createElement("div");
      b.id = "stage-anim-badge";
      b.className = "stage-anim-badge";
      b.textContent = "▶ Rörlig förklaring efter svar";
      vz.appendChild(b);
    }
  }

  function stopInlineWb(hideBar) {
    inlineWb.playing = false;
    if (window.Whiteboard) window.Whiteboard.pauseContinuous();
    if (activeSpeechMode === "wb") stopSpeech();
    if (hideBar) {
      inlineWb.active = false;
      inlineWb.finished = false;
      var bar = document.getElementById("inline-wb-bar");
      if (bar) bar.remove();
      var vz = document.querySelector(".study-visual-zone");
      if (vz) vz.classList.remove("has-player");
    }
  }

  function captionForProgress(q, p) {
    var caps = q.captions || [];
    if (caps.length === 0) return q.explanation;
    var chosen = caps[0].text;
    for (var i = 0; i < caps.length; i += 1) {
      if (p >= caps[i].at) chosen = caps[i].text;
    }
    return chosen;
  }

  function launchContinuousPlayback(q, restartFromZero, speakNow) {
    updateStageAnimBadge(false);
    inlineWb.playing = true;
    inlineWb.finished = false;
    var playBtn = document.getElementById("iwb-play");
    if (playBtn) {
      playBtn.textContent = "⏸ Pausa";
      playBtn.classList.add("is-active");
    }

    if (speakNow && inlineWb.audioOn) {
      speakSegmentsQueue([{ text: q.voiceScript || q.explanation }], "wb");
    }

    window.Whiteboard.playContinuous(
      document.getElementById("question-visual-stage"),
      q.sceneId,
      {
        restart: Boolean(restartFromZero),
        duration: q.animDuration || 7600,
        onProgress: function (p) {
          var fill = document.getElementById("iwb-fill");
          if (fill) fill.style.width = (p * 100).toFixed(1) + "%";
          var cap = document.getElementById("iwb-caption");
          if (cap) cap.textContent = captionForProgress(q, p);
        },
        onDone: function () {
          inlineWb.playing = false;
          inlineWb.finished = true;
          var pBtn = document.getElementById("iwb-play");
          if (pBtn) {
            pBtn.textContent = "↻ Spela igen";
            pBtn.classList.remove("is-active");
          }
        }
      }
    );
  }

  function startInlineWhiteboard(q, withVoice) {
    if (!window.Whiteboard || typeof window.Whiteboard.hasAnimation !== "function" || !window.Whiteboard.hasAnimation(q.sceneId)) {
      return;
    }
    stopInlineWb(true);
    inlineWb.active = true;
    inlineWb.question = q;
    if (typeof withVoice === "boolean") {
      inlineWb.audioOn = withVoice;
    }

    var vz = document.querySelector(".study-visual-zone");
    vz.classList.add("has-player");

    var bar = document.createElement("div");
    bar.id = "inline-wb-bar";
    bar.className = "inline-wb-bar";
    bar.innerHTML =
      '<p id="iwb-caption" class="inline-wb-caption"></p>' +
      '<div class="inline-wb-progress"><div id="iwb-fill" class="inline-wb-fill"></div></div>' +
      '<div class="inline-wb-controls">' +
        '<button type="button" id="iwb-play" class="inline-wb-btn is-active">⏸ Pausa</button>' +
        '<button type="button" id="iwb-audio" class="inline-wb-btn">' + (inlineWb.audioOn ? "🔊 Röst: På" : "🔇 Röst: Av") + "</button>" +
      "</div>";
    vz.appendChild(bar);

    document.getElementById("iwb-play").addEventListener("click", function () {
      if (inlineWb.playing) {
        stopInlineWb(false);
        var pBtn = document.getElementById("iwb-play");
        if (pBtn) {
          pBtn.textContent = "▶ Fortsätt";
          pBtn.classList.remove("is-active");
        }
      } else {
        launchContinuousPlayback(q, inlineWb.finished, inlineWb.audioOn);
      }
    });

    document.getElementById("iwb-audio").addEventListener("click", function () {
      inlineWb.audioOn = !inlineWb.audioOn;
      document.getElementById("iwb-audio").textContent = inlineWb.audioOn ? "🔊 Röst: På" : "🔇 Röst: Av";
      if (!inlineWb.audioOn) {
        if (activeSpeechMode === "wb") stopSpeech();
      } else {
        speakSegmentsQueue([{ text: q.voiceScript || q.explanation }], "wb");
      }
    });

    launchContinuousPlayback(q, true, Boolean(withVoice));
  }

  // =========================================================
  // STARTSIDA, NIVAVAL, MINA FRAGOR & STATISTIK
  // =========================================================
  function renderLevelControls() {
    var filterBox = document.querySelector(".level-filter");
    if (!filterBox) return;
    var answeredTotal = getTotalAnsweredCount();
    var unlocked = answeredTotal >= ADAPTIVE_UNLOCK_COUNT;
    if (selectedLevel === "anpassad" && !unlocked) selectedLevel = "alla";

    filterBox.innerHTML =
      '<button type="button" class="chip-btn ' + (selectedLevel === "alla" ? "is-active" : "") + '" data-level="alla">Blandat</button>' +
      '<button type="button" class="chip-btn ' + (selectedLevel === "grund" ? "is-active" : "") + '" data-level="grund">Grund</button>' +
      '<button type="button" class="chip-btn ' + (selectedLevel === "medel" ? "is-active" : "") + '" data-level="medel">Medel</button>' +
      '<button type="button" class="chip-btn ' + (selectedLevel === "prov" ? "is-active" : "") + '" data-level="prov">Provnivå</button>' +
      '<button type="button" class="chip-btn ' +
        (selectedLevel === "anpassad" ? "is-active" : "") +
        (unlocked ? "" : " is-locked") +
        '" data-level="anpassad">' +
        (unlocked ? "★ Anpassad nivå" : "🔒 Anpassad (" + answeredTotal + "/" + ADAPTIVE_UNLOCK_COUNT + ")") +
      "</button>";

    var helpEl = document.getElementById("level-help-line");
    if (!helpEl) {
      helpEl = document.createElement("div");
      helpEl.id = "level-help-line";
      helpEl.className = "level-help-line";
      var catGrid = document.getElementById("category-grid");
      catGrid.parentNode.insertBefore(helpEl, catGrid);
    }
    helpEl.textContent =
      LEVEL_INFO[selectedLevel] +
      (unlocked
        ? ""
        : " • ★ Anpassad nivå låses upp efter " + ADAPTIVE_UNLOCK_COUNT + " besvarade frågor.");

    filterBox.querySelectorAll(".chip-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lvl = btn.getAttribute("data-level");
        if (lvl === "anpassad" && !unlocked) {
          showToast(
            "Anpassad nivå låses upp vid " +
              ADAPTIVE_UNLOCK_COUNT +
              " besvarade frågor (du har " +
              answeredTotal +
              "/" +
              ADAPTIVE_UNLOCK_COUNT +
              " hittills)."
          );
          return;
        }
        selectedLevel = lvl;
        renderHomeView();
        showToast("Vald nivå: " + btn.textContent.replace("★ ", ""));
      });
    });
  }

  function renderHomeView() {
    var summary = window.GronStorage.getSummary(questionBank);
    var plan = window.GronStorage.getExamPlan(summary.totalBank, summary.masteredCount);

    document.getElementById("active-profile-name").textContent = window.GronStorage.getActiveProfileName();
    document.querySelectorAll(".profile-btn").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-profile") === window.GronStorage.getActiveProfileName());
    });

    document.getElementById("stat-explored-text").textContent =
      summary.exploredPct + " % (" + summary.exploredCount + "/" + summary.totalBank + ")";
    document.getElementById("stat-explored-bar").style.width = summary.exploredPct + "%";
    document.getElementById("stat-mastered-text").textContent =
      summary.masteredPct + " % (" + summary.masteredCount + "/" + summary.totalBank + ")";
    document.getElementById("stat-mastered-bar").style.width = summary.masteredPct + "%";

    var wb = document.getElementById("nav-wrong-badge");
    wb.textContent = String(summary.wrongCount);
    wb.classList.toggle("hidden", summary.wrongCount === 0);

    document.getElementById("home-mistakes-desc").textContent =
      summary.wrongCount > 0
        ? "Du har " + summary.wrongCount + " felsvar att träna bort med facit & lagstöd."
        : "Inga sparade felsvar just nu – snyggt jobbat!";

    var banner = document.getElementById("daily-review-banner");
    var rBtn = document.getElementById("btn-start-review");
    if (summary.readyGreenCount > 0) {
      banner.classList.remove("hidden");
      document.getElementById("daily-review-title").textContent =
        summary.readyGreenCount + " gula frågor (1/2) är redo att bli Grön Signal idag!";
      document.getElementById("daily-review-sub").textContent = "Vilotiden är klar – svara rätt nu så blir de 2/2 Grön Signal.";
      rBtn.classList.remove("hidden");
    } else if (summary.restingYellowCount > 0) {
      banner.classList.remove("hidden");
      document.getElementById("daily-review-title").textContent =
        summary.restingYellowCount + " gula frågor (1/2) vilar just nu";
      document.getElementById("daily-review-sub").textContent =
        "Hjärnan sparar reglerna i sömnen. Kom tillbaka imorgon för att göra dem 2/2 gröna.";
      rBtn.classList.add("hidden");
    } else {
      banner.classList.add("hidden");
    }

    var savedDate = window.GronStorage.getExamDate();
    document.getElementById("exam-date-input").value = savedDate;
    document.getElementById("btn-clear-exam-date").classList.toggle("hidden", !savedDate);
    var mp = document.getElementById("exam-mode-pill");
    mp.className = "mode-pill " + plan.pillClass;
    mp.textContent = plan.label;
    document.getElementById("exam-date-hint").textContent = plan.hint;

    renderLevelControls();

    document.querySelectorAll("#category-grid .category-tile").forEach(function (tile) {
      var k = tile.getAttribute("data-category");
      var d = summary.byCategory[k] || { total: 0, explored: 0, mastered: 0, wrong: 0 };
      var dot = "dot-neutral";
      var txt = "Ej testad (" + d.total + " frågor)";
      if (d.total > 0 && d.mastered === d.total) { dot = "dot-green"; txt = "Grön Signal (" + d.mastered + "/" + d.total + ")"; }
      else if (d.wrong > 0) { dot = "dot-red"; txt = d.wrong + " felsvar • " + d.mastered + "/" + d.total + " gröna"; }
      else if (d.explored > 0) { dot = "dot-yellow"; txt = "På väg (" + d.mastered + "/" + d.total + " gröna)"; }

      if (selectedLevel === "grund" || selectedLevel === "medel" || selectedLevel === "prov") {
        var matchCount = questionBank.filter(function (q) {
          return q.category === k && q.level === selectedLevel;
        }).length;
        txt += " • " + (matchCount > 0 ? matchCount + " på vald nivå" : "alla nivåer visas");
      }

      tile.querySelector(".category-meta").innerHTML = '<span class="status-dot ' + dot + '"></span> ' + txt;
    });
  }

  function renderQuestionsView() {
    var summary = window.GronStorage.getSummary(questionBank);
    document.getElementById("wrong-count-inline").textContent = String(summary.wrongCount);
    var listEl = document.getElementById("questions-review-list");
    var filtered = questionBank.filter(function (q) {
      var r = window.GronStorage.getQuestionRecord(q.id);
      if (selectedQuestionFilter === "wrong") return r.status === "wrong";
      if (selectedQuestionFilter === "learning") return r.status === "learning";
      if (selectedQuestionFilter === "mastered") return r.status === "mastered";
      if (selectedQuestionFilter === "flagged") return r.flagged;
      return r.attempts > 0 || r.flagged;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="empty-state"><p>Inga frågor i detta filter ännu.</p></div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (q) {
      var r = window.GronStorage.getQuestionRecord(q.id);
      var hasAnim = window.Whiteboard && window.Whiteboard.hasAnimation(q.sceneId);
      var dot = r.status === "mastered" ? "dot-green" : r.status === "learning" ? "dot-yellow" : r.status === "wrong" ? "dot-red" : "dot-neutral";
      var label = r.status === "mastered" ? "Grön (2/2)" : r.status === "learning" ? "På väg (1/2)" : r.status === "wrong" ? "Felsvar" : "Flaggad";
      return (
        '<button type="button" class="review-item" data-qid="' + q.id + '">' +
          '<div style="min-width:0;">' +
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">' +
              '<span class="status-dot ' + dot + '"></span>' +
              '<strong style="font-size:0.84rem;">' + (CATEGORY_META[q.category] || { short: q.category }).short + "</strong>" +
              (hasAnim ? '<span class="meta-pill">▶ Rörlig scen</span>' : "") +
              (r.flagged ? '<span class="meta-pill meta-neutral">⚑ Flaggad</span>' : "") +
            "</div>" +
            '<div style="font-size:0.9rem;color:var(--text-secondary);">' + q.question + "</div>" +
          "</div>" +
          '<span class="meta-pill meta-neutral">' + label + " →</span>" +
        "</button>"
      );
    }).join("");

    listEl.querySelectorAll("[data-qid]").forEach(function (b) {
      b.addEventListener("click", function () {
        var found = questionBank.find(function (x) { return x.id === b.getAttribute("data-qid"); });
        if (found) startSession({ mode: "training", title: "Vald fråga", questions: [found] });
      });
    });
  }

  function renderStatsView() {
    var stats = window.GronStorage.getStats(questionBank);
    var fmt = window.GronStorage.formatDuration;
    document.getElementById("kpi-time-total").textContent = fmt(stats.totalSeconds);
    document.getElementById("kpi-time-week").textContent = "Denna vecka: " + fmt(stats.weekSeconds);
    document.getElementById("kpi-accuracy").textContent = stats.accuracyPct !== null ? stats.accuracyPct + " %" : "– %";
    document.getElementById("kpi-right-wrong").textContent = stats.totalCorrect + " rätt • " + stats.totalWrong + " fel";
    document.getElementById("kpi-exams-passed").textContent = stats.examsPassed + " / " + stats.examsTotal;
    document.getElementById("kpi-first-try").textContent = "Klarade på 1:a försöket: " + stats.firstTryPassed;
    document.getElementById("kpi-streak").textContent = stats.streakDays + " dagar";

    document.getElementById("stats-areas-list").innerHTML = Object.keys(CATEGORY_META).map(function (k) {
      var d = stats.byCategory[k] || { total: 0, mastered: 0 };
      var pct = d.total > 0 ? Math.round((d.mastered / d.total) * 100) : 0;
      return (
        '<div class="progress-box">' +
          '<div class="progress-header"><span class="progress-label">' + CATEGORY_META[k].name + '</span><span class="progress-value text-brand">' + pct + " % Grön (" + d.mastered + "/" + d.total + ")</span></div>" +
          '<div class="progress-track"><div class="progress-fill fill-green" style="width:' + pct + '%;"></div></div>' +
        "</div>"
      );
    }).join("");

    var hEl = document.getElementById("stats-exam-history");
    hEl.innerHTML = stats.examHistory.length === 0
      ? '<div class="empty-state-compact">Inga genomförda övningsprov ännu.</div>'
      : stats.examHistory.map(function (ex) {
          return (
            '<div class="review-item" style="cursor:default;">' +
              "<div><strong>" + ex.score + " av " + ex.maxScore + " rätt (" + ex.percent + ' %)</strong><div class="muted-text">' + ex.dateStr + " • Tid: " + fmt(ex.durationSec) + "</div></div>" +
              '<span class="verdict-badge ' + (ex.passed ? "verdict-correct" : "verdict-wrong") + '">' + (ex.passed ? "Godkänd" : "Ej godkänd") + "</span>" +
            "</div>"
          );
        }).join("");
  }

  function renderAllViews() {
    renderHomeView();
    renderQuestionsView();
    renderStatsView();
  }

  function switchView(name) {
    stopSpeech();
    stopInlineWb(true);
    var isStudy = name === "study";
    document.body.classList.toggle("in-study-mode", isStudy);
    document.querySelectorAll(".view").forEach(function (v) { v.classList.remove("is-active"); });
    var t = document.getElementById("view-" + name);
    if (t) t.classList.add("is-active");
    document.querySelectorAll("[data-nav]").forEach(function (b) {
      if (!b.classList.contains("brand-btn")) b.classList.toggle("is-active", b.getAttribute("data-nav") === name);
    });
    if (!isStudy) {
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      renderAllViews();
      window.scrollTo(0, 0);
    }
  }

  function buildQueue(categoryKey, limit) {
    var summary = window.GronStorage.getSummary(questionBank);
    var pool = categoryKey
      ? questionBank.filter(function (q) { return q.category === categoryKey; })
      : questionBank.slice();

    if (selectedLevel === "grund" || selectedLevel === "medel" || selectedLevel === "prov") {
      var lvlMatches = pool.filter(function (q) { return q.level === selectedLevel; });
      if (lvlMatches.length > 0) pool = lvlMatches;
    }

    var scored = shuffle(pool).map(function (q) {
      var r = window.GronStorage.getQuestionRecord(q.id);
      var ready = window.GronStorage.isReadyForGreen(q.id, summary.totalBank, summary.masteredCount);
      var p = r.status === "wrong" ? 100 : ready ? 90 : r.status === "unseen" ? 75 : r.status === "learning" ? 25 : 10;

      if (selectedLevel === "anpassad") {
        var catStat = summary.byCategory[q.category] || { total: 1, mastered: 0, wrong: 0 };
        var strongArea = catStat.wrong === 0 && catStat.mastered / Math.max(1, catStat.total) >= 0.4;
        if (strongArea && q.level === "prov") p += 18;
        if (!strongArea && q.level === "grund") p += 15;
      }
      return { q: q, p: p };
    });

    scored.sort(function (a, b) { return b.p - a.p; });
    return scored.slice(0, limit || 15).map(function (x) { return x.q; });
  }

  // =========================================================
  // PLUGGVY, LYSSNA-KNAPP, PROVOVERSIKT & EFTERGRANSKNING
  // =========================================================
  function startSession(cfg) {
    if (!cfg.questions || cfg.questions.length === 0) {
      showToast("Inga frågor matchar ditt val just nu.");
      return;
    }
    var isExam = cfg.mode === "exam";
    session = {
      mode: cfg.mode,
      examSetId: cfg.examSetId || "set_" + Date.now(),
      items: cfg.questions.map(function (q) {
        return { question: q, optionOrder: shuffle([0, 1, 2, 3]), chosenCanonical: null, answered: false, retry: false };
      }),
      index: 0,
      startedAt: Date.now(),
      remainingSec: isExam ? 50 * 60 : 0,
      elapsedSec: 0,
      showingOverview: false,
      finished: false,
      summaryMeta: null
    };

    switchView("study");
    startTimer();
    renderStudyScreen(false);
  }

  function formatClock(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
  }

  function syncTimerUI() {
    var btn = document.getElementById("btn-timer-toggle");
    var txt = document.getElementById("study-timer-text");
    if (!session || !btn || !txt) return;
    if (session.mode === "exam" && !session.finished) {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = "Tid: " + formatClock(session.remainingSec);
    } else if (trainingTimerEnabled && !session.finished) {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = "Tid: " + formatClock(session.elapsedSec);
    } else {
      btn.setAttribute("aria-pressed", "false");
      txt.textContent = session.finished ? "Klar" : "Tid: Av";
    }
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    syncTimerUI();
    timerInterval = setInterval(function () {
      if (!session || session.finished || document.visibilityState !== "visible") return;
      if (session.mode === "exam") {
        session.remainingSec -= 1;
        syncTimerUI();
        if (session.remainingSec <= 0) finalizeSession(true);
      } else if (trainingTimerEnabled) {
        session.elapsedSec += 1;
        syncTimerUI();
      }
    }, 1000);
  }

  function renderExamOverviewPanel(inner) {
    var answeredCount = session.items.filter(function (it) { return it.chosenCanonical !== null; }).length;
    var skippedCount = session.items.length - answeredCount;
    var flaggedCount = session.items.filter(function (it) {
      return window.GronStorage.getQuestionRecord(it.question.id).flagged;
    }).length;

    inner.innerHTML =
      '<div class="review-banner">' +
        '<h2 style="margin:0 0 6px;font-size:1.15rem;">Provöversikt innan inlämning</h2>' +
        '<p class="muted-text" style="margin:0;">' +
          "Besvarade: <strong>" + answeredCount + "/" + session.items.length + "</strong> • " +
          "Obesvarade/överhoppade: <strong>" + skippedCount + "</strong> • " +
          "Flaggade: <strong>" + flaggedCount + "</strong>" +
        "</p>" +
        '<div class="overview-grid">' +
          session.items.map(function (it, idx) {
            var fl = window.GronStorage.getQuestionRecord(it.question.id).flagged;
            var cls = it.chosenCanonical !== null ? "is-answered" : "is-skipped";
            if (idx === session.index) cls += " is-current";
            return (
              '<button type="button" class="ov-tile ' + cls + '" data-jump="' + idx + '">' +
                (idx + 1) +
                (fl ? '<span class="ov-flag">⚑</span>' : "") +
              "</button>"
            );
          }).join("") +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px;">' +
          '<button type="button" id="btn-back-to-q" class="btn btn-ghost">← Tillbaka till fråga ' + (session.index + 1) + "</button>" +
          '<button type="button" id="btn-submit-exam-now" class="btn btn-brand">Lämna in &amp; rätta provet ✓</button>' +
        "</div>" +
      "</div>";

    inner.querySelectorAll("[data-jump]").forEach(function (b) {
      b.addEventListener("click", function () {
        session.index = Number(b.getAttribute("data-jump"));
        session.showingOverview = false;
        renderStudyScreen(false);
      });
    });
    document.getElementById("btn-back-to-q").addEventListener("click", function () {
      session.showingOverview = false;
      renderStudyScreen(false);
    });
    document.getElementById("btn-submit-exam-now").addEventListener("click", function () {
      finalizeSession(false);
    });
  }

  function renderStudyScreen(autoPlayVisualNow) {
    if (!session) return;
    stopSpeech();
    stopInlineWb(true);

    var ovBtn = document.getElementById("btn-exam-overview");
    if (ovBtn) {
      if (session.mode === "exam" && !session.finished) {
        var ansCnt = session.items.filter(function (x) { return x.chosenCanonical !== null; }).length;
        ovBtn.classList.remove("hidden");
        ovBtn.textContent = "☷ Översikt (" + ansCnt + "/" + session.items.length + ")";
      } else {
        ovBtn.classList.add("hidden");
      }
    }

    var contentZone = document.getElementById("study-content-zone");
    if (!autoPlayVisualNow) contentZone.scrollTop = 0;
    var inner = contentZone.querySelector(".study-content-inner");

    var item = session.items[session.index];
    var q = item.question;
    var rec = window.GronStorage.getQuestionRecord(q.id);
    var totalItems = session.items.length;
    var isLastItem = session.index === totalItems - 1;
    var hasAnim = Boolean(
      window.Whiteboard &&
      typeof window.Whiteboard.hasAnimation === "function" &&
      window.Whiteboard.hasAnimation(q.sceneId)
    );
    var showFacit = session.finished || (session.mode === "training" && item.answered);

    document.getElementById("study-progress-text").textContent =
      (session.finished ? "Granska svar " : "Fråga ") + (session.index + 1) + " av " + totalItems;
    document.getElementById("study-category-pill").textContent =
      (CATEGORY_META[q.category] || { short: q.category }).short;
    document.getElementById("study-status-pill").textContent =
      session.finished ? "Facit & Genomgång" : session.mode === "exam" ? "Övningsprov" : "Träning";
    document.getElementById("btn-flag-question").setAttribute("aria-pressed", rec.flagged ? "true" : "false");

    if (window.Whiteboard && typeof window.Whiteboard.renderStatic === "function") {
      window.Whiteboard.renderStatic(document.getElementById("question-visual-stage"), q.sceneId);
    }
    updateStageAnimBadge(hasAnim && !showFacit && session.mode === "training");

    if (session.mode === "exam" && !session.finished && session.showingOverview) {
      renderExamOverviewPanel(inner);
      return;
    }

    var isCorrect = item.chosenCanonical === q.correctIndex;

    var reviewHeaderHtml = "";
    if (session.finished && session.summaryMeta) {
      var sm = session.summaryMeta;
      reviewHeaderHtml =
        '<div class="review-banner">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            "<div>" +
              '<strong style="font-size:1.05rem;">Resultat: ' + sm.score + " av " + sm.max + " rätt (" + sm.pct + " %)</strong> " +
              (sm.isExam
                ? '<span class="verdict-badge ' + (sm.passed ? "verdict-correct" : "verdict-wrong") + '">' + (sm.passed ? "Godkänt!" : "Ej godkänt (80 % krävs)") + "</span>"
                : "") +
            "</div>" +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (sm.wrongQuestions.length > 0
                ? '<button type="button" id="btn-train-these-wrong" class="btn btn-sm btn-danger-soft">Träna på mina ' + sm.wrongQuestions.length + " fel</button>"
                : "") +
              '<button type="button" id="btn-done-home" class="btn btn-sm btn-brand">Till översikten</button>' +
            "</div>" +
          "</div>" +
          (totalItems > 1
            ? '<p class="muted-text" style="margin:6px 0 4px;">Klicka på ett frågenummer för att bläddra mellan dina svar:</p>' +
              '<div class="overview-grid">' +
                session.items.map(function (it, idx) {
                  var ok = it.chosenCanonical === it.question.correctIndex;
                  var cls = ok ? "is-right" : "is-wrong";
                  if (idx === session.index) cls += " is-current";
                  return '<button type="button" class="ov-tile ' + cls + '" data-rev-idx="' + idx + '">' + (idx + 1) + "</button>";
                }).join("") +
              "</div>"
            : "") +
        "</div>";
    }

    var optionsHtml = item.optionOrder.map(function (canIdx, dispIdx) {
      var cls = "";
      var tag = "";
      var dis = showFacit ? "disabled" : "";
      if (!showFacit && session.mode === "exam" && item.chosenCanonical === canIdx) {
        cls = "is-selected";
      } else if (showFacit) {
        if (canIdx === q.correctIndex) {
          cls = "is-correct";
          tag = '<span class="option-result-tag tag-correct">✓ Rätt svar</span>';
        } else if (canIdx === item.chosenCanonical) {
          cls = "is-wrong";
          tag = '<span class="option-result-tag tag-wrong">✕ Ditt val</span>';
        }
      }
      return (
        '<button type="button" class="option-card ' + cls + '" data-can="' + canIdx + '" ' + dis + ">" +
          '<span class="option-letter">' + LETTERS[dispIdx] + "</span>" +
          '<span class="option-label">' + q.options[canIdx] + "</span>" +
          tag +
        "</button>"
      );
    }).join("");

    var facitHtml = "";
    if (showFacit) {
      var skippedNote = item.chosenCanonical === null ? " (Överhoppad)" : "";
      facitHtml =
        '<div id="explanation-box" class="explanation-box">' +
          '<div class="explanation-header">' +
            '<span class="verdict-badge ' + (isCorrect ? "verdict-correct" : "verdict-wrong") + '">' +
              (isCorrect ? "✓ Rätt svar!" : "✕ Fel svar" + skippedNote) +
            "</span>" +
            '<span class="memory-note">' + (item.memoryNote || "") + "</span>" +
          "</div>" +
          '<p class="explanation-text">' + q.explanation + "</p>" +
          (q.lawRef ? '<div class="law-box"><strong>⚖️ Lagstöd &amp; regelkälla</strong>' + q.lawRef + "</div>" : "") +
          '<div class="explain-actions">' +
            (hasAnim
              ? '<button type="button" id="btn-play-inline-wb" class="btn btn-sm btn-whiteboard">▶ Spela &amp; hör rörlig förklaring</button>'
              : "") +
            '<button type="button" id="btn-speak-exp" class="btn btn-sm btn-audio-read">🔊 Läs upp förklaring</button>' +
          "</div>" +
        "</div>";
    }

    var leftFooterHtml = '<button type="button" id="btn-report-error" class="text-link-btn muted-link">Rapportera fel</button>';
    var rightFooterHtml = "";

    if (session.finished) {
      leftFooterHtml =
        totalItems > 1
          ? '<button type="button" id="btn-prev-q" class="btn btn-ghost btn-sm" ' + (session.index === 0 ? "disabled" : "") + ">← Föregående svar</button>"
          : "<span></span>";
      rightFooterHtml = isLastItem
        ? '<button type="button" id="btn-finish-home" class="btn btn-brand btn-sm">Klar – till översikten ✓</button>'
        : '<button type="button" id="btn-next-q" class="btn btn-brand btn-sm">Nästa svar →</button>';
    } else if (session.mode === "exam") {
      leftFooterHtml =
        '<button type="button" id="btn-prev-q" class="btn btn-ghost btn-sm" ' + (session.index === 0 ? "disabled" : "") + ">← Föregående</button>";
      var nextLabel = isLastItem
        ? "Granska & lämna in →"
        : item.chosenCanonical === null
          ? "Hoppa över →"
          : "Nästa fråga →";
      rightFooterHtml = '<button type="button" id="btn-next-q" class="btn btn-brand btn-sm">' + nextLabel + "</button>";
    } else if (item.answered) {
      if (totalItems === 1) {
        rightFooterHtml =
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (!isCorrect
              ? '<button type="button" id="btn-retry-single" class="btn btn-ghost btn-sm">Gör om frågan ↻</button>'
              : "") +
            '<button type="button" id="btn-finish-home" class="btn btn-brand btn-sm">Klar – till översikten ✓</button>' +
          "</div>";
      } else {
        rightFooterHtml =
          '<button type="button" id="btn-next-q" class="btn btn-brand">' +
          (isLastItem ? "Se resultat & bläddra genom svar →" : "Nästa fråga →") +
          "</button>";
      }
    }

    inner.innerHTML =
      reviewHeaderHtml +
      '<div class="question-listen-row">' +
        '<button type="button" id="btn-listen-question" class="btn-listen-q">🔊 Lyssna på fråga &amp; svar</button>' +
      "</div>" +
      '<p id="question-text" class="question-text">' + q.question + "</p>" +
      '<div id="options-list" class="options-list">' + optionsHtml + "</div>" +
      facitHtml +
      '<div class="study-footer-bar">' + leftFooterHtml + rightFooterHtml + "</div>";

    document.getElementById("btn-listen-question").addEventListener("click", function () {
      toggleListenQuestionAndOptions(item);
    });

    inner.querySelectorAll(".option-card").forEach(function (b) {
      b.addEventListener("click", function () {
        onOptionSelect(Number(b.getAttribute("data-can")));
      });
    });

    var wbPlayBtn = document.getElementById("btn-play-inline-wb");
    if (wbPlayBtn) {
      wbPlayBtn.addEventListener("click", function () {
        startInlineWhiteboard(q, true);
      });
    }

    var spkBtn = document.getElementById("btn-speak-exp");
    if (spkBtn) {
      spkBtn.addEventListener("click", function () {
        if (activeSpeechMode === "explanation") {
          stopSpeech();
          return;
        }
        spkBtn.classList.add("is-speaking");
        spkBtn.textContent = "⏹ Stoppa";
        speakSegmentsQueue(
          [
            { text: "Rätt svar är: " + q.options[q.correctIndex] },
            { text: q.explanation },
            { text: q.lawRef ? "Lagstöd: " + q.lawRef : "" }
          ],
          "explanation"
        );
      });
    }

    var repBtn = document.getElementById("btn-report-error");
    if (repBtn) {
      repBtn.addEventListener("click", function () {
        document.getElementById("fb-question-id").textContent = q.id;
        document.getElementById("fb-comment").value = "";
        document.getElementById("feedback-modal").classList.remove("hidden");
      });
    }

    var prevBtn = document.getElementById("btn-prev-q");
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (session.index > 0) { session.index -= 1; renderStudyScreen(false); }
      });
    }

    var nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (session.finished) {
          if (session.index < session.items.length - 1) { session.index += 1; renderStudyScreen(false); }
          return;
        }
        if (session.index < session.items.length - 1) {
          session.index += 1;
          renderStudyScreen(false);
        } else if (session.mode === "exam") {
          session.showingOverview = true;
          renderStudyScreen(false);
        } else {
          finalizeSession(false);
        }
      });
    }

    var retrySingle = document.getElementById("btn-retry-single");
    if (retrySingle) {
      retrySingle.addEventListener("click", function () {
        startSession({ mode: "training", title: "Gör om fråga", questions: [q] });
      });
    }

    var finishHome = document.getElementById("btn-finish-home");
    if (finishHome) finishHome.addEventListener("click", function () { switchView("home"); });

    inner.querySelectorAll("[data-rev-idx]").forEach(function (b) {
      b.addEventListener("click", function () {
        session.index = Number(b.getAttribute("data-rev-idx"));
        renderStudyScreen(false);
      });
    });

    var trWrong = document.getElementById("btn-train-these-wrong");
    if (trWrong && session.summaryMeta) {
      trWrong.addEventListener("click", function () {
        startSession({ mode: "training", title: "Rensa felsvar", questions: session.summaryMeta.wrongQuestions });
      });
    }
    var dHome = document.getElementById("btn-done-home");
    if (dHome) dHome.addEventListener("click", function () { switchView("home"); });

    if (autoPlayVisualNow && hasAnim) {
      startInlineWhiteboard(q, false);
    }
  }

  function onOptionSelect(chosenCan) {
    if (!session || session.finished) return;
    stopSpeech();
    var item = session.items[session.index];
    var q = item.question;

    if (session.mode === "exam") {
      item.chosenCanonical = chosenCan;
      renderStudyScreen(false);
      return;
    }

    if (item.answered) return;
    item.answered = true;
    item.chosenCanonical = chosenCan;
    var ok = chosenCan === q.correctIndex;
    playTone(ok);

    var sumBefore = window.GronStorage.getSummary(questionBank);
    var res = window.GronStorage.recordAnswer(q.id, ok, {
      totalBankCount: sumBefore.totalBank,
      masteredCount: sumBefore.masteredCount,
      isSameSessionRetry: item.retry
    });
    item.memoryNote = res.memoryNote;

    if (!ok && !item.retry && session.items.length - session.index >= 6) {
      var pos = Math.min(session.items.length, session.index + 11);
      session.items.splice(pos, 0, {
        question: q,
        optionOrder: shuffle([0, 1, 2, 3]),
        chosenCanonical: null,
        answered: false,
        retry: true
      });
    }

    renderStudyScreen(true);
    setTimeout(function () {
      var eb = document.getElementById("explanation-box");
      if (eb) eb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  function finalizeSession(timeExpired) {
    if (!session) return;
    stopSpeech();
    session.finished = true;
    session.showingOverview = false;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    syncTimerUI();

    var isExam = session.mode === "exam";
    var sumBefore = window.GronStorage.getSummary(questionBank);
    var wrongQs = [];
    var seenWrong = {};
    var score = 0;

    session.items.forEach(function (it) {
      var ok = it.chosenCanonical === it.question.correctIndex;
      if (isExam) {
        var r = window.GronStorage.recordAnswer(it.question.id, ok, {
          totalBankCount: sumBefore.totalBank,
          masteredCount: sumBefore.masteredCount
        });
        it.memoryNote = r.memoryNote;
      }
      if (ok) score += 1;
      else if (!seenWrong[it.question.id]) {
        seenWrong[it.question.id] = true;
        wrongQs.push(it.question);
      }
    });

    var max = session.items.length;
    var pct = max > 0 ? Math.round((score / max) * 100) : 0;
    var passed = score >= Math.ceil(max * 0.8);

    if (isExam) {
      playTone(passed);
      window.GronStorage.recordExamResult({
        examSetId: session.examSetId,
        score: score,
        maxScore: max,
        totalQuestions: max,
        percent: pct,
        passed: passed,
        durationSec: Math.round((Date.now() - session.startedAt) / 1000)
      });
      if (timeExpired) showToast("Provtiden gick ut – här är din genomgång!");
    }

    session.summaryMeta = {
      isExam: isExam,
      score: score,
      max: max,
      pct: pct,
      passed: passed,
      wrongQuestions: wrongQs
    };
    session.index = 0;
    renderStudyScreen(false);
  }

  function bindEvents() {
    document.querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () { switchView(b.getAttribute("data-nav")); });
    });

    document.querySelectorAll(".profile-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var name = b.getAttribute("data-profile");
        window.GronStorage.setActiveProfile(name);
        renderAllViews();
        showToast("Bytte profil till " + name);
      });
    });

    var resetBtn = document.getElementById("btn-reset-profile");
    resetBtn.addEventListener("click", function () {
      var now = Date.now();
      if (now < resetArmedUntil) {
        resetArmedUntil = 0;
        resetBtn.textContent = "Nollställ profil";
        resetBtn.style.color = "";
        window.GronStorage.resetActiveProfile();
        renderAllViews();
        showToast("Profilen är nollställd!");
      } else {
        resetArmedUntil = now + 4000;
        resetBtn.textContent = "Klicka igen för att nollställa";
        resetBtn.style.color = "#dc2626";
        setTimeout(function () {
          if (Date.now() >= resetArmedUntil) {
            resetBtn.textContent = "Nollställ profil";
            resetBtn.style.color = "";
          }
        }, 4100);
      }
    });

    document.getElementById("exam-date-input").addEventListener("change", function (e) {
      window.GronStorage.setExamDate(e.target.value);
      renderHomeView();
      showToast(e.target.value ? "Provdatum sparat!" : "Provdatum borttaget.");
    });

    document.getElementById("btn-clear-exam-date").addEventListener("click", function () {
      window.GronStorage.setExamDate("");
      renderHomeView();
    });

    document.getElementById("btn-start-smart").addEventListener("click", function () {
      startSession({ mode: "training", title: "Smart träning", questions: buildQueue(null, 15) });
    });

    document.getElementById("btn-start-exam").addEventListener("click", function () {
      var cnt = Math.min(70, questionBank.length);
      startSession({ mode: "exam", title: "Övningsprov", questions: shuffle(questionBank).slice(0, cnt) });
    });

    function startMistakes() {
      var w = shuffle(questionBank.filter(function (q) {
        return window.GronStorage.getQuestionRecord(q.id).status === "wrong";
      }));
      if (w.length === 0) { showToast("Du har inga felsvar att träna på just nu!"); return; }
      startSession({ mode: "training", title: "Mina felsvar", questions: w });
    }

    document.getElementById("btn-start-mistakes").addEventListener("click", startMistakes);
    document.getElementById("btn-practice-wrong-list").addEventListener("click", startMistakes);

    document.getElementById("btn-start-review").addEventListener("click", function () {
      var s = window.GronStorage.getSummary(questionBank);
      var r = shuffle(questionBank.filter(function (q) {
        return window.GronStorage.isReadyForGreen(q.id, s.totalBank, s.masteredCount);
      }));
      startSession({ mode: "training", title: "Repetition", questions: r });
    });

    document.querySelectorAll("#category-grid .category-tile").forEach(function (t) {
      t.addEventListener("click", function () {
        var cat = t.getAttribute("data-category");
        startSession({ mode: "training", title: cat, questions: buildQueue(cat, 15) });
      });
    });

    var ovTopBtn = document.getElementById("btn-exam-overview");
    if (ovTopBtn) {
      ovTopBtn.addEventListener("click", function () {
        if (session && session.mode === "exam" && !session.finished) {
          session.showingOverview = !session.showingOverview;
          renderStudyScreen(false);
        }
      });
    }

    document.getElementById("btn-exit-study").addEventListener("click", function () {
      if (session && session.mode === "exam" && !session.finished) {
        var now = Date.now();
        if (now < exitExamArmedUntil) {
          exitExamArmedUntil = 0;
          document.getElementById("btn-exit-study").textContent = "← Tillbaka";
          switchView("home");
          return;
        }
        exitExamArmedUntil = now + 3500;
        document.getElementById("btn-exit-study").textContent = "Avbryt prov? Klicka igen";
        setTimeout(function () {
          if (Date.now() >= exitExamArmedUntil) {
            document.getElementById("btn-exit-study").textContent = "← Tillbaka";
          }
        }, 3600);
        return;
      }
      document.getElementById("btn-exit-study").textContent = "← Tillbaka";
      switchView("home");
    });

    document.getElementById("btn-timer-toggle").addEventListener("click", function () {
      if (!session || session.finished) return;
      if (session.mode === "exam") {
        showToast("Tiden är alltid igång under ett övningsprov.");
        return;
      }
      trainingTimerEnabled = !trainingTimerEnabled;
      syncTimerUI();
    });

    document.getElementById("btn-flag-question").addEventListener("click", function () {
      if (!session) return;
      var q = session.items[session.index].question;
      var fl = window.GronStorage.toggleFlag(q.id);
      document.getElementById("btn-flag-question").setAttribute("aria-pressed", fl ? "true" : "false");
      showToast(fl ? "Frågan är flaggad." : "Flaggning borttagen.");
    });

    document.querySelectorAll("[data-qfilter]").forEach(function (b) {
      b.addEventListener("click", function () {
        selectedQuestionFilter = b.getAttribute("data-qfilter");
        document.querySelectorAll("[data-qfilter]").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        renderQuestionsView();
      });
    });

    document.getElementById("btn-close-feedback").addEventListener("click", function () {
      document.getElementById("feedback-modal").classList.add("hidden");
    });
    document.getElementById("btn-cancel-feedback").addEventListener("click", function () {
      document.getElementById("feedback-modal").classList.add("hidden");
    });
    document.getElementById("feedback-form").addEventListener("submit", function (e) {
      e.preventDefault();
      window.GronStorage.saveFeedbackReport({
        questionId: document.getElementById("fb-question-id").textContent,
        type: document.getElementById("fb-type").value,
        comment: document.getElementById("fb-comment").value
      });
      document.getElementById("feedback-modal").classList.add("hidden");
      showToast("Tack! Rapporten är sparad.");
    });
  }

  // =========================================================
  // MODULLADDARE (data/index.json) + INBYGGD DUBBLETTVAKT
  // =========================================================
  var STOP_WORDS = {
    och: 1, att: 1, det: 1, som: 1, for: 1, med: 1, till: 1, har: 1, inte: 1,
    vad: 1, nar: 1, hur: 1, kan: 1, ska: 1, far: 1, vid: 1, eller: 1, fran: 1,
    men: 1, ett: 1, den: 1, sig: 1, dig: 1, din: 1, ditt: 1, dina: 1, vilket: 1,
    vilken: 1, vilka: 1, galler: 1, maste: 1, gora: 1, kor: 1, kora: 1, bilen: 1,
    personbil: 1, vagen: 1, fordon: 1
  };

  function normalizeQuestionText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u00e5\u00e4]/g, "a")
      .replace(/\u00f6/g, "o")
      .replace(/\u00e9/g, "e")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function extractKeyTokens(normStr) {
    var parts = normStr.split(" ");
    var seen = {};
    var out = [];
    for (var i = 0; i < parts.length; i += 1) {
      var w = parts[i];
      if (!w || seen[w] || STOP_WORDS[w]) continue;
      if (w.length >= 4 || /^\d+$/.test(w)) {
        seen[w] = true;
        out.push(w);
      }
    }
    return out;
  }

  function auditAndMergeQuestions(rawQuestions) {
    var seenIds = {};
    var exactTextToId = {};
    var invertedIndex = {};
    var tokenCounts = {};
    var accepted = [];
    var nearWarnings = 0;

    for (var i = 0; i < rawQuestions.length; i += 1) {
      var q = rawQuestions[i];
      if (!q || !q.id || !q.question || !Array.isArray(q.options)) continue;

      if (seenIds[q.id]) {
        console.warn("[Grön Signal Dubblettvakt] Dubblett-ID bortfiltrerat:", q.id);
        continue;
      }

      var norm = normalizeQuestionText(q.question);
      if (exactTextToId[norm]) {
        console.warn("[Grön Signal Dubblettvakt] Identisk fråga bortfiltrerad:", q.id, "==", exactTextToId[norm]);
        continue;
      }

      var tokens = extractKeyTokens(norm);
      if (tokens.length >= 4) {
        var sharedCounts = {};
        for (var t = 0; t < tokens.length; t += 1) {
          var tok = tokens[t];
          var prevIds = invertedIndex[tok];
          if (prevIds) {
            for (var p = 0; p < prevIds.length; p += 1) {
              var pid = prevIds[p];
              sharedCounts[pid] = (sharedCounts[pid] || 0) + 1;
            }
          }
        }
        var candIds = Object.keys(sharedCounts);
        for (var c = 0; c < candIds.length; c += 1) {
          var cid = candIds[c];
          var shared = sharedCounts[cid];
          if (shared >= 4) {
            var dice = (2 * shared) / (tokens.length + tokenCounts[cid]);
            if (dice >= 0.72) {
              nearWarnings += 1;
              console.warn(
                "[Grön Signal Dubblettvakt] Snarlik fråga (" + Math.round(dice * 100) + "% likhet): " +
                q.id + " liknar " + cid + " -> " + q.question
              );
            }
          }
        }
        tokenCounts[q.id] = tokens.length;
        for (var k = 0; k < tokens.length; k += 1) {
          var key = tokens[k];
          if (!invertedIndex[key]) invertedIndex[key] = [];
          invertedIndex[key].push(q.id);
        }
      }

      seenIds[q.id] = true;
      exactTextToId[norm] = q.id;
      accepted.push(q);
    }

    console.info(
      "[Grön Signal] Frågebank inläst: " + accepted.length + " unika frågor" +
      (nearWarnings > 0 ? " (" + nearWarnings + " likhetsnoteringar i Console)." : " (0 dubblettvarningar).")
    );
    return accepted;
  }

  function toDataPath(entry) {
    var clean = String(entry || "").trim();
    if (!clean) return "";
    return clean.indexOf("data/") === 0 ? clean : "data/" + clean;
  }

  function loadJsonFiles() {
    fetch("data/index.json", { cache: "no-cache" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      })
      .then(function (manifest) {
        var fileList =
          manifest && Array.isArray(manifest.files) && manifest.files.length > 0
            ? manifest.files
            : DEFAULT_DATA_FILES;

        var paths = fileList.map(toDataPath).filter(Boolean);

        return Promise.all(
          paths.map(function (p) {
            return fetch(p, { cache: "no-cache" })
              .then(function (r) {
                if (!r.ok) {
                  console.warn("[Grön Signal] Kunde inte hämta frågefil:", p, r.status);
                  return [];
                }
                return r.json();
              })
              .catch(function (err) {
                console.warn("[Grön Signal] JSON-fel i frågefil:", p, err);
                return [];
              });
          })
        );
      })
      .then(function (resArrays) {
        var combined = [];
        resArrays.forEach(function (arr) {
          if (Array.isArray(arr)) combined = combined.concat(arr);
        });
        combined = combined.concat(STARTER_QUESTIONS);

        if (window.GronGenerators && typeof window.GronGenerators.generateQuestions === "function") {
          try {
            var generated = window.GronGenerators.generateQuestions();
            if (Array.isArray(generated)) combined = combined.concat(generated);
          } catch (e) {
            console.warn("[Grön Signal] Fel i siffergenerator:", e);
          }
        }

        var verified = auditAndMergeQuestions(combined);
        if (verified.length > 0) {
          questionBank = verified;
          renderAllViews();
        }
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    injectStyles();
    initInfoTooltips();
    bindEvents();
    renderAllViews();
    loadJsonFiles();
  });
})();
/* === SLUT PA FILEN === */
