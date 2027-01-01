/* =========================================================
   GRON SIGNAL - GRAFIK, VAGMARKESSCENER & 60 FPS KURVBANOR
   (js/whiteboard.js - 100% ASCII-saker, redo for hela Fas 2)
   ========================================================= */

(function () {
  "use strict";

  var ANIMATED_SCENES = {
    "signal-left-yield": true,
    "parking-exit": true,
    "bus-50": true,
    "roundabout": true,
    "sign-speed-90": true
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

  function wrapSvg(sceneId, label, inner) {
    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="' + label + '">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        inner +
      "</svg>"
    );
  }

  function signPostScene(sceneId, signType, signVal, subtitle, extra) {
    return wrapSvg(
      sceneId,
      subtitle,
      '<rect y="188" width="480" height="72" rx="10" fill="#1b2b27"/>' +
      '<polygon points="184,188 296,188 380,260 100,260" fill="#334155"/>' +
      '<line x1="240" y1="192" x2="240" y2="256" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="8 8"/>' +
      '<rect x="236" y="128" width="8" height="74" rx="2" fill="#94a3b8"/>' +
      sign(signType, signVal, 240, 92, 1.12) +
      (extra || "")
    );
  }

  function drawTopCar(actorId, palette, label, opts) {
    var o = opts || {};
    var attr = actorId ? ' data-actor="' + actorId + '"' : "";
    var colors = {
      blue: { body: "#2563eb", stroke: "#93c5fd", roof: "#1d4ed8", text: "#ffffff" },
      white: { body: "#f1f5f9", stroke: "#94a3b8", roof: "#ffffff", text: "#0f172a" },
      red: { body: "#dc2626", stroke: "#fca5a5", roof: "#b91c1c", text: "#ffffff" },
      green: { body: "#059669", stroke: "#6ee7b7", roof: "#047857", text: "#ffffff" }
    };
    var c = colors[palette] || colors.blue;

    return (
      "<g" + attr + ">" +
        '<rect x="-12" y="-23" width="27" height="50" rx="9" fill="#020617" opacity="0.36"/>' +
        (o.beams
          ? '<polygon points="-11,-25 -21,-64 -2,-64 -6,-25" fill="#fef08a" opacity="0.13"/>' +
            '<polygon points="6,-25 2,-64 21,-64 11,-25" fill="#fef08a" opacity="0.13"/>'
          : "") +
        '<rect x="-15.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="-18" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="-15.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="11.5" y="9" width="4" height="10" rx="1.8" fill="#090d16" stroke="#334155" stroke-width="0.7"/>' +
        '<rect x="-16.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        '<rect x="12.5" y="-9" width="4" height="2.8" rx="1.2" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="0.7"/>' +
        '<rect x="-13" y="-25" width="26" height="50" rx="8" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
        '<path d="M-10,-14 Q0,-17 10,-14 L8.5,-5 L-8.5,-5 Z" fill="#0f172a" opacity="0.82"/>' +
        '<circle cx="-4.2" cy="-9.2" r="2.6" fill="none" stroke="#cbd5e1" stroke-width="1.1" opacity="0.85"/>' +
        '<rect x="-9" y="-4" width="18" height="15" rx="3" fill="' + c.roof + '"/>' +
        '<path d="M-8.5,12.5 L8.5,12.5 L10,19 L-10,19 Z" fill="#0f172a" opacity="0.8"/>' +
        '<rect x="-10" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect x="5" y="-25" width="5" height="2.2" rx="1" fill="#fef9c3"/>' +
        '<rect data-part="' + (actorId || "c") + '-brakeL" x="-10" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        '<rect data-part="' + (actorId || "c") + '-brakeR" x="4.5" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        '<circle data-part="' + (actorId || "c") + '-blinkL" cx="-11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + (actorId || "c") + '-blinkR" cx="11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + (actorId || "c") + '-blinkRL" cx="-11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + (actorId || "c") + '-blinkRR" cx="11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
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

  function buildSceneMarkup(sceneId) {
    var id = String(sceneId || "");

    // === 5 RORLIGA TRAFIKSCENER ===
    if (id === "signal-left-yield") {
      return (
        '<svg data-scene="' + id + '" viewBox="0 0 480 260" role="img" aria-label="Korsning med gr\u00f6nt trafikljus och v\u00e4jningsplikt">' +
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

    if (id === "parking-exit") {
      return (
        '<svg data-scene="' + id + '" viewBox="0 0 480 260" role="img" aria-label="Utfartsregeln fr\u00e5n parkeringsplats">' +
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

    if (id === "bus-50") {
      return (
        '<svg data-scene="' + id + '" viewBox="0 0 480 260" role="img" aria-label="Buss blinkar ut fr\u00e5n h\u00e5llplats">' +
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

    if (id === "roundabout") {
      return (
        '<svg data-scene="' + id + '" viewBox="0 0 480 260" role="img" aria-label="Cirkulationsplats">' +
          '<defs><clipPath id="clip-s4"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s4)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="206" y="0" width="68" height="260" fill="#334155"/>' +
            '<rect x="0" y="90" width="480" height="68" fill="#334155"/>' +
            '<circle cx="240" cy="124" r="74" fill="#334155"/>' +
            '<circle cx="240" cy="124" r="50" fill="none" stroke="#475569" stroke-width="1.2" stroke-dasharray="5 6"/>' +
            '<circle cx="240" cy="124" r="26" fill="#1e3a2f" stroke="#94a3b8" stroke-width="4"/>' +
            '<path d="M243,197 l4,-6 l4,6 M253,197 l4,-6 l4,6 M263,197 l4,-6 l4,6" fill="#e2e8f0"/>' +
            drawTopCar("carWhite", "white", "", {}) +
            drawTopCar("carDu", "blue", "DU", {}) +
            sign("roundabout", null, 372, 202, 0.54) +
          "</g>" +
        "</svg>"
      );
    }

    if (id === "sign-speed-90") {
      return wrapSvg(
        id,
        "Bromsstr\u00e4cka 30 mot 90 km/h",
        '<line x1="114" y1="30" x2="114" y2="212" stroke="#ffd100" stroke-width="2.5" stroke-dasharray="6 5"/>' +
        '<text x="114" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#fde047">BROMSPUNKT</text>' +
        '<rect x="14" y="52" width="452" height="50" rx="8" fill="#334155"/>' +
        sign("speed", "30", 40, 77, 0.42) +
        drawSideCar("car30", "#059669", "30") +
        '<text data-part="txt30" x="232" y="82" font-size="12" font-weight="800" fill="#6ee7b7" opacity="0">Stannar p\u00e5 ca 4,5 m (1\u00d7)</text>' +
        '<rect x="14" y="140" width="452" height="50" rx="8" fill="#334155"/>' +
        sign("speed", "90", 40, 165, 0.42) +
        drawSideCar("car90", "#dc2626", "90") +
        '<line data-part="bar90" x1="114" y1="210" x2="114" y2="210" stroke="#f87171" stroke-width="4" stroke-linecap="round" opacity="0"/>' +
        '<text data-part="txt90" x="276" y="234" text-anchor="middle" font-size="13" font-weight="800" fill="#fca5a5" opacity="0">3 \u00d7 3 = 9 g\u00e5nger l\u00e4ngre bromsstr\u00e4cka (ca 40,5 m)</text>'
      );
    }

    // === VAGMARKESSCENER (vagmarken.json) ===
    if (id === "sign-stop") {
      return signPostScene(id, "stop", null, "Stopplikt", '<line x1="242" y1="214" x2="328" y2="214" stroke="#ffffff" stroke-width="5"/>');
    }
    if (id === "sign-main-road") return signPostScene(id, "main-road", null, "Huvudled");
    if (id === "sign-main-road-end") return signPostScene(id, "main-road-end", null, "Huvudled upph\u00f6r");
    if (id === "sign-no-entry") return signPostScene(id, "no-entry", null, "F\u00f6rbud mot infart");
    if (id === "sign-no-vehicles") return signPostScene(id, "no-vehicles", null, "F\u00f6rbud mot fordonstrafik");
    if (id === "sign-no-parking") return signPostScene(id, "no-parking", null, "F\u00f6rbud mot parkering");
    if (id === "sign-no-stopping") return signPostScene(id, "no-stopping", null, "F\u00f6rbud mot att stanna och parkera");
    if (id === "sign-no-overtaking") return signPostScene(id, "no-overtaking", null, "F\u00f6rbud mot omk\u00f6rning");
    if (id === "sign-living-street") return signPostScene(id, "living-street", null, "G\u00e5ngfartsomr\u00e5de");
    if (id === "sign-living-street-end") return signPostScene(id, "living-street-end", null, "G\u00e5ngfartsomr\u00e5de upph\u00f6r");
    if (id === "sign-motorway") return signPostScene(id, "motorway", null, "Motorv\u00e4g");
    if (id === "sign-children") return signPostScene(id, "children", null, "Varning f\u00f6r barn");
    if (id === "sign-priority-oncoming") return signPostScene(id, "priority-oncoming", null, "V\u00e4jningsplikt mot m\u00f6tande");
    if (id === "sign-railway") return signPostScene(id, "railway", null, "J\u00e4rnv\u00e4gskorsning");

    if (id === "sign-roadworks") {
      return signPostScene(
        id,
        "roadworks",
        null,
        "V\u00e4garbete med gula linjer",
        '<line x1="252" y1="190" x2="314" y2="256" stroke="#facc15" stroke-width="4"/>'
      );
    }

    if (id === "sign-parking-times") {
      return wrapSvg(
        id,
        "Parkering med till\u00e4ggstavlor",
        '<rect x="236" y="34" width="8" height="214" fill="#94a3b8"/>' +
        sign("parking", null, 240, 70, 0.92) +
        '<rect x="192" y="116" width="96" height="30" rx="5" fill="#005aa0" stroke="#ffffff" stroke-width="2.5"/>' +
        '<text x="240" y="136" text-anchor="middle" font-size="15" font-weight="900" fill="#ffffff">9 - 18</text>' +
        '<rect x="192" y="150" width="96" height="30" rx="5" fill="#005aa0" stroke="#ffffff" stroke-width="2.5"/>' +
        '<text x="240" y="170" text-anchor="middle" font-size="15" font-weight="900" fill="#ffffff">(9 - 15)</text>' +
        '<rect x="192" y="184" width="96" height="30" rx="5" fill="#ffd100" stroke="#d91920" stroke-width="2.5"/>' +
        '<text x="240" y="204" text-anchor="middle" font-size="15" font-weight="900" fill="#d91920">9 - 15</text>'
      );
    }

    // === TRAFIKREGELSCENER (trafikregler.json) ===
    if (id === "scene-right-rule" || id === "scene-t-junction") {
      var isT = id === "scene-t-junction";
      return wrapSvg(
        id,
        "Korsning utan v\u00e4gm\u00e4rken",
        '<rect x="196" y="14" width="88" height="232" fill="#334155"/>' +
        '<rect x="' + (isT ? "196" : "44") + '" y="96" width="' + (isT ? "240" : "392") + '" height="68" fill="#334155"/>' +
        '<line x1="240" y1="20" x2="240" y2="90" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6 6"/>' +
        '<line x1="240" y1="170" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6 6"/>' +
        '<line x1="290" y1="130" x2="430" y2="130" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6 6"/>' +
        '<g transform="translate(260, 206)">' + drawTopCar("", "blue", "DU", { beams: true }) + "</g>" +
        '<g transform="translate(332, 114) rotate(-90)">' + drawTopCar("", "white", "B", { beams: true }) + "</g>"
      );
    }

    if (id === "sign-crosswalk" || id === "scene-stop-10m" || id === "scene-bicycle-passage") {
      var is10m = id === "scene-stop-10m";
      var isBike = id === "scene-bicycle-passage";
      return wrapSvg(
        id,
        "\u00d6verg\u00e5ngsst\u00e4lle och cykelpassage",
        '<rect x="184" y="14" width="112" height="232" fill="#334155"/>' +
        '<line x1="240" y1="20" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="7 7"/>' +
        '<g fill="#ffffff">' +
          '<rect x="190" y="96" width="12" height="28"/><rect x="210" y="96" width="12" height="28"/>' +
          '<rect x="234" y="96" width="12" height="28"/><rect x="256" y="96" width="12" height="28"/>' +
          '<rect x="278" y="96" width="12" height="28"/>' +
        "</g>" +
        (isBike ? '<rect x="184" y="70" width="112" height="20" fill="#0284c7" opacity="0.45"/>' : "") +
        sign("crosswalk", null, 336, 98, 0.56) +
        (is10m
          ? '<line x1="306" y1="126" x2="306" y2="206" stroke="#facc15" stroke-width="3"/>' +
            '<text x="352" y="170" text-anchor="middle" font-size="14" font-weight="900" fill="#fde047">10 m</text>'
          : "") +
        '<g transform="translate(266, 198)">' + drawTopCar("", "blue", "DU", {}) + "</g>"
      );
    }

    if (id === "scene-bus-70") {
      return wrapSvg(
        id,
        "Buss vid h\u00e5llplats p\u00e5 70-v\u00e4g",
        '<rect x="180" y="14" width="104" height="232" fill="#334155"/>' +
        '<path d="M284,54 L320,70 L320,156 L284,172 Z" fill="#475569"/>' +
        '<line x1="232" y1="20" x2="232" y2="240" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
        sign("speed", "70", 388, 86, 0.72) +
        '<g transform="translate(300, 114)">' + drawTopBus("b70") + "</g>" +
        '<circle cx="286" cy="83" r="4.5" fill="#fef08a"/>' +
        '<g transform="translate(258, 206)">' + drawTopCar("", "blue", "DU", {}) + "</g>"
      );
    }

    if (id === "scene-highway-merge" || id === "scene-zipper-merge") {
      return wrapSvg(
        id,
        "Sammanv\u00e4vning av k\u00f6rf\u00e4lt",
        '<rect x="150" y="14" width="110" height="232" fill="#334155"/>' +
        '<polygon points="260,84 316,154 316,246 260,246" fill="#334155"/>' +
        '<line x1="205" y1="20" x2="205" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="8 8"/>' +
        '<line x1="260" y1="90" x2="260" y2="240" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="6 5"/>' +
        '<g transform="translate(232, 186)">' + drawTopCar("", "blue", "A", {}) + "</g>" +
        '<g transform="translate(286, 174) rotate(-10)">' + drawTopCar("", "white", "B", {}) + "</g>"
      );
    }

    if (id === "scene-right-overtake") {
      return wrapSvg(
        id,
        "Tv\u00e5 k\u00f6rf\u00e4lt i samma riktning p\u00e5 70-v\u00e4g",
        '<rect x="164" y="14" width="124" height="232" fill="#334155"/>' +
        '<line x1="226" y1="20" x2="226" y2="240" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="8 8"/>' +
        sign("speed", "70", 364, 86, 0.68) +
        '<g transform="translate(195, 118)">' + drawTopCar("", "white", "60", {}) + "</g>" +
        '<g transform="translate(257, 178)">' + drawTopCar("", "blue", "DU", {}) + "</g>"
      );
    }

    if (id === "scene-police-priority") {
      return wrapSvg(
        id,
        "Polismans tecken och trafikljus",
        '<rect x="74" y="64" width="52" height="128" rx="12" fill="#0f172a" stroke="#64748b" stroke-width="2"/>' +
        '<circle cx="100" cy="92" r="11" fill="#334155"/>' +
        '<circle cx="100" cy="128" r="11" fill="#334155"/>' +
        '<circle cx="100" cy="164" r="13" fill="#22c55e"/>' +
        sign("main-road", null, 378, 128, 0.85) +
        '<circle cx="240" cy="86" r="18" fill="#fde68a"/>' +
        '<rect x="220" y="62" width="40" height="12" rx="4" fill="#1e3a8a"/>' +
        '<rect x="216" y="108" width="48" height="68" rx="10" fill="#1e3a8a" stroke="#facc15" stroke-width="3"/>' +
        '<line x1="240" y1="114" x2="240" y2="42" stroke="#fde68a" stroke-width="9" stroke-linecap="round"/>' +
        '<text x="240" y="216" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">Polismans stopptecken vs gr\u00f6nt ljus &amp; huvudled</text>'
      );
    }

    if (id === "scene-solid-line") {
      return wrapSvg(
        id,
        "Heldragen sp\u00e4rrlinje",
        '<rect x="180" y="14" width="120" height="232" fill="#334155"/>' +
        '<line x1="237" y1="18" x2="237" y2="242" stroke="#ffffff" stroke-width="3"/>' +
        '<line x1="243" y1="18" x2="243" y2="242" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="8 8"/>' +
        '<g transform="translate(270, 108)">' + drawTopCar("", "green", "30", {}) + "</g>" +
        '<g transform="translate(270, 194)">' + drawTopCar("", "blue", "DU", {}) + "</g>"
      );
    }

    if (id === "scene-default-speed" || id === "scene-parking-24h") {
      var is24 = id === "scene-parking-24h";
      return wrapSvg(
        id,
        is24 ? "24-timmarsregeln" : "Bashastighet inom och utom t\u00e4ttbebyggt omr\u00e5de",
        (is24
          ? sign("parking", null, 168, 126, 0.96) +
            '<circle cx="318" cy="126" r="46" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5"/>' +
            '<text x="318" y="134" text-anchor="middle" font-size="22" font-weight="900" fill="#e2e8f0">24 h</text>'
          : '<rect x="52" y="76" width="164" height="106" rx="12" fill="#1e293b" stroke="#64748b" stroke-width="2"/>' +
            '<path d="M84,148 L84,118 L102,102 L120,118 L120,148 M132,148 L132,110 L166,110 L166,148" fill="#cbd5e1"/>' +
            '<text x="134" y="170" text-anchor="middle" font-size="12" font-weight="800" fill="#fde047">T\u00e4ttbebyggt omr\u00e5de</text>' +
            '<rect x="264" y="76" width="164" height="106" rx="12" fill="#1e3a2f" stroke="#64748b" stroke-width="2"/>' +
            '<polygon points="318,100 296,148 340,148" fill="#10b981"/><polygon points="368,106 348,148 388,148" fill="#059669"/>' +
            '<text x="346" y="170" text-anchor="middle" font-size="12" font-weight="800" fill="#a7f3d0">Utanf\u00f6r t\u00e4ttbebyggt</text>')
      );
    }

    if (id === "scene-emergency-vehicle") {
      return wrapSvg(
        id,
        "Utryckningsfordon med bl\u00e5ljus",
        '<rect x="180" y="14" width="120" height="232" fill="#334155"/>' +
        '<line x1="240" y1="20" x2="240" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="8 8"/>' +
        '<g transform="translate(274, 96)">' + drawTopCar("", "blue", "DU", {}) + "</g>" +
        '<g transform="translate(262, 194)">' +
          drawTopCar("", "white", "112", { beams: true }) +
          '<circle cx="-7" cy="-2" r="4.5" fill="#38bdf8"/><circle cx="7" cy="-2" r="4.5" fill="#38bdf8"/>' +
        "</g>"
      );
    }

    // === SAKERHET & FORDON (forberett for sakerhet_risk.json & fordon_slap.json) ===
    if (id === "sign-wildlife" || id === "scene-dark-headlights") {
      return wrapSvg(
        id,
        "Skogsv\u00e4g i m\u00f6rker och skymning",
        '<rect width="480" height="112" rx="14" fill="#172554"/>' +
        '<rect y="110" width="480" height="150" rx="14" fill="#132a20"/>' +
        '<polygon points="56,52 28,124 84,124" fill="#0f221a"/><polygon points="426,50 396,124 456,124" fill="#0f221a"/>' +
        '<polygon points="212,110 268,110 426,260 54,260" fill="#334155"/>' +
        '<polygon points="220,130 260,130 374,256 106,256" fill="#fef08a" opacity="0.14"/>' +
        '<line x1="240" y1="114" x2="240" y2="254" stroke="#e2e8f0" stroke-width="3" stroke-dasharray="11 10"/>' +
        (id === "sign-wildlife"
          ? '<line x1="362" y1="138" x2="362" y2="216" stroke="#94a3b8" stroke-width="4"/>' + sign("warning-moose", null, 362, 112, 0.88)
          : "")
      );
    }

    if (id === "sign-slippery" || id === "scene-aquaplaning" || id === "scene-winter-studs") {
      return wrapSvg(
        id,
        "V\u00e4glag och d\u00e4ckm\u00f6nster",
        sign("warning-slippery", null, 118, 108, 0.92) +
        '<rect x="228" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="364" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="228" y="196" width="212" height="24" rx="4" fill="#1e293b"/>' +
        '<rect x="312" y="64" width="44" height="58" rx="6" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>' +
        '<rect x="330" y="122" width="8" height="46" fill="#38bdf8"/>' +
        '<text x="334" y="98" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">mm</text>'
      );
    }

    if (id === "sign-trailer" || id === "scene-reg-weights" || id === "scene-load-overhang") {
      return wrapSvg(
        id,
        "Personbil, last och sl\u00e4pvagn",
        '<text x="240" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">Personbil, last &amp; sl\u00e4pvagnsvikt</text>' +
        '<rect x="44" y="164" width="392" height="6" rx="3" fill="#334155"/>' +
        '<g transform="translate(226, 118) scale(-1.45, 1.45)">' + drawSideCar("", "#2563eb", "") + "</g>" +
        '<line x1="224" y1="151" x2="256" y2="151" stroke="#cbd5e1" stroke-width="4"/>' +
        '<g transform="translate(254, 116)">' +
          '<rect x="0" y="0" width="118" height="38" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>' +
          '<circle cx="62" cy="40" r="11" fill="#090d16" stroke="#334155" stroke-width="1.5"/>' +
          '<circle cx="62" cy="40" r="5" fill="#cbd5e1"/>' +
          '<text x="59" y="23" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff">SL\u00c4P / LAST</text>' +
        "</g>"
      );
    }

    if (id === "scene-3sec-distance" || id === "scene-reaction-stop" || id === "scene-blind-spot" || id === "scene-accident-warn") {
      return wrapSvg(
        id,
        "Avst\u00e5nd och riskhantering",
        '<rect x="28" y="120" width="424" height="56" rx="8" fill="#334155"/>' +
        '<line x1="36" y1="148" x2="440" y2="148" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="8 8"/>' +
        '<g transform="translate(56, 132)">' + drawSideCar("", "#2563eb", "DU") + "</g>" +
        '<g transform="translate(334, 132)">' + drawSideCar("", "#f1f5f9", "") + "</g>" +
        '<line x1="138" y1="98" x2="328" y2="98" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/>' +
        '<text x="234" y="84" text-anchor="middle" font-size="13" font-weight="800" fill="#bae6fd">S\u00e4kerhetsavst\u00e5nd &amp; reaktionstid</text>'
      );
    }

    if (id === "scene-dashboard-lights" || id === "scene-car-lights-fog") {
      return wrapSvg(
        id,
        "Fordonets kontrollampor och belysning",
        '<rect x="86" y="64" width="308" height="132" rx="22" fill="#0f172a" stroke="#475569" stroke-width="2.5"/>' +
        '<circle cx="158" cy="130" r="34" fill="#1e293b" stroke="#ef4444" stroke-width="4"/>' +
        '<text x="158" y="138" text-anchor="middle" font-size="24" font-weight="900" fill="#ef4444">!</text>' +
        '<circle cx="240" cy="130" r="34" fill="#1e293b" stroke="#f59e0b" stroke-width="4"/>' +
        '<text x="240" y="137" text-anchor="middle" font-size="18" font-weight="900" fill="#fbbf24">ABS</text>' +
        '<circle cx="322" cy="130" r="34" fill="#1e293b" stroke="#22c55e" stroke-width="4"/>' +
        '<path d="M312,122 C304,122 304,138 312,138 L318,138 L318,122 Z M322,125 L334,129 M322,131 L334,135" stroke="#4ade80" stroke-width="3" fill="none"/>'
      );
    }

    // === MILJO & PERSONLIGA FORUTSATTNINGAR (inkl. smart matchning for miljo_person.json) ===
    var catPill = document.getElementById("study-category-pill");
    var catText = catPill ? catPill.textContent : "";

    if (id === "sign-eco" || id.indexOf("eco") !== -1 || id.indexOf("miljo") !== -1 || catText === "Milj\u00f6") {
      return wrapSvg(
        id,
        "Sparsam och milj\u00f6medveten k\u00f6rning",
        '<rect x="28" y="178" width="424" height="44" rx="8" fill="#334155"/>' +
        '<line x1="36" y1="200" x2="380" y2="200" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="8 8"/>' +
        '<g transform="translate(96, 146) scale(1.25)">' + drawSideCar("", "#059669", "ECO") + "</g>" +
        '<circle cx="364" cy="108" r="42" fill="#064e3b" stroke="#10b981" stroke-width="3"/>' +
        '<text x="364" y="114" text-anchor="middle" font-size="16" font-weight="900" fill="#a7f3d0">ECO</text>' +
        '<text x="240" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#a7f3d0">Milj\u00f6 &amp; sparsam k\u00f6rning</text>'
      );
    }

    if (id === "sign-alcohol" || id.indexOf("alcohol") !== -1 || id.indexOf("promille") !== -1) {
      return wrapSvg(
        id,
        "Alkohol och k\u00f6rf\u00f6rm\u00e5ga",
        '<circle cx="154" cy="126" r="54" fill="#fef2f2" stroke="#dc2626" stroke-width="9"/>' +
        '<line x1="116" y1="88" x2="192" y2="164" stroke="#dc2626" stroke-width="9"/>' +
        '<text x="154" y="135" text-anchor="middle" font-size="26" font-weight="900" fill="#0f172a">\u2030</text>' +
        '<circle cx="332" cy="126" r="50" fill="#0f172a" stroke="#94a3b8" stroke-width="3.5"/>' +
        '<line x1="332" y1="126" x2="332" y2="92" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="332" y1="126" x2="356" y2="126" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="240" y="218" text-anchor="middle" font-size="13" font-weight="800" fill="#cbd5e1">Promillegr\u00e4ns &amp; kroppens f\u00f6rbr\u00e4nning</text>'
      );
    }

    return wrapSvg(
      id,
      "F\u00f6rarens uppm\u00e4rksamhet och f\u00f6ruts\u00e4ttningar",
      '<circle cx="240" cy="118" r="52" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5"/>' +
      '<circle cx="240" cy="118" r="18" fill="none" stroke="#94a3b8" stroke-width="4"/>' +
      '<path d="M194,118 L222,118 M258,118 L286,118 M240,136 L240,166" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>' +
      '<text x="240" y="212" text-anchor="middle" font-size="13.5" font-weight="800" fill="#e2e8f0">F\u00f6rare, vaksamhet &amp; trafiks\u00e4kerhet</text>'
    );
  }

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
    var pulse = isOn ? (Math.floor(p * 22) % 2 === 0 ? "1" : "0.18") : "0";
    var f = svg.querySelector('[data-part="' + actorId + "-blink" + side + '"]');
    var b = svg.querySelector('[data-part="' + actorId + "-blinkR" + side + '"]');
    if (f) f.setAttribute("opacity", pulse);
    if (b) b.setAttribute("opacity", pulse);
  }

  function setPartAttr(svg, partId, attr, val) {
    var el = svg.querySelector('[data-part="' + partId + '"]');
    if (el) el.setAttribute(attr, val);
  }

  function updateSceneAtProgress(svg, sceneId, p, isStaticPreview) {
    if (!svg) return;

    if (sceneId === "signal-left-yield") {
      var yB = p <= 0.52 ? 32 + 204 * (p / 0.52) : 236 + 75 * ((p - 0.52) / 0.48);
      setPose(svg, "carB", 215, yB, 180, 1);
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

    if (sceneId === "parking-exit") {
      setPose(svg, "carDu", 262, 224 - 280 * p, 0, 1);
      if (isStaticPreview || p === 0) {
        setPose(svg, "carRed", 344, 134, -90, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", false, 0);
      } else if (p <= 0.22) {
        setPose(svg, "carRed", 344 - 26 * easeOutQuad(p / 0.22), 134, -90, 1);
        setBrakes(svg, "carRed", p > 0.10);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.55) {
        setPose(svg, "carRed", 318, 134, -90, 1);
        setBrakes(svg, "carRed", true);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.63) {
        setPose(svg, "carRed", 318 - 24 * subRange(p, 0.55, 0.63), 134, -90, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", true, p);
      } else if (p <= 0.85) {
        var rp3 = smoothstep(subRange(p, 0.63, 0.85));
        var rth = rp3 * (Math.PI / 2);
        setPose(svg, "carRed", 294 - 32 * Math.sin(rth), 102 + 32 * Math.cos(rth), -90 + 90 * rp3, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", true, p);
      } else {
        setPose(svg, "carRed", 262, 102 - 58 * subRange(p, 0.85, 1.0), 0, 1);
        setBrakes(svg, "carRed", false);
        setBlinker(svg, "carRed", "R", false, p);
      }
      return;
    }

    if (sceneId === "bus-50") {
      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 258, 226, 0, 1);
        setBrakes(svg, "carDu", false);
        setPose(svg, "bus", 300, 114, 0, 1);
        setBlinker(svg, "bus", "L", true, 0);
        return;
      }
      if (p <= 0.28) {
        setPose(svg, "carDu", 258, 226 - 30 * easeOutQuad(p / 0.28), 0, 1);
        setBrakes(svg, "carDu", p > 0.08);
      } else if (p <= 0.68) {
        setPose(svg, "carDu", 258, 196, 0, 1);
        setBrakes(svg, "carDu", true);
      } else {
        setPose(svg, "carDu", 258, 196 - 62 * smoothstep(subRange(p, 0.68, 1.0)), 0, 1);
        setBrakes(svg, "carDu", false);
      }
      if (p <= 0.25) {
        setPose(svg, "bus", 300, 114, 0, 1);
        setBlinker(svg, "bus", "L", true, p);
      } else if (p <= 0.68) {
        var bu1 = smoothstep(subRange(p, 0.25, 0.68));
        setPose(svg, "bus", 300 - 42 * smoothstep(bu1), 114 - 58 * bu1, -15 * Math.sin(bu1 * Math.PI), 1);
        setBlinker(svg, "bus", "L", true, p);
      } else {
        setPose(svg, "bus", 258, 56 - 52 * subRange(p, 0.68, 1.0), 0, 1);
        setBlinker(svg, "bus", "L", false, p);
      }
      return;
    }

    if (sceneId === "roundabout") {
      if (p <= 0.48) {
        var aDeg = -155 + 245 * (p / 0.48);
        var aRad = (aDeg * Math.PI) / 180;
        setPose(svg, "carWhite", 240 + 50 * Math.cos(aRad), 124 - 50 * Math.sin(aRad), -aDeg, 1);
        setBlinker(svg, "carWhite", "R", !isStaticPreview && aDeg > 35, p);
      } else if (p <= 0.66) {
        var wu2 = subRange(p, 0.48, 0.66);
        setPose(svg, "carWhite", 240 - 48 * wu2, 74 + 33 * smoothstep(wu2), -90 - 16 * Math.sin(wu2 * Math.PI), 1);
        setBlinker(svg, "carWhite", "R", true, p);
      } else {
        setPose(svg, "carWhite", 192 - 150 * subRange(p, 0.66, 1.0), 107, -90, 1);
        setBlinker(svg, "carWhite", "R", false, p);
      }

      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 257, 232, 0, 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", false, 0);
      } else if (p <= 0.30) {
        setPose(svg, "carDu", 257, 232 - 7 * easeOutQuad(Math.min(1, p / 0.18)), 0, 1);
        setBrakes(svg, "carDu", true);
        setBlinker(svg, "carDu", "R", false, p);
      } else if (p <= 0.46) {
        var du2 = smoothstep(subRange(p, 0.30, 0.46));
        setPose(svg, "carDu", 257 + 24 * du2, 225 - 72.3 * du2, 35 * du2, 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", false, p);
      } else if (p <= 0.74) {
        var dDeg = -35 + 90 * subRange(p, 0.46, 0.74);
        var dRad = (dDeg * Math.PI) / 180;
        setPose(svg, "carDu", 240 + 50 * Math.cos(dRad), 124 - 50 * Math.sin(dRad), -dDeg, 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", dDeg > 5, p);
      } else {
        var du4 = subRange(p, 0.74, 1.0);
        var steer = smoothstep(Math.min(1, du4 * 1.6));
        setPose(svg, "carDu", 268.7 - 11.7 * steer, 83 - 74 * du4, -55 * (1 - steer), 1);
        setBrakes(svg, "carDu", false);
        setBlinker(svg, "carDu", "R", p < 0.94, p);
      }
      return;
    }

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
        setPose(svg, "car30", 42 + 34 * easeOutQuad(u30), 60, 0, 1);
        setPartAttr(svg, "txt30", "opacity", u30 >= 0.95 ? "1" : "0");

        var u90 = subRange(p, 0.18, 0.86);
        var d90 = 306 * easeOutQuad(u90);
        setPose(svg, "car90", 42 + d90, 148, 0, 1);
        setPartAttr(svg, "bar90", "opacity", "1");
        setPartAttr(svg, "bar90", "x2", (114 + d90).toFixed(1));
        setPartAttr(svg, "txt90", "opacity", u90 > 0.6 ? "1" : "0");
      }
    }
  }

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
    if (svg) updateSceneAtProgress(svg, animState.sceneId, animState.progress, false);
    if (animState.onProgress) animState.onProgress(animState.progress);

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
