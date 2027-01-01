/* =========================================================
   GRON SIGNAL - KONTINUERLIG 60 FPS GRAFIK & KURVBANOR
   (js/whiteboard.js)
   - Mjuk sammanhangande tidslinje (inga hackiga steg)
   - Exakta cirkelbagar och tidsmarginaler utan krockar
   - Rorlig forklaring enbart dar rorelse forklarar regeln
   ========================================================= */

(function () {
  "use strict";

  var ANIMATED_SCENES = {
    "signal-left-yield": true,
    "parking-exit": true,
    "bus-50": true,
    "roundabout": true,
    "sign-speed-90": true,
    "sign-wildlife": true,
    "sign-eco": true
  };

  var animState = {
    rafId: null,
    playing: false,
    progress: 0,
    duration: 7600,
    lastTs: 0,
    container: null,
    sceneId: "",
    onProgress: null,
    onDone: null
  };

  function hasAnimation(sceneId) {
    return Boolean(ANIMATED_SCENES[sceneId]);
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function subRange(p, t0, t1) {
    return clamp01((p - t0) / (t1 - t0));
  }

  function smoothstep(t) {
    var x = clamp01(t);
    return x * x * (3 - 2 * x);
  }

  function easeOutQuad(t) {
    var x = clamp01(t);
    return 1 - (1 - x) * (1 - x);
  }

  function sign(type, val, x, y, scale) {
    var s = scale || 0.5;
    var inner =
      window.SignsSVG && window.SignsSVG.getSignGroup
        ? window.SignsSVG.getSignGroup(type, val)
        : "";
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')">' + inner + "</g>";
  }

  // Detaljerad 2D-bil uppifran med styrbara bromsljus och blinkers
  function drawTopCar(actorId, palette, label, opts) {
    var o = opts || {};
    var colors = {
      blue: { body: "#2563eb", stroke: "#93c5fd", roof: "#1d4ed8", text: "#ffffff" },
      white: { body: "#f1f5f9", stroke: "#94a3b8", roof: "#ffffff", text: "#0f172a" },
      red: { body: "#dc2626", stroke: "#fca5a5", roof: "#b91c1c", text: "#ffffff" }
    };
    var c = colors[palette] || colors.blue;

    return (
      '<g data-actor="' + actorId + '">' +
        '<rect x="-12" y="-23" width="27" height="50" rx="9" fill="#020617" opacity="0.36"/>' +
        (o.beams
          ? '<polygon points="-11,-25 -21,-64 -2,-64 -6,-25" fill="#fef08a" opacity="0.13"/>' +
            '<polygon points="6,-25 2,-64 21,-64 11,-25" fill="#fef08a" opacity="0.13"/>'
          : "") +
        // 4 svarta dack
        '<rect x="-15.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="-15.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        // Sidospeglar
        '<rect x="-16.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        '<rect x="12.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        // Kaross
        '<rect x="-13" y="-25" width="26" height="50" rx="8" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
        '<line x1="-8" y1="-23" x2="-7" y2="-15" stroke="' + c.stroke + '" stroke-width="0.8" opacity="0.55"/>' +
        '<line x1="8" y1="-23" x2="7" y2="-15" stroke="' + c.stroke + '" stroke-width="0.8" opacity="0.55"/>' +
        // Vindruta + synlig ratt
        '<path d="M-10,-14 Q0,-17 10,-14 L8.5,-5 L-8.5,-5 Z" fill="#0f172a" opacity="0.82"/>' +
        '<circle cx="-4.2" cy="-9.2" r="2.6" fill="none" stroke="#cbd5e1" stroke-width="1.1" opacity="0.85"/>' +
        // Tak & bakruta
        '<rect x="-9" y="-4" width="18" height="15" rx="3" fill="' + c.roof + '"/>' +
        '<path d="M-8.5,12.5 L8.5,12.5 L10,19 L-10,19 Z" fill="#0f172a" opacity="0.8"/>' +
        // Stralkastare + dynamiska bromsljus
        '<rect x="-10" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect x="5" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect data-part="' + actorId + '-brakeL" x="-10" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        '<rect data-part="' + actorId + '-brakeR" x="4.5" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        // Dynamiska blinkers
        '<circle data-part="' + actorId + '-blinkL" cx="-11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkR" cx="11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkRL" cx="-11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkRR" cx="11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
        (label
          ? '<text x="0" y="7" text-anchor="middle" font-size="9.5" font-weight="900" fill="' + c.text + '">' + label + "</text>"
          : "") +
      "</g>"
    );
  }

  function drawTopBus(actorId) {
    return (
      '<g data-actor="' + actorId + '">' +
        '<rect x="-14" y="-33" width="31" height="68" rx="7" fill="#020617" opacity="0.36"/>' +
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
        '<circle data-part="' + actorId + '-blinkL" cx="-14" cy="-31" r="4" fill="#fef08a" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkRL" cx="-14" cy="31" r="3.6" fill="#fef08a" opacity="0"/>' +
        '<text x="0" y="3" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0f172a">BUSS</text>' +
      "</g>"
    );
  }

  function drawSideCar(actorId, color, label) {
    var attr = actorId ? ' data-actor="' + actorId + '"' : "";
    return (
      "<g" + attr + ">" +
        '<ellipse cx="36" cy="30" rx="35" ry="4" fill="#020617" opacity="0.35"/>' +
        '<path d="M4,18 L12,17 L21,6 L49,6 L60,16 L69,18 C72,19 73,24 70,26 L4,26 C1,25 1,19 4,18 Z" fill="' + color + '" stroke="#e2e8f0" stroke-width="1.2"/>' +
        '<path d="M23,8 L35,8 L35,16 L16,16 Z" fill="#0f172a" opacity="0.8"/>' +
        '<path d="M38,8 L48,8 L56,16 L38,16 Z" fill="#0f172a" opacity="0.8"/>' +
        '<line x1="49" y1="15" x2="46" y2="11" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/>' +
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

  function drawCockpitOverlay() {
    return (
      '<path d="M0,0 L42,0 L18,210 L0,210 Z" fill="#0b1120"/>' +
      '<path d="M480,0 L438,0 L462,210 L480,210 Z" fill="#0b1120"/>' +
      '<rect x="202" y="10" width="76" height="22" rx="7" fill="#0f172a" stroke="#475569" stroke-width="2"/>' +
      '<rect x="206" y="13" width="68" height="16" rx="4" fill="#1e293b"/>' +
      '<path d="M0,204 Q240,188 480,204 L480,260 L0,260 Z" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>' +
      '<rect x="100" y="198" width="140" height="44" rx="12" fill="#020617" stroke="#38bdf8" stroke-width="1.5"/>' +
      '<text data-part="hud-main" x="170" y="218" text-anchor="middle" font-size="13.5" font-weight="900" fill="#38bdf8"></text>' +
      '<text data-part="hud-sub" x="170" y="234" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6ee7b7"></text>' +
      '<g data-actor="wheel">' +
        '<circle cx="0" cy="0" r="48" fill="none" stroke="#1e293b" stroke-width="11"/>' +
        '<circle cx="0" cy="0" r="48" fill="none" stroke="#475569" stroke-width="2"/>' +
        '<path d="M-43,2 L-14,4 M43,2 L14,4 M0,14 L0,44" stroke="#334155" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="0" cy="4" r="15" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>' +
        '<circle cx="0" cy="4" r="5" fill="#0d7a5f"/>' +
      "</g>"
    );
  }

  // =========================================================
  // SCENUPPBYGGNAD (7 RORLIGA SCENER + 3 SKARPA FAKTABILDER)
  // =========================================================
  function buildSceneMarkup(sceneId) {
    if (sceneId === "signal-left-yield") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Korsning med grönt trafikljus och väjningsplikt">' +
          '<defs><clipPath id="clip-s1"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s1)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="14" y="14" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="292" y="14" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="14" y="174" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="292" y="174" width="174" height="72" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="190" y="0" width="100" height="260" fill="#334155"/>' +
            '<rect x="0" y="88" width="480" height="84" fill="#334155"/>' +
            '<line x1="240" y1="8" x2="240" y2="82" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="240" y1="178" x2="240" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="12" y1="130" x2="184" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="296" y1="130" x2="468" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<path d="M245,176 l4,-7 l4,7 M257,176 l4,-7 l4,7 M269,176 l4,-7 l4,7 M281,176 l4,-7 l4,7" fill="#e2e8f0"/>' +
            '<path d="M265,196 L265,152 A43,43 0 0,0 222,109 L90,109" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.75"/>' +
            drawTopCar("carB", "white", "B", { beams: true }) +
            drawTopCar("carA", "blue", "A", { beams: true }) +
            '<g transform="translate(306, 178)">' +
              '<rect x="0" y="0" width="114" height="68" rx="10" fill="#0f172a" fill-opacity="0.94" stroke="#64748b"/>' +
              '<rect x="12" y="8" width="24" height="52" rx="6" fill="#1e293b" stroke="#94a3b8"/>' +
              '<circle cx="24" cy="18" r="4.8" fill="#334155"/>' +
              '<circle cx="24" cy="34" r="4.8" fill="#334155"/>' +
              '<circle cx="24" cy="50" r="6" fill="#22c55e"/>' +
              sign("yield", null, 76, 33, 0.54) +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "parking-exit") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Utfartsregeln från parkeringsplats">' +
          '<defs><clipPath id="clip-s2"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s2)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="16" y="14" width="166" height="232" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="184" y="0" width="104" height="260" fill="#334155"/>' +
            '<line x1="236" y1="8" x2="236" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<rect x="312" y="52" width="150" height="156" rx="10" fill="#475569" stroke="#94a3b8" stroke-width="2"/>' +
            '<line x1="396" y1="56" x2="396" y2="90" stroke="#cbd5e1" stroke-width="1.5"/>' +
            '<line x1="428" y1="56" x2="428" y2="90" stroke="#cbd5e1" stroke-width="1.5"/>' +
            '<rect x="288" y="106" width="26" height="56" fill="#475569"/>' +
            '<line x1="290" y1="106" x2="290" y2="162" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="4 4"/>' +
            sign("parking", null, 428, 168, 0.48) +
            drawTopCar("carDu", "blue", "DU", { beams: true }) +
            drawTopCar("carRed", "red", "P", {}) +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "bus-50") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Buss blinkar ut från hållplats på 50-väg">' +
          '<defs><clipPath id="clip-s3"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s3)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="180" y="0" width="104" height="260" fill="#334155"/>' +
            '<path d="M284,54 L320,70 L320,156 L284,172 Z" fill="#475569"/>' +
            '<line x1="232" y1="8" x2="232" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            sign("speed", "50", 388, 86, 0.68) +
            drawTopBus("bus") +
            drawTopCar("carDu", "blue", "DU", {}) +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "roundabout") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Cirkulationsplats">' +
          '<defs><clipPath id="clip-s4"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s4)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="206" y="0" width="68" height="260" fill="#334155"/>' +
            '<rect x="0" y="90" width="480" height="68" fill="#334155"/>' +
            '<circle cx="240" cy="124" r="73" fill="#334155"/>' +
            '<circle cx="240" cy="124" r="49" fill="none" stroke="#475569" stroke-width="1.2" stroke-dasharray="5 6"/>' +
            '<circle cx="240" cy="124" r="26" fill="#1e3a2f" stroke="#94a3b8" stroke-width="4"/>' +
            // Hajtander vid sodra infarten (y = 197)
            '<path d="M243,197 l4,-6 l4,6 M253,197 l4,-6 l4,6 M263,197 l4,-6 l4,6" fill="#e2e8f0"/>' +
            drawTopCar("carWhite", "white", "", {}) +
            drawTopCar("carDu", "blue", "DU", {}) +
            sign("roundabout", null, 372, 202, 0.54) +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "sign-speed-90") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Bromssträcka 30 mot 90 km/h">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<line x1="114" y1="30" x2="114" y2="212" stroke="#ffd100" stroke-width="2.5" stroke-dasharray="6 5"/>' +
          '<text x="114" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#fde047">BROMSPUNKT</text>' +
          '<rect x="14" y="52" width="452" height="50" rx="8" fill="#334155"/>' +
          sign("speed", "30", 40, 77, 0.42) +
          drawSideCar("car30", "#059669", "30") +
          '<text data-part="txt30" x="232" y="82" font-size="12" font-weight="800" fill="#6ee7b7" opacity="0">Stannar på ca 4,5 m (1×)</text>' +
          '<rect x="14" y="140" width="452" height="50" rx="8" fill="#334155"/>' +
          sign("speed", "90", 40, 165, 0.42) +
          drawSideCar("car90", "#dc2626", "90") +
          '<line data-part="bar90" x1="114" y1="210" x2="114" y2="210" stroke="#f87171" stroke-width="4" stroke-linecap="round" opacity="0"/>' +
          '<text data-part="txt90" x="276" y="234" text-anchor="middle" font-size="13" font-weight="800" fill="#fca5a5" opacity="0">3 × 3 = 9 gånger längre bromssträcka (ca 40,5 m)</text>' +
        "</svg>"
      );
    }

    if (sceneId === "sign-wildlife") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Förarvy i skymning med viltvarning">' +
          '<defs><clipPath id="clip-s6"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s6)">' +
            '<rect width="480" height="106" fill="#172554"/>' +
            '<rect y="82" width="480" height="28" fill="#312e81" opacity="0.6"/>' +
            '<rect y="102" width="480" height="158" fill="#132a20"/>' +
            '<polygon points="62,56 38,118 86,118" fill="#0f221a"/>' +
            '<polygon points="118,64 96,120 140,120" fill="#152e23"/>' +
            '<polygon points="362,62 338,120 386,120" fill="#152e23"/>' +
            '<polygon points="418,54 390,120 446,120" fill="#0f221a"/>' +
            '<polygon points="214,102 266,102 446,214 34,214" fill="#334155"/>' +
            '<polygon points="220,116 260,116 376,204 104,204" fill="#fef08a" opacity="0.12"/>' +
            '<line x1="240" y1="104" x2="240" y2="206" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="9 8"/>' +
            '<line x1="364" y1="128" x2="364" y2="178" stroke="#94a3b8" stroke-width="3"/>' +
            sign("warning-moose", null, 364, 114, 0.52) +
            '<g data-actor="moose">' +
              '<path d="M-11,-1 L-15,-9 L-11,-7 L-9,-12 L-6,-7 L-3,-10 L-5,-2 Z" fill="#92400e"/>' +
              '<path d="M-19,4 C-19,1 -16,-1 -12,-1 L-8,-2 C-5,-5 -1,-5 3,-3 L12,-2 C16,-1 18,2 17,7 L15,12 L-10,12 L-13,8 L-14,12 L-16,8 L-19,7 Z" fill="#78350f"/>' +
              '<path d="M-10,11 L-14,25 M-5,11 L-3,25 M8,11 L6,25 M13,11 L15,25" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>' +
            "</g>" +
            drawCockpitOverlay() +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "sign-eco") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Förarvy vid motorbromsning">' +
          '<defs><clipPath id="clip-s9"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s9)">' +
            '<rect width="480" height="104" fill="#0f2942"/>' +
            '<rect y="104" width="480" height="156" fill="#1e3a2f"/>' +
            '<polygon points="212,104 268,104 446,214 34,214" fill="#334155"/>' +
            '<line x1="240" y1="106" x2="240" y2="206" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="9 8"/>' +
            '<g data-actor="tlight">' +
              '<line x1="13" y1="54" x2="13" y2="86" stroke="#94a3b8" stroke-width="3"/>' +
              '<rect x="0" y="0" width="26" height="56" rx="6" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5"/>' +
              '<circle data-part="tl-red" cx="13" cy="14" r="5.5" fill="#ef4444" opacity="1"/>' +
              '<circle cx="13" cy="28" r="4.5" fill="#334155"/>' +
              '<circle data-part="tl-green" cx="13" cy="42" r="5.5" fill="#22c55e" opacity="0.18"/>' +
            "</g>" +
            drawCockpitOverlay() +
          "</g>" +
        "</svg>"
      );
    }

    // SKARPA STILLA FAKTABILDER (utan patvingad animering)
    if (sceneId === "sign-slippery") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Vinterdäck och vinterväglag">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          sign("warning-slippery", null, 118, 108, 0.92) +
          '<text x="118" y="182" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fde047">Vinterväglag (1 dec – 31 mars)</text>' +
          '<rect x="228" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="364" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="228" y="196" width="212" height="24" rx="4" fill="#1e293b"/>' +
          '<rect x="312" y="64" width="44" height="58" rx="6" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>' +
          '<rect x="330" y="122" width="8" height="46" fill="#38bdf8"/>' +
          '<text x="334" y="98" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">mm</text>' +
          '<text x="334" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">Mönsterdjup i huvudspår</text>' +
        "</svg>"
      );
    }

    if (sceneId === "sign-trailer") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Personbil med tillkopplat släp">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<text x="240" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">Personbil + släpvagn på B-körkort</text>' +
          '<rect x="44" y="164" width="392" height="6" rx="3" fill="#334155"/>' +
          '<g transform="translate(226, 118) scale(-1.45, 1.45)">' +
            drawSideCar("", "#2563eb", "") +
          "</g>" +
          '<line x1="224" y1="151" x2="256" y2="151" stroke="#cbd5e1" stroke-width="4"/>' +
          '<g transform="translate(254, 116)">' +
            '<rect x="0" y="0" width="118" height="38" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>' +
            '<circle cx="62" cy="40" r="11" fill="#090d16" stroke="#334155" stroke-width="1.5"/>' +
            '<circle cx="62" cy="40" r="5" fill="#cbd5e1"/>' +
            '<text x="59" y="23" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff">SLÄPVAGN</text>' +
          "</g>" +
          '<text x="172" y="198" text-anchor="middle" font-size="12" font-weight="700" fill="#93c5fd">Bilens totalvikt</text>' +
          '<text x="242" y="198" text-anchor="middle" font-size="13" font-weight="900" fill="#fde047">+</text>' +
          '<text x="314" y="198" text-anchor="middle" font-size="12" font-weight="700" fill="#cbd5e1">Släpets totalvikt</text>' +
        "</svg>"
      );
    }

    // Alkohol & korformaga (skarp stillbild utan avslojad promillesiffra)
    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="Alkohol och körförmåga">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        '<circle cx="154" cy="126" r="54" fill="#fef2f2" stroke="#dc2626" stroke-width="9"/>' +
        '<line x1="116" y1="88" x2="192" y2="164" stroke="#dc2626" stroke-width="9"/>' +
        '<text x="154" y="135" text-anchor="middle" font-size="26" font-weight="900" fill="#0f172a">‰</text>' +
        '<circle cx="332" cy="126" r="50" fill="#0f172a" stroke="#94a3b8" stroke-width="3.5"/>' +
        '<line x1="332" y1="126" x2="332" y2="92" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="332" y1="126" x2="356" y2="126" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="332" cy="126" r="4" fill="#38bdf8"/>' +
        '<text x="240" y="218" text-anchor="middle" font-size="13" font-weight="800" fill="#cbd5e1">Promillegräns &amp; kroppens förbränning</text>' +
      "</svg>"
    );
  }

  // =========================================================
  // EXAKT POSE-BERAKNING VID TIDPUNKT p (0.0 -> 1.0)
  // =========================================================
  function setPose(svg, actorId, x, y, r, s) {
    var el = svg.querySelector('[data-actor="' + actorId + '"]');
    if (!el) return;
    var sc = typeof s === "number" ? s : 1;
    el.setAttribute(
      "transform",
      "translate(" + x.toFixed(2) + "," + y.toFixed(2) + ") rotate(" + (r || 0).toFixed(2) + ") scale(" + sc.toFixed(3) + ")"
    );
  }

  function setBrakes(svg, actorId, isOn) {
    var col = isOn ? "#ff2a2a" : "#7f1d1d";
    var l = svg.querySelector('[data-part="' + actorId + '-brakeL"]');
    var r = svg.querySelector('[data-part="' + actorId + '-brakeR"]');
    if (l) l.setAttribute("fill", col);
    if (r) r.setAttribute("fill", col);
  }

  function setBlinker(svg, actorId, side, isOn, p) {
    var pulse = isOn ? (Math.floor(p * 22) % 2 === 0 ? "1" : "0.15") : "0";
    var f = svg.querySelector('[data-part="' + actorId + "-blink" + side + '"]');
    var b = svg.querySelector('[data-part="' + actorId + "-blinkR" + side + '"]');
    if (f) f.setAttribute("opacity", pulse);
    if (b) b.setAttribute("opacity", pulse);
  }

  function setPartAttr(svg, partId, attr, val) {
    var el = svg.querySelector('[data-part="' + partId + '"]');
    if (el) el.setAttribute(attr, val);
  }

  function setPartText(svg, partId, txt) {
    var el = svg.querySelector('[data-part="' + partId + '"]');
    if (el) el.textContent = txt;
  }

  function updateSceneAtProgress(svg, sceneId, p, isStaticPreview) {
    if (!svg) return;

    // 1. Gront ljus + Vajningsplikt + Vanstersvang
    if (sceneId === "signal-left-yield") {
      // Motande bil B (x=215, r=180) kor rakt soderut och ar helt ute ur korsningen vid p=0.50
      var yB = p <= 0.52 ? 32 + 204 * (p / 0.52) : 236 + 75 * ((p - 0.52) / 0.48);
      setPose(svg, "carB", 215, yB, 180, 1);

      // Din bla bil A (x=265) rullar fram till y=152, vantar pa B, foljer sedan cirkelbage R=43 till y=109
      if (p <= 0.25) {
        var u1 = easeOutQuad(p / 0.25);
        setPose(svg, "carA", 265, 210 - 58 * u1, 0, 1);
        setBrakes(svg, "carA", !isStaticPreview && p > 0.16);
        setBlinker(svg, "carA", "L", true, isStaticPreview ? 0 : p);
      } else if (p <= 0.52) {
        setPose(svg, "carA", 265, 152, 0, 1);
        setBrakes(svg, "carA", true);
        setBlinker(svg, "carA", "L", true, p);
      } else if (p <= 0.80) {
        var u2 = smoothstep(subRange(p, 0.52, 0.80));
        var th = u2 * (Math.PI / 2);
        setPose(svg, "carA", 222 + 43 * Math.cos(th), 152 - 43 * Math.sin(th), -90 * u2, 1);
        setBrakes(svg, "carA", false);
        setBlinker(svg, "carA", "L", true, p);
      } else {
        var u3 = subRange(p, 0.80, 1.0);
        setPose(svg, "carA", 222 - 130 * u3, 109, -90, 1);
        setBrakes(svg, "carA", false);
        setBlinker(svg, "carA", "L", p < 0.88, p);
      }
      return;
    }

    // 2. Utfartsregeln fran P-plats
    if (sceneId === "parking-exit") {
      var yDu = 224 - 280 * p;
      setPose(svg, "carDu", 262, yDu, 0, 1);

      if (isStaticPreview || p === 0) {
        setPose(svg, "carRed", 344, 134, -90, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", false, 0);
      } else if (p <= 0.22) {
        var rp1 = easeOutQuad(p / 0.22);
        setPose(svg, "carRed", 344 - 26 * rp1, 134, -90, 1);
        setBrakes(svg, "carRed", p > 0.10);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.54) {
        setPose(svg, "carRed", 318, 134, -90, 1);
        setBrakes(svg, "carRed", true);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.62) {
        var rp2 = subRange(p, 0.54, 0.62);
        setPose(svg, "carRed", 318 - 24 * rp2, 134, -90, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.84) {
        var rp3 = smoothstep(subRange(p, 0.62, 0.84));
        var rth = rp3 * (Math.PI / 2);
        setPose(svg, "carRed", 294 - 32 * Math.sin(rth), 102 + 32 * Math.cos(rth), -90 + 90 * rp3, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", true, p);
      } else {
        var rp4 = subRange(p, 0.84, 1.0);
        setPose(svg, "carRed", 262, 102 - 58 * rp4, 0, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", false, p);
      }
      return;
    }

    // 3. Buss vid hallplats pa 50-vag
    if (sceneId === "bus-50") {
      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 258, 224, 0, 1);
        setBrakes(svg, "carDu", false);
        setPose(svg, "bus", 298, 114, 0, 1);
        setBlinker(svg, "bus", "L", true, 0);
        return;
      }

      if (p <= 0.28) {
        var bd1 = easeOutQuad(p / 0.28);
        setPose(svg, "carDu", 258, 224 - 28 * bd1, 0, 1);
        setBrakes(svg, "carDu", p > 0.08);
      } else if (p <= 0.66) {
        setPose(svg, "carDu", 258, 196, 0, 1);
        setBrakes(svg, "carDu", true);
      } else {
        var bd2 = smoothstep(subRange(p, 0.66, 1.0));
        setPose(svg, "carDu", 258, 196 - 62 * bd2, 0, 1);
        setBrakes(svg, "carDu", false);
      }

      if (p <= 0.24) {
        setPose(svg, "bus", 298, 114, 0, 1);
        setBlinker(svg, "bus", "L", true, p);
      } else if (p <= 0.68) {
        var bu1 = smoothstep(subRange(p, 0.24, 0.68));
        setPose(svg, "bus", 298 - 40 * smoothstep(bu1), 114 - 58 * bu1, -15 * Math.sin(bu1 * Math.PI), 1);
        setBlinker(svg, "bus", "L", true, p);
      } else {
        var bu2 = subRange(p, 0.68, 1.0);
        setPose(svg, "bus", 258, 56 - 52 * bu2, 0, 1);
        setBlinker(svg, "bus", "L", false, p);
      }
      return;
    }

    // 4. Cirkulationsplats (Rondell med akta cirkelbana R=49 runt (240,124) - noll overtramp)
    if (sceneId === "roundabout") {
      // Vit bil inne i cirkulationen
      if (p <= 0.56) {
        var wu1 = p / 0.56;
        var aDeg = -170 + 260 * wu1; // -170 deg -> +90 deg
        var aRad = (aDeg * Math.PI) / 180;
        setPose(svg, "carWhite", 240 + 49 * Math.cos(aRad), 124 - 49 * Math.sin(aRad), -aDeg, 1);
        setBlinker(svg, "carWhite", "R", !isStaticPreview && aDeg > 18, p);
      } else if (p <= 0.76) {
        var wu2 = subRange(p, 0.56, 0.76);
        setPose(svg, "carWhite", 240 - 72 * wu2, 75 + 32 * smoothstep(wu2), -90 - 20 * Math.sin(wu2 * Math.PI), 1);
        setBlinker(svg, "carWhite", "R", true, p);
      } else {
        var wu3 = subRange(p, 0.76, 1.0);
        setPose(svg, "carWhite", 168 - 132 * wu3, 107, -90, 1);
        setBlinker(svg, "carWhite", "R", false, p);
      }

      // Din bla bil (vajar bakom hajtander y=197 tills vit bil passerat, kor sedan in pa R=49 och blinkar hoger vid utfart)
      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 257, 228, 0, 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", false, 0);
      } else if (p <= 0.20) {
        var du1 = easeOutQuad(p / 0.20);
        setPose(svg, "carDu", 257, 228 - 6 * du1, 0, 1);
        setBrakes(svg, "carDu", true);
        setBlinker(svg, "carDu", "R", false, p);
      } else if (p <= 0.35) {
        setPose(svg, "carDu", 257, 222, 0, 1);
        setBrakes(svg, "carDu", true);
        setBlinker(svg, "carDu", "R", false, p);
      } else if (p <= 0.55) {
        var du2 = subRange(p, 0.35, 0.55);
        setPose(
          svg,
          "carDu",
          257 + 32 * Math.sin((du2 * Math.PI) / 2),
          222 - 98 * du2,
          24 * Math.sin(du2 * Math.PI),
          1
        );
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", false, p);
      } else if (p <= 0.76) {
        var du3 = subRange(p, 0.55, 0.76);
        setPose(
          svg,
          "carDu",
          289 - 32 * smoothstep(du3),
          124 - 72 * du3,
          -25 * Math.sin(du3 * Math.PI),
          1
        );
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", true, p);
      } else {
        var du4 = subRange(p, 0.76, 1.0);
        setPose(svg, "carDu", 257, 52 - 42 * du4, 0, 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", p < 0.94, p);
      }
      return;
    }

    // 5. Bromsstracka 30 vs 90 km/h
    if (sceneId === "sign-speed-90") {
      if (isStaticPreview || p === 0) {
        setPose(svg, "car30", 14, 60, 0, 1);
        setPose(svg, "car90", 14, 148, 0, 1);
        setPartAttr(svg, "txt30", "opacity", "0");
        setPartAttr(svg, "bar90", "opacity", "0");
        setPartAttr(svg, "txt90", "opacity", "0");
        return;
      }
      if (p <= 0.18) {
        var ap = p / 0.18;
        setPose(svg, "car30", 14 + 28 * ap, 60, 0, 1);
        setPose(svg, "car90", 14 + 28 * ap, 148, 0, 1);
      } else {
        var u30 = subRange(p, 0.18, 0.40);
        var d30 = 34 * easeOutQuad(u30);
        setPose(svg, "car30", 42 + d30, 60, 0, 1);
        setPartAttr(svg, "txt30", "opacity", u30 >= 0.95 ? "1" : "0");

        var u90 = subRange(p, 0.18, 0.86);
        var d90 = 306 * easeOutQuad(u90);
        setPose(svg, "car90", 42 + d90, 148, 0, 1);
        setPartAttr(svg, "bar90", "opacity", "1");
        setPartAttr(svg, "bar90", "x2", (114 + d90).toFixed(1));
        setPartAttr(svg, "txt90", "opacity", u90 > 0.6 ? "1" : "0");
      }
      return;
    }

    // 6. Viltvarning i skymning (2.5D forarvy)
    if (sceneId === "sign-wildlife") {
      setPose(svg, "wheel", 170, 250, isStaticPreview ? 0 : -2.5 * Math.sin(p * Math.PI), 1);
      if (isStaticPreview || p === 0) {
        setPose(svg, "moose", 396, 134, 0, 0.72);
        setPartText(svg, "hud-main", "70 km/h");
        setPartText(svg, "hud-sub", "Landsväg • Viltvarning");
        return;
      }
      var mx = 396 - 268 * smoothstep(p);
      var my = 134 + 8 * Math.min(1, p * 1.6);
      var ms = 0.72 + 0.18 * Math.min(1, p * 1.6);
      setPose(svg, "moose", mx, my, 0, ms);

      if (p < 0.56) {
        var spd = Math.max(0, Math.round(70 * (1 - easeOutQuad(p / 0.56))));
        setPartText(svg, "hud-main", spd + " km/h");
        setPartText(svg, "hud-sub", "Bred blick • Mjuk inbromsning");
      } else {
        setPartText(svg, "hud-main", "0 km/h (Stannat)");
        setPartText(svg, "hud-sub", "Älgen passerar med god marginal");
      }
      return;
    }

    // 7. Motorbromsning (2.5D forarvy)
    if (sceneId === "sign-eco") {
      setPose(svg, "wheel", 170, 250, 0, 1);
      if (isStaticPreview || p === 0) {
        setPose(svg, "tlight", 284, 96, 0, 0.72);
        setPartAttr(svg, "tl-red", "opacity", "1");
        setPartAttr(svg, "tl-green", "opacity", "0.18");
        setPartText(svg, "hud-main", "Rött ljus framöver");
        setPartText(svg, "hud-sub", "Hur saktar du in bäst?");
        return;
      }
      setPose(svg, "tlight", 284 + 46 * p, 96 - 16 * p, 0, 0.72 + 0.4 * p);
      var isGreen = p >= 0.68;
      setPartAttr(svg, "tl-red", "opacity", isGreen ? "0.18" : "1");
      setPartAttr(svg, "tl-green", "opacity", isGreen ? "1" : "0.18");
      setPartText(svg, "hud-main", isGreen ? "Grönt ljus!" : "0,00 L/mil");
      setPartText(
        svg,
        "hud-sub",
        isGreen ? "Rullar vidare utan stopp" : "Motorbroms med växeln i"
      );
    }
  }

  // =========================================================
  // STYRNING AV UPPSPELNING (RENDERSTATIC, PLAY, PAUSE, RESTART)
  // =========================================================
  function cancelActiveAnim() {
    if (animState.rafId) {
      cancelAnimationFrame(animState.rafId);
      animState.rafId = null;
    }
    animState.playing = false;
  }

  function renderStatic(container, sceneId) {
    if (!container) return;
    cancelActiveAnim();
    container.innerHTML = buildSceneMarkup(sceneId);
    var svg = container.querySelector("svg");
    if (svg && hasAnimation(sceneId)) {
      updateSceneAtProgress(svg, sceneId, 0, true);
    }
  }

  function tickContinuous(now) {
    if (!animState.playing || !animState.container) return;
    var dt = animState.lastTs ? now - animState.lastTs : 16;
    animState.lastTs = now;
    animState.progress = clamp01(animState.progress + dt / animState.duration);

    var svg = animState.container.querySelector("svg");
    if (svg) {
      updateSceneAtProgress(svg, animState.sceneId, animState.progress, false);
    }
    if (animState.onProgress) {
      animState.onProgress(animState.progress);
    }

    if (animState.progress < 1) {
      animState.rafId = requestAnimationFrame(tickContinuous);
    } else {
      animState.playing = false;
      animState.rafId = null;
      if (animState.onDone) animState.onDone();
    }
  }

  function playContinuous(container, sceneId, opts) {
    if (!container || !hasAnimation(sceneId)) return;
    var o = opts || {};
    cancelActiveAnim();

    var existing = container.querySelector('svg[data-scene="' + sceneId + '"]');
    if (!existing || o.restart) {
      container.innerHTML = buildSceneMarkup(sceneId);
      animState.progress = 0;
    } else if (animState.progress >= 0.999) {
      animState.progress = 0;
    }

    animState.container = container;
    animState.sceneId = sceneId;
    animState.duration = o.duration || 7600;
    animState.onProgress = o.onProgress || null;
    animState.onDone = o.onDone || null;
    animState.playing = true;
    animState.lastTs = 0;

    var svg = container.querySelector("svg");
    if (svg) updateSceneAtProgress(svg, sceneId, animState.progress, false);
    animState.rafId = requestAnimationFrame(tickContinuous);
  }

  function pauseContinuous() {
    cancelActiveAnim();
  }

  function getProgress() {
    return animState.progress;
  }

  window.Whiteboard = {
    hasAnimation: hasAnimation,
    renderStatic: renderStatic,
    playContinuous: playContinuous,
    pauseContinuous: pauseContinuous,
    cancelActiveAnim: cancelActiveAnim,
    getProgress: getProgress
  };
})();
/* === SLUT PA FILEN === */
