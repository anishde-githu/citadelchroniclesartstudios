import React from "react";

const PALETTES = {
  warm: ["#4a3820", "#c8a96e", "#fff4be"],
  cool: ["#22333a", "#5b8ba1", "#a8c8d0"],
  monochrome: ["#1a1a1a", "#6b6b6b", "#c9c9c9"],
  vibrant: ["#7a2b3a", "#c65b3f", "#e7a23a"],
  muted: ["#332b1e", "#6b5c46", "#a89d89"],
  "dark + gold": ["#050505", "#1f1f1f", "#c8a96e"]
};

function conceptSvg(seed, colour) {
  const pal = PALETTES[(colour || "").toLowerCase()] || PALETTES.warm;
  let s = seed * 7 + 3;
  const r = (a, b) => a + (((s * 9301 + 49297) % 233280) / 233280) * (b - a);
  const cx = 350 + r(-60, 60);
  const cy = 130 + r(-30, 30);
  const gid = `g${seed}`;
  return `<svg viewBox="0 0 700 400" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="${gid}" cx="${cx / 700}" cy="${cy / 400}" r="0.9">
      <stop offset="0%" stop-color="${pal[2]}"/><stop offset="55%" stop-color="${pal[1]}"/><stop offset="100%" stop-color="${pal[0]}"/>
    </radialGradient></defs>
    <rect width="700" height="400" fill="${pal[0]}"/>
    <rect width="700" height="400" fill="url(#${gid})"/>
    <ellipse cx="350" cy="${260 + r(-10, 10)}" rx="${120 + r(-15, 15)}" ry="${150 + r(-10, 10)}" fill="${pal[0]}" opacity="0.55"/>
    <circle cx="${cx}" cy="${cy}" r="${60 + r(-8, 8)}" fill="${pal[2]}" opacity="0.5"/>
  </svg>`;
}

// A rough, deterministic gradient sketch standing in for a real
// AI-generated concept image — purely to give the customer a sense of
// mood/colour/composition before the studio begins.
export default function ConceptCanvas({ seed, colour, version }) {
  return (
    <div className="cco-concept-frame">
      <div dangerouslySetInnerHTML={{ __html: conceptSvg(seed, colour) }} />
      <div className="cco-tag">AI concept — version {version} — not the final artwork</div>
    </div>
  );
}
