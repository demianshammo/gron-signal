/* =========================================================
   GRON SIGNAL - 29 SVENSKA VAGMARKEN I SKARP SVG
   (js/signs-svg.js - 100% ASCII, enligt Vagmarkesforordningen)
   ========================================================= */

(function () {
  "use strict";

  function warnTri(inner) {
    return (
      "<g>" +
        '<polygon points="0,-42 44,34 -44,34" fill="#d91920" stroke="#d91920" stroke-width="10" stroke-linejoin="round"/>' +
        '<polygon points="0,-31 35,29 -35,29" fill="#ffd100"/>' +
        inner +
      "</g>"
    );
  }

  function forbidCirc(inner, bg) {
    return (
      "<g>" +
        '<circle cx="0" cy="0" r="42" fill="#d91920"/>' +
        '<circle cx="0" cy="0" r="31" fill="' + (bg || "#ffd100") + '"/>' +
        inner +
      "</g>"
    );
  }

  function blueCirc(inner) {
    return (
      "<g>" +
        '<circle cx="0" cy="0" r="42" fill="#005aa0" stroke="#ffffff" stroke-width="3"/>' +
        inner +
      "</g>"
    );
  }

  function getSignGroup(type, value) {
    if (type === "yield") {
      return (
        "<g>" +
          '<polygon points="-44,-34 44,-34 0,42" fill="#d91920" stroke="#d91920" stroke-width="10" stroke-linejoin="round"/>' +
          '<polygon points="-35,-28 35,-28 0,32" fill="#ffd100"/>' +
        "</g>"
      );
    }
    if (type === "stop") {
      return (
        "<g>" +
          '<polygon points="-18,-44 18,-44 44,-18 44,18 18,44 -18,44 -44,18 -44,-18" fill="#d91920" stroke="#ffffff" stroke-width="3.5"/>' +
          '<text x="0" y="9" text-anchor="middle" font-size="25" font-weight="900" fill="#ffffff" letter-spacing="1">STOP</text>' +
        "</g>"
      );
    }
    if (type === "crosswalk-sign") {
      return (
        "<g>" +
          '<rect x="-38" y="-38" width="76" height="76" rx="8" fill="#005aa0" stroke="#ffffff" stroke-width="3"/>' +
          '<polygon points="0,-28 31,24 -31,24" fill="#ffffff"/>' +
          '<circle cx="-1" cy="-9" r="4" fill="#111827"/>' +
          '<path d="M-1,-4 L-3,7 L-10,18 M-3,7 L5,18 M-8,2 L5,0" stroke="#111827" stroke-width="3" stroke-linecap="round" fill="none"/>' +
          '<path d="M-21,21 L-15,21 M-9,21 L-3,21 M3,21 L9,21 M15,21 L21,21" stroke="#111827" stroke-width="3"/>' +
        "</g>"
      );
    }
    if (type === "main-road" || type === "main-road-end") {
      return (
        "<g>" +
          '<g transform="rotate(45)">' +
            '<rect x="-30" y="-30" width="60" height="60" rx="5" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>' +
            '<rect x="-20" y="-20" width="40" height="40" rx="2" fill="#ffd100" stroke="#1e293b" stroke-width="1.5"/>' +
            (type === "main-road-end"
              ? '<line x1="-28" y1="-6" x2="28" y2="-6" stroke="#111827" stroke-width="2.2"/>' +
                '<line x1="-28" y1="0" x2="28" y2="0" stroke="#111827" stroke-width="2.2"/>' +
                '<line x1="-28" y1="6" x2="28" y2="6" stroke="#111827" stroke-width="2.2"/>'
              : "") +
          "</g>" +
        "</g>"
      );
    }
    if (type === "yield-meet") {
      return forbidCirc(
        '<line x1="-11" y1="-16" x2="-11" y2="14" stroke="#111827" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="-19,9 -3,9 -11,22" fill="#111827"/>' +
        '<line x1="11" y1="16" x2="11" y2="-12" stroke="#d91920" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="3,-8 19,-8 11,-21" fill="#d91920"/>'
      );
    }
    if (type === "prio-meet") {
      return (
        "<g>" +
          '<rect x="-36" y="-36" width="72" height="72" rx="7" fill="#005aa0" stroke="#ffffff" stroke-width="3"/>' +
          '<line x1="-12" y1="-18" x2="-12" y2="12" stroke="#d91920" stroke-width="6" stroke-linecap="round"/>' +
          '<polygon points="-20,8 -4,8 -12,22" fill="#d91920"/>' +
          '<line x1="12" y1="20" x2="12" y2="-12" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>' +
          '<polygon points="3,-8 21,-8 12,-23" fill="#ffffff"/>' +
        "</g>"
      );
    }
    if (type === "no-entry") {
      return (
        "<g>" +
          '<circle cx="0" cy="0" r="42" fill="#d91920" stroke="#ffffff" stroke-width="2.5"/>' +
          '<rect x="-28" y="-8" width="56" height="16" rx="2" fill="#ffffff"/>' +
        "</g>"
      );
    }
    if (type === "no-vehicles") {
      return forbidCirc("");
    }
    if (type === "no-overtake") {
      return forbidCirc(
        '<g transform="translate(-12,4)"><rect x="-9" y="-4" width="18" height="9" rx="2" fill="#d91920"/><path d="M-6,-4 L-4,-10 L4,-10 L6,-4 Z" fill="#d91920"/></g>' +
        '<g transform="translate(12,4)"><rect x="-9" y="-4" width="18" height="9" rx="2" fill="#111827"/><path d="M-6,-4 L-4,-10 L4,-10 L6,-4 Z" fill="#111827"/></g>'
      );
    }
    if (type === "speed") {
      var spd = String(value || "50");
      var fs = spd.length > 2 ? "25" : "32";
      return forbidCirc(
        '<text x="0" y="10" text-anchor="middle" font-size="' + fs + '" font-weight="900" fill="#111827">' + spd + "</text>"
      );
    }
    if (type === "gross-weight") {
      var wt = String(value || "3,5 t");
      return forbidCirc(
        '<text x="0" y="8" text-anchor="middle" font-size="21" font-weight="900" fill="#111827">' + wt + "</text>"
      );
    }
    if (type === "no-parking") {
      return (
        "<g>" +
          forbidCirc("", "#005aa0") +
          '<line x1="-24" y1="-24" x2="24" y2="24" stroke="#d91920" stroke-width="9"/>' +
        "</g>"
      );
    }
    if (type === "no-stopping") {
      return (
        "<g>" +
          forbidCirc("", "#005aa0") +
          '<line x1="-24" y1="-24" x2="24" y2="24" stroke="#d91920" stroke-width="9"/>' +
          '<line x1="24" y1="-24" x2="-24" y2="24" stroke="#d91920" stroke-width="9"/>' +
        "</g>"
      );
    }
    if (type === "no-studs") {
      return (
        "<g>" +
          forbidCirc(
            '<circle cx="0" cy="0" r="16" fill="none" stroke="#111827" stroke-width="6"/>' +
            '<circle cx="0" cy="-21" r="2" fill="#111827"/><circle cx="15" cy="-15" r="2" fill="#111827"/>' +
            '<circle cx="21" cy="0" r="2" fill="#111827"/><circle cx="-15" cy="15" r="2" fill="#111827"/>' +
            '<circle cx="0" cy="21" r="2" fill="#111827"/><circle cx="-21" cy="0" r="2" fill="#111827"/>'
          ) +
          '<line x1="-25" y1="-25" x2="25" y2="25" stroke="#d91920" stroke-width="7"/>' +
        "</g>"
      );
    }
    if (type === "roundabout") {
      return blueCirc(
        '<path d="M 10,-19 A 21,21 0 0,0 -20,5" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="-26,1 -14,2 -21,12" fill="#ffffff"/>' +
        '<path d="M -11,18 A 21,21 0 0,0 20,7" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="25,12 14,9 23,0" fill="#ffffff"/>' +
        '<path d="M 18,-11 A 21,21 0 0,0 -3,-21" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="-1,-28 -1,-15 -11,-22" fill="#ffffff"/>'
      );
    }
    if (type === "keep-right") {
      return blueCirc(
        '<line x1="-14" y1="-14" x2="12" y2="12" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>' +
        '<polygon points="18,18 4,17 17,4" fill="#ffffff"/>'
      );
    }
    if (type === "shared-gc") {
      return blueCirc(
        '<circle cx="0" cy="-22" r="4" fill="#ffffff"/>' +
        '<path d="M0,-17 L-2,-6 L-7,4 M-2,-6 L4,4 M-6,-12 L5,-13" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '<line x1="-24" y1="7" x2="24" y2="7" stroke="#ffffff" stroke-width="2"/>' +
        '<circle cx="-11" cy="21" r="6" fill="none" stroke="#ffffff" stroke-width="2.5"/>' +
        '<circle cx="11" cy="21" r="6" fill="none" stroke="#ffffff" stroke-width="2.5"/>' +
        '<path d="M-11,21 L-2,13 L9,13 L11,21 M-2,13 L1,21" fill="none" stroke="#ffffff" stroke-width="2.2"/>'
      );
    }
    if (type === "motorway") {
      return (
        "<g>" +
          '<rect x="-36" y="-40" width="72" height="80" rx="7" fill="#007a3d" stroke="#ffffff" stroke-width="3"/>' +
          '<polygon points="-9,-28 -3,-28 -6,30 -18,30" fill="#ffffff"/>' +
          '<polygon points="3,-28 9,-28 18,30 6,30" fill="#ffffff"/>' +
          '<rect x="-28" y="-6" width="56" height="6" rx="1" fill="#007a3d"/>' +
          '<path d="M-28,-6 L28,-6 M-24,0 L-16,0 M16,0 L24,0" stroke="#ffffff" stroke-width="3"/>' +
        "</g>"
      );
    }
    if (type === "expressway") {
      return (
        "<g>" +
          '<rect x="-36" y="-40" width="72" height="80" rx="7" fill="#007a3d" stroke="#ffffff" stroke-width="3"/>' +
          '<path d="M-15,-10 L15,-10 L21,2 L-21,2 Z" fill="#ffffff"/>' +
          '<rect x="-23" y="2" width="46" height="13" rx="3" fill="#ffffff"/>' +
          '<rect x="-13" y="-7" width="26" height="7" rx="1" fill="#007a3d"/>' +
          '<rect x="-20" y="15" width="8" height="6" rx="1" fill="#ffffff"/>' +
          '<rect x="12" y="15" width="8" height="6" rx="1" fill="#ffffff"/>' +
        "</g>"
      );
    }
    if (type === "living-street") {
      return (
        "<g>" +
          '<rect x="-40" y="-34" width="80" height="68" rx="7" fill="#005aa0" stroke="#ffffff" stroke-width="3"/>' +
          '<polygon points="-32,-6 -20,-18 -8,-6" fill="#ffffff"/>' +
          '<rect x="-29" y="-6" width="18" height="16" fill="#ffffff"/>' +
          '<circle cx="-1" cy="2" r="3.5" fill="#ffffff"/>' +
          '<path d="M-1,6 L-2,15 L-6,23 M-2,15 L3,23" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>' +
          '<circle cx="9" cy="18" r="2.5" fill="#ffffff"/>' +
          '<rect x="13" y="-8" width="18" height="10" rx="2" fill="#ffffff"/>' +
        "</g>"
      );
    }
    if (type === "parking") {
      return (
        "<g>" +
          '<rect x="-38" y="-38" width="76" height="76" rx="8" fill="#005aa0" stroke="#ffffff" stroke-width="3.5"/>' +
          '<text x="0" y="16" text-anchor="middle" font-size="48" font-weight="900" fill="#ffffff">P</text>' +
        "</g>"
      );
    }
    if (type === "warning-moose") {
      return warnTri(
        '<g transform="translate(2, 5) scale(0.78)">' +
          '<path d="M-11,-1 L-15,-9 L-11,-7 L-9,-12 L-6,-7 L-3,-10 L-5,-2 Z" fill="#111827"/>' +
          '<path d="M-19,4 C-19,1 -16,-1 -12,-1 L-8,-2 C-5,-5 -1,-5 3,-3 L12,-2 C16,-1 18,2 17,7 L15,12 L-10,12 L-13,8 L-14,12 L-16,8 L-19,7 Z" fill="#111827"/>' +
          '<path d="M-10,11 L-15,26 M-5,11 L-3,26 M8,11 L5,26 M13,11 L16,26" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>' +
        "</g>"
      );
    }
    if (type === "warning-slippery") {
      return warnTri(
        '<g transform="translate(0, 3) scale(0.82)">' +
          '<path d="M-8,-12 L8,-12 L12,-5 L-12,-5 Z" fill="#111827"/>' +
          '<rect x="-14" y="-5" width="28" height="8" rx="2" fill="#111827"/>' +
          '<path d="M-10,8 C-18,14 6,18 -6,25 M10,8 C2,14 22,18 10,25" fill="none" stroke="#111827" stroke-width="2.8" stroke-linecap="round"/>' +
        "</g>"
      );
    }
    if (type === "warning-narrow") {
      return warnTri(
        '<path d="M-11,24 L-11,13 L-5,3 L-5,-9 M11,24 L11,13 L5,3 L5,-9" fill="none" stroke="#111827" stroke-width="4.5" stroke-linecap="round"/>'
      );
    }
    if (type === "warning-children") {
      return warnTri(
        '<circle cx="-7" cy="0" r="3.5" fill="#111827"/>' +
        '<path d="M-7,4 L-8,14 L-13,23 M-8,14 L-3,23 M-12,9 L-2,8" stroke="#111827" stroke-width="2.8" stroke-linecap="round"/>' +
        '<circle cx="7" cy="4" r="3" fill="#111827"/>' +
        '<path d="M7,8 L6,16 L2,24 M6,16 L11,24 M2,12 L11,11" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>'
      );
    }
    if (type === "warning-roadwork") {
      return warnTri(
        '<circle cx="-4" cy="-2" r="3.5" fill="#111827"/>' +
        '<path d="M-4,2 L-6,13 L-11,23 M-6,13 L-1,23 M-8,6 L6,16" stroke="#111827" stroke-width="3" stroke-linecap="round"/>' +
        '<polygon points="4,15 15,24 2,24" fill="#111827"/>'
      );
    }
    if (type === "warning-cross") {
      return warnTri(
        '<path d="M-11,-3 L11,19 M11,-3 L-11,19" stroke="#111827" stroke-width="5.5" stroke-linecap="round"/>'
      );
    }
    if (type === "warning-rail") {
      return warnTri(
        '<path d="M-12,22 L-12,-4 M12,22 L12,-4 M-16,3 L16,3 M-16,11 L16,11 M-16,19 L16,19" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>'
      );
    }
    return forbidCirc("");
  }

  window.SignsSVG = {
    getSignGroup: getSignGroup
  };
})();
/* === SLUT PA FILEN === */
