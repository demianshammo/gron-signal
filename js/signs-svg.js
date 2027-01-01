/* =========================================================
   GRON SIGNAL - SVENSKA VAGMARKEN I SKARP SVG (js/signs-svg.js)
   Autentiska proportioner och farger enligt Vagmarkesforordningen
   ========================================================= */

(function () {
  "use strict";

  // Returnerar ett vagmarke centrerat kring (0, 0), ca 96x96 enheter
  function getSignGroup(type, value) {
    // B1 Vajningsplikt (spetsen nedat)
    if (type === "yield") {
      return (
        '<g aria-label="Väjningsplikt">' +
          '<polygon points="-44,-34 44,-34 0,42" fill="#d91920" stroke="#d91920" stroke-width="10" stroke-linejoin="round"/>' +
          '<polygon points="-35,-28 35,-28 0,32" fill="#ffd100"/>' +
        "</g>"
      );
    }

    // B2 Stopplikt
    if (type === "stop") {
      return (
        '<g aria-label="Stopplikt">' +
          '<polygon points="-18,-44 18,-44 44,-18 44,18 18,44 -18,44 -44,18 -44,-18" fill="#d91920" stroke="#ffffff" stroke-width="3.5"/>' +
          '<text x="0" y="9" text-anchor="middle" font-size="25" font-weight="900" fill="#ffffff" letter-spacing="1">STOP</text>' +
        "</g>"
      );
    }

    // B4 Huvudled
    if (type === "main-road") {
      return (
        '<g aria-label="Huvudled">' +
          '<g transform="rotate(45)">' +
            '<rect x="-30" y="-30" width="60" height="60" rx="5" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>' +
            '<rect x="-20" y="-20" width="40" height="40" rx="2" fill="#ffd100" stroke="#1e293b" stroke-width="1.5"/>' +
          "</g>" +
        "</g>"
      );
    }

    // C31 Hastighetsbegransning (t.ex. 30, 50, 70, 90)
    if (type === "speed") {
      var spd = String(value || "50");
      return (
        '<g aria-label="Hastighetsbegränsning ' + spd + '">' +
          '<circle cx="0" cy="0" r="42" fill="#d91920"/>' +
          '<circle cx="0" cy="0" r="30.5" fill="#ffd100"/>' +
          '<text x="0" y="11" text-anchor="middle" font-size="32" font-weight="900" fill="#111827">' + spd + "</text>" +
        "</g>"
      );
    }

    // D2 Pabjuden cirkulationsplats
    if (type === "roundabout") {
      return (
        '<g aria-label="Påbjuden cirkulationsplats">' +
          '<circle cx="0" cy="0" r="42" fill="#005aa0" stroke="#ffffff" stroke-width="3"/>' +
          '<path d="M 10,-19 A 21,21 0 0,0 -20,5" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
          '<polygon points="-26,1 -14,2 -21,12" fill="#ffffff"/>' +
          '<path d="M -11,18 A 21,21 0 0,0 20,7" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
          '<polygon points="25,12 14,9 23,0" fill="#ffffff"/>' +
          '<path d="M 18,-11 A 21,21 0 0,0 -3,-21" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
          '<polygon points="-1,-28 -1,-15 -11,-22" fill="#ffffff"/>' +
        "</g>"
      );
    }

    // E19 Parkering
    if (type === "parking") {
      return (
        '<g aria-label="Parkering">' +
          '<rect x="-38" y="-38" width="76" height="76" rx="8" fill="#005aa0" stroke="#ffffff" stroke-width="3.5"/>' +
          '<text x="0" y="16" text-anchor="middle" font-size="48" font-weight="900" fill="#ffffff">P</text>' +
        "</g>"
      );
    }

    // A19 Varning for djur (Alg - autentisk svensk silhuett)
    if (type === "warning-moose") {
      return (
        '<g aria-label="Varning för älg">' +
          '<polygon points="0,-42 44,34 -44,34" fill="#d91920" stroke="#d91920" stroke-width="10" stroke-linejoin="round"/>' +
          '<polygon points="0,-31 35,29 -35,29" fill="#ffd100"/>' +
          '<g transform="translate(2, 5) scale(0.78)">' +
            // Skovelhorn
            '<path d="M-11,-1 L-15,-9 L-11,-7 L-9,-12 L-6,-7 L-3,-10 L-5,-2 Z" fill="#111827"/>' +
            // Kropp, manke, mule & hakskagg
            '<path d="M-19,4 C-19,1 -16,-1 -12,-1 L-8,-2 C-5,-5 -1,-5 3,-3 L12,-2 C16,-1 18,2 17,7 L15,12 L-10,12 L-13,8 L-14,12 L-16,8 L-19,7 Z" fill="#111827"/>' +
            // Fyra ben i stegrörelse
            '<path d="M-10,11 L-15,26 M-5,11 L-3,26 M8,11 L5,26 M13,11 L16,26" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>' +
          "</g>" +
        "</g>"
      );
    }

    // A11 Varning for slirig vag
    if (type === "warning-slippery") {
      return (
        '<g aria-label="Varning för slirig väg">' +
          '<polygon points="0,-42 44,34 -44,34" fill="#d91920" stroke="#d91920" stroke-width="10" stroke-linejoin="round"/>' +
          '<polygon points="0,-31 35,29 -35,29" fill="#ffd100"/>' +
          '<g transform="translate(0, 3) scale(0.82)">' +
            '<path d="M-8,-12 L8,-12 L12,-5 L-12,-5 Z" fill="#111827"/>' +
            '<rect x="-14" y="-5" width="28" height="8" rx="2" fill="#111827"/>' +
            '<rect x="-13" y="3" width="5" height="4" rx="1" fill="#111827"/>' +
            '<rect x="8" y="3" width="5" height="4" rx="1" fill="#111827"/>' +
            '<path d="M-10,8 C-18,14 6,18 -6,25 M10,8 C2,14 22,18 10,25" fill="none" stroke="#111827" stroke-width="2.8" stroke-linecap="round"/>' +
          "</g>" +
        "</g>"
      );
    }

    return "";
  }

  window.SignsSVG = {
    getSignGroup: getSignGroup
  };
})();
/* === SLUT PA FILEN === */
