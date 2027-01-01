/* =========================================================
   GRON SIGNAL - HUVUDAPP, VYER, LJUD, LAGSTOD & ANIMERING (js/app.js)
   - Direkt facit + Lagstod + Upplasning + Rorlig 3-stegsanimering
   - Full genomgang (facit fraga for fraga) efter Ovningsprov
   - 100 % kopieringssaker kod utan backticks
   ========================================================= */

(function () {
  "use strict";

  var CATEGORY_META = {
    trafikregler: { name: "1. Trafikregler", short: "Trafikregler", weight: 0.48 },
    trafiksakerhet: { name: "2. Trafiksäkerhet", short: "Trafiksäkerhet", weight: 0.22 },
    fordon: { name: "3. Fordon & manövrering", short: "Fordon", weight: 0.12 },
    miljo: { name: "4. Miljö", short: "Miljö", weight: 0.09 },
    person: { name: "5. Personliga förutsättningar", short: "Personligt", weight: 0.09 }
  };

  var LETTERS = ["A", "B", "C", "D"];

  // Alla 10 startfragor med klarsprak, exakt svenskt lagstod och 3-stegs rorlig forklaring
  var STARTER_QUESTIONS = [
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
        "Ett fungerande trafikljus gäller alltid före vägmärken om väjningsplikt (skylten är reserv om ljuset slocknar). Men vanligt grönt ljus ger inte fri vänstersväng – du får aldrig svänga till hinder för mötande trafik som kör rakt fram.",
      lawRef:
        "Trafikförordningen (1998:1276) 2 kap. 2 § (trafiksignal gäller före vägmärke) samt 3 kap. 24 § (förbjudet att svänga i korsning till hinder för mötande trafik).",
      whiteboardSteps: [
        "Steg 1: Trafikljuset lyser grönt och gäller före väjningspliktsskylten på stolpen. Du rullar lugnt fram i korsningen.",
        "Steg 2: Eftersom du svänger vänster vid vanligt grönt ljus stannar du i mitten och släpper förbi mötande vit bil B.",
        "Steg 3: När mötande bil B har passerat är körbanan fri och du avslutar vänstersvängen säkert."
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
        "När någon kör ut från en parkeringsplats, bensinmack, fastighet, gågata eller över en trottoar gäller utfartsregeln – inte högerregeln. Föraren som kör ut på vägen har väjningsplikt mot all trafik på gatan.",
      lawRef:
        "Trafikförordningen (1998:1276) 3 kap. 21 § andra stycket (utfartsregeln: väjningsplikt mot varje fordon när man kör ut från parkeringsplats, fastighet m.m.).",
      whiteboardSteps: [
        "Steg 1: Röd bil ska köra ut från en parkeringsplats. Här gäller utfartsregeln oavsett om utfarten ligger på höger eller vänster sida.",
        "Steg 2: Röd bil stannar vid utfarten och lämnar företräde medan du passerar rakt fram på gatan.",
        "Steg 3: Först när gatan är fri rullar den röda bilen ut bakom dig."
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
        "På vägar där högsta tillåtna hastighet är 50 km/h eller lägre ska du sakta ner och vid behov stanna så att bussen kan lämna hållplatsen. (På 60-väg eller högre har däremot busschauffören väjningsplikt.)",
      lawRef:
        "Trafikförordningen (1998:1276) 3 kap. 45 § (skyldighet att minska farten och vid behov stanna för buss vid hållplats på väg med högst 50 km/h).",
      whiteboardSteps: [
        "Steg 1: Vägen har 50-gräns och bussen vid hållplatsen ger tecken med vänster blinkers för att köra ut.",
        "Steg 2: Du bromsar mjukt in i god tid och lämnar fritt utrymme framför dig.",
        "Steg 3: Bussen rullar tryggt ut i körfältet och du följer lugnt efter."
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
        "Vid infart i en cirkulationsplats har du väjningsplikt mot alla fordon som redan befinner sig i cirkulationen. När du lämnar cirkulationsplatsen ska du alltid ge tecken åt höger, även om du kör rakt fram.",
      lawRef:
        "Trafikförordningen (1998:1276) 3 kap. 22 § (väjningsplikt mot varje fordon i cirkulationsplats) samt 3 kap. 65 § (tecken med körriktningsvisare vid sväng/utfart).",
      whiteboardSteps: [
        "Steg 1: Du saktar in före väjningslinjen och släpper förbi den vita bilen som redan kör inne i cirkulationsplatsen.",
        "Steg 2: När det är ledigt från vänster rullar du in och följer cirkulationen.",
        "Steg 3: Precis före din utfart blinkar du höger så andra ser att du lämnar rondellen."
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
        "Rörelseenergin ökar med kvadraten på hastigheten. När du tredubblar farten (från 30 till 90 km/h, alltså 3 gånger högre fart) blir bromssträckan 3 gånger 3 = 9 gånger längre. Reaktionssträckan blir däremot 3 gånger längre.",
      lawRef:
        "Trafikförordningen (1998:1276) 3 kap. 14 § (hastigheten ska anpassas så att fordonet kan stannas framför varje förutsebart hinder) samt Kursplan B (TSFS 2011:20).",
      whiteboardSteps: [
        "Steg 1: Två bilar börjar bromsa vid exakt samma linje – den övre i 30 km/h och den nedre i 90 km/h (3 gånger högre fart).",
        "Steg 2: Bilen i 30 km/h stannar redan efter cirka 4,5 meter, medan 90-bilen fortfarande har hög fart.",
        "Steg 3: Bilen i 90 km/h stannar först efter cirka 40 meter – 3 gånger 3 ger 9 gånger längre bromssträcka!"
      ]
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
        "Älg och rådjur är som mest aktiva i gryning och skymning när de förflyttar sig för att söka föda. Genom att sänka farten och ha en rörlig, bred blick mot skogsbryn och diken hinner du stanna i tid – och kom ihåg att flockdjur ofta följs av fler djur.",
      lawRef:
        "Vägmärkesförordningen (2007:90) 2 kap. 5 § (märke A19 Varning för djur) samt Trafikförordningen (1998:1276) 3 kap. 14–15 §§ (anpassad låg fart vid skymd sikt och fara).",
      whiteboardSteps: [
        "Steg 1: Det är skymning längs en skogsväg med viltvarning och en älg närmar sig vägkanten ur skogsbrynet.",
        "Steg 2: Eftersom du sänkt farten och låter blicken svepa brett mot dikena upptäcker du rörelsen tidigt och bromsar mjukt.",
        "Steg 3: Bilen hinner stanna med god marginal medan älgen passerar vägen."
      ]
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
        "Under perioden 1 december–31 mars krävs vinterdäck på personbil (högst 3 500 kg) när det råder vinterväglag, och mönsterdjupet måste vara minst 3 millimeter. På sommarväglag är lagens minimigräns 1,6 millimeter.",
      lawRef:
        "Trafikförordningen (1998:1276) 4 kap. 18 a § (krav på vinterdäck 1 dec–31 mars vid vinterväglag) samt Transportstyrelsens föreskrifter (minst 3,0 mm mönsterdjup för personbil upp till 3 500 kg).",
      whiteboardSteps: [
        "Steg 1: Mätstickan sätts ner i däckets huvudmönster. Vid vinterväglag 1 december till 31 mars krävs minst 3,0 millimeter på personbil.",
        "Steg 2: Ett slitet däck på 1,6 millimeter är bara tillåtet på sommarväglag – i snö och modd tappar det greppet.",
        "Steg 3: Med minst 3 millimeter (gärna mer) kan spåren pressa undan snömodd och ge säkert fäste."
      ]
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
        "På vanligt B-körkort får du dra ett släp med totalvikt över 750 kg så länge bilens totalvikt + släpets totalvikt tillsammans är högst 3 500 kg (och bilen får dra vikten enligt registreringsbeviset). Mellan 3 501 och 4 250 kg krävs utökat B (B96) eller BE.",
      lawRef:
        "Körkortslagen (1998:488) 2 kap. 5 § (behörighet B ger rätt att dra släp över 750 kg om bilens och släpets sammanlagda totalvikt inte överstiger 3 500 kg).",
      whiteboardSteps: [
        "Steg 1: Ett släp med totalvikt högst 750 kg räknas alltid som lätt släp och får dras med vanligt B-körkort.",
        "Steg 2: Om släpets totalvikt är över 750 kg lägger du ihop totalvikterna: till exempel bil 2 100 kg plus släp 1 400 kg = 3 500 kg.",
        "Steg 3: Så länge den sammanlagda totalvikten stannar på högst 3 500 kg räcker vanligt B-körkort!"
      ]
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
        "När du släpper gasen med en växel ilagd (motorbromsar) stängs bränsleinsprutningen av helt ner till cirka 1 200–1 500 varv/min – förbrukningen blir 0,0 liter/mil. Frikopplar du däremot måste motorn dra bränsle för att hålla tomgången igång.",
      lawRef:
        "Transportstyrelsens kursplan för B-körkort (TSFS 2011:20) område Miljö & sparsam körning (planerad körning och motorbromsning för minskad förbrukning och utsläpp).",
      whiteboardSteps: [
        "Steg 1: Du ser det röda ljuset långt fram och släpper upp gaspedalen tidigt med växeln kvar i.",
        "Steg 2: Under motorbromsningen stängs bränsletillförseln av helt – mätaren går ner till 0,0 liter per mil.",
        "Steg 3: Ljuset hinner slå om till grönt medan du rullar, så du slipper stanna och sparar både bränsle och bromsar."
      ]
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
        "Gränsen för rattfylleri i Sverige är 0,2 promille alkohol i blodet (motsvarar 0,10 mg/liter i utandningsluften). Levern förbränner alkohol i jämn takt – kaffe, kall dusch, bastu eller motion skyndar aldrig på förbränningen. Bara tid gör dig nykter.",
      lawRef:
        "Lag (1951:649) om straff för vissa trafikbrott 4 § (rattfylleri vid minst 0,2 promille i blodet eller 0,10 mg/l i utandningsluften) samt Trafikförordningen 3 kap. 1 §.",
      whiteboardSteps: [
        "Steg 1: I Sverige går straffgränsen för rattfylleri vid 0,2 promille i blodet (grovt rattfylleri vid 1,0 promille).",
        "Steg 2: Kaffe, kall dusch eller motion testas – men promillestapeln rör sig inte alls eftersom levern inte kan stressas.",
        "Steg 3: Bara timmarna på klockan sänker promillen i jämn takt tills kroppen är helt nykter."
      ]
    }
  ];

  // Appens tillstand
  var questionBank = STARTER_QUESTIONS.slice();
  var currentView = "home";
  var selectedLevel = "alla";
  var selectedQuestionFilter = "alla";

  var session = null;
  var timerInterval = null;
  var trainingTimerEnabled = false;
  var soundEffectsOn = true;
  var audioCtx = null;

  var wbState = {
    question: null,
    step: 0,
    playing: false,
    audioOn: true, // Ljud PA som standard nar man oppnar rorlig forklaring!
    timer: null,
    runId: 0
  };

  var inlineSpeakingId = null;

  // =========================================================
  // STILAR FOR LAGSTOD, LJUDKNAPPAR, FACIT-LISTA & MJUK ANIMERING
  // =========================================================
  function injectRuntimeStyles() {
    if (document.getElementById("gs-runtime-styles")) return;
    var style = document.createElement("style");
    style.id = "gs-runtime-styles";
    style.textContent =
      ".option-card.is-selected { background: var(--blue-soft); border-color: var(--blue); }" +
      ".option-card.is-selected .option-letter { background: var(--blue); border-color: var(--blue); color: #fff; }" +
      ".option-result-tag { margin-left: auto; flex: 0 0 auto; font-size: 0.75rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }" +
      ".tag-correct { background: #0d7a5f; color: #ffffff; }" +
      ".tag-wrong { background: #dc2626; color: #ffffff; }" +
      ".law-box { margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: #eef6ff; border-left: 4px solid #2563eb; font-size: 0.85rem; color: #1e3a8a; line-height: 1.45; }" +
      ".law-box strong { display: block; font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.04em; color: #1d4ed8; margin-bottom: 2px; }" +
      ".explain-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }" +
      ".explain-actions .btn-whiteboard { margin-top: 0; flex: 1 1 220px; width: auto; }" +
      ".btn-audio-read { flex: 0 0 auto; background: #ffffff; border: 1.5px solid var(--border-strong); color: var(--text-main); }" +
      ".btn-audio-read.is-speaking { background: var(--warn-soft); border-color: #f59e0b; color: var(--warn); }" +
      ".gs-toast { position: fixed; bottom: 78px; left: 50%; transform: translateX(-50%); z-index: 120; background: #0f172a; color: #f8fafc; padding: 10px 16px; border-radius: 999px; font-size: 0.86rem; font-weight: 600; box-shadow: 0 10px 25px rgba(15,23,42,0.3); max-width: calc(100vw - 24px); text-align: center; }" +
      "body.in-study-mode .gs-toast { bottom: 20px; }" +
      ".summary-panel { background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; text-align: center; margin-bottom: 18px; }" +
      ".summary-score { font-size: 2rem; font-weight: 800; margin: 8px 0 4px; }" +
      ".summary-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 16px; }" +
      ".exam-review-heading { font-size: 1.05rem; font-weight: 800; margin: 18px 0 10px; color: var(--text-main); }" +
      ".exam-review-card { background: #ffffff; border: 1.5px solid var(--border); border-radius: 14px; padding: 16px; margin-bottom: 12px; }" +
      ".exam-review-card.is-card-wrong { border-color: #fecaca; background: #fffdfd; }" +
      ".exam-review-card.is-card-right { border-color: #a7f3d0; }" +
      ".answer-compare { margin: 10px 0; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem; }" +
      ".ans-row { padding: 8px 10px; border-radius: 8px; font-weight: 600; }" +
      ".ans-wrong { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }" +
      ".ans-right { background: #e7f6f1; color: #065f46; border: 1px solid #a7f3d0; }" +
      ".wb-actor { transition: transform 1.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease; transform-box: fill-box; transform-origin: center; }" +
      ".wb-no-anim .wb-actor { transition: none !important; }" +
      "@keyframes gsBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }" +
      ".wb-blink { animation: gsBlink 0.75s infinite; }";
    document.head.appendChild(style);
  }

  // =========================================================
  // LJUDMOTOR: SVENSK ROST (sv-SE) + MJUKT LJUDKVITTO VID SVAR
  // =========================================================
  function playFeedbackTone(isCorrect) {
    if (!soundEffectsOn) return;
    try {
      var AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();

      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (isCorrect) {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.11); // E5
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.start(now);
        osc.stop(now + 0.33);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.setValueAtTime(245, now + 0.14);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {}
  }

  function pickSwedishVoice() {
    if (!("speechSynthesis" in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i += 1) {
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf("sv") === 0) {
        return voices[i];
      }
    }
    return null;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = function () {
        window.speechSynthesis.getVoices();
      };
    }
  }

  function stopAllSpeech() {
    inlineSpeakingId = null;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    document.querySelectorAll(".btn-audio-read").forEach(function (b) {
      b.classList.remove("is-speaking");
      b.textContent = "🔊 Läs upp förklaring";
    });
  }

  function speakSwedish(text, onDone) {
    if (!("speechSynthesis" in window)) {
      showToast("Din webbläsare saknar inbyggd talsyntes.");
      if (onDone) setTimeout(onDone, 2800);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch (e) {}

    // Kort paus efter cancel() undviker Chromes talsyntes-bugg
    setTimeout(function () {
      try {
        var utter = new SpeechSynthesisUtterance(text);
        var svVoice = pickSwedishVoice();
        if (svVoice) utter.voice = svVoice;
        utter.lang = "sv-SE";
        utter.rate = 0.98;
        utter.pitch = 1.0;

        var finished = false;
        function finishOnce() {
          if (finished) return;
          finished = true;
          if (onDone) onDone();
        }

        utter.onend = finishOnce;
        utter.onerror = finishOnce;

        // Reservtimer om ChromeOS inte skickar onend
        var approxMs = Math.max(3500, Math.min(14000, text.length * 75));
        setTimeout(finishOnce, approxMs);

        window.speechSynthesis.speak(utter);
      } catch (err) {
        if (onDone) setTimeout(onDone, 3000);
      }
    }, 45);
  }

  function toggleSpeakQuestionExplanation(q, btnEl) {
    if (inlineSpeakingId === q.id) {
      stopAllSpeech();
      return;
    }
    stopAllSpeech();
    inlineSpeakingId = q.id;
    if (btnEl) {
      btnEl.classList.add("is-speaking");
      btnEl.textContent = "⏹ Stoppa uppläsning";
    }

    var fullSpeech =
      "Rätt svar är: " +
      q.options[q.correctIndex] +
      ". Förklaring: " +
      q.explanation +
      (q.lawRef ? " Lagstöd: " + q.lawRef : "");

    speakSwedish(fullSpeech, function () {
      if (inlineSpeakingId === q.id) {
        inlineSpeakingId = null;
        if (btnEl) {
          btnEl.classList.remove("is-speaking");
          btnEl.textContent = "🔊 Läs upp förklaring";
        }
      }
    });
  }

  // =========================================================
  // RORLIGA VEKTORSCENER FOR ALLA 10 FRAGOR (MED CSS PX-ENHETER!)
  // =========================================================
  function buildSceneMarkup(sceneId) {
    // 1. Trafikljus + Vajningsplikt vid vanstersvang
    if (sceneId === "signal-left-yield") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Korsning med grönt trafikljus och väjningsplikt">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<rect x="18" y="18" width="174" height="70" rx="8" fill="#234236"/>' +
          '<rect x="288" y="18" width="174" height="70" rx="8" fill="#234236"/>' +
          '<rect x="18" y="172" width="174" height="70" rx="8" fill="#234236"/>' +
          '<rect x="288" y="172" width="174" height="70" rx="8" fill="#234236"/>' +
          '<rect x="192" y="18" width="96" height="224" fill="#334155"/>' +
          '<rect x="18" y="88" width="444" height="84" fill="#334155"/>' +
          '<line x1="240" y1="22" x2="240" y2="84" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<line x1="240" y1="176" x2="240" y2="238" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<line x1="24" y1="130" x2="188" y2="130" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<line x1="292" y1="130" x2="456" y2="130" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<path d="M264 182 L264 124 Q264 108 244 108 L136 108" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.85"/>' +
          // Motande vit bil B
          '<g class="wb-actor" data-pos-start="translate(203px, 24px)" data-pos-0="translate(203px, 60px)" data-pos-1="translate(203px, 132px)" data-pos-2="translate(203px, 206px)">' +
            '<rect x="0" y="0" width="26" height="44" rx="7" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>' +
            '<rect x="4" y="25" width="18" height="10" rx="2" fill="#94a3b8"/>' +
            '<text x="13" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">B</text>' +
          '</g>' +
          // Din bla bil A
          '<g class="wb-actor" data-pos-start="translate(251px, 186px) rotate(0deg)" data-pos-0="translate(251px, 148px) rotate(0deg)" data-pos-1="translate(251px, 118px) rotate(-18deg)" data-pos-2="translate(118px, 87px) rotate(-90deg)">' +
            '<rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>' +
            '<rect x="4" y="9" width="18" height="10" rx="2" fill="#bfdbfe"/>' +
            '<circle class="wb-blink" cx="2" cy="4" r="3.5" fill="#f59e0b"/>' +
            '<text x="13" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">A</text>' +
          '</g>' +
          // Trafikljus + skylt
          '<g transform="translate(304, 162)">' +
            '<rect x="0" y="0" width="112" height="72" rx="10" fill="#0f172a" fill-opacity="0.92" stroke="#475569"/>' +
            '<rect x="12" y="10" width="26" height="52" rx="6" fill="#1e293b" stroke="#94a3b8"/>' +
            '<circle cx="25" cy="20" r="5" fill="#334155"/>' +
            '<circle cx="25" cy="36" r="5" fill="#334155"/>' +
            '<circle cx="25" cy="52" r="6" fill="#22c55e"/>' +
            '<circle class="wb-actor" data-pos-start="translate(0px,0px)" data-pos-0="translate(0px,0px)" data-pos-1="translate(0px,0px)" data-pos-2="translate(0px,0px)" data-op-start="0" data-op-0="1" data-op-1="0.25" data-op-2="0.25" cx="25" cy="52" r="11" fill="none" stroke="#4ade80" stroke-width="2.5"/>' +
            '<polygon points="56,16 98,16 77,56" fill="#facc15" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>' +
          '</g>' +
        '</svg>'
      );
    }

    // 2. Utfartsregeln fran parkeringsplats
    if (sceneId === "parking-exit") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Utfartsregeln från parkeringsplats">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<rect x="190" y="16" width="100" height="228" fill="#334155"/>' +
          '<line x1="240" y1="20" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<rect x="314" y="68" width="144" height="124" rx="8" fill="#475569" stroke="#94a3b8"/>' +
          '<rect x="290" y="110" width="26" height="54" fill="#475569"/>' +
          '<line x1="292" y1="112" x2="292" y2="162" stroke="#f87171" stroke-width="3" stroke-dasharray="5 4"/>' +
          '<rect x="414" y="80" width="32" height="32" rx="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2"/>' +
          '<text x="430" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#ffffff">P</text>' +
          // Din bla bil
          '<g class="wb-actor" data-pos-start="translate(252px, 198px)" data-pos-0="translate(252px, 158px)" data-pos-1="translate(252px, 90px)" data-pos-2="translate(252px, 22px)">' +
            '<rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>' +
            '<text x="13" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">DU</text>' +
          '</g>' +
          // Rod bil fran P-plats
          '<g class="wb-actor" data-pos-start="translate(348px, 124px) rotate(0deg)" data-pos-0="translate(298px, 124px) rotate(0deg)" data-pos-1="translate(298px, 124px) rotate(0deg)" data-pos-2="translate(243px, 114px) rotate(90deg)">' +
            '<rect x="0" y="0" width="44" height="26" rx="7" fill="#dc2626" stroke="#fecaca" stroke-width="1.5"/>' +
            '<text x="22" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">P-BIL</text>' +
          '</g>' +
        '</svg>'
      );
    }

    // 3. Buss vid hallplats pa 50-vag
    if (sceneId === "bus-50") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Buss blinkar ut från hållplats på 50-väg">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<rect x="186" y="16" width="100" height="228" fill="#334155"/>' +
          '<rect x="286" y="74" width="30" height="82" rx="6" fill="#475569"/>' +
          '<line x1="236" y1="20" x2="236" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          '<g transform="translate(356, 48)">' +
            '<circle cx="30" cy="30" r="26" fill="#facc15" stroke="#dc2626" stroke-width="7"/>' +
            '<text x="30" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">50</text>' +
          '</g>' +
          // Buss
          '<g class="wb-actor" data-pos-start="translate(285px, 88px) rotate(0deg)" data-pos-0="translate(283px, 86px) rotate(0deg)" data-pos-1="translate(268px, 74px) rotate(-10deg)" data-pos-2="translate(247px, 24px) rotate(0deg)">' +
            '<rect x="0" y="0" width="28" height="58" rx="6" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5"/>' +
            '<circle class="wb-blink" cx="-2" cy="8" r="4.5" fill="#fde047"/>' +
            '<text x="14" y="34" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">BUSS</text>' +
          '</g>' +
          // Din bil
          '<g class="wb-actor" data-pos-start="translate(248px, 204px)" data-pos-0="translate(248px, 180px)" data-pos-1="translate(248px, 160px)" data-pos-2="translate(248px, 122px)">' +
            '<rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>' +
            '<rect x="3" y="41" width="6" height="3" fill="#ef4444"/>' +
            '<rect x="17" y="41" width="6" height="3" fill="#ef4444"/>' +
            '<text x="13" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">DU</text>' +
          '</g>' +
        '</svg>'
      );
    }

    // 4. Cirkulationsplats
    if (sceneId === "roundabout") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Cirkulationsplats med väjning och högerblinkers">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<rect x="206" y="14" width="68" height="232" fill="#334155"/>' +
          '<rect x="80" y="96" width="320" height="68" fill="#334155"/>' +
          '<circle cx="240" cy="130" r="70" fill="#334155"/>' +
          '<circle cx="240" cy="130" r="28" fill="#234236" stroke="#94a3b8" stroke-width="3"/>' +
          // Vit bil i rondellen
          '<g class="wb-actor" data-pos-start="translate(176px, 112px) rotate(180deg)" data-pos-0="translate(228px, 162px) rotate(90deg)" data-pos-1="translate(280px, 110px) rotate(0deg)" data-pos-2="translate(228px, 60px) rotate(-90deg)">' +
            '<rect x="0" y="0" width="24" height="38" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>' +
          '</g>' +
          // Din bla bil
          '<g class="wb-actor" data-pos-start="translate(248px, 206px) rotate(0deg)" data-pos-0="translate(248px, 188px) rotate(0deg)" data-pos-1="translate(278px, 114px) rotate(-14deg)" data-pos-2="translate(248px, 22px) rotate(0deg)">' +
            '<rect x="0" y="0" width="24" height="38" rx="6" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>' +
            '<circle class="wb-actor wb-blink" data-pos-start="translate(0px,0px)" data-pos-0="translate(0px,0px)" data-pos-1="translate(0px,0px)" data-pos-2="translate(0px,0px)" data-op-start="0" data-op-0="0" data-op-1="0" data-op-2="1" cx="24" cy="6" r="4.5" fill="#f59e0b"/>' +
            '<text x="12" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">DU</text>' +
          '</g>' +
          '<g transform="translate(344, 176)">' +
            '<circle cx="24" cy="24" r="21" fill="#1d4ed8" stroke="#ffffff" stroke-width="2.5"/>' +
            '<circle cx="24" cy="24" r="11" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="13 5"/>' +
          '</g>' +
        '</svg>'
      );
    }

    // 5. Bromsstracka 30 vs 90 km/h (9 ganger langre!)
    if (sceneId === "sign-speed-90") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Jämförelse av bromssträcka vid 30 och 90 km/h">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<text x="24" y="34" font-size="13" font-weight="800" fill="#94a3b8">BROMSPUNKT</text>' +
          '<line x1="112" y1="44" x2="112" y2="226" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 5"/>' +
          // Ovre bana 30 km/h
          '<rect x="24" y="66" width="432" height="44" rx="8" fill="#334155"/>' +
          '<circle cx="48" cy="88" r="16" fill="#facc15" stroke="#dc2626" stroke-width="4"/>' +
          '<text x="48" y="93" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">30</text>' +
          '<g class="wb-actor" data-pos-start="translate(76px, 78px)" data-pos-0="translate(112px, 78px)" data-pos-1="translate(146px, 78px)" data-pos-2="translate(146px, 78px)">' +
            '<rect x="0" y="0" width="36" height="20" rx="6" fill="#10b981" stroke="#a7f3d0" stroke-width="1.5"/>' +
          '</g>' +
          '<text x="196" y="93" font-size="12" font-weight="700" fill="#6ee7b7">1x bromssträcka (ca 4,5 m)</text>' +
          // Nedre bana 90 km/h
          '<rect x="24" y="152" width="432" height="44" rx="8" fill="#334155"/>' +
          '<circle cx="48" cy="174" r="16" fill="#facc15" stroke="#dc2626" stroke-width="4"/>' +
          '<text x="48" y="179" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">90</text>' +
          '<g class="wb-actor" data-pos-start="translate(76px, 164px)" data-pos-0="translate(112px, 164px)" data-pos-1="translate(268px, 164px)" data-pos-2="translate(412px, 164px)">' +
            '<rect x="0" y="0" width="36" height="20" rx="6" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>' +
          '</g>' +
          '<g class="wb-actor" data-pos-start="translate(0px,0px)" data-pos-0="translate(0px,0px)" data-pos-1="translate(0px,0px)" data-pos-2="translate(0px,0px)" data-op-start="0.35" data-op-0="0.45" data-op-1="0.8" data-op-2="1">' +
            '<line x1="112" y1="214" x2="430" y2="214" stroke="#f87171" stroke-width="3"/>' +
            '<text x="270" y="236" text-anchor="middle" font-size="13" font-weight="800" fill="#fca5a5">3 x 3 = 9 gånger längre bromssträcka (ca 40 m)</text>' +
          '</g>' +
        '</svg>'
      );
    }

    // 6. Viltvarning i gryning & skymning
    if (sceneId === "sign-wildlife") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Viltvarning i gryning och skymning">' +
          '<rect width="480" height="260" rx="14" fill="#131c2e"/>' +
          // Skogsbryn vanster & hoger
          '<rect x="16" y="16" width="156" height="228" rx="10" fill="#1b362c"/>' +
          '<rect x="308" y="16" width="156" height="228" rx="10" fill="#1b362c"/>' +
          '<rect x="190" y="16" width="100" height="228" fill="#334155"/>' +
          '<line x1="240" y1="20" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="7 7"/>' +
          // Viltvarningsskylt
          '<g transform="translate(332, 168)">' +
            '<polygon points="34,6 66,62 2,62" fill="#facc15" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>' +
            '<path d="M25 52 L28 40 L40 40 L44 52 M38 40 L43 30 L48 29" stroke="#0f172a" stroke-width="3" stroke-linecap="round" fill="none"/>' +
          '</g>' +
          // Alg som kliver fram ur skogsbrynet
          '<g class="wb-actor" data-pos-start="translate(372px, 72px)" data-pos-0="translate(318px, 72px)" data-pos-1="translate(286px, 72px)" data-pos-2="translate(132px, 72px)">' +
            '<rect x="0" y="12" width="28" height="14" rx="5" fill="#d97706"/>' +
            '<line x1="5" y1="26" x2="4" y2="38" stroke="#d97706" stroke-width="3"/>' +
            '<line x1="23" y1="26" x2="24" y2="38" stroke="#d97706" stroke-width="3"/>' +
            '<circle cx="4" cy="10" r="6" fill="#d97706"/>' +
            '<path d="M2 4 L-4 -3 M6 4 L11 -3" stroke="#fcd34d" stroke-width="2.5" stroke-linecap="round"/>' +
          '</g>' +
          // Din bil med bred blick / ljuskagla
          '<g class="wb-actor" data-pos-start="translate(248px, 202px)" data-pos-0="translate(248px, 176px)" data-pos-1="translate(248px, 148px)" data-pos-2="translate(248px, 144px)">' +
            '<polygon points="-36,-68 62,-68 24,2 2,2" fill="#fde047" opacity="0.16"/>' +
            '<rect x="0" y="0" width="26" height="44" rx="7" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>' +
            '<text x="13" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">DU</text>' +
          '</g>' +
          '<text x="94" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#fde68a">Gryning &amp; skymning</text>' +
        '</svg>'
      );
    }

    // 7. Vinterdack monsterdjup minst 3 mm
    if (sceneId === "sign-slippery") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Mönsterdjup vinterdäck minst 3 millimeter">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          // Dackklackar & spar
          '<rect x="90" y="146" width="110" height="74" rx="6" fill="#334155" stroke="#64748b"/>' +
          '<rect x="280" y="146" width="110" height="74" rx="6" fill="#334155" stroke="#64748b"/>' +
          '<rect x="90" y="202" width="300" height="26" rx="4" fill="#1e293b"/>' +
          // Granslinjer i sparet (botten y=202)
          '<line x1="200" y1="166" x2="280" y2="166" stroke="#10b981" stroke-width="2.5" stroke-dasharray="5 3"/>' +
          '<text x="394" y="170" font-size="12" font-weight="800" fill="#6ee7b7">3,0 mm (Vinterkrav)</text>' +
          '<line x1="200" y1="184" x2="280" y2="184" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<text x="394" y="189" font-size="11.5" font-weight="700" fill="#fca5a5">1,6 mm (Sommar)</text>' +
          // Matsticka
          '<g class="wb-actor" data-pos-start="translate(224px, 34px)" data-pos-0="translate(224px, 92px)" data-pos-1="translate(224px, 110px)" data-pos-2="translate(224px, 92px)">' +
            '<rect x="0" y="0" width="32" height="74" rx="5" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>' +
            '<rect x="12" y="74" width="8" height="36" fill="#38bdf8"/>' +
            '<text x="16" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">mm</text>' +
          '</g>' +
          '<text x="240" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">Vinterväglag 1 dec – 31 mars: Minst 3,0 mm</text>' +
        '</svg>'
      );
    }

    // 8. Bil + slap pa B-korkort (max 3 500 kg sammanlagd totalvikt)
    if (sceneId === "sign-trailer") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Bil och släp totalvikt högst 3 500 kg på B-körkort">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          // Dragbil
          '<g transform="translate(106, 74)">' +
            '<rect x="0" y="14" width="104" height="38" rx="9" fill="#2563eb" stroke="#93c5fd" stroke-width="2"/>' +
            '<circle cx="24" cy="54" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>' +
            '<circle cx="80" cy="54" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>' +
            '<line x1="104" y1="40" x2="124" y2="40" stroke="#cbd5e1" stroke-width="4"/>' +
            '<text x="52" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">BIL</text>' +
          '</g>' +
          // Slapvagn som kopplas pa
          '<g class="wb-actor" data-pos-start="translate(262px, 78px)" data-pos-0="translate(228px, 78px)" data-pos-1="translate(228px, 78px)" data-pos-2="translate(228px, 78px)">' +
            '<rect x="0" y="4" width="96" height="44" rx="6" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>' +
            '<circle cx="48" cy="50" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>' +
            '<text x="48" y="30" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">SLÄP</text>' +
          '</g>' +
          // Viktskala
          '<rect x="56" y="182" width="368" height="14" rx="7" fill="#334155"/>' +
          '<rect x="56" y="182" width="274" height="14" rx="7" fill="#10b981"/>' +
          '<line x1="330" y1="168" x2="330" y2="210" stroke="#facc15" stroke-width="3"/>' +
          '<text x="330" y="226" text-anchor="middle" font-size="12" font-weight="800" fill="#fde047">Max 3 500 kg (Vanligt B)</text>' +
          // Rorlig viktmarkor
          '<g class="wb-actor" data-pos-start="translate(176px, 160px)" data-pos-0="translate(232px, 160px)" data-pos-1="translate(318px, 160px)" data-pos-2="translate(318px, 160px)">' +
            '<polygon points="12,20 0,4 24,4" fill="#ffffff"/>' +
          '</g>' +
          '<text x="240" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">Bilens totalvikt + Släpets totalvikt ≤ 3 500 kg</text>' +
        '</svg>'
      );
    }

    // 9. Motorbromsning mot rott ljus (0,0 L/mil)
    if (sceneId === "sign-eco") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Sparsam körning och motorbromsning">' +
          '<rect width="480" height="260" rx="14" fill="#182234"/>' +
          '<rect x="24" y="176" width="432" height="44" rx="6" fill="#334155"/>' +
          // Branslematare uppe
          '<rect x="130" y="28" width="220" height="54" rx="12" fill="#0f172a" stroke="#334155"/>' +
          '<text x="152" y="50" font-size="11" font-weight="700" fill="#94a3b8">FÖRBRUKNING (VÄXEL I):</text>' +
          '<rect x="152" y="60" width="176" height="10" rx="5" fill="#1e293b"/>' +
          '<g class="wb-actor" data-pos-start="translate(298px, 56px)" data-pos-0="translate(222px, 56px)" data-pos-1="translate(152px, 56px)" data-pos-2="translate(156px, 56px)">' +
            '<circle cx="6" cy="9" r="8" fill="#10b981" stroke="#ffffff" stroke-width="2"/>' +
          '</g>' +
          '<text x="152" y="102" font-size="13" font-weight="800" fill="#6ee7b7">0,0 L/mil vid motorbroms!</text>' +
          // Trafikljus till hoger
          '<g transform="translate(408, 108)">' +
            '<rect x="0" y="0" width="26" height="62" rx="6" fill="#0f172a" stroke="#94a3b8"/>' +
            '<circle class="wb-actor" data-pos-start="translate(0px,0px)" data-pos-0="translate(0px,0px)" data-pos-1="translate(0px,0px)" data-pos-2="translate(0px,0px)" data-op-start="1" data-op-0="1" data-op-1="1" data-op-2="0.2" cx="13" cy="15" r="6" fill="#ef4444"/>' +
            '<circle class="wb-actor" data-pos-start="translate(0px,0px)" data-pos-0="translate(0px,0px)" data-pos-1="translate(0px,0px)" data-pos-2="translate(0px,0px)" data-op-start="0.2" data-op-0="0.2" data-op-1="0.2" data-op-2="1" cx="13" cy="47" r="6" fill="#22c55e"/>' +
          '</g>' +
          // Bil som motorbromsar
          '<g class="wb-actor" data-pos-start="translate(44px, 152px)" data-pos-0="translate(148px, 152px)" data-pos-1="translate(256px, 152px)" data-pos-2="translate(342px, 152px)">' +
            '<rect x="0" y="0" width="52" height="24" rx="7" fill="#10b981" stroke="#ecfdf5" stroke-width="1.5"/>' +
            '<circle cx="12" cy="25" r="6" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>' +
            '<circle cx="40" cy="25" r="6" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>' +
            '<text x="26" y="16" text-anchor="middle" font-size="9.5" font-weight="800" fill="#052e16">ECO</text>' +
          '</g>' +
        '</svg>'
      );
    }

    // 10. Alkohol 0,2 promille & tid
    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Rattfyllerigräns 0,2 promille och förbränning">' +
        '<rect width="480" height="260" rx="14" fill="#182234"/>' +
        // Promilleskala till vanster
        '<rect x="96" y="48" width="32" height="164" rx="8" fill="#334155"/>' +
        '<line x1="82" y1="168" x2="236" y2="168" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>' +
        '<text x="242" y="172" font-size="13" font-weight="800" fill="#fca5a5">0,2 ‰ Rattfyllerigräns</text>' +
        '<text x="242" y="212" font-size="12" font-weight="700" fill="#6ee7b7">0,0 ‰ Nykter</text>' +
        // Promillemarkor
        '<g class="wb-actor" data-pos-start="translate(88px, 76px)" data-pos-0="translate(88px, 92px)" data-pos-1="translate(88px, 92px)" data-pos-2="translate(88px, 198px)">' +
          '<rect x="0" y="0" width="48" height="16" rx="6" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>' +
        '</g>' +
        // Klocka till hoger (endast tid sanker promillen)
        '<circle cx="364" cy="108" r="44" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>' +
        '<g class="wb-actor" data-pos-start="translate(364px, 108px) rotate(0deg)" data-pos-0="translate(364px, 108px) rotate(35deg)" data-pos-1="translate(364px, 108px) rotate(45deg)" data-pos-2="translate(364px, 108px) rotate(310deg)">' +
          '<line x1="0" y1="4" x2="0" y2="-30" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>' +
        '</g>' +
        '<text x="364" y="174" text-anchor="middle" font-size="12" font-weight="700" fill="#cbd5e1">Bara TID sänker ‰</text>' +
        '<text x="364" y="192" text-anchor="middle" font-size="11" fill="#94a3b8">(Kaffe/motion = 0 effekt)</text>' +
      '</svg>'
    );
  }

  function applySceneToContainer(container, sceneId, mode, stepIdx) {
    if (!container) return;

    // Om mode === "static": helt stilla bild vid startposition medan man svarar
    if (mode === "static") {
      container.classList.add("wb-no-anim");
      container.innerHTML = buildSceneMarkup(sceneId);
      container.querySelectorAll(".wb-actor").forEach(function (el) {
        var pos = el.getAttribute("data-pos-start");
        var op = el.getAttribute("data-op-start");
        if (pos) el.style.transform = pos;
        if (op !== null && op !== "") el.style.opacity = op;
      });
      return;
    }

    // Rorligt lage: behall samma SVG i DOM sa CSS-animeringen glider mjukt!
    var existingSvg = container.querySelector('svg[data-scene="' + sceneId + '"]');
    if (!existingSvg || mode === "fresh-open") {
      container.classList.add("wb-no-anim");
      container.innerHTML = buildSceneMarkup(sceneId);
      container.querySelectorAll(".wb-actor").forEach(function (el) {
        var startPos = el.getAttribute("data-pos-start");
        var startOp = el.getAttribute("data-op-start");
        if (startPos) el.style.transform = startPos;
        if (startOp !== null && startOp !== "") el.style.opacity = startOp;
      });
      // Tvinga layout-reflow innan vi slar pa mjuk overgang till steg 0
      void container.offsetHeight;
      container.classList.remove("wb-no-anim");
    } else {
      container.classList.remove("wb-no-anim");
    }

    setTimeout(function () {
      container.querySelectorAll(".wb-actor").forEach(function (el) {
        var targetPos = el.getAttribute("data-pos-" + stepIdx);
        var targetOp = el.getAttribute("data-op-" + stepIdx);
        if (targetPos) el.style.transform = targetPos;
        if (targetOp !== null && targetOp !== "") el.style.opacity = targetOp;
      });
    }, 25);
  }

  // =========================================================
  // FRAGEINLASNING & HJALPFUNKTIONER
  // =========================================================
  function loadExternalQuestionFiles() {
    var files = [
      "data/vagmarken.json",
      "data/trafikregler.json",
      "data/sakerhet_risk.json",
      "data/fordon_slap.json",
      "data/miljo_person.json"
    ];

    Promise.all(
      files.map(function (path) {
        return fetch(path, { cache: "no-cache" })
          .then(function (res) {
            return res.ok ? res.json() : [];
          })
          .catch(function () {
            return [];
          });
      })
    ).then(function (results) {
      var loaded = [];
      results.forEach(function (arr) {
        if (Array.isArray(arr)) loaded = loaded.concat(arr);
      });
      if (loaded.length > 0) {
        var seen = {};
        loaded.forEach(function (q) {
          seen[q.id] = true;
        });
        var merged = loaded.concat(
          STARTER_QUESTIONS.filter(function (q) {
            return !seen[q.id];
          })
        );
        questionBank = merged;
        renderAllViews();
      }
    });
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function showToast(message) {
    var existing = document.querySelector(".gs-toast");
    if (existing) existing.remove();
    var el = document.createElement("div");
    el.className = "gs-toast";
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () {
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
    stopAllSpeech();
    currentView = viewName;
    var isStudy = viewName === "study";
    document.body.classList.toggle("in-study-mode", isStudy);

    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.remove("is-active");
    });
    var target = document.getElementById("view-" + viewName);
    if (target) target.classList.add("is-active");

    document.querySelectorAll("[data-nav]").forEach(function (btn) {
      if (btn.classList.contains("brand-btn")) return;
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === viewName);
    });

    if (!isStudy) {
      stopTimer();
      renderAllViews();
      window.scrollTo(0, 0);
    }
  }

  // =========================================================
  // RENDERING: STARTSIDA, MINA FRAGOR & MIN STATISTIK
  // =========================================================
  function clarifyHomeActionCards() {
    var smartBtn = document.getElementById("btn-start-smart");
    if (smartBtn) {
      var d1 = smartBtn.querySelector(".action-desc");
      if (d1) {
        d1.textContent =
          "Ger rätt/fel, lagstöd, röstuppläsning och rörlig förklaring direkt efter varje svar.";
      }
    }
    var examBtn = document.getElementById("btn-start-exam");
    if (examBtn) {
      var d2 = examBtn.querySelector(".action-desc");
      if (d2) {
        d2.textContent =
          "Som hos Trafikverket: svara först under tid – full genomgång med facit & lagstöd direkt efteråt.";
      }
    }
  }

  function renderProfileButtons() {
    var active = window.GronStorage.getActiveProfileName();
    document.getElementById("active-profile-name").textContent = active;
    document.querySelectorAll(".profile-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-profile") === active);
    });
  }

  function renderHomeView() {
    var summary = window.GronStorage.getSummary(questionBank);
    var plan = window.GronStorage.getExamPlan(summary.totalBank, summary.masteredCount);

    document.getElementById("stat-explored-text").textContent =
      summary.exploredPct + " % (" + summary.exploredCount + "/" + summary.totalBank + ")";
    document.getElementById("stat-explored-bar").style.width = summary.exploredPct + "%";

    document.getElementById("stat-mastered-text").textContent =
      summary.masteredPct + " % (" + summary.masteredCount + "/" + summary.totalBank + ")";
    document.getElementById("stat-mastered-bar").style.width = summary.masteredPct + "%";

    var wrongBadge = document.getElementById("nav-wrong-badge");
    wrongBadge.textContent = String(summary.wrongCount);
    wrongBadge.classList.toggle("hidden", summary.wrongCount === 0);

    var mistakesDesc = document.getElementById("home-mistakes-desc");
    mistakesDesc.textContent =
      summary.wrongCount > 0
        ? "Du har " + summary.wrongCount + " felsvar – träna bort dem med facit & lagstöd direkt."
        : "Inga sparade felsvar just nu – snyggt jobbat!";

    var banner = document.getElementById("daily-review-banner");
    var reviewTitle = document.getElementById("daily-review-title");
    var reviewSub = document.getElementById("daily-review-sub");
    var reviewBtn = document.getElementById("btn-start-review");

    if (summary.readyGreenCount > 0) {
      banner.classList.remove("hidden");
      reviewTitle.textContent =
        summary.readyGreenCount + " gula frågor är redo att bli Grön Signal idag!";
      reviewSub.textContent = "Vilotiden är klar – svara rätt nu så blir de helt gröna (2/2).";
      reviewBtn.classList.remove("hidden");
    } else if (summary.restingYellowCount > 0) {
      banner.classList.remove("hidden");
      reviewTitle.textContent = summary.restingYellowCount + " gula frågor (1/2) vilar just nu";
      reviewSub.textContent =
        plan.mode === "sharp"
          ? "I skarpt läge kan de bli gröna efter 4 timmar och 15 andra frågor."
          : "Din hjärna sparar reglerna i sömnen. Kom tillbaka imorgon för att göra dem gröna.";
      reviewBtn.classList.add("hidden");
    } else {
      banner.classList.add("hidden");
    }

    var savedDate = window.GronStorage.getExamDate();
    document.getElementById("exam-date-input").value = savedDate;
    document.getElementById("btn-clear-exam-date").classList.toggle("hidden", !savedDate);
    var modePill = document.getElementById("exam-mode-pill");
    modePill.className = "mode-pill " + plan.pillClass;
    modePill.textContent = plan.label;
    document.getElementById("exam-date-hint").textContent = plan.hint;

    document.querySelectorAll("#category-grid .category-tile").forEach(function (tile) {
      var catKey = tile.getAttribute("data-category");
      var metaEl = tile.querySelector(".category-meta");
      var catData = summary.byCategory[catKey] || {
        total: 0,
        explored: 0,
        mastered: 0,
        wrong: 0
      };

      var dotClass = "dot-neutral";
      var statusText = "Ej testad (" + catData.total + " frågor)";

      if (catData.total > 0 && catData.mastered === catData.total) {
        dotClass = "dot-green";
        statusText = "Grön Signal (" + catData.mastered + "/" + catData.total + ")";
      } else if (catData.wrong > 0) {
        dotClass = "dot-red";
        statusText =
          catData.wrong + " felsvar • " + catData.mastered + "/" + catData.total + " gröna";
      } else if (catData.explored > 0) {
        dotClass = "dot-yellow";
        statusText = "På väg (" + catData.mastered + "/" + catData.total + " gröna)";
      }

      metaEl.innerHTML = '<span class="status-dot ' + dotClass + '"></span> ' + statusText;
    });
  }

  function renderQuestionsView() {
    var summary = window.GronStorage.getSummary(questionBank);
    document.getElementById("wrong-count-inline").textContent = String(summary.wrongCount);

    var listEl = document.getElementById("questions-review-list");
    var filtered = questionBank.filter(function (q) {
      var rec = window.GronStorage.getQuestionRecord(q.id);
      if (selectedQuestionFilter === "wrong") return rec.status === "wrong";
      if (selectedQuestionFilter === "learning") return rec.status === "learning";
      if (selectedQuestionFilter === "mastered") return rec.status === "mastered";
      if (selectedQuestionFilter === "flagged") return rec.flagged;
      return rec.attempts > 0 || rec.flagged;
    });

    if (filtered.length === 0) {
      var emptyMessages = {
        alla: "Du har inte besvarat eller flaggat några frågor än. Starta ett pass på startsidan!",
        wrong: "Inga felsvar! Du har rensat alla röda frågor.",
        learning: "Inga gula (1/2) frågor just nu.",
        mastered: "Inga gröna (2/2) frågor än – svara rätt två gånger med vila emellan.",
        flagged: "Du har inte flaggat några frågor ännu."
      };
      listEl.innerHTML =
        '<div class="empty-state"><p>' + emptyMessages[selectedQuestionFilter] + "</p></div>";
      return;
    }

    listEl.innerHTML = filtered
      .map(function (q) {
        var rec = window.GronStorage.getQuestionRecord(q.id);
        var ready = window.GronStorage.isReadyForGreen(
          q.id,
          summary.totalBank,
          summary.masteredCount
        );
        var st = statusLabelAndClass(rec.status, ready);
        var catName = (CATEGORY_META[q.category] || { short: q.category }).short;
        var shortQ = q.question.length > 95 ? q.question.slice(0, 95) + "…" : q.question;

        return (
          '<button type="button" class="review-item" data-open-qid="' + q.id + '">' +
            '<div style="min-width:0;">' +
              '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">' +
                '<span class="status-dot ' + st.dot + '"></span>' +
                '<strong style="font-size:0.84rem;">' + catName + "</strong>" +
                (rec.flagged ? '<span class="meta-pill meta-neutral">⚑ Flaggad</span>' : "") +
              "</div>" +
              '<div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.35;">' + shortQ + "</div>" +
            "</div>" +
            '<span class="meta-pill ' + st.pill + '">' + st.text + " →</span>" +
          "</button>"
        );
      })
      .join("");

    listEl.querySelectorAll("[data-open-qid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qId = btn.getAttribute("data-open-qid");
        var found = questionBank.find(function (item) {
          return item.id === qId;
        });
        if (found) {
          startSession({ mode: "training", title: "Vald fråga", questions: [found] });
        }
      });
    });
  }

  function renderStatsView() {
    var stats = window.GronStorage.getStats(questionBank);
    var fmt = window.GronStorage.formatDuration;

    document.getElementById("kpi-time-total").textContent = fmt(stats.totalSeconds);
    document.getElementById("kpi-time-week").textContent =
      "Denna vecka: " + fmt(stats.weekSeconds);
    document.getElementById("kpi-accuracy").textContent =
      stats.accuracyPct !== null ? stats.accuracyPct + " %" : "– %";
    document.getElementById("kpi-right-wrong").textContent =
      stats.totalCorrect + " rätt • " + stats.totalWrong + " fel";
    document.getElementById("kpi-exams-passed").textContent =
      stats.examsPassed + " / " + stats.examsTotal;
    document.getElementById("kpi-first-try").textContent =
      "Klarade på 1:a försöket: " + stats.firstTryPassed;
    document.getElementById("kpi-streak").textContent = stats.streakDays + " dagar";

    var areasEl = document.getElementById("stats-areas-list");
    areasEl.innerHTML = Object.keys(CATEGORY_META)
      .map(function (key) {
        var meta = CATEGORY_META[key];
        var data = stats.byCategory[key] || { total: 0, mastered: 0 };
        var pct = data.total > 0 ? Math.round((data.mastered / data.total) * 100) : 0;
        return (
          '<div class="progress-box">' +
            '<div class="progress-header">' +
              '<span class="progress-label">' + meta.name + "</span>" +
              '<span class="progress-value text-brand">' + pct + " % Grön (" + data.mastered + "/" + data.total + ")</span>" +
            "</div>" +
            '<div class="progress-track">' +
              '<div class="progress-fill fill-green" style="width:' + pct + '%;"></div>' +
            "</div>" +
          "</div>"
        );
      })
      .join("");

    var historyEl = document.getElementById("stats-exam-history");
    if (stats.examHistory.length === 0) {
      historyEl.innerHTML = '<div class="empty-state-compact">Inga genomförda övningsprov ännu.</div>';
    } else {
      historyEl.innerHTML = stats.examHistory
        .map(function (ex) {
          var badgeClass = ex.passed ? "verdict-correct" : "verdict-wrong";
          var badgeText = ex.passed
            ? ex.firstTryPass
              ? "Godkänd (1:a försöket!)"
              : "Godkänd"
            : "Ej godkänd";
          return (
            '<div class="review-item" style="cursor:default;">' +
              "<div>" +
                "<strong>" + ex.score + " av " + ex.maxScore + " rätt (" + ex.percent + " %)</strong>" +
                '<div class="muted-text">' + ex.dateStr + " • Tid: " + fmt(ex.durationSec) + "</div>" +
              "</div>" +
              '<span class="verdict-badge ' + badgeClass + '">' + badgeText + "</span>" +
            "</div>"
          );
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
  // SMART FRAGEURVAL
  // =========================================================
  function buildSmartQueue(filterFn, maxCount) {
    var limit = maxCount || 15;
    var summary = window.GronStorage.getSummary(questionBank);
    var plan = window.GronStorage.getExamPlan(summary.totalBank, summary.masteredCount);

    var pool = filterFn ? questionBank.filter(filterFn) : questionBank.slice();
    if (selectedLevel !== "alla" && !filterFn) {
      var levelPool = pool.filter(function (q) {
        return q.level === selectedLevel;
      });
      if (levelPool.length > 0) pool = levelPool;
    }

    var scored = shuffleArray(pool).map(function (q) {
      var rec = window.GronStorage.getQuestionRecord(q.id);
      var readyGreen = window.GronStorage.isReadyForGreen(
        q.id,
        summary.totalBank,
        summary.masteredCount
      );
      var refresh = window.GronStorage.needsRefresh(q.id);

      var priority = 10;
      if (rec.status === "wrong") priority = 100;
      else if (readyGreen) priority = 90;
      else if (rec.status === "unseen") priority = 75;
      else if (refresh) priority = 65;
      else if (rec.status === "learning") priority = 25;

      if (plan.mode === "sharp") {
        if (q.category === "trafikregler" || q.category === "trafiksakerhet") priority += 8;
        if (q.level === "prov") priority += 6;
      }
      return { q: q, priority: priority };
    });

    scored.sort(function (a, b) {
      return b.priority - a.priority;
    });
    return scored.slice(0, limit).map(function (item) {
      return item.q;
    });
  }

  // =========================================================
  // PLUGGVY: TRANINGSLAGE (DIREKT FACIT) & OVNINGSPROV
  // =========================================================
  function prepareQuestionItem(q, isRetry) {
    return {
      question: q,
      optionOrder: shuffleArray([0, 1, 2, 3]),
      chosenCanonical: null,
      answered: false,
      isSameSessionRetry: Boolean(isRetry)
    };
  }

  function ensureExplanationExtras() {
    var expBox = document.getElementById("explanation-box");
    if (!expBox) return;

    if (!document.getElementById("explanation-law-box")) {
      var lawDiv = document.createElement("div");
      lawDiv.id = "explanation-law-box";
      lawDiv.className = "law-box";
      var wbBtn = document.getElementById("btn-open-whiteboard");
      expBox.insertBefore(lawDiv, wbBtn);
    }

    if (!document.getElementById("explain-actions-wrap")) {
      var wbButton = document.getElementById("btn-open-whiteboard");
      var wrap = document.createElement("div");
      wrap.id = "explain-actions-wrap";
      wrap.className = "explain-actions";

      var speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.id = "btn-speak-explanation";
      speakBtn.className = "btn btn-sm btn-audio-read";
      speakBtn.textContent = "🔊 Läs upp förklaring";
      speakBtn.addEventListener("click", function () {
        if (session && session.items[session.index]) {
          toggleSpeakQuestionExplanation(session.items[session.index].question, speakBtn);
        }
      });

      expBox.insertBefore(wrap, wbButton);
      wbButton.textContent = "▶ Se & hör rörlig förklaring";
      wrap.appendChild(wbButton);
      wrap.appendChild(speakBtn);
    }
  }

  function startSession(config) {
    if (!config.questions || config.questions.length === 0) {
      showToast("Inga frågor matchar ditt val just nu.");
      return;
    }

    stopAllSpeech();
    var isExam = config.mode === "exam";
    session = {
      mode: config.mode,
      title: config.title || "Träning",
      examSetId: config.examSetId || "set_" + Date.now(),
      items: config.questions.map(function (q) {
        return prepareQuestionItem(q, false);
      }),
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
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
  }

  function updateTimerDisplay() {
    var btn = document.getElementById("btn-timer-toggle");
    var txt = document.getElementById("study-timer-text");
    if (!session || !btn || !txt) return;

    if (session.mode === "exam") {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = "Tid: " + formatClock(session.remainingSec);
    } else if (trainingTimerEnabled) {
      btn.setAttribute("aria-pressed", "true");
      txt.textContent = "Tid: " + formatClock(session.elapsedSec);
    } else {
      btn.setAttribute("aria-pressed", "false");
      txt.textContent = "Tid: Av";
    }
  }

  function startOrSyncTimer() {
    stopTimer();
    updateTimerDisplay();

    timerInterval = setInterval(function () {
      if (!session || session.finished || document.visibilityState !== "visible") return;
      if (session.mode === "exam") {
        session.remainingSec -= 1;
        updateTimerDisplay();
        if (session.remainingSec <= 0) finishExamSession(true);
      } else if (trainingTimerEnabled) {
        session.elapsedSec += 1;
        updateTimerDisplay();
      }
    }, 1000);
  }

  function restoreStudyInnerMarkup(inner) {
    inner.innerHTML =
      '<p id="question-text" class="question-text"></p>' +
      '<div id="options-list" class="options-list" role="radiogroup" aria-label="Svarsalternativ"></div>' +
      '<div id="explanation-box" class="explanation-box hidden" aria-live="polite">' +
        '<div class="explanation-header">' +
          '<span id="explanation-verdict" class="verdict-badge verdict-correct">Rätt svar!</span>' +
          '<span id="explanation-memory-note" class="memory-note"></span>' +
        "</div>" +
        '<p id="explanation-text" class="explanation-text"></p>' +
        '<button type="button" id="btn-open-whiteboard" class="btn btn-whiteboard">▶ Se &amp; hör rörlig förklaring</button>' +
      "</div>" +
      '<div class="study-footer-bar">' +
        '<button type="button" id="btn-report-error" class="text-link-btn muted-link">Rapportera fel i fråga</button>' +
        '<button type="button" id="btn-next-question" class="btn btn-brand hidden">Nästa fråga →</button>' +
      "</div>";

    document.getElementById("btn-open-whiteboard").addEventListener("click", function () {
      if (session && session.items[session.index]) {
        openWhiteboardForQuestion(session.items[session.index].question);
      }
    });
    document.getElementById("btn-report-error").addEventListener("click", openFeedbackModal);
    document.getElementById("btn-next-question").addEventListener("click", handleNextQuestion);
    ensureExplanationExtras();
  }

  function populateExplanationBox(q, isCorrect, memoryNote) {
    ensureExplanationExtras();
    var verdictEl = document.getElementById("explanation-verdict");
    verdictEl.textContent = isCorrect
      ? "✓ Rätt svar!"
      : "✕ Fel svar – rätt alternativ är grönmarkerat ovan";
    verdictEl.className = "verdict-badge " + (isCorrect ? "verdict-correct" : "verdict-wrong");

    document.getElementById("explanation-memory-note").textContent = memoryNote || "";
    document.getElementById("explanation-text").textContent = q.explanation;

    var lawBox = document.getElementById("explanation-law-box");
    if (lawBox) {
      if (q.lawRef) {
        lawBox.classList.remove("hidden");
        lawBox.innerHTML = "<strong>⚖️ Lagstöd &amp; regelkälla</strong>" + q.lawRef;
      } else {
        lawBox.classList.add("hidden");
      }
    }

    var hasWb = Array.isArray(q.whiteboardSteps) && q.whiteboardSteps.length > 0;
    document.getElementById("btn-open-whiteboard").classList.toggle("hidden", !hasWb);
    document.getElementById("explanation-box").classList.remove("hidden");
  }

  function renderCurrentStudyQuestion() {
    if (!session) return;
    stopAllSpeech();

    var item = session.items[session.index];
    var q = item.question;
    var summary = window.GronStorage.getSummary(questionBank);
    var rec = window.GronStorage.getQuestionRecord(q.id);
    var ready = window.GronStorage.isReadyForGreen(
      q.id,
      summary.totalBank,
      summary.masteredCount
    );
    var st = statusLabelAndClass(rec.status, ready);

    var contentZone = document.getElementById("study-content-zone");
    contentZone.scrollTop = 0;

    document.getElementById("study-progress-text").textContent =
      "Fråga " + (session.index + 1) + " av " + session.items.length;
    document.getElementById("study-category-pill").textContent =
      (CATEGORY_META[q.category] || { short: q.category }).short;

    var statusPill = document.getElementById("study-status-pill");
    statusPill.textContent = session.mode === "exam" ? "Övningsprov (facit efteråt)" : st.text;
    statusPill.className =
      "meta-pill " + (rec.status === "mastered" && session.mode !== "exam" ? "" : "meta-neutral");

    document.getElementById("btn-flag-question").setAttribute(
      "aria-pressed",
      rec.flagged ? "true" : "false"
    );

    // Stilla bild i bildzonen medan man svarar
    applySceneToContainer(
      document.getElementById("question-visual-stage"),
      q.sceneId,
      "static",
      0
    );

    var inner = contentZone.querySelector(".study-content-inner");
    if (!document.getElementById("question-text")) {
      restoreStudyInnerMarkup(inner);
    } else {
      ensureExplanationExtras();
    }
