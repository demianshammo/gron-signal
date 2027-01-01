/* =========================================================
   GRÖN SIGNAL – HUVUDAPP, VYER & PROVLOGIK (app.js)
   - Separata vyer: Startsida, Pluggvy, Mina frågor, Min statistik
   - Låst bildzon överst + mjuk rullning under
   - Klarspråk & alltid omblandade svarsalternativ (A–D)
   - Valfri timer i träning, 50-min nedräkning i Övningsprov
   - Inbyggda startfrågor + automatisk inläsning av data/*.json
   ========================================================= */

(function () {
  "use strict";

  const CATEGORY_META = {
    trafikregler: { name: "1. Trafikregler", short: "Trafikregler", weight: 0.48 },
    trafiksakerhet: { name: "2. Trafiksäkerhet", short: "Trafiksäkerhet", weight: 0.22 },
    fordon: { name: "3. Fordon & manövrering", short: "Fordon", weight: 0.12 },
    miljo: { name: "4. Miljö", short: "Miljö", weight: 0.09 },
    person: { name: "5. Personliga förutsättningar", short: "Personligt", weight: 0.09 }
  };

  const LETTERS = ["A", "B", "C", "D"];

  // 10 startfrågor på enkel vardagssvenska (täcker alla 5 områden & 3 nivåer)
  const STARTER_QUESTIONS = [
    {
      id: "tr-001",
      category: "trafikregler",
      level: "prov",
      sceneId: "signal-left-yield",
      question:
        "Du kör blå bil (A) och ska svänga vänster. Trafikljuset visar vanligt grönt ljus (ingen grön pil), men under ljuset sitter en väjningspliktsskylt. Mötande bil (B) har också grönt och kör rakt fram. Vad gäller?",
      options: [
        "Skylten gäller samtidigt – du måste stanna och släppa fram all korsande trafik.",
        "Trafikljus och skylt tar ut varandra, så högerregeln gäller istället.",
        "Grönt ljus ger dig fri väg genom hela vänstersvängen före mötande bil (B).",
        "Trafikljuset gäller före skylten, men vid vänstersväng måste du släppa förbi mötande bil (B)."
      ],
      correctIndex: 3,
      explanation:
        "Ett fungerande trafikljus gäller alltid före vägmärken om väjningsplikt (skylten är reserv om ljuset slocknar). Men vanligt grönt ljus ger inte fri vänstersväng – du måste släppa förbi mötande bil (B) som kör rakt fram.",
      whiteboardSteps: [
        "Steg 1: Trafikljuset lyser grönt och gäller före väjningspliktsskylten under stolpen.",
        "Steg 2: Du (blå bil A) rullar fram men väntar i mitten eftersom du inte får korsa mötandes körfält.",
        "Steg 3: När mötande vit bil (B) har passerat rakt fram är vägen fri att avsluta vänstersvängen."
      ]
    },
    {
      id: "tr-002",
      category: "trafikregler",
      level: "medel",
      sceneId: "parking-exit",
      question:
        "Du kör rakt fram på en vanlig gata (inte huvudled). Från en parkeringsplats på din högra sida rullar en röd bil ut mot gatan. Vem ska lämna företräde?",
      options: [
        "Du ska väja, eftersom den röda bilen kommer från höger.",
        "Den röda bilen ska väja för dig enligt utfartsregeln.",
        "Den som hinner först ut i körfältet har företräde.",
        "Högerregeln gäller alltid när det saknas väjningspliktsskylt."
      ],
      correctIndex: 1,
      explanation:
        "När någon kör ut från en parkeringsplats, bensinmack, fastighet eller gågata gäller utfartsregeln – inte högerregeln. Föraren som kör ut har väjningsplikt mot all trafik på gatan.",
      whiteboardSteps: [
        "Steg 1: Röd bil lämnar en parkeringsplats. Här gäller utfartsregeln oavsett sida.",
        "Steg 2: Röd bil stannar vid utfarten och släpper förbi dig som redan kör på gatan.",
        "Steg 3: När du har passerat kan röd bil rulla ut säkert bakom dig."
      ]
    },
    {
      id: "tr-003",
      category: "trafikregler",
      level: "grund",
      sceneId: "bus-50",
      question:
        "Du kör på en väg där hastighetsgränsen är 50 km/h. Framför dig står en buss vid en hållplats och blinkar vänster för att köra ut. Vad måste du göra?",
      options: [
        "Köra om snabbt så att bussen kan åka ut direkt bakom dig.",
        "Sakta ner och stanna om det behövs så att bussen kan lämna hållplatsen.",
        "Fortsätta i samma fart – bussen har alltid väjningsplikt vid hållplats.",
        "Tuta kort för att varna busschauffören innan du passerar."
      ],
      correctIndex: 1,
      explanation:
        "På vägar med högsta tillåtna hastighet 50 km/h eller lägre ska du sakta ner och vid behov stanna så att bussen kan köra ut från hållplatsen. (På 60-väg eller högre har däremot bussen väjningsplikt.)",
      whiteboardSteps: [
        "Steg 1: Hastigheten på vägen är 50 km/h och bussen blinkar vänster från hållplatsen.",
        "Steg 2: Du saktar mjukt in bakom bussen och ger den fritt utrymme.",
        "Steg 3: Bussen rullar ut i körfältet framför dig utan stress eller tvärbromsning."
      ]
    },
    {
      id: "tr-004",
      category: "trafikregler",
      level: "medel",
      sceneId: "roundabout",
      question:
        "Du närmar dig en cirkulationsplats (rondell) och ska köra ut vid andra utfarten (rakt fram). Vilka två regler gäller för väjning och blinkers?",
      options: [
        "Du har företräde in i rondellen och behöver inte blinka när du kör rakt fram.",
        "Väj för trafiken inne i rondellen när du kör in, och blinka höger när du kör ut.",
        "Väj bara för bilar som kommer från höger och blinka vänster före infart.",
        "Stanna alltid helt före linjen även om rondellen är helt tom."
      ],
      correctIndex: 1,
      explanation:
        "När du kör in i en cirkulationsplats har du väjningsplikt mot alla fordon som redan är inne i cirkulationen. När du ska köra ut ur rondellen ska du alltid blinka höger i god tid.",
      whiteboardSteps: [
        "Steg 1: Infart – kontrollera vänster och släpp förbi bilen som redan kör inne i rondellen.",
        "Steg 2: Kör in i cirkulationen när det är ledigt.",
        "Steg 3: Utfart – slå på höger blinkers precis efter föregående utfart och kör ut."
      ]
    },
    {
      id: "ts-001",
      category: "trafiksakerhet",
      level: "medel",
      sceneId: "sign-speed-90",
      question:
        "Du ökar farten från 30 km/h till 90 km/h på samma torra asfaltväg. Hur mycket längre blir själva bromssträckan?",
      options: [
        "Ungefär 3 gånger längre.",
        "Ungefär 6 gånger längre.",
        "Ungefär 9 gånger längre.",
        "Ungefär 12 gånger längre."
      ],
      correctIndex: 2,
      explanation:
        "Tredubblar du farten (från 30 till 90 km/h, alltså 3 gånger högre fart) ökar bromssträckan med 3 × 3 = 9 gånger. Reaktionssträckan däremot blir 3 gånger längre."
    },
    {
      id: "ts-002",
      category: "trafiksakerhet",
      level: "grund",
      sceneId: "sign-wildlife",
      question:
        "När på dygnet är risken för viltolyckor med älg och rådjur som störst, och hur minskar du risken bäst?",
      options: [
        "Mitt på dagen – håll dig nära mittlinjen i full fart.",
        "I gryning och skymning – sänk farten och låt blicken svepa längs skogsbryn och diken.",
        "Bara efter midnatt – kör med varningsblinkers tända genom skogen.",
        "Risken är lika stor hela dygnet – tuta vid varje viltvarningsskylt."
      ],
      correctIndex: 1,
      explanation:
        "Älg och rådjur rör sig mest i gryning och skymning när de söker föda. Sänkt fart och en rörlig, bred blick mot skogskanterna ger dig de sekunder som krävs för att hinna bromsa."
    },
    {
      id: "fo-001",
      category: "fordon",
      level: "grund",
      sceneId: "sign-slippery",
      question:
        "Det är vinterväglag i januari och du kör en vanlig personbil. Vilket är det minsta tillåtna mönsterdjupet i vinterdäcken?",
      options: [
        "Minst 1,6 millimeter.",
        "Minst 3 millimeter.",
        "Minst 4 millimeter.",
        "Minst 5 millimeter."
      ],
      correctIndex: 1,
      explanation:
        "Vid vinterväglag (1 december–31 mars) måste en personbil ha vinterdäck med minst 3 millimeters mönsterdjup. För sommardäck på barmark är gränsen minst 1,6 millimeter."
    },
    {
      id: "fo-002",
      category: "fordon",
      level: "prov",
      sceneId: "sign-trailer",
      question:
        "Med vanligt B-körkort får du alltid dra ett lätt släp (totalvikt högst 750 kg). När får du även dra ett släp med totalvikt över 750 kg på vanligt B-körkort?",
      options: [
        "Aldrig – släp över 750 kg kräver alltid utökat B (B96) eller BE-körkort.",
        "När bilens och släpets sammanlagda totalvikt är högst 3 500 kg.",
        "Bara om släpet är olastat när du kör.",
        "När släpets tjänstevikt är lägre än halva bilens vikt."
      ],
      correctIndex: 1,
      explanation:
        "Med vanligt B-körkort får du dra ett släp som väger mer än 750 kg i totalvikt så länge bilens totalvikt + släpets totalvikt tillsammans inte överstiger 3 500 kg."
    },
    {
      id: "mi-001",
      category: "miljo",
      level: "grund",
      sceneId: "sign-eco",
      question:
        "Du ser långt fram att trafikljuset slår om till rött. Hur saktar du in för att spara mest bränsle i en modern bil?",
      options: [
        "Tryck ner kopplingen direkt och rulla i friläge fram till ljuset.",
        "Släpp gasen tidigt och låt bilen rulla med växeln i (motorbromsa).",
        "Håll farten uppe och bromsa bestämt de sista 20 metrarna.",
        "Stäng av tändningen medan bilen rullar."
      ],
      correctIndex: 1,
      explanation:
        "När du släpper gasen med en växel ilagd (motorbromsar) stängs bränsletillförseln av helt ner mot cirka 1 200–1 500 varv/min. Rullar du däremot i friläge drar motorn bränsle på tomgång."
    },
    {
      id: "pe-001",
      category: "person",
      level: "medel",
      sceneId: "sign-alcohol",
      question:
        "Var går den lagliga gränsen för rattfylleri i Sverige, och går det att skynda på kroppens förbränning av alkohol?",
      options: [
        "0,5 promille – starkt kaffe och en promenad snabbar på förbränningen.",
        "0,2 promille – och varken kaffe, bastu eller motion gör att alkoholen försvinner snabbare.",
        "0,0 promille – kall dusch och mycket vatten halverar tiden.",
        "0,2 promille – men en rejäl måltid efteråt sänker promillen direkt."
      ],
      correctIndex: 1,
      explanation:
        "Gränsen för rattfylleri i Sverige är 0,2 promille i blodet (0,10 mg/l i utandningsluften). Levern bryter ner alkohol i jämn takt – bara tid gör dig nykter."
    }
  ];

  // Små kompletterande stilar (markerat val i provläge, toast-notis & provsammanfattning)
  function injectRuntimeStyles() {
    if (document.getElementById("gs-runtime-styles")) return;
    const style = document.createElement("style");
    style.id = "gs-runtime-styles";
    style.textContent = `
      .option-card.is-selected {
        background: var(--blue-soft);
        border-color: var(--blue);
      }
      .option-card.is-selected .option-letter {
        background: var(--blue);
        border-color: var(--blue);
        color: #ffffff;
      }
      .gs-toast {
        position: fixed;
        bottom: 78px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 120;
        background: #0f172a;
        color: #f8fafc;
        padding: 10px 16px;
        border-radius: 999px;
        font-size: 0.86rem;
        font-weight: 600;
        box-shadow: 0 10px 25px rgba(15, 23, 42, 0.3);
        max-width: calc(100vw - 24px);
        text-align: center;
      }
      body.in-study-mode .gs-toast { bottom: 20px; }
      .summary-panel {
        background: var(--bg-subtle);
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        padding: 20px;
        text-align: center;
      }
      .summary-score {
        font-size: 2rem;
        font-weight: 800;
        margin: 8px 0 4px;
      }
      .summary-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        margin-top: 18px;
      }
      .wb-mover {
        transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
      }
    `;
    document.head.appendChild(style);
  }

  // Appens tillstånd i minnet
  let questionBank = STARTER_QUESTIONS.slice();
  let currentView = "home";
  let selectedLevel = "alla";
  let selectedQuestionFilter = "alla";

  let session = null; // Aktivt träningspass eller övningsprov
  let timerInterval = null;
  let trainingTimerEnabled = false;
  let wbState = { question: null, step: 0, playing: false, audioOn: false, timer: null };

  // =========================================================
  // INBYGGDA SKARPA VEKTORBILDER & RÖRLIGA KORSNINGAR
  // (Använder automatiskt signs-svg.js / whiteboard.js när de finns)
  // =========================================================
  function buildSceneSVG(sceneId, stepIndex = 0) {
    if (window.Whiteboard && typeof window.Whiteboard.renderSceneSVG === "function") {
      const custom = window.Whiteboard.renderSceneSVG(sceneId, stepIndex);
      if (custom) return custom;
    }
    if (window.SignsSVG && typeof window.SignsSVG.renderSignStage === "function") {
      const customSign = window.SignsSVG.renderSignStage(sceneId);
      if (customSign) return customSign;
    }

    // 1. Signal & Väjningsplikt vid vänstersväng
    if (sceneId === "signal-left-yield") {
      const posA = [
        "translate(258, 176)",
        "translate(258, 130)",
        "translate(170, 102) rotate(-90 14 24)"
      ][stepIndex] || "translate(258, 176)";
      const posB = [
        "translate(214, 34)",
        "translate(214, 118)",
        "translate(214, 212)"
      ][stepIndex] || "translate(214, 34)";

      return `
        <svg viewBox="0 0 480 260" role="img" aria-label="Korsning med grönt trafikljus och väjningspliktsskylt">
          <rect width="480" height="260" rx="14" fill="#182234"/>
          <rect x="18" y="18" width="174" height="70" rx="8" fill="#234236"/>
          <rect x="288" y="18" width="174" height="70" rx="8" fill="#234236"/>
          <rect x="18" y="172" width="174" height="70" rx="8" fill="#234236"/>
          <rect x="288" y="172" width="174" height="70" rx="8" fill="#234236"/>
          <!-- Vägbana -->
          <rect x="192" y="18" width="96" height="224" fill="#334155"/>
          <rect x="18" y="88" width="444" height="84" fill="#334155"/>
          <!-- Mittlinjer -->
          <line x1="240" y1="22" x2="240" y2="84" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <line x1="240" y1="176" x2="240" y2="238" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <line x1="24" y1="130" x2="188" y2="130" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <line x1="292" y1="130" x2="456" y2="130" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <!-- Vänstersvängspil för bil A -->
          <path d="M272 174 L272 126 Q272 108 250 108 L156 108" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.8"/>
          <!-- Mötande vit bil B -->
          <g class="wb-mover" style="transform:${posB}">
            <rect x="0" y="0" width="26" height="44" rx="7" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>
            <rect x="4" y="24" width="18" height="10" rx="2" fill="#94a3b8"/>
            <text x="13" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">B</text>
          </g>
          <!-- Din blå bil A -->
          <g class="wb-mover" style="transform:${posA}">
            <rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>
            <rect x="4" y="9" width="18" height="10" rx="2" fill="#bfdbfe"/>
            <circle cx="2" cy="4" r="3" fill="#f59e0b"/>
            <text x="13" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">A</text>
          </g>
          <!-- Förstorad ruta: Grönt ljus + Väjningsplikt -->
          <g transform="translate(302, 162)">
            <rect x="0" y="0" width="106" height="68" rx="10" fill="#0f172a" fill-opacity="0.92" stroke="#475569"/>
            <rect x="12" y="8" width="26" height="52" rx="6" fill="#1e293b" stroke="#94a3b8"/>
            <circle cx="25" cy="18" r="5" fill="#334155"/>
            <circle cx="25" cy="34" r="5" fill="#334155"/>
            <circle cx="25" cy="50" r="6" fill="#22c55e"/>
            <polygon points="52,14 94,14 73,54" fill="#facc15" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }

    // 2. Utfartsregeln från parkering
    if (sceneId === "parking-exit") {
      const posA = ["translate(252, 188)", "translate(252, 118)", "translate(252, 34)"][stepIndex] || "translate(252, 188)";
      const posRed = ["translate(332, 128)", "translate(302, 128)", "translate(252, 126)"][stepIndex] || "translate(332, 128)";
      return `
        <svg viewBox="0 0 480 260" role="img" aria-label="Bil kör ut från parkeringsplats på höger sida">
          <rect width="480" height="260" rx="14" fill="#182234"/>
          <rect x="190" y="16" width="100" height="228" fill="#334155"/>
          <line x1="240" y1="20" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <!-- P-plats till höger -->
          <rect x="312" y="72" width="144" height="116" rx="8" fill="#475569" stroke="#94a3b8"/>
          <rect x="290" y="110" width="26" height="54" fill="#475569"/>
          <rect x="412" y="82" width="32" height="32" rx="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2"/>
          <text x="428" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#ffffff">P</text>
          <!-- Din blå bil på gatan -->
          <g class="wb-mover" style="transform:${posA}">
            <rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>
            <text x="13" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">DU</text>
          </g>
          <!-- Röd bil från P-plats -->
          <g class="wb-mover" style="transform:${posRed}">
            <rect x="0" y="0" width="44" height="26" rx="7" fill="#dc2626" stroke="#fecaca" stroke-width="1.5"/>
          </g>
        </svg>`;
    }

    // 3. Buss vid hållplats på 50-väg
    if (sceneId === "bus-50") {
      const posCar = ["translate(254, 198)", "translate(254, 162)", "translate(254, 146)"][stepIndex] || "translate(254, 198)";
      const posBus = ["translate(282, 92)", "translate(274, 86)", "translate(252, 42)"][stepIndex] || "translate(282, 92)";
      return `
        <svg viewBox="0 0 480 260" role="img" aria-label="Buss blinkar vänster från hållplats på 50-väg">
          <rect width="480" height="260" rx="14" fill="#182234"/>
          <rect x="186" y="16" width="104" height="228" fill="#334155"/>
          <rect x="288" y="76" width="26" height="78" rx="6" fill="#475569"/>
          <line x1="238" y1="20" x2="238" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>
          <!-- 50-skylt -->
          <g transform="translate(358, 52)">
            <circle cx="30" cy="30" r="26" fill="#facc15" stroke="#dc2626" stroke-width="7"/>
            <text x="30" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">50</text>
          </g>
          <!-- Buss -->
          <g class="wb-mover" style="transform:${posBus}">
            <rect x="0" y="0" width="28" height="58" rx="6" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5"/>
            <circle cx="-2" cy="8" r="4" fill="#fbbf24"/>
            <text x="14" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">BUSS</text>
          </g>
          <!-- Din bil -->
          <g class="wb-mover" style="transform:${posCar}">
            <rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>
            <text x="13" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">DU</text>
          </g>
        </svg>`;
    }

    // 4. Cirkulationsplats
    if (sceneId === "roundabout") {
      const posYou = ["translate(254, 198)", "translate(274, 134)", "translate(254, 24)"][stepIndex] || "translate(254, 198)";
      const posOther = ["translate(186, 136)", "translate(240, 168)", "translate(328, 136)"][stepIndex] || "translate(186, 136)";
      return `
        <svg viewBox="0 0 480 260" role="img" aria-label="Cirkulationsplats med väjningsplikt vid infart">
          <rect width="480" height="260" rx="14" fill="#182234"/>
          <rect x="206" y="14" width="68" height="232" fill="#334155"/>
          <rect x="80" y="96" width="320" height="68" fill="#334155"/>
          <circle cx="240" cy="130" r="68" fill="#334155"/>
          <circle cx="240" cy="130" r="28" fill="#234236" stroke="#94a3b8" stroke-width="3"/>
          <!-- Bil redan i rondellen -->
          <g class="wb-mover" style="transform:${posOther}">
            <rect x="0" y="0" width="24" height="36" rx="6" fill="#f8fafc" stroke="#475569"/>
          </g>
          <!-- Din bil -->
          <g class="wb-mover" style="transform:${posYou}">
            <rect x="0" y="0" width="24" height="38" rx="6" fill="#2563eb" stroke="#93c5fd"/>
            ${stepIndex === 2 ? '<circle cx="25" cy="6" r="4" fill="#f59e0b"/>' : ""}
          </g>
          <!-- Rondellmärke -->
          <g transform="translate(338, 174)">
            <circle cx="26" cy="26" r="23" fill="#1d4ed8" stroke="#ffffff" stroke-width="2.5"/>
            <circle cx="26" cy="26" r="12" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 6"/>
          </g>
        </svg>`;
    }

    // Svenska vägmärkes- & temakort för övriga startfrågor
    const signCards = {
      "sign-speed-90": `
        <g transform="translate(150, 58)">
          <circle cx="38" cy="72" r="32" fill="#facc15" stroke="#dc2626" stroke-width="8"/>
          <text x="38" y="80" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">30</text>
          <text x="90" y="80" text-anchor="middle" font-size="26" font-weight="800" fill="#94a3b8">→</text>
          <circle cx="144" cy="72" r="36" fill="#facc15" stroke="#dc2626" stroke-width="9"/>
          <text x="144" y="81" text-anchor="middle" font-size="27" font-weight="800" fill="#0f172a">90</text>
        </g>`,
      "sign-wildlife": `
        <g transform="translate(180, 42)">
          <polygon points="60,10 116,108 4,108" fill="#facc15" stroke="#dc2626" stroke-width="9" stroke-linejoin="round"/>
          <path d="M46 92 L50 74 L68 74 L74 92 M66 74 L73 58 L80 56 M70 58 L66 50 M73 58 L77 50" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
          <text x="60" y="142" text-anchor="middle" font-size="14" font-weight="700" fill="#cbd5e1">Gryning &amp; skymning</text>
        </g>`,
      "sign-slippery": `
        <g transform="translate(180, 42)">
          <polygon points="60,10 116,108 4,108" fill="#facc15" stroke="#dc2626" stroke-width="9" stroke-linejoin="round"/>
          <rect x="46" y="54" width="28" height="16" rx="4" fill="#0f172a"/>
          <path d="M48 74 Q42 84 52 94 M72 74 Q66 84 76 94" stroke="#0f172a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <text x="60" y="142" text-anchor="middle" font-size="14" font-weight="700" fill="#cbd5e1">Vinterdäck (1 dec – 31 mars)</text>
        </g>`,
      "sign-trailer": `
        <g transform="translate(128, 72)">
          <rect x="10" y="34" width="96" height="40" rx="10" fill="#2563eb" stroke="#93c5fd" stroke-width="2"/>
          <circle cx="32" cy="76" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>
          <circle cx="84" cy="76" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>
          <line x1="106" y1="62" x2="128" y2="62" stroke="#cbd5e1" stroke-width="4"/>
          <rect x="128" y="26" width="84" height="48" rx="6" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="170" cy="76" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>
          <text x="112" y="114" text-anchor="middle" font-size="14" font-weight="700" fill="#cbd5e1">Bil + släp på B-körkort</text>
        </g>`,
      "sign-eco": `
        <g transform="translate(178, 42)">
          <circle cx="62" cy="68" r="46" fill="#064e3b" stroke="#10b981" stroke-width="4"/>
          <text x="62" y="75" text-anchor="middle" font-size="22" font-weight="800" fill="#ecfdf5">ECO</text>
          <text x="62" y="142" text-anchor="middle" font-size="14" font-weight="700" fill="#cbd5e1">Sparsam körning</text>
        </g>`,
      "sign-alcohol": `
        <g transform="translate(178, 42)">
          <circle cx="62" cy="68" r="46" fill="#fef2f2" stroke="#dc2626" stroke-width="8"/>
          <line x1="30" y1="36" x2="94" y2="100" stroke="#dc2626" stroke-width="8"/>
          <text x="62" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#0f172a">‰</text>
          <text x="62" y="142" text-anchor="middle" font-size="14" font-weight="700" fill="#cbd5e1">Alkohol &amp; körförmåga</text>
        </g>`
    };

    return `
      <svg viewBox="0 0 480 260" role="img" aria-label="Illustration till frågan">
        <rect width="480" height="260" rx="14" fill="#182234"/>
        ${signCards[sceneId] || signCards["sign-eco"]}
      </svg>`;
  }

  // =========================================================
  // FRÅGEINLÄSNING & HJÄLPFUNKTIONER
  // =========================================================
  async function loadExternalQuestionFiles() {
    const files = [
      "data/vagmarken.json",
      "data/trafikregler.json",
      "data/sakerhet_risk.json",
      "data/fordon_slap.json",
      "data/miljo_person.json"
    ];

    const loaded = [];
    await Promise.all(
      files.map(async (path) => {
        try {
          const res = await fetch(path, { cache: "no-cache" });
          if (!res.ok) return;
          const json = await res.json();
          if (Array.isArray(json)) loaded.push(...json);
        } catch (err) {
          // Filer läggs till i Fas 2 – startfrågorna används tills dess
        }
      })
    );

    if (loaded.length > 0) {
      const seenIds = new Set(loaded.map((q) => q.id));
      const merged = loaded.concat(STARTER_QUESTIONS.filter((q) => !seenIds.has(q.id)));
      questionBank = merged;
      renderAllViews();
    }
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function showToast(message) {
    const existing = document.querySelector(".gs-toast");
    if (existing) existing.remove();
    const el = document.createElement("div");
    el.className = "gs-toast";
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 3200);
  }

  function statusLabelAndClass(status, readyForGreen) {
    if (status === "mastered") return { text: "Grön Signal (2/2)", dot: "dot-green", pill: "" };
    if (status === "learning") {
      return {
        text: readyForGreen ? "Gul (1/2 • redo!)" : "På väg (1/2)",
        dot: "dot-yellow",
        pill: "meta-neutral"
      };
    }
    if (status === "wrong") return { text: "Felsvar", dot: "dot-red", pill: "meta-neutral" };
    return { text: "Ny", dot: "dot-neutral", pill: "meta-neutral" };
  }

  // =========================================================
  // VY-NAVIGERING
  // =========================================================
  function switchView(viewName) {
    currentView = viewName;
    const isStudy = viewName === "study";
    document.body.classList.toggle("in-study-mode", isStudy);

    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("is-active");

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("brand-btn")) return;
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === viewName);
    });

    if (!isStudy) {
      stopTimer();
      renderAllViews();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  // =========================================================
  // RENDERING: STARTSIDA, MINA FRÅGOR & MIN STATISTIK
  // =========================================================
  function renderProfileButtons() {
    const active = window.GronStorage.getActiveProfileName();
    document.getElementById("active-profile-name").textContent = active;
    document.querySelectorAll(".profile-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-profile") === active);
    });
  }

  function renderHomeView() {
    const summary = window.GronStorage.getSummary(questionBank);
    const plan = window.GronStorage.getExamPlan(summary.totalBank, summary.masteredCount);

    // Kunskapsstaplar
    document.getElementById("stat-explored-text").textContent =
      `${summary.exploredPct} % (${summary.exploredCount}/${summary.totalBank})`;
    document.getElementById("stat-explored-bar").style.width = `${summary.exploredPct}%`;

    document.getElementById("stat-mastered-text").textContent =
      `${summary.masteredPct} % (${summary.masteredCount}/${summary.totalBank})`;
    document.getElementById("stat-mastered-bar").style.width = `${summary.masteredPct}%`;

    // Felsvarsbricka i menyn + på startkortet
    const wrongBadge = document.getElementById("nav-wrong-badge");
    wrongBadge.textContent = String(summary.wrongCount);
    wrongBadge.classList.toggle("hidden", summary.wrongCount === 0);

    const mistakesDesc = document.getElementById("home-mistakes-desc");
    mistakesDesc.textContent =
      summary.wrongCount > 0
        ? `Du har ${summary.wrongCount} felsvar att rensa bort just nu.`
        : "Inga sparade felsvar just nu – snyggt jobbat!";

    // Dagens repetition (gula 1/2-frågor)
    const banner = document.getElementById("daily-review-banner");
    const reviewTitle = document.getElementById("daily-review-title");
    const reviewSub = document.getElementById("daily-review-sub");
    const reviewBtn = document.getElementById("btn-start-review");

    if (summary.readyGreenCount > 0) {
      banner.classList.remove("hidden");
      reviewTitle.textContent = `${summary.readyGreenCount} gula frågor är redo att bli Grön Signal idag!`;
      reviewSub.textContent = "Vilotiden är klar – svara rätt nu så blir de helt gröna (2/2).";
      reviewBtn.classList.remove("hidden");
    } else if (summary.restingYellowCount > 0) {
      banner.classList.remove("hidden");
      reviewTitle.textContent = `${summary.restingYellowCount} gula frågor (1/2) vilar just nu`;
      reviewSub.textContent =
        plan.mode === "sharp"
          ? "I skarpt läge kan de bli gröna efter 4 timmar och 15 andra frågor."
          : "Din hjärna sparar reglerna i sömnen. Kom tillbaka imorgon för att göra dem gröna.";
      reviewBtn.classList.add("hidden");
    } else {
      banner.classList.add("hidden");
    }

    // Provdatum
    const examInput = document.getElementById("exam-date-input");
    const clearDateBtn = document.getElementById("btn-clear-exam-date");
    const modePill = document.getElementById("exam-mode-pill");
    const dateHint = document.getElementById("exam-date-hint");

    const savedDate = window.GronStorage.getExamDate();
    examInput.value = savedDate;
    clearDateBtn.classList.toggle("hidden", !savedDate);
    modePill.className = `mode-pill ${plan.pillClass}`;
    modePill.textContent = plan.label;
    dateHint.textContent = plan.hint;

    // 5 kunskapsområden
    document.querySelectorAll("#category-grid .category-tile").forEach((tile) => {
      const catKey = tile.getAttribute("data-category");
      const metaEl = tile.querySelector(".category-meta");
      const catData = summary.byCategory[catKey] || {
        total: 0,
        explored: 0,
        mastered: 0,
        wrong: 0,
        learning: 0
      };

      let dotClass = "dot-neutral";
      let statusText = `Ej testad (${catData.total} frågor)`;

      if (catData.total > 0 && catData.mastered === catData.total) {
        dotClass = "dot-green";
        statusText = `Grön Signal (${catData.mastered}/${catData.total})`;
      } else if (catData.wrong > 0) {
        dotClass = "dot-red";
        statusText = `${catData.wrong} felsvar • ${catData.mastered}/${catData.total} gröna`;
      } else if (catData.explored > 0) {
        dotClass = "dot-yellow";
        statusText = `På väg (${catData.mastered}/${catData.total} gröna)`;
      }

      metaEl.innerHTML = `<span class="status-dot ${dotClass}"></span> ${statusText}`;
    });
  }

  function renderQuestionsView() {
    const summary = window.GronStorage.getSummary(questionBank);
    document.getElementById("wrong-count-inline").textContent = String(summary.wrongCount);

    const listEl = document.getElementById("questions-review-list");
    const filtered = questionBank.filter((q) => {
      const rec = window.GronStorage.getQuestionRecord(q.id);
      if (selectedQuestionFilter === "wrong") return rec.status === "wrong";
      if (selectedQuestionFilter === "learning") return rec.status === "learning";
      if (selectedQuestionFilter === "mastered") return rec.status === "mastered";
      if (selectedQuestionFilter === "flagged") return rec.flagged;
      return rec.attempts > 0 || rec.flagged;
    });

    if (filtered.length === 0) {
      const emptyMessages = {
        alla: "Du har inte besvarat eller flaggat några frågor än. Starta ett träningspass på startsidan!",
        wrong: "Inga felsvar! Du har rensat alla röda frågor.",
        learning: "Inga gula (1/2) frågor just nu.",
        mastered: "Inga gröna (2/2) frågor än – svara rätt två gånger med en natts sömn emellan.",
        flagged: "Du har inte flaggat några frågor ännu."
      };
      listEl.innerHTML = `<div class="empty-state"><p>${emptyMessages[selectedQuestionFilter]}</p></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((q) => {
        const rec = window.GronStorage.getQuestionRecord(q.id);
        const ready = window.GronStorage.isReadyForGreen(
          q.id,
          summary.totalBank,
          summary.masteredCount
        );
        const st = statusLabelAndClass(rec.status, ready);
        const catName = (CATEGORY_META[q.category] || { short: q.category }).short;
        const shortQ = q.question.length > 95 ? `${q.question.slice(0, 95)}…` : q.question;

        return `
          <button type="button" class="review-item" data-open-qid="${q.id}">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
                <span class="status-dot ${st.dot}"></span>
                <strong style="font-size:0.84rem;">${catName}</strong>
                ${rec.flagged ? '<span class="meta-pill meta-neutral">⚑ Flaggad</span>' : ""}
              </div>
              <div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.35;">${shortQ}</div>
            </div>
            <span class="meta-pill ${st.pill}">${st.text} →</span>
          </button>`;
      })
      .join("");

    listEl.querySelectorAll("[data-open-qid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = btn.getAttribute("data-open-qid");
        const found = questionBank.find((item) => item.id === qId);
        if (found) {
          startSession({
            mode: "training",
            title: "Vald fråga",
            questions: [found]
          });
        }
      });
    });
  }

  function renderStatsView() {
    const stats = window.GronStorage.getStats(questionBank);
    const fmt = window.GronStorage.formatDuration;

    document.getElementById("kpi-time-total").textContent = fmt(stats.totalSeconds);
    document.getElementById("kpi-time-week").textContent = `Denna vecka: ${fmt(stats.weekSeconds)}`;
    document.getElementById("kpi-accuracy").textContent =
      stats.accuracyPct !== null ? `${stats.accuracyPct} %` : "– %";
    document.getElementById("kpi-right-wrong").textContent =
      `${stats.totalCorrect} rätt • ${stats.totalWrong} fel`;
    document.getElementById("kpi-exams-passed").textContent =
      `${stats.examsPassed} / ${stats.examsTotal}`;
    document.getElementById("kpi-first-try").textContent =
      `Klarade på 1:a försöket: ${stats.firstTryPassed}`;
    document.getElementById("kpi-streak").textContent = `${stats.streakDays} dagar`;

    const areasEl = document.getElementById("stats-areas-list");
    areasEl.innerHTML = Object.keys(CATEGORY_META)
      .map((key) => {
        const meta = CATEGORY_META[key];
        const data = stats.byCategory[key] || { total: 0, mastered: 0, explored: 0 };
        const pct = data.total > 0 ? Math.round((data.mastered / data.total) * 100) : 0;
        return `
          <div class="progress-box">
            <div class="progress-header">
              <span class="progress-label">${meta.name}</span>
              <span class="progress-value text-brand">${pct} % Grön (${data.mastered}/${data.total})</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill fill-green" style="width:${pct}%;"></div>
            </div>
          </div>`;
      })
      .join("");

    const historyEl = document.getElementById("stats-exam-history");
    if (stats.examHistory.length === 0) {
      historyEl.innerHTML = `<div class="empty-state-compact">Inga genomförda övningsprov ännu.</div>`;
    } else {
      historyEl.innerHTML = stats.examHistory
        .map((ex) => {
          const badgeClass = ex.passed ? "verdict-correct" : "verdict-wrong";
          const badgeText = ex.passed
            ? ex.firstTryPass
              ? "Godkänd (1:a försöket!)"
              : "Godkänd"
            : "Ej godkänd";
          return `
            <div class="review-item" style="cursor:default;">
              <div>
                <strong>${ex.score} av ${ex.maxScore} rätt (${ex.percent} %)</strong>
                <div class="muted-text">${ex.dateStr} • Tid: ${fmt(ex.durationSec)}</div>
              </div>
              <span class="verdict-badge ${badgeClass}">${badgeText}</span>
            </div>`;
        })
        .join("");
    }
  }

  function renderAllViews() {
    renderProfileButtons();
    renderHomeView();
    renderQuestionsView();
    renderStatsView();
  }

  // =========================================================
  // SMART URVAL AV FRÅGOR (PRIORITERAR MINNE & PROVDATUM)
  // =========================================================
  function buildSmartQueue(filterFn = null, maxCount = 15) {
    const summary = window.GronStorage.getSummary(questionBank);
    const plan = window.GronStorage.getExamPlan(summary.totalBank, summary.masteredCount);

    let pool = filterFn ? questionBank.filter(filterFn) : questionBank.slice();
    if (selectedLevel !== "alla" && !filterFn) {
      const levelPool = pool.filter((q) => q.level === selectedLevel);
      if (levelPool.length > 0) pool = levelPool;
    }

    // Poängsätt frågor så de viktigaste kommer först
    const scored = shuffleArray(pool).map((q) => {
      const rec = window.GronStorage.getQuestionRecord(q.id);
      const readyGreen = window.GronStorage.isReadyForGreen(
        q.id,
        summary.totalBank,
        summary.masteredCount
      );
      const refresh = window.GronStorage.needsRefresh(q.id);

      let priority = 0;
      if (rec.status === "wrong") priority = 100;
      else if (readyGreen) priority = 90;
      else if (rec.status === "unseen") priority = 75;
      else if (refresh) priority = 65;
      else if (rec.status === "learning") priority = 25; // Vilar – tas bara med om poolen är liten
      else priority = 10;

      // I skarpt läge prioriteras Trafikregler & Trafiksäkerhet + provnivå
      if (plan.mode === "sharp") {
        if (q.category === "trafikregler" || q.category === "trafiksakerhet") priority += 8;
        if (q.level === "prov") priority += 6;
      }

      return { q, priority };
    });

    scored.sort((a, b) => b.priority - a.priority);
    return scored.slice(0, maxCount).map((item) => item.q);
  }

  // =========================================================
  // PLUGGVY: TRÄNINGSLÄGE & ÖVNINGSPROV
  // =========================================================
  function prepareQuestionItem(q, isRetry = false) {
    return {
      question: q,
      optionOrder: shuffleArray([0, 1, 2, 3]), // Slumpar alltid A–D
      chosenCanonical: null,
      answered: false,
      isSameSessionRetry: isRetry
    };
  }

  function startSession(config) {
    if (!config.questions || config.questions.length === 0) {
      showToast("Inga frågor matchar ditt val just nu.");
      return;
    }

    const isExam = config.mode === "exam";
    session = {
      mode: config.mode, // "training" | "exam"
      title: config.title || "Träning",
      examSetId: config.examSetId || `set_${Date.now()}`,
      items: config.questions.map((q) => prepareQuestionItem(q, false)),
      index: 0,
      startedAt: Date.now(),
      remainingSec: isExam ? 50 * 60 : 0,
      elapsedSec: 0,
      finished: false
    };

    switchView("study");
    startOrSyncTimer();
    renderCurrentStudyQuestion();
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  }

  function updateTimerDisplay() {
    const btn = document.getElementById("btn-timer-toggle");
    const txt = document.getElementById("study-timer-text");
    if (!session) return;

    if (session.mode === "exam") {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = `Tid: ${formatClock(session.remainingSec)}`;
    } else if (trainingTimerEnabled) {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = `Tid: ${formatClock(session.elapsedSec)}`;
    } else {
      btn.setAttribute("aria-pressed", "false");
      txt.textContent = "Tid: Av";
    }
  }

  function startOrSyncTimer() {
    stopTimer();
    updateTimerDisplay();

    timerInterval = setInterval(() => {
      if (!session || session.finished || document.visibilityState !== "visible") return;

      if (session.mode === "exam") {
        session.remainingSec -= 1;
        updateTimerDisplay();
        if (session.remainingSec <= 0) {
          finishExamSession(true);
        }
      } else if (trainingTimerEnabled) {
        session.elapsedSec += 1;
        updateTimerDisplay();
      }
    }, 1000);
  }

  function renderCurrentStudyQuestion() {
    if (!session) return;
    const item = session.items[session.index];
    const q = item.question;
    const summary = window.GronStorage.getSummary(questionBank);
    const rec = window.GronStorage.getQuestionRecord(q.id);
    const ready = window.GronStorage.isReadyForGreen(
      q.id,
      summary.totalBank,
      summary.masteredCount
    );
    const st = statusLabelAndClass(rec.status, ready);

    // Rulla alltid upp textzonen till toppen vid ny fråga
    const contentZone = document.getElementById("study-content-zone");
    contentZone.scrollTop = 0;

    // Smal topprad
    document.getElementById("study-progress-text").textContent =
      `Fråga ${session.index + 1} av ${session.items.length}`;
    document.getElementById("study-category-pill").textContent =
      (CATEGORY_META[q.category] || { short: q.category }).short;

    const statusPill = document.getElementById("study-status-pill");
    statusPill.textContent = session.mode === "exam" ? "Övningsprov" : st.text;
    statusPill.className = `meta-pill ${
      rec.status === "mastered" && session.mode !== "exam" ? "" : "meta-neutral"
    }`;

    const flagBtn = document.getElementById("btn-flag-question");
    flagBtn.setAttribute("aria-pressed", rec.flagged ? "true" : "false");

    // Låst bildzon: ren stillbild medan man svarar
    document.getElementById("question-visual-stage").innerHTML = buildSceneSVG(q.sceneId, 0);

    // Återställ standardinnehåll om vi kommer från en sammanfattningsvy
    const inner = contentZone.querySelector(".study-content-inner");
    if (!document.getElementById("question-text")) {
      restoreStudyInnerMarkup(inner);
    }

    document.getElementById("question-text").textContent = q.question;

    // Bygg de 4 omblandade svarsalternativen
    const optionsList = document.getElementById("options-list");
    optionsList.innerHTML = item.optionOrder
      .map((canonicalIdx, displayIdx) => {
        const letter = LETTERS[displayIdx];
        const text = q.options[canonicalIdx];
        let extraClass = "";
        let disabledAttr = "";

        if (session.mode === "exam") {
          if (item.chosenCanonical === canonicalIdx) extraClass = "is-selected";
        } else if (item.answered) {
          disabledAttr = "disabled";
          if (canonicalIdx === q.correctIndex) extraClass = "is-correct";
          else if (canonicalIdx === item.chosenCanonical) extraClass = "is-wrong";
        }

        return `
          <button type="button" class="option-card ${extraClass}" data-canonical="${canonicalIdx}" ${disabledAttr}>
            <span class="option-letter">${letter}</span>
            <span class="option-label">${text}</span>
          </button>`;
      })
      .join("");

    optionsList.querySelectorAll(".option-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.getAttribute("data-canonical"));
        handleOptionClick(chosen);
      });
    });

    // Dölj facit & nästa-knapp tills användaren svarat
    const expBox = document.getElementById("explanation-box");
    const nextBtn = document.getElementById("btn-next-question");
    const wbBtn = document.getElementById("btn-open-whiteboard");

    if (session.mode === "exam") {
      expBox.classList.add("hidden");
      wbBtn.classList.add("hidden");
      const isLast = session.index === session.items.length - 1;
      nextBtn.textContent = isLast ? "Lämna in & rätta provet ✓" : "Nästa fråga →";
      nextBtn.classList.toggle("hidden", item.chosenCanonical === null);
    } else {
      expBox.classList.toggle("hidden", !item.answered);
      nextBtn.textContent =
        session.index === session.items.length - 1 ? "Visa sammanfattning →" : "Nästa fråga →";
      nextBtn.classList.toggle("hidden", !item.answered);
    }
  }

  function restoreStudyInnerMarkup(inner) {
    inner.innerHTML = `
      <p id="question-text" class="question-text"></p>
      <div id="options-list" class="options-list" role="radiogroup" aria-label="Svarsalternativ"></div>
      <div id="explanation-box" class="explanation-box hidden" aria-live="polite">
        <div class="explanation-header">
          <span id="explanation-verdict" class="verdict-badge verdict-correct">Rätt svar!</span>
          <span id="explanation-memory-note" class="memory-note"></span>
        </div>
        <p id="explanation-text" class="explanation-text"></p>
        <button type="button" id="btn-open-whiteboard" class="btn btn-whiteboard hidden">
          ▶ Se varför (rörlig förklaring)
        </button>
      </div>
      <div class="study-footer-bar">
        <button type="button" id="btn-report-error" class="text-link-btn muted-link">Rapportera fel i fråga</button>
        <button type="button" id="btn-next-question" class="btn btn-brand hidden">Nästa fråga →</button>
      </div>`;

    document.getElementById("btn-open-whiteboard").addEventListener("click", openWhiteboardForCurrent);
    document.getElementById("btn-report-error").addEventListener("click", openFeedbackModal);
    document.getElementById("btn-next-question").addEventListener("click", handleNextQuestion);
  }

  function handleOptionClick(chosenCanonical) {
    if (!session || session.finished) return;
    const item = session.items[session.index];
    const q = item.question;

    // I skarpt provläge markeras valet utan att avslöja facit förrän inlämning
    if (session.mode === "exam") {
      item.chosenCanonical = chosenCanonical;
      renderCurrentStudyQuestion();
      return;
    }

    if (item.answered) return;
    item.answered = true;
    item.chosenCanonical = chosenCanonical;

    const isCorrect = chosenCanonical === q.correctIndex;
    const summaryBefore = window.GronStorage.getSummary(questionBank);
    const result = window.GronStorage.recordAnswer(q.id, isCorrect, {
      totalBankCount: summaryBefore.totalBank,
      masteredCount: summaryBefore.masteredCount,
      isSameSessionRetry: item.isSameSessionRetry
    });

    // Om felsvar i ett längre pass: lägg tillbaka frågan 10–15 frågor senare med ny slumpordning
    if (!isCorrect && !item.isSameSessionRetry && session.items.length - session.index >= 6) {
      const insertAt = Math.min(session.items.length, session.index + 11);
      session.items.splice(insertAt, 0, prepareQuestionItem(q, true));
    }

    // Uppdatera svarskortens färger
    document.querySelectorAll("#options-list .option-card").forEach((btn) => {
      btn.disabled = true;
      const idx = Number(btn.getAttribute("data-canonical"));
      if (idx === q.correctIndex) btn.classList.add("is-correct");
      else if (idx === chosenCanonical) btn.classList.add("is-wrong");
    });

    // Visa facit & minnesnotis
    const verdictEl = document.getElementById("explanation-verdict");
    verdictEl.textContent = isCorrect ? "Rätt svar!" : "Inte riktigt";
    verdictEl.className = `verdict-badge ${isCorrect ? "verdict-correct" : "verdict-wrong"}`;

    document.getElementById("explanation-memory-note").textContent = result.memoryNote;
    document.getElementById("explanation-text").textContent = q.explanation;
    document.getElementById("explanation-box").classList.remove("hidden");

    const hasWhiteboard =
      (Array.isArray(q.whiteboardSteps) && q.whiteboardSteps.length > 0) ||
      (window.Whiteboard && typeof window.Whiteboard.hasScene === "function" && window.Whiteboard.hasScene(q.sceneId));
    document.getElementById("btn-open-whiteboard").classList.toggle("hidden", !hasWhiteboard);

    const nextBtn = document.getElementById("btn-next-question");
    nextBtn.textContent =
      session.index === session.items.length - 1 ? "Visa sammanfattning →" : "Nästa fråga →";
    nextBtn.classList.remove("hidden");

    setTimeout(() => {
      document.getElementById("explanation-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  function handleNextQuestion() {
    if (!session) return;
    if (session.index < session.items.length - 1) {
      session.index += 1;
      renderCurrentStudyQuestion();
      return;
    }

    if (session.mode === "exam") {
      finishExamSession(false);
    } else {
      finishTrainingSession();
    }
  }

  function finishTrainingSession() {
    session.finished = true;
    stopTimer();

    const answered = session.items.filter((it) => it.answered);
    const correct = answered.filter((it) => it.chosenCanonical === it.question.correctIndex).length;
    const wrongItems = answered.filter((it) => it.chosenCanonical !== it.question.correctIndex);

    const inner = document.querySelector("#study-content-zone .study-content-inner");
    inner.innerHTML = `
      <div class="summary-panel">
        <span class="meta-pill">Passet är klart</span>
        <div class="summary-score text-brand">${correct} av ${answered.length} rätt</div>
        <p class="muted-text">
          Kom ihåg: gula frågor (1/2) vilar över natten så att reglerna sparas i långtidsminnet.
        </p>
        <div class="summary-actions">
          ${
            wrongItems.length > 0
              ? '<button type="button" id="btn-retry-session-wrong" class="btn btn-danger-soft">Öva på felen från passet</button>'
              : ""
          }
          <button type="button" id="btn-summary-home" class="btn btn-brand">Tillbaka till översikten</button>
        </div>
      </div>`;

    const retryBtn = document.getElementById("btn-retry-session-wrong");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        const uniqueWrong = [];
        const seen = new Set();
        wrongItems.forEach((it) => {
          if (!seen.has(it.question.id)) {
            seen.add(it.question.id);
            uniqueWrong.push(it.question);
          }
        });
        startSession({ mode: "training", title: "Rensa felsvar", questions: uniqueWrong });
      });
    }
    document.getElementById("btn-summary-home").addEventListener("click", () => switchView("home"));
  }

  function finishExamSession(timeExpired = false) {
    session.finished = true;
    stopTimer();

    const total = session.items.length;
    // Vid fullt 70-frågorsprov borträknas 5 testfrågor precis som hos Trafikverket (65 poänggivande, 52 krävs)
    let scoredItems = session.items.slice();
    if (total === 70) {
      const testIndices = new Set([6, 19, 33, 48, 61]);
      scoredItems = session.items.filter((_, idx) => !testIndices.has(idx));
    }

    const maxScore = scoredItems.length;
    let score = 0;
    const wrongQuestions = [];
    const summaryBefore = window.GronStorage.getSummary(questionBank);

    session.items.forEach((it, idx) => {
      const isCorrect = it.chosenCanonical === it.question.correctIndex;
      window.GronStorage.recordAnswer(it.question.id, isCorrect, {
        totalBankCount: summaryBefore.totalBank,
        masteredCount: summaryBefore.masteredCount
      });
      if (!isCorrect) wrongQuestions.push(it.question);
    });

    scoredItems.forEach((it) => {
      if (it.chosenCanonical === it.question.correctIndex) score += 1;
    });

    const requiredScore = total === 70 ? 52 : Math.ceil(maxScore * 0.8);
    const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = score >= requiredScore;
    const durationSec = Math.round((Date.now() - session.startedAt) / 1000);

    const savedExam = window.GronStorage.recordExamResult({
      examSetId: session.examSetId,
      score,
      maxScore,
      totalQuestions: total,
      percent,
      passed,
      durationSec
    });

    const currentExamQuestions = session.items.map((it) => it.question);
    const currentSetId = session.examSetId;

    const inner = document.querySelector("#study-content-zone .study-content-inner");
    inner.innerHTML = `
      <div class="summary-panel">
        <span class="verdict-badge ${passed ? "verdict-correct" : "verdict-wrong"}">
          ${timeExpired ? "Tiden gick ut • " : ""}${
            passed
              ? savedExam.firstTryPass
                ? "Godkänt på 1:a försöket!"
                : "Godkänt prov!"
              : "Ej godkänt ännu (80 % krävs)"
          }
        </span>
        <div class="summary-score ${passed ? "text-brand" : "text-danger"}">
          ${score} av ${maxScore} rätt (${percent} %)
        </div>
        <p class="muted-text">
          Gräns för godkänt: ${requiredScore} rätt • Tid: ${window.GronStorage.formatDuration(durationSec)}
        </p>
        <div class="summary-actions">
          ${
            !passed
              ? '<button type="button" id="btn-retake-same-exam" class="btn btn-ghost">Gör om samma prov</button>'
              : ""
          }
          ${
            wrongQuestions.length > 0
              ? `<button type="button" id="btn-practice-exam-wrong" class="btn btn-danger-soft">Träna på mina ${wrongQuestions.length} fel</button>`
              : ""
          }
          <button type="button" id="btn-exam-home" class="btn btn-brand">Tillbaka till översikten</button>
        </div>
      </div>`;

    const retakeBtn = document.getElementById("btn-retake-same-exam");
    if (retakeBtn) {
      retakeBtn.addEventListener("click", () => {
        startSession({
          mode: "exam",
          title: "Övningsprov (omprov)",
          examSetId: currentSetId,
          questions: shuffleArray(currentExamQuestions)
        });
      });
    }

    const wrongBtn = document.getElementById("btn-practice-exam-wrong");
    if (wrongBtn) {
      wrongBtn.addEventListener("click", () => {
        startSession({ mode: "training", title: "Felsvar från provet", questions: wrongQuestions });
      });
    }

    document.getElementById("btn-exam-home").addEventListener("click", () => switchView("home"));
  }

  // =========================================================
  // BIOGRAF-VY: RÖRLIG FÖRKLARING (WHITEBOARD)
  // =========================================================
  function stopWhiteboardPlayback() {
    if (wbState.timer) {
      clearTimeout(wbState.timer);
      wbState.timer = null;
    }
    wbState.playing = false;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const playBtn = document.getElementById("btn-wb-play");
    if (playBtn) playBtn.textContent = "▶ Spela";
  }

  function speakTextIfEnabled(text) {
    if (!wbState.audioOn || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "sv-SE";
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }

  function renderWhiteboardStep(stepIdx) {
    const q = wbState.question;
    if (!q) return;
    const steps = q.whiteboardSteps || [];
    const safeIdx = Math.max(0, Math.min(stepIdx, steps.length - 1));
    wbState.step = safeIdx;

    document.getElementById("whiteboard-stage").innerHTML = buildSceneSVG(q.sceneId, safeIdx);
    document.getElementById("whiteboard-caption").textContent = steps[safeIdx] || q.explanation;

    document.querySelectorAll("#wb-step-buttons .wb-step-btn").forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === safeIdx);
    });

    speakTextIfEnabled(steps[safeIdx] || q.explanation);
  }

  function scheduleNextWhiteboardStep() {
    if (!wbState.playing || !wbState.question) return;
    const steps = wbState.question.whiteboardSteps || [];
    wbState.timer = setTimeout(() => {
      if (!wbState.playing) return;
      if (wbState.step < steps.length - 1) {
        renderWhiteboardStep(wbState.step + 1);
        scheduleNextWhiteboardStep();
      } else {
        stopWhiteboardPlayback();
      }
    }, 3600);
  }

  function openWhiteboardForCurrent() {
    if (!session) return;
    const q = session.items[session.index].question;

    if (window.Whiteboard && typeof window.Whiteboard.openModal === "function" && window.Whiteboard.hasScene(q.sceneId)) {
      window.Whiteboard.openModal(q);
      return;
    }

    const steps = q.whiteboardSteps || [q.explanation];
    wbState.question = q;
    wbState.step = 0;

    const stepContainer = document.getElementById("wb-step-buttons");
    stepContainer.innerHTML = steps
      .map(
        (_, idx) =>
          `<button type="button" class="wb-step-btn ${idx === 0 ? "is-active" : ""}" data-step="${idx}">Steg ${idx + 1}</button>`
      )
      .join("");

    stepContainer.querySelectorAll(".wb-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopWhiteboardPlayback();
        renderWhiteboardStep(Number(btn.getAttribute("data-step")));
      });
    });

    document.getElementById("whiteboard-modal").classList.remove("hidden");
    renderWhiteboardStep(0);
    wbState.playing = true;
    document.getElementById("btn-wb-play").textContent = "⏸ Pausa";
    scheduleNextWhiteboardStep();
  }

  function closeWhiteboardModal() {
    stopWhiteboardPlayback();
    document.getElementById("whiteboard-modal").classList.add("hidden");
  }

  // =========================================================
  // FELRAPPORTERING (MED FRÅGE-ID)
  // =========================================================
  function openFeedbackModal() {
    const qId =
      session && session.items[session.index]
        ? session.items[session.index].question.id
        : "okand";
    document.getElementById("fb-question-id").textContent = qId;
    document.getElementById("fb-comment").value = "";
    document.getElementById("feedback-modal").classList.remove("hidden");
  }

  function closeFeedbackModal() {
    document.getElementById("feedback-modal").classList.add("hidden");
  }

  // =========================================================
  // HÄNDELSER & START
  // =========================================================
  function bindEvents() {
    // Huvudmeny & mobilmeny
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchView(btn.getAttribute("data-nav"));
      });
    });

    // Familjeprofiler
    document.querySelectorAll(".profile-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-profile");
        window.GronStorage.setActiveProfile(name);
        renderAllViews();
        showToast(`Bytte profil till ${name}`);
      });
    });

    // Nollställ profil
    document.getElementById("btn-reset-profile").addEventListener("click", () => {
      const name = window.GronStorage.getActiveProfileName();
      if (window.confirm(`Vill du nollställa all historik för profilen "${name}"?`)) {
        window.GronStorage.resetActiveProfile();
        renderAllViews();
        showToast(`Profilen ${name} är nollställd.`);
      }
    });

    // Provdatum
    document.getElementById("exam-date-input").addEventListener("change", (e) => {
      window.GronStorage.setExamDate(e.target.value);
      renderHomeView();
      showToast(e.target.value ? "Provdatum sparat – träningen är nu anpassad!" : "Provdatum borttaget.");
    });

    document.getElementById("btn-clear-exam-date").addEventListener("click", () => {
      window.GronStorage.setExamDate("");
      renderHomeView();
      showToast("Inställd på 'Ej bokat prov än'.");
    });

    // Nivåfilter på startsidan
    document.querySelectorAll(".level-filter .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedLevel = btn.getAttribute("data-level");
        document.querySelectorAll(".level-filter .chip-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
      });
    });

    // Snabbstart-kort
    document.getElementById("btn-start-smart").addEventListener("click", () => {
      startSession({
        mode: "training",
        title: "Smart träning",
        questions: buildSmartQueue(null, 15)
      });
    });

    document.getElementById("btn-start-exam").addEventListener("click", () => {
      const examCount = Math.min(70, questionBank.length);
      const examQuestions = shuffleArray(questionBank).slice(0, examCount);
      startSession({
        mode: "exam",
        title: "Övningsprov",
        questions: examQuestions
      });
    });

    function startWrongAnswersPractice() {
      const wrongQs = shuffleArray(
        questionBank.filter((q) => window.GronStorage.getQuestionRecord(q.id).status === "wrong")
      );
      if (wrongQs.length === 0) {
        showToast("Du har inga felsvar att träna på just nu!");
        return;
      }
      startSession({
        mode: "training",
        title: "Mina felsvar",
        questions: wrongQs
      });
    }

    document.getElementById("btn-start-mistakes").addEventListener("click", startWrongAnswersPractice);
    document.getElementById("btn-practice-wrong-list").addEventListener("click", startWrongAnswersPractice);

    document.getElementById("btn-start-review").addEventListener("click", () => {
      const summary = window.GronStorage.getSummary(questionBank);
      const readyQs = shuffleArray(
        questionBank.filter((q) =>
          window.GronStorage.isReadyForGreen(q.id, summary.totalBank, summary.masteredCount)
        )
      );
      startSession({
        mode: "training",
        title: "Dagens repetition",
        questions: readyQs
      });
    });

    // Kunskapsområden (1–5)
    document.querySelectorAll("#category-grid .category-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const cat = tile.getAttribute("data-category");
        const qs = buildSmartQueue(
          (q) => q.category === cat && (selectedLevel === "alla" || q.level === selectedLevel),
          15
        );
        const fallbackQs = qs.length > 0 ? qs : buildSmartQueue((q) => q.category === cat, 15);
        startSession({
          mode: "training",
          title: (CATEGORY_META[cat] || { short: cat }).short,
          questions: fallbackQs
        });
      });
    });

    // Pluggvy: Tillbaka, Timer, Flagga, Nästa, Whiteboard & Felrapport
    document.getElementById("btn-exit-study").addEventListener("click", () => {
      if (session && session.mode === "exam" && !session.finished) {
        if (!window.confirm("Vill du avbryta pågående övningsprov?")) return;
      }
      switchView("home");
    });

    document.getElementById("btn-timer-toggle").addEventListener("click", () => {
      if (!session) return;
      if (session.mode === "exam") {
        showToast("Tiden (50 min) är alltid igång under övningsprov, precis som hos Trafikverket.");
        return;
      }
      trainingTimerEnabled = !trainingTimerEnabled;
      updateTimerDisplay();
    });

    document.getElementById("btn-flag-question").addEventListener("click", () => {
      if (!session || session.finished) return;
      const q = session.items[session.index].question;
      const flagged = window.GronStorage.toggleFlag(q.id);
      document.getElementById("btn-flag-question").setAttribute("aria-pressed", flagged ? "true" : "false");
      showToast(flagged ? "Frågan är flaggad i Mina frågor." : "Flaggning borttagen.");
    });

    document.getElementById("btn-next-question").addEventListener("click", handleNextQuestion);
    document.getElementById("btn-open-whiteboard").addEventListener("click", openWhiteboardForCurrent);
    document.getElementById("btn-report-error").addEventListener("click", openFeedbackModal);

    // Filter i Mina frågor
    document.querySelectorAll("[data-qfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedQuestionFilter = btn.getAttribute("data-qfilter");
        document.querySelectorAll("[data-qfilter]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderQuestionsView();
      });
    });

    // Whiteboard-modal kontroller
    document.getElementById("btn-close-whiteboard").addEventListener("click", closeWhiteboardModal);
    document.getElementById("btn-wb-play").addEventListener("click", () => {
      if (!wbState.question) return;
      if (wbState.playing) {
        stopWhiteboardPlayback();
      } else {
        const steps = wbState.question.whiteboardSteps || [];
        if (wbState.step >= steps.length - 1) renderWhiteboardStep(0);
        wbState.playing = true;
        document.getElementById("btn-wb-play").textContent = "⏸ Pausa";
        scheduleNextWhiteboardStep();
      }
    });

    document.getElementById("btn-wb-audio").addEventListener("click", () => {
      wbState.audioOn = !wbState.audioOn;
      const audioBtn = document.getElementById("btn-wb-audio");
      audioBtn.setAttribute("aria-pressed", wbState.audioOn ? "true" : "false");
      audioBtn.textContent = wbState.audioOn ? "🔊 Ljud" : "🔇 Ljud";
      if (wbState.audioOn && wbState.question) {
        const steps = wbState.question.whiteboardSteps || [wbState.question.explanation];
        speakTextIfEnabled(steps[wbState.step] || wbState.question.explanation);
      } else if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    });

    // Felrapport-modal kontroller
    document.getElementById("btn-close-feedback").addEventListener("click", closeFeedbackModal);
    document.getElementById("btn-cancel-feedback").addEventListener("click", closeFeedbackModal);
    document.getElementById("feedback-form").addEventListener("submit", (e) => {
      e.preventDefault();
      window.GronStorage.saveFeedbackReport({
        questionId: document.getElementById("fb-question-id").textContent,
        type: document.getElementById("fb-type").value,
        comment: document.getElementById("fb-comment").value
      });
      closeFeedbackModal();
      showToast("Tack! Rapporten med Fråge-ID är sparad.");
    });

    // Stäng modaler med Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeWhiteboardModal();
        closeFeedbackModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectRuntimeStyles();
    bindEvents();
    renderAllViews();
    loadExternalQuestionFiles();
  });
})();
