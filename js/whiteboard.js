/* =========================================================
   GRON SIGNAL - KONTINUERLIG 60 FPS GRAFIK, VAGMARKEN & SCENER
   (js/whiteboard.js - 100% ASCII, teckensaker)
   ========================================================= */

(function () {
  "use strict";

  var ANIMATED_SCENES = {
    "signal-left-yield": true,
    "parking-exit": true,
    "bus-50": true,
    "roundabout": true,
    "sign-speed-90": true,
    "anim-right-rule": true,
    "anim-pedestrian": true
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

  function drawTopCar(actorId, palette, label, opts) {
    var o = opts || {};
    var colors = {
      blue: { body: "#2563eb", stroke: "#93c5fd", roof: "#1d4ed8", text: "#ffffff" },
      white: { body: "#f1f5f9", stroke: "#94a3b8", roof: "#ffffff", text: "#0f172a" },
      red: { body: "#dc2626", stroke: "#fca5a5", roof: "#b91c1c", text: "#ffffff" }
    };
    var c = colors[palette] || colors.blue;
    var attr = actorId ? ' data-actor="' + actorId + '"' : "";

    return (
      "<g" + attr + ">" +
        '<rect x="-12" y="-23" width="27" height="50" rx="9" fill="#020617" opacity="0.36"/>' +
        (o.beams
          ? '<polygon points="-11,-25 -21,-64 -2,-64 -6,-25" fill="#fef08a" opacity="0.14"/>' +
            '<polygon points="6,-25 2,-64 21,-64 11,-25" fill="#fef08a" opacity="0.14"/>'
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
        '<rect data-part="' + actorId + '-brakeL" x="-10" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        '<rect data-part="' + actorId + '-brakeR" x="4.5" y="22.8" width="5.5" height="2.4" rx="1" fill="#7f1d1d"/>' +
        '<circle data-part="' + actorId + '-blinkL" cx="-11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkR" cx="11.5" cy="-23" r="3.3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkRL" cx="-11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
        '<circle data-part="' + actorId + '-blinkRR" cx="11.5" cy="23" r="3" fill="#fbbf24" opacity="0"/>' +
        (label ? '<text x="0" y="7" text-anchor="middle" font-size="9.5" font-weight="900" fill="' + c.text + '">' + label + "</text>" : "") +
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
        (label ? '<text x="37" y="23" text-anchor="middle" font-size="8" font-weight="900" fill="#ffffff">' + label + "</text>" : "") +
      "</g>"
    );
  }

  // Dynamisk skyltscen: "sign:<type>" eller "sign:<type>:<val>:<rad1>|<rad2>"
  function buildDynamicSignScene(sceneId) {
    var parts = sceneId.split(":");
    var sType = parts[1] || "no-vehicles";
    var sVal = parts[2] || "";
    var plateRaw = parts[3] || "";
    var plateLines = plateRaw ? plateRaw.split("|") : [];
    var cy = plateLines.length > 0 ? 92 : 112;

    var plateHtml = "";
    if (plateLines.length > 0) {
      var ph = 18 + plateLines.length * 18;
      var isBlue = sType === "parking" || sType === "motorway" || sType === "expressway" || sType === "living-street";
      var bg = isBlue ? "#005aa0" : "#ffd100";
      var fg = isBlue ? "#ffffff" : "#111827";
      var brd = isBlue ? "#ffffff" : "#d91920";
      plateHtml =
        '<g transform="translate(240, 162)">' +
          '<rect x="-54" y="0" width="108" height="' + ph + '" rx="6" fill="' + bg + '" stroke="' + brd + '" stroke-width="3"/>' +
          plateLines.map(function (ln, idx) {
            return '<text x="0" y="' + (21 + idx * 18) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + fg + '">' + ln + "</text>";
          }).join("") +
        "</g>";
    }

    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img" aria-label="V\u00e4gm\u00e4rke">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        '<polygon points="150,260 205,158 275,158 330,260" fill="#273549" opacity="0.55"/>' +
        '<rect x="236" y="' + (cy + 36) + '" width="8" height="' + (260 - cy - 36) + '" fill="#94a3b8"/>' +
        sign(sType, sVal, 240, cy, 1.32) +
        plateHtml +
      "</svg>"
    );
  }

  function buildTopicOrRoadScene(sceneId) {
    if (sceneId === "road:markings-warn") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<polygon points="184,30 296,30 370,244 110,244" fill="#334155"/>' +
          '<line x1="188" y1="32" x2="116" y2="242" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="6 6"/>' +
          '<line x1="292" y1="32" x2="364" y2="242" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="6 6"/>' +
          '<line x1="240" y1="36" x2="240" y2="88" stroke="#ffffff" stroke-width="4.5"/>' +
          '<line x1="240" y1="106" x2="240" y2="164" stroke="#ffffff" stroke-width="5"/>' +
          '<line x1="240" y1="182" x2="240" y2="240" stroke="#ffffff" stroke-width="5.5"/>' +
        "</svg>"
      );
    }
    if (sceneId === "road:solid-line") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="176" y="12" width="128" height="236" fill="#334155"/>' +
          '<line x1="237" y1="16" x2="237" y2="244" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 9"/>' +
          '<line x1="243" y1="16" x2="243" y2="244" stroke="#ffffff" stroke-width="3"/>' +
          '<path d="M180,82 L198,82 M208,82 L226,82 M254,82 L272,82 M282,82 L300,82" stroke="#ffffff" stroke-width="9"/>' +
          '<g transform="translate(272, 138)">' + drawTopCar("", "white", "", {}) + "</g>" +
          '<g transform="translate(272, 204)">' + drawTopCar("", "blue", "DU", {}) + "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "road:corner-10m") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="40" y="72" width="400" height="76" fill="#334155"/>' +
          '<rect x="196" y="148" width="88" height="98" fill="#334155"/>' +
          '<line x1="284" y1="154" x2="348" y2="154" stroke="#fde047" stroke-width="2.5"/>' +
          '<text x="316" y="174" text-anchor="middle" font-size="13" font-weight="900" fill="#fde047">? meter</text>' +
          '<g transform="translate(364, 130) rotate(90)">' + drawTopCar("", "blue", "P", {}) + "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "road:highway") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="130" y="12" width="124" height="236" fill="#334155"/>' +
          '<line x1="192" y1="16" x2="192" y2="244" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="9 9"/>' +
          '<polygon points="254,70 296,120 296,248 254,248" fill="#334155"/>' +
          '<line x1="254" y1="80" x2="254" y2="220" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="6 6"/>' +
          '<g transform="translate(224, 174)">' + drawTopCar("", "white", "", {}) + "</g>" +
          '<g transform="translate(275, 198) rotate(-6)">' + drawTopCar("", "blue", "DU", {}) + "</g>" +
          sign("motorway", null, 386, 86, 0.72) +
        "</svg>"
      );
    }
    if (sceneId === "road:emergency") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="184" y="12" width="112" height="236" fill="#334155"/>' +
          '<line x1="240" y1="16" x2="240" y2="244" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="8 8"/>' +
          '<g transform="translate(268, 108)">' + drawTopCar("", "blue", "DU", {}) + "</g>" +
          '<g transform="translate(268, 198)">' +
            drawTopCar("", "white", "112", { beams: true }) +
            '<circle cx="-6" cy="-2" r="4.5" fill="#38bdf8"/>' +
            '<circle cx="6" cy="-2" r="4.5" fill="#2563eb"/>' +
            '<circle cx="0" cy="-2" r="14" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.65"/>' +
          "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "topic:dark-meet") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#090f1d"/>' +
          '<rect x="184" y="12" width="112" height="236" fill="#1e293b"/>' +
          '<line x1="240" y1="16" x2="240" y2="244" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="8 9" opacity="0.65"/>' +
          '<g transform="translate(212, 66) rotate(180)">' + drawTopCar("", "white", "", { beams: true }) + "</g>" +
          '<g transform="translate(268, 196)">' + drawTopCar("", "blue", "DU", { beams: true }) + "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "topic:distance") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="24" y="146" width="432" height="54" rx="8" fill="#334155"/>' +
          '<g transform="translate(64, 152) scale(1.15)">' + drawSideCar("", "#2563eb", "DU") + "</g>" +
          '<g transform="translate(332, 152) scale(1.15)">' + drawSideCar("", "#f1f5f9", "") + "</g>" +
          '<line x1="154" y1="126" x2="326" y2="126" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/>' +
          '<text x="240" y="114" text-anchor="middle" font-size="14" font-weight="900" fill="#7dd3fc">Avst\u00e5nd i sekunder / meter</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:water") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="40" y="182" width="400" height="36" rx="6" fill="#334155"/>' +
          '<path d="M80,182 Q160,168 250,182 T410,182 L410,192 L80,192 Z" fill="#38bdf8" opacity="0.65"/>' +
          '<circle cx="240" cy="134" r="48" fill="#0f172a" stroke="#475569" stroke-width="8"/>' +
          '<circle cx="240" cy="134" r="22" fill="#cbd5e1"/>' +
          '<text x="240" y="52" text-anchor="middle" font-size="14" font-weight="800" fill="#bae6fd">V\u00e4ggrepp, d\u00e4ck &amp; v\u00e5t v\u00e4gbana</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:blindspot") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="164" y="12" width="152" height="236" fill="#334155"/>' +
          '<line x1="240" y1="16" x2="240" y2="244" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="8 8"/>' +
          '<polygon points="262,112 184,150 184,218 252,162" fill="#ef4444" opacity="0.32"/>' +
          '<g transform="translate(278, 124)">' + drawTopCar("", "blue", "DU", {}) + "</g>" +
          '<g transform="translate(204, 174)">' + drawTopCar("", "red", "", {}) + "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "topic:childseat") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<circle cx="176" cy="130" r="56" fill="#fef2f2" stroke="#dc2626" stroke-width="8"/>' +
          '<text x="176" y="116" text-anchor="middle" font-size="13" font-weight="900" fill="#dc2626">AIRBAG</text>' +
          '<path d="M156,154 L176,130 L198,154" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="192" cy="132" r="13" fill="#fca5a5"/>' +
          '<text x="330" y="124" text-anchor="middle" font-size="15" font-weight="900" fill="#e2e8f0">Skydd i bilen</text>' +
          '<text x="330" y="148" text-anchor="middle" font-size="12.5" font-weight="700" fill="#94a3b8">Barnstol &amp; krockkudde</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:triangle") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="28" y="156" width="424" height="48" rx="8" fill="#334155"/>' +
          '<g transform="translate(328, 158) scale(1.15)">' + drawSideCar("", "#2563eb", "STOPP") + "</g>" +
          '<polygon points="106,144 126,180 86,180" fill="none" stroke="#ef4444" stroke-width="6" stroke-linejoin="round"/>' +
          '<line x1="138" y1="172" x2="316" y2="172" stroke="#fde047" stroke-width="2.5" stroke-dasharray="6 4"/>' +
          '<text x="226" y="150" text-anchor="middle" font-size="13" font-weight="900" fill="#fde047">? meter</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:load") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="44" y="176" width="392" height="10" rx="4" fill="#334155"/>' +
          '<rect x="132" y="114" width="218" height="10" rx="2" fill="#f59e0b"/>' +
          '<g transform="translate(184, 124) scale(1.5)">' + drawSideCar("", "#2563eb", "") + "</g>" +
          '<text x="240" y="64" text-anchor="middle" font-size="14" font-weight="800" fill="#fde68a">Last, takbox &amp; utskjutande gods</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:inspect") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="92" y="64" width="124" height="134" rx="12" fill="#f8fafc" stroke="#38bdf8" stroke-width="3"/>' +
          '<rect x="112" y="92" width="84" height="10" rx="4" fill="#cbd5e1"/>' +
          '<rect x="112" y="116" width="84" height="10" rx="4" fill="#cbd5e1"/>' +
          '<path d="M128,154 L146,170 L180,138" fill="none" stroke="#0d7a5f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g transform="translate(262, 118) scale(1.65)">' + drawSideCar("", "#2563eb", "") + "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "topic:dashboard") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<rect x="74" y="68" width="332" height="124" rx="22" fill="#090f1d" stroke="#334155" stroke-width="3"/>' +
          '<circle cx="152" cy="130" r="34" fill="#450a0a" stroke="#ef4444" stroke-width="3"/>' +
          '<text x="152" y="137" text-anchor="middle" font-size="22" font-weight="900" fill="#f87171">!</text>' +
          '<circle cx="240" cy="130" r="34" fill="#422006" stroke="#f59e0b" stroke-width="3"/>' +
          '<text x="240" y="136" text-anchor="middle" font-size="14" font-weight="900" fill="#fbbf24">ABS</text>' +
          '<circle cx="328" cy="130" r="34" fill="#064e3b" stroke="#10b981" stroke-width="3"/>' +
          '<text x="328" y="136" text-anchor="middle" font-size="14" font-weight="900" fill="#6ee7b7">OK</text>' +
        "</svg>"
      );
    }
    if (sceneId === "topic:eco-drive") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<circle cx="164" cy="134" r="56" fill="#0f172a" stroke="#10b981" stroke-width="5"/>' +
          '<text x="164" y="128" text-anchor="middle" font-size="16" font-weight="900" fill="#6ee7b7">ECO</text>' +
          '<text x="164" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#a7f3d0">RPM / CO2</text>' +
          '<g transform="translate(262, 116) scale(1.6)">' + drawSideCar("", "#059669", "ECO") + "</g>" +
        "</svg>"
      );
    }
    // topic:person-brain (syn, trotthet, reaktion, medicin, stress)
    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        '<polygon points="180,148 92,46 388,46 300,148" fill="#38bdf8" opacity="0.14"/>' +
        '<polygon points="222,148 206,46 274,46 258,148" fill="#38bdf8" opacity="0.32"/>' +
        '<circle cx="240" cy="168" r="24" fill="#cbd5e1"/>' +
        '<path d="M196,226 C196,198 284,198 284,226" fill="#64748b"/>' +
        '<text x="240" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#bae6fd">F\u00f6rarens syn, vakenhet &amp; beslutsfattande</text>' +
      "</svg>"
    );
  }

  function buildSceneMarkup(sceneId) {
    if (sceneId && sceneId.indexOf("sign:") === 0) {
      return buildDynamicSignScene(sceneId);
    }
    if (sceneId && (sceneId.indexOf("road:") === 0 || sceneId.indexOf("topic:") === 0)) {
      return buildTopicOrRoadScene(sceneId);
    }

    if (sceneId === "signal-left-yield") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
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
              '<circle cx="24" cy="18" r="4.8" fill="#334155"/><circle cx="24" cy="34" r="4.8" fill="#334155"/><circle cx="24" cy="50" r="6" fill="#22c55e"/>' +
              sign("yield", null, 76, 33, 0.54) +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "anim-right-rule") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<defs><clipPath id="clip-rr"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-rr)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="14" y="14" width="174" height="70" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="292" y="14" width="174" height="70" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="14" y="176" width="174" height="70" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="292" y="176" width="174" height="70" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="190" y="0" width="100" height="260" fill="#334155"/>' +
            '<rect x="0" y="86" width="480" height="88" fill="#334155"/>' +
            '<line x1="240" y1="8" x2="240" y2="82" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="240" y1="178" x2="240" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="12" y1="130" x2="184" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="296" y1="130" x2="468" y2="130" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            drawTopCar("carRight", "red", "B", { beams: true }) +
            drawTopCar("carDu", "blue", "DU", { beams: true }) +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "anim-pedestrian") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<defs><clipPath id="clip-ped"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-ped)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="148" y="0" width="42" height="260" fill="#475569"/>' +
            '<rect x="290" y="0" width="42" height="260" fill="#475569"/>' +
            '<rect x="190" y="0" width="100" height="260" fill="#334155"/>' +
            '<line x1="240" y1="8" x2="240" y2="104" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<line x1="240" y1="152" x2="240" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<g fill="#ffffff">' +
              '<rect x="196" y="114" width="10" height="28" rx="1"/><rect x="214" y="114" width="10" height="28" rx="1"/>' +
              '<rect x="235" y="114" width="10" height="28" rx="1"/><rect x="256" y="114" width="10" height="28" rx="1"/>' +
              '<rect x="274" y="114" width="10" height="28" rx="1"/>' +
            "</g>" +
            sign("crosswalk-sign", null, 372, 128, 0.58) +
            '<g data-actor="ped">' +
              '<ellipse cx="0" cy="0" rx="7" ry="11" fill="#38bdf8"/>' +
              '<circle cx="0" cy="0" r="5.5" fill="#fde68a"/>' +
            "</g>" +
            drawTopCar("carDu", "blue", "DU", { beams: true }) +
          "</g>" +
        "</svg>"
      );
    }

    if (sceneId === "parking-exit") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<defs><clipPath id="clip-s2"><rect width="480" height="260" rx="14"/></clipPath></defs>' +
          '<g clip-path="url(#clip-s2)">' +
            '<rect width="480" height="260" fill="#141e30"/>' +
            '<rect x="16" y="14" width="166" height="232" rx="10" fill="#1e3a2f" stroke="#475569" stroke-width="3"/>' +
            '<rect x="184" y="0" width="104" height="260" fill="#334155"/>' +
            '<line x1="236" y1="8" x2="236" y2="252" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="7 7"/>' +
            '<rect x="312" y="52" width="150" height="156" rx="10" fill="#475569" stroke="#94a3b8" stroke-width="2"/>' +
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
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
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
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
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

    if (sceneId === "sign-speed-90") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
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
          '<text data-part="txt90" x="276" y="234" text-anchor="middle" font-size="13" font-weight="800" fill="#fca5a5" opacity="0">3 \u00d7 3 = 9 g\u00e5nger l\u00e4ngre bromsstr\u00e4cka (ca 40,5 m)</text>' +
        "</svg>"
      );
    }

    if (sceneId === "sign-wildlife") {
      return buildDynamicSignScene("sign:warning-moose");
    }
    if (sceneId === "sign-slippery") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          sign("warning-slippery", null, 118, 108, 0.92) +
          '<text x="118" y="182" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fde047">Vinterv\u00e4glag &amp; d\u00e4ck</text>' +
          '<rect x="228" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="364" y="138" width="76" height="78" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
          '<rect x="228" y="196" width="212" height="24" rx="4" fill="#1e293b"/>' +
          '<rect x="312" y="64" width="44" height="58" rx="6" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>' +
          '<rect x="330" y="122" width="8" height="46" fill="#38bdf8"/>' +
          '<text x="334" y="98" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">mm</text>' +
        "</svg>"
      );
    }
    if (sceneId === "sign-trailer") {
      return (
        '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
          '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
          '<text x="240" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">Personbil + sl\u00e4pvagn</text>' +
          '<rect x="44" y="164" width="392" height="6" rx="3" fill="#334155"/>' +
          '<g transform="translate(226, 118) scale(-1.45, 1.45)">' + drawSideCar("", "#2563eb", "") + "</g>" +
          '<line x1="224" y1="151" x2="256" y2="151" stroke="#cbd5e1" stroke-width="4"/>' +
          '<g transform="translate(254, 116)">' +
            '<rect x="0" y="0" width="118" height="38" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>' +
            '<circle cx="62" cy="40" r="11" fill="#090d16" stroke="#334155" stroke-width="1.5"/>' +
            '<circle cx="62" cy="40" r="5" fill="#cbd5e1"/>' +
            '<text x="59" y="23" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff">SL\u00c4PVAGN</text>' +
          "</g>" +
        "</svg>"
      );
    }
    if (sceneId === "sign-eco") {
      return buildTopicOrRoadScene("topic:eco-drive");
    }

    return (
      '<svg data-scene="' + sceneId + '" viewBox="0 0 480 260" role="img">' +
        '<rect width="480" height="260" rx="14" fill="#141e30"/>' +
        '<circle cx="154" cy="126" r="54" fill="#fef2f2" stroke="#dc2626" stroke-width="9"/>' +
        '<line x1="116" y1="88" x2="192" y2="164" stroke="#dc2626" stroke-width="9"/>' +
        '<text x="154" y="135" text-anchor="middle" font-size="26" font-weight="900" fill="#0f172a">\u2030</text>' +
        '<circle cx="332" cy="126" r="50" fill="#0f172a" stroke="#94a3b8" stroke-width="3.5"/>' +
        '<line x1="332" y1="126" x2="332" y2="92" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="332" y1="126" x2="356" y2="126" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="240" y="218" text-anchor="middle" font-size="13" font-weight="800" fill="#cbd5e1">Alkohol &amp; k\u00f6rf\u00f6rm\u00e5ga</text>' +
      "</svg>"
    );
  }

  function setPose(svg, actorId, x, y, r, s) {
    var el = svg.querySelector('[data-actor="' + actorId + '"]');
    if (!el) return;
    var sc = typeof s === "number" ? s : 1;
    el.setAttribute("transform", "translate(" + x.toFixed(2) + "," + y.toFixed(2) + ") rotate(" + (r || 0).toFixed(2) + ") scale(" + sc.toFixed(3) + ")");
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

    // NY: Hogerregeln (krockfri)
    if (sceneId === "anim-right-rule") {
      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 265, 224, 0, 1);
        setBrakes(svg, "carDu", false);
        setPose(svg, "carRight", 352, 108, -90, 1);
        return;
      }
      setPose(svg, "carRight", 352 - 332 * p, 108, -90, 1);
      if (p <= 0.24) {
        setPose(svg, "carDu", 265, 224 - 26 * easeOutQuad(p / 0.24), 0, 1);
        setBrakes(svg, "carDu", true);
      } else if (p <= 0.56) {
        setPose(svg, "carDu", 265, 198, 0, 1);
        setBrakes(svg, "carDu", true);
      } else {
        setPose(svg, "carDu", 265, 198 - 174 * smoothstep(subRange(p, 0.56, 1.0)), 0, 1);
        setBrakes(svg, "carDu", false);
      }
      return;
    }

    // NY: Obevakat overgangsstalle (krockfri)
    if (sceneId === "anim-pedestrian") {
      if (isStaticPreview || p === 0) {
        setPose(svg, "carDu", 264, 228, 0, 1);
        setBrakes(svg, "carDu", false);
        setPose(svg, "ped", 176, 128, 0, 1);
        return;
      }
      var pedU = smoothstep(subRange(p, 0.14, 0.72));
      setPose(svg, "ped", 176 + 132 * pedU, 128, 0, 1);
      if (p <= 0.26) {
        setPose(svg, "carDu", 264, 228 - 46 * easeOutQuad(p / 0.26), 0, 1);
        setBrakes(svg, "carDu", true);
      } else if (p <= 0.74) {
        setPose(svg, "carDu", 264, 182, 0, 1);
        setBrakes(svg, "carDu", true);
      } else {
        setPose(svg, "carDu", 264, 182 - 150 * smoothstep(subRange(p, 0.74, 1.0)), 0, 1);
        setBrakes(svg, "carDu", false);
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
