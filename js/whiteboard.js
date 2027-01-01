/* =========================================================
   GRON SIGNAL - DETALJERADE BILAR, 2.5D FORARVY & 60 FPS MOTOR
   (js/whiteboard.js)
   - Detaljerade bilar med dack, vindruta, ratt, speglar & ljus
   - 2.5D Forarvy bakom ratten med instrumentpanel & perspektivvag
   - Webbläsarsäker 60 FPS requestAnimationFrame-animering
   ========================================================= */

(function () {
  "use strict";

  var activeAnimFrame = null;

  function sign(type, val, x, y, scale) {
    var s = scale || 0.5;
    var inner =
      window.SignsSVG && window.SignsSVG.getSignGroup
        ? window.SignsSVG.getSignGroup(type, val)
        : "";
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')">' + inner + "</g>";
  }

  // Detaljerad 2D-bil uppifran (dack, speglar, vindruta, synlig ratt, bakruta, stralkastare & blinkers)
  function drawTopCar(palette, label, opts) {
    var o = opts || {};
    var colors = {
      blue: { body: "#2563eb", stroke: "#93c5fd", roof: "#1d4ed8", text: "#ffffff" },
      white: { body: "#f1f5f9", stroke: "#94a3b8", roof: "#ffffff", text: "#0f172a" },
      red: { body: "#dc2626", stroke: "#fca5a5", roof: "#b91c1c", text: "#ffffff" },
      green: { body: "#059669", stroke: "#6ee7b7", roof: "#047857", text: "#ffffff" }
    };
    var c = colors[palette] || colors.blue;

    return (
      "<g>" +
        // Mjuk skugga mot asfalten
        '<rect x="-12" y="-23" width="27" height="50" rx="9" fill="#020617" opacity="0.38"/>' +
        // Stralkastarkaglor fram
        (o.beams
          ? '<polygon points="-11,-25 -22,-68 -2,-68 -6,-25" fill="#fef08a" opacity="0.14"/>' +
            '<polygon points="6,-25 2,-68 22,-68 11,-25" fill="#fef08a" opacity="0.14"/>'
          : "") +
        // 4 svarta utstickande dack
        '<rect x="-15.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="-15.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        // Sidospeglar
        '<rect x="-16.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        '<rect x="12.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        // Kaross
        '<rect x="-13" y="-25" width="26" height="50" rx="8" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
        // Motorhuvslinjer
        '<line x1="-8" y1="-23" x2="-7" y2="-15" stroke="' + c.stroke + '" stroke-width="0.8" opacity="0.55"/>' +
        '<line x1="8" y1="-23" x2="7" y2="-15" stroke="' + c.stroke + '" stroke-width="0.8" opacity="0.55"/>' +
        // Valvd vindruta + synlig liten ratt pa forarsidan
        '<path d="M-10,-14 Q0,-17 10,-14 L8.5,-5 L-8.5,-5 Z" fill="#0f172a" opacity="0.82"/>' +
        '<circle cx="-4.2" cy="-9.2" r="2.7" fill="none" stroke="#cbd5e1" stroke-width="1.1" opacity="0.85"/>' +
        // Tak & bakruta
        '<rect x="-9" y="-4" width="18" height="15" rx="3" fill="' + c.roof + '"/>' +
        '<path d="M-8.5,12.5 L8.5,12.5 L10,19 L-10,19 Z" fill="#0f172a" opacity="0.8"/>' +
        // Stralkastare fram + bakljus/bromsljus
        '<rect x="-10" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect x="5" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect x="-10" y="22.8" width="5.5" height="2.4" rx="1" fill="' + (o.braking ? "#ff2a2a" : "#991b1b") + '"/>' +
        '<rect x="4.5" y="22.8" width="5.5" height="2.4" rx="1" fill="' + (o.braking ? "#ff2a2a" : "#991b1b") + '"/>' +
        // Blinkers (vanster / hoger)
        (o.blinkLeft ? '<circle class="gs-blink" cx="-11.5" cy="-23" r="3.2" fill="#fbbf24"/>' : "") +
        (o.blinkRight ? '<circle class="gs-blink" cx="11.5" cy="-23" r="3.2" fill="#fbbf24"/>' : "") +
        // Markering pa taket
        (label
          ? '<text x="0" y="7" text-anchor="middle" font-size="9.5" font-weight="900" fill="' + c.text + '">' + label + "</text>"
          : "") +
      "</g>"
    );
  }

  // Detaljerad stadsbuss uppifran (6 dack, vindruta, takluckor & blinkers)
  function drawTopBus(blinkLeft) {
    return (
      "<g>" +
        '<rect x="-14" y="-33" width="31" height="68" rx="7" fill="#020617" opacity="0.38"/>' +
        '<rect x="-17" y="-24" width="3.5" height="11" rx="1.5" fill="#090d16"/>' +
        '<rect x="13.5" y="-24" width="3.5" height="11" rx="1.5" fill="#090d16"/>' +
        '<rect x="-17" y="4" width="3.5" height="10" rx="1.5" fill="#090d16"/>' +
        '<rect x="13.5" y="4" width="3.5" height="10" rx="1.5" fill="#090d16"/>' +
        '<rect x="-17" y="17" width="3.5" height="10" rx="1.5" fill="#090d16"/>' +
        '<rect x="13.5" y="17" width="3.5" height="10" rx="1.5" fill="#090d16"/>' +
        '<rect x="-14.5" y="-34" width="29" height="68" rx="6" fill="#f59e0b" stroke="#fde68a" stroke-width="1.4"/>' +
        '<path d="M-12,-31 Q0,-34 12,-31 L11,-21 L-11,-21 Z" fill="#0f172a" opacity="0.84"/>' +
        '<rect x="-8" y="-12" width="16" height="12" rx="2" fill="#d97706"/>' +
        '<rect x="-8" y="8" width="16" height="12" rx="2" fill="#d97706"/>' +
        (blinkLeft ? '<circle class="gs-blink" cx="-14" cy="-31" r="4" fill="#fef08a"/>' : "") +
        '<text x="0" y="3" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0f172a">BUSS</text>' +
      "</g>"
    );
  }

  // Detaljerad sidobil med dack, falgar, rutor och ratt (for bromsstracka & slapvagn)
  function drawSideCar(color, label) {
    return (
      "<g>" +
        '<ellipse cx="36" cy="30" rx="35" ry="4" fill="#020617" opacity="0.35"/>' +
        '<path d="M4,18 L12,17 L21,6 L49,6 L60,16 L69,18 C72,19 73,24 70,26 L4,26 C1,25 1,19 4,18 Z" fill="' + color + '" stroke="#e2e8f0" stroke-width="1.2"/>' +
        '<path d="M23,8 L35,8 L35,16 L16,16 Z" fill="#0f172a" opacity="0.8"/>' +
        '<path d="M38,8 L48,8 L56,16 L38,16 Z" fill="#0f172a" opacity="0.8"/>' +
        // Ratt synlig i framsatet
        '<line x1="21" y1="15" x2="24" y2="11" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/>' +
        // Dack + aluminiumfalgar
        '<circle cx="17" cy="26" r="7.5" fill="#090d16" stroke="#334155" stroke-width="1.2"/>' +
        '<circle cx="17" cy="26" r="3.6" fill="#cbd5e1"/>' +
        '<circle cx="56" cy="26" r="7.5" fill="#090d16" stroke="#334155" stroke-width="1.2"/>' +
        '<circle cx="56" cy="26" r="3.6" fill="#cbd5e1"/>' +
        (label
          ? '<text x="37" y="23" text-anchor="middle" font-size="8" font-weight="900" fill="#ffffff">' + label + "</text>"
          : "") +
      "</g>"
    );
  }

  // 2.5D Forarvy inifran bilen (ratt, instrumentpanel, backspegel & perspektivvag)
  function drawCockpitOverlay(speedTexts, subTexts) {
    return (
      // A-stolpar & inre backspegel
      '<path d="M0,0 L42,0 L18,210 L0,210 Z" fill="#0b1120"/>' +
      '<path d="M480,0 L438,0 L462,210 L480,210 Z" fill="#0b1120"/>' +
      '<rect x="202" y="10" width="76" height="22" rx="7" fill="#0f172a" stroke="#475569" stroke-width="2"/>' +
      '<rect x="206" y="13" width="68" height="16" rx="4" fill="#1e293b"/>' +
      // Instrumentpanel
      '<path d="M0,204 Q240,188 480,204 L480,260 L0,260 Z" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>' +
      // Digitalt matarkluster bakom ratten
      '<rect x="102" y="198" width="136" height="44" rx="12" fill="#020617" stroke="#38bdf8" stroke-width="1.5"/>' +
      '<text class="wb-txt" data-texts="' + speedTexts + '" x="170" y="218" text-anchor="middle" font-size="13.5" font-weight="900" fill="#38bdf8"></text>' +
      '<text class="wb-txt" data-texts="' + subTexts + '" x="170" y="234" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6ee7b7"></text>' +
      // Detaljerad 3-ekrad ratt (kan vridas mjukt med wb-kf)
      '<g class="wb-kf" data-x="170,170,170,170" data-y="250,250,250,250" data-r="0,-3,2,0">' +
        '<circle cx="0" cy="0" r="48" fill="none" stroke="#1e293b" stroke-width="11"/>' +
        '<circle cx="0" cy="0" r="48" fill="none" stroke="#475569" stroke-width="2"/>' +
        // Ekrar + mittnav
        '<path d="M-43,2 L-14,4 M43,2 L14,4 M0,14 L0,44" stroke="#334155" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="0" cy="4" r="15" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>' +
        '<circle cx="0" cy="4" r="5" fill="#0d7a5f"/>' +
      "</g>"
    );
  }

  // =========================================================
  // ALLA 10 SCENER MED EXAKTA KEYFRAMES (start, steg1, steg2, steg3)
  // =========================================================
  function buildSceneMarkup(sceneId) {
    // 1. Gront ljus + Vajningsplikt vid vanstersvang
    if (sceneId === "signal-left-yield") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Korsning med grönt ljus och väjningsplikt">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          // Kvarter / gronytor med trottoarkant
          '<rect x="14" y="14" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
          '<rect x="292" y="14" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
          '<rect x="14" y="174" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
          '<rect x="292" y="174" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
          // Asfalt
          '<rect x="190" y="14" width="100" height="232" fill="#334155"/>' +
          '<rect x="14" y="88" width="452" height="84" fill="#334155"/>' +
          // Mittlinjer & hajtander
          '<line x1="240" y1="18" x2="240" y2="82" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          '<line x1="240" y1="178" x2="240" y2="242" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          '<line x1="20" y1="130" x2="184" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          '<line x1="296" y1="130" x2="460" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          '<path d="M245,176 l4,-7 l4,7 M257,176 l4,-7 l4,7 M269,176 l4,-7 l4,7 M281,176 l4,-7 l4,7" fill="#e2e8f0"/>' +
          // Svangbana
          '<path d="M265,190 L265,126 Q265,109 245,109 L110,109" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.8"/>' +
          // Motande vit bil B (roterad 180 grader sa den kor nedat!)
          '<g class="wb-kf" data-x="215,215,215,215" data-y="44,72,142,222" data-r="180,180,180,180">' +
            drawTopCar("white", "B", { beams: true }) +
          "</g>" +
          // Din bla bil A
          '<g class="wb-kf" data-x="265,265,261,126" data-y="206,158,132,109" data-r="0,0,-20,-90">' +
            drawTopCar("blue", "A", { blinkLeft: true, beams: true }) +
          "</g>" +
          // Stolpe: Gront ljus + akta B1 Vajningsplikt
          '<g transform="translate(306, 178)">' +
            '<rect x="0" y="0" width="114" height="68" rx="10" fill="#0f172a" fill-opacity="0.94" stroke="#64748b"/>' +
            '<rect x="12" y="8" width="24" height="52" rx="6" fill="#1e293b" stroke="#94a3b8"/>' +
            '<circle cx="24" cy="18" r="4.8" fill="#334155"/>' +
            '<circle cx="24" cy="34" r="4.8" fill="#334155"/>' +
            '<circle cx="24" cy="50" r="6" fill="#22c55e"/>' +
            sign("yield", null, 76, 33, 0.54) +
          "</g>" +
        "</svg>"
      );
    }

    // 2. Utfartsregeln fran parkering
    if (sceneId === "parking-exit") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Utfartsregeln från parkeringsplats">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="16" y="14" width="166" height="232" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
          '<rect x="184" y="14" width="104" height="232" fill="#334155"/>' +
          '<line x1="236" y1="18" x2="236" y2="242" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          // Parkeringsplats med P-rutor & kantsten
          '<rect x="312" y="54" width="150" height="152" rx="10" fill="#475569" stroke="#94a3b8" stroke-width="2"/>' +
          '<line x1="396" y1="58" x2="396" y2="92" stroke="#cbd5e1" stroke-width="1.5"/>' +
          '<line x1="428" y1="58" x2="428" y2="92" stroke="#cbd5e1" stroke-width="1.5"/>' +
          '<rect x="288" y="106" width="26" height="56" fill="#475569"/>' +
          '<line x1="290" y1="106" x2="290" y2="162" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="4 4"/>' +
          sign("parking", null, 428, 166, 0.48) +
          // Din bla bil pa gatan
          '<g class="wb-kf" data-x="262,262,262,262" data-y="212,164,96,36" data-r="0,0,0,0">' +
            drawTopCar("blue", "DU", { beams: true }) +
          "</g>" +
          // Rod bil fran P-plats (borjar vinklad -90 grader mot gatan, svanger sedan upp 0 grader)
          '<g class="wb-kf" data-x="358,318,318,262" data-y="134,134,134,126" data-r="-90,-90,-90,0">' +
            drawTopCar("red", "P", { braking: true, blinkRight: true }) +
          "</g>" +
        "</svg>"
      );
    }

    // 3. Buss vid hallplats pa 50-vag
    if (sceneId === "bus-50") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Buss blinkar vänster från hållplats på 50-väg">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="180" y="14" width="104" height="232" fill="#334155"/>' +
          // Bussficka
          '<path d="M284,56 L318,72 L318,154 L284,170 Z" fill="#475569"/>' +
          '<line x1="232" y1="18" x2="232" y2="242" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
          sign("speed", "50", 386, 84, 0.68) +
          // Detaljerad stadsbuss
          '<g class="wb-kf" data-x="298,296,276,258" data-y="114,112,92,48" data-r="0,-4,-14,0">' +
            drawTopBus(true) +
          "</g>" +
          // Din bla bil
          '<g class="wb-kf" data-x="258,258,258,258" data-y="214,192,174,142" data-r="0,0,0,0">' +
            drawTopCar("blue", "DU", { braking: true }) +
          "</g>" +
        "</svg>"
      );
    }

    // 4. Cirkulationsplats
    if (sceneId === "roundabout") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Cirkulationsplats med väjning och högerblinkers">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="204" y="12" width="72" height="236" fill="#334155"/>' +
          '<rect x="74" y="94" width="332" height="72" fill="#334155"/>' +
          '<circle cx="240" cy="130" r="76" fill="#334155"/>' +
          '<circle cx="240" cy="130" r="30" fill="#1e3a2f" stroke="#94a3b8" stroke-width="4"/>' +
          // Hajtander vid infart
          '<path d="M244,206 l4,-6 l4,6 M256,206 l4,-6 l4,6 M268,206 l4,-6 l4,6" fill="#e2e8f0"/>' +
          // Vit bil inne i cirkulationen
          '<g class="wb-kf" data-x="184,238,294,240" data-y="128,182,130,76" data-r="180,90,0,-90">' +
            drawTopCar("white", "", {}) +
          "</g>" +
          // Din bla bil
          '<g class="wb-kf" data-x="258,258,292,258" data-y="222,208,132,36" data-r="0,0,-12,0">' +
            drawTopCar("blue", "DU", { blinkRight: true }) +
          "</g>" +
          sign("roundabout", null, 376, 198, 0.56) +
        "</svg>"
      );
    }

    // 5. Bromsstracka 30 vs 90 km/h (med detaljerade sidobilar & dack)
    if (sceneId === "sign-speed-90") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Bromssträcka 30 mot 90 km/h">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<line x1="114" y1="30" x2="114" y2="216" stroke="#ffd100" stroke-width="2.5" stroke-dasharray="6 5"/>' +
          '<text x="114" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#fde047">BROMSPUNKT</text>' +
          // Bana 30 km/h
          '<rect x="18" y="54" width="444" height="50" rx="8" fill="#334155"/>' +
          sign("speed", "30", 48, 79, 0.44) +
          '<g class="wb-kf" data-x="68,94,132,132" data-y="62,62,62,62">' +
            drawSideCar("#059669", "30") +
          "</g>" +
          '<text x="228" y="84" font-size="12" font-weight="800" fill="#6ee7b7">1x bromssträcka (ca 4,5 m)</text>' +
          // Bana 90 km/h
          '<rect x="18" y="142" width="444" height="50" rx="8" fill="#334155"/>' +
          sign("speed", "90", 48, 167, 0.44) +
          '<g class="wb-kf" data-x="68,94,252,380" data-y="150,150,150,150">' +
            drawSideCar("#dc2626", "90") +
          "</g>" +
          '<line x1="114" y1="212" x2="444" y2="212" stroke="#f87171" stroke-width="3"/>' +
          '<text x="278" y="234" text-anchor="middle" font-size="13" font-weight="800" fill="#fca5a5">3 × 3 = 9 gånger längre bromssträcka (ca 40 m)</text>' +
        "</svg>"
      );
    }

    // 6. Viltvarning i 2.5D FORARVY BAKOM RATTEN + akta svensk A19 Algskylt!
    if (sceneId === "sign-wildlife") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Förarvy i skymning med älgvarning">' +
          // Skymningshimmel & skogshorisont
          '<rect width="480" height="106" fill="#172554"/>' +
          '<rect y="82" width="480" height="28" fill="#312e81" opacity="0.6"/>' +
          '<rect y="102" width="480" height="158" fill="#132a20"/>' +
          // Granar langs skogsbrynen
          '<polygon points="62,56 38,118 86,118" fill="#0f221a"/>' +
          '<polygon points="118,64 96,120 140,120" fill="#152e23"/>' +
          '<polygon points="362,62 338,120 386,120" fill="#152e23"/>' +
          '<polygon points="418,54 390,120 446,120" fill="#0f221a"/>' +
          // Vag i 2.5D-perspektiv + stralkastarsken
          '<polygon points="214,102 266,102 446,214 34,214" fill="#334155"/>' +
          '<polygon points="220,116 260,116 376,204 104,204" fill="#fef08a" opacity="0.11"/>' +
          '<line x1="240" y1="104" x2="240" y2="206" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="9 8"/>' +
          // Akta A19 Varning for alg pa stolpe langs hoger vagkant!
          '<line x1="364" y1="128" x2="364" y2="178" stroke="#94a3b8" stroke-width="3"/>' +
          sign("warning-moose", null, 364, 114, 0.52) +
          // Alg som kliver fram ur hoger skogsbryn och passerar vagen
          '<g class="wb-kf" data-x="390,324,264,152" data-y="134,138,142,142" data-s="0.72,0.82,0.9,0.9">' +
            '<path d="M-11,-1 L-15,-9 L-11,-7 L-9,-12 L-6,-7 L-3,-10 L-5,-2 Z" fill="#92400e"/>' +
            '<path d="M-19,4 C-19,1 -16,-1 -12,-1 L-8,-2 C-5,-5 -1,-5 3,-3 L12,-2 C16,-1 18,2 17,7 L15,12 L-10,12 L-13,8 L-14,12 L-16,8 L-19,7 Z" fill="#78350f"/>' +
            '<path d="M-10,11 L-14,25 M-5,11 L-3,25 M8,11 L6,25 M13,11 L15,25" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>' +
          "</g>" +
          drawCockpitOverlay(
            "70 km/h|60 km/h|35 km/h|0 km/h (Stannat)",
            "Skymning • Viltvarning|Bred blick mot skogsbryn|Mjuk inbromsning|Fri passage för vilt"
          ) +
        "</svg>"
      );
    }

    // 7. Vinterdack monsterdjup minst 3,0 mm + akta A11 Slirig vag
    if (sceneId === "sign-slippery") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Vinterdäck minst 3 millimeter mönsterdjup">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          sign("warning-slippery", null, 74, 92, 0.72) +
          '<text x="74" y="156" text-anchor="middle" font-size="11" font-weight="800" fill="#fde047">1 dec – 31 mars</text>' +
          // Dackprofil med sajpningar
          '<rect x="150" y="144" width="90" height="76" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="304" y="144" width="90" height="76" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="150" y="202" width="244" height="24" rx="4" fill="#1e293b"/>' +
          '<line x1="240" y1="164" x2="304" y2="164" stroke="#10b981" stroke-width="2.5" stroke-dasharray="5 3"/>' +
          '<text x="402" y="168" font-size="11.5" font-weight="800" fill="#6ee7b7">3,0 mm (Vinter)</text>' +
          '<line x1="240" y1="184" x2="304" y2="184" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<text x="402" y="188" font-size="11" font-weight="700" fill="#fca5a5">1,6 mm (Sommar)</text>' +
          // Digital matsticka
          '<g class="wb-kf" data-x="272,272,272,272" data-y="68,128,148,128">' +
            '<rect x="-22" y="-36" width="44" height="58" rx="6" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>' +
            '<rect x="-4" y="22" width="8" height="36" fill="#38bdf8"/>' +
            '<text class="wb-txt" data-texts="MÄT|3,0 mm|1,6 mm|≥ 3,0" x="0" y="-4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a"></text>' +
          "</g>" +
        "</svg>"
      );
    }

    // 8. Bil + slap pa B-korkort (max 3 500 kg)
    if (sceneId === "sign-trailer") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Bil och släp totalvikt högst 3 500 kg">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<text x="240" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#e2e8f0">Vanligt B-körkort: Bilens totalvikt + Släpets totalvikt ≤ 3 500 kg</text>' +
          // Dragbil med dack & falgar (vand at vanster via scale(-1,1))
          '<g transform="translate(212, 86) scale(-1.35, 1.35)">' +
            drawSideCar("#2563eb", "") +
          "</g>" +
          '<text x="164" y="80" text-anchor="middle" font-size="11.5" font-weight="800" fill="#93c5fd">Bil: 2 100 kg</text>' +
          '<line x1="210" y1="115" x2="236" y2="115" stroke="#cbd5e1" stroke-width="4"/>' +
          // Slapvagn som kopplas pa
          '<g class="wb-kf" data-x="278,234,234,234" data-y="86,86,86,86">' +
            '<line x1="0" y1="29" x2="22" y2="29" stroke="#cbd5e1" stroke-width="4"/>' +
            '<rect x="20" y="0" width="106" height="34" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>' +
            '<circle cx="74" cy="36" r="10" fill="#090d16" stroke="#334155" stroke-width="1.5"/>' +
            '<circle cx="74" cy="36" r="4.5" fill="#cbd5e1"/>' +
            '<text class="wb-txt" data-texts="Släp|≤ 750 kg|1 400 kg|✓ B-kort" x="73" y="21" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff"></text>' +
          "</g>" +
          // Viktskala
          '<rect x="56" y="184" width="368" height="14" rx="7" fill="#334155"/>' +
          '<rect x="56" y="184" width="276" height="14" rx="7" fill="#10b981"/>' +
          '<line x1="332" y1="170" x2="332" y2="210" stroke="#ffd100" stroke-width="3"/>' +
          '<text x="332" y="228" text-anchor="middle" font-size="12" font-weight="800" fill="#fde047">Gräns B-körkort: 3 500 kg</text>' +
          '<g class="wb-kf" data-x="184,236,332,332" data-y="168,168,168,168">' +
            '<polygon points="0,14 -9,0 9,0" fill="#ffffff"/>' +
          "</g>" +
        "</svg>"
      );
    }

    // 9. Motorbromsning i 2.5D FORARVY BAKOM RATTEN (0,0 L/mil)
    if (sceneId === "sign-eco") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Förarvy vid motorbromsning mot trafikljus">' +
          '<rect width="480" height="104" fill="#0f2942"/>' +
          '<rect y="104" width="480" height="156" fill="#1e3a2f"/>' +
          '<polygon points="212,104 268,104 446,214 34,214" fill="#334155"/>' +
          '<line x1="240" y1="106" x2="240" y2="206" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="9 8"/>' +
          // Trafikljus som kommer narmare i perspektiv och slar om till gront i steg 3!
          '<g class="wb-kf" data-x="284,296,312,330" data-y="96,92,86,80" data-s="0.72,0.85,1,1.12">' +
            '<line x1="13" y1="54" x2="13" y2="86" stroke="#94a3b8" stroke-width="3"/>' +
            '<rect x="0" y="0" width="26" height="56" rx="6" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5"/>' +
            '<circle class="wb-kf" data-x="0,0,0,0" data-y="0,0,0,0" data-o="1,1,1,0.2" cx="13" cy="14" r="5.5" fill="#ef4444"/>' +
            '<circle cx="13" cy="28" r="4.5" fill="#334155"/>' +
            '<circle class="wb-kf" data-x="0,0,0,0" data-y="0,0,0,0" data-o="0.2,0.2,0.2,1" cx="13" cy="42" r="5.5" fill="#22c55e"/>' +
          "</g>" +
          drawCockpitOverlay(
            "0,65 L/mil|0,00 L/mil|0,00 L/mil|Grönt ljus!",
            "Ser rött ljus långt fram|Släpper gasen (växel i)|Motorbroms • 0 droppar|Rullar vidare utan stopp"
          ) +
        "</svg>"
      );
    }

    // 10. Alkohol 0,2 promille & tid
    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Rattfyllerigräns 0,2 promille och förbränning">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        '<rect x="86" y="44" width="32" height="168" rx="8" fill="#334155" stroke="#64748b"/>' +
        '<line x1="72" y1="168" x2="246" y2="168" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>' +
        '<text x="252" y="172" font-size="13" font-weight="800" fill="#fca5a5">0,2 ‰ Rattfyllerigräns</text>' +
        '<text x="252" y="212" font-size="12.5" font-weight="800" fill="#6ee7b7">0,0 ‰ Helt nykter</text>' +
        '<g class="wb-kf" data-x="102,102,102,102" data-y="78,94,94,202">' +
          '<rect x="-26" y="-9" width="52" height="18" rx="6" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>' +
        "</g>" +
        '<circle cx="372" cy="108" r="44" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>' +
        '<circle cx="372" cy="108" r="3.5" fill="#38bdf8"/>' +
        '<g class="wb-kf" data-x="372,372,372,372" data-y="108,108,108,108" data-r="0,25,30,320">' +
          '<line x1="0" y1="4" x2="0" y2="-31" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>' +
        "</g>" +
        '<text x="372" y="174" text-anchor="middle" font-size="12" font-weight="800" fill="#e2e8f0">Bara TID sänker ‰</text>' +
        '<text x="372" y="192" text-anchor="middle" font-size="11" fill="#94a3b8">Kaffe, bastu &amp; motion = 0 effekt</text>' +
      "</svg>"
    );
  }

  // =========================================================
  // 60 FPS KEYFRAME-MOTOR (Satter SVG transform direkt - noll buggar)
  // =========================================================
  function parseNums(attr, fallbackVal) {
    if (!attr) return [fallbackVal, fallbackVal, fallbackVal, fallbackVal];
    var parts = attr.split(",").map(Number);
    while (parts.length < 4) parts.push(parts[parts.length - 1] || fallbackVal);
    return parts;
  }

  function applyActorPose(el, state) {
    el._wbPose = state;
    el.setAttribute(
      "transform",
      "translate(" +
        state.x.toFixed(2) +
        "," +
        state.y.toFixed(2) +
        ") rotate(" +
        state.r.toFixed(2) +
        ") scale(" +
        state.s.toFixed(3) +
        ")"
    );
    el.setAttribute("opacity", state.o.toFixed(2));
  }

  function setTextsForKeyframe(container, kfIndex) {
    container.querySelectorAll(".wb-txt").forEach(function (tEl) {
      var list = (tEl.getAttribute("data-texts") || "").split("|");
      tEl.textContent = list[Math.min(kfIndex, list.length - 1)] || list[0] || "";
    });
  }

  function cancelActiveAnim() {
    if (activeAnimFrame) {
      cancelAnimationFrame(activeAnimFrame);
      activeAnimFrame = null;
    }
  }

  function renderStatic(container, sceneId) {
    if (!container) return;
    cancelActiveAnim();
    container.innerHTML = buildSceneMarkup(sceneId);
    container.querySelectorAll(".wb-kf").forEach(function (el) {
      var xs = parseNums(el.getAttribute("data-x"), 0);
      var ys = parseNums(el.getAttribute("data-y"), 0);
      var rs = parseNums(el.getAttribute("data-r"), 0);
      var ss = parseNums(el.getAttribute("data-s"), 1);
      var os = parseNums(el.getAttribute("data-o"), 1);
      applyActorPose(el, { x: xs[0], y: ys[0], r: rs[0], s: ss[0], o: os[0] });
    });
    setTextsForKeyframe(container, 0);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateToStep(container, sceneId, stepIdx, resetFirst) {
    if (!container) return;
    cancelActiveAnim();

    var existing = container.querySelector('svg[data-scene="' + sceneId + '"]');
    if (!existing || resetFirst) {
      renderStatic(container, sceneId);
    }

    var kfIndex = Math.max(1, Math.min(3, stepIdx + 1));
    setTextsForKeyframe(container, kfIndex);

    var actors = [];
    container.querySelectorAll(".wb-kf").forEach(function (el) {
      var xs = parseNums(el.getAttribute("data-x"), 0);
      var ys = parseNums(el.getAttribute("data-y"), 0);
      var rs = parseNums(el.getAttribute("data-r"), 0);
      var ss = parseNums(el.getAttribute("data-s"), 1);
      var os = parseNums(el.getAttribute("data-o"), 1);
      var from = el._wbPose || { x: xs[0], y: ys[0], r: rs[0], s: ss[0], o: os[0] };
      var to = {
        x: xs[kfIndex],
        y: ys[kfIndex],
        r: rs[kfIndex],
        s: ss[kfIndex],
        o: os[kfIndex]
      };
      actors.push({ el: el, from: from, to: to });
    });

    var startTime = performance.now();
    var duration = 1150;

    function tick(now) {
      var raw = Math.min(1, (now - startTime) / duration);
      var p = easeInOutCubic(raw);
      for (var i = 0; i < actors.length; i += 1) {
        var a = actors[i];
        applyActorPose(a.el, {
          x: a.from.x + (a.to.x - a.from.x) * p,
          y: a.from.y + (a.to.y - a.from.y) * p,
          r: a.from.r + (a.to.r - a.from.r) * p,
          s: a.from.s + (a.to.s - a.from.s) * p,
          o: a.from.o + (a.to.o - a.from.o) * p
        });
      }
      if (raw < 1) {
        activeAnimFrame = requestAnimationFrame(tick);
      } else {
        activeAnimFrame = null;
      }
    }

    activeAnimFrame = requestAnimationFrame(tick);
  }

  window.Whiteboard = {
    renderStatic: renderStatic,
    animateToStep: animateToStep,
    cancelActiveAnim: cancelActiveAnim
  };
})();
/* === SLUT PA FILEN === */
