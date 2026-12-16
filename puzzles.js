/* Quick puzzles: generated technical questions with fresh numbers every time.
 * Each template has a stable key; spaced repetition tracks the template ("pz-<key>"),
 * so a puzzle type you miss comes back sooner, with different numbers.
 * To add one: push a new { key, name, cat, diff, gen(R) } object. gen returns
 * { q, answer, look_for?, mistakes?, followup?, sketch? }. Use R.num/R.pick for randomness.
 */
(() => {
  'use strict';

  // ---------- Materials (typical room-temperature values) ----------
  const MAT = {
    steel:  { name: 'mild steel',         E: 200, G: 79, rho: 7850, sy: 250, uts: 400, a: 12 },
    al:     { name: '6061-T6 aluminium',  E: 69,  G: 26, rho: 2700, sy: 275, uts: 310, a: 23 },
    ti:     { name: 'Ti-6Al-4V titanium', E: 114, G: 44, rho: 4430, sy: 880, uts: 950, a: 8.6 },
    ss:     { name: '304 stainless steel',E: 193, G: 77, rho: 8000, sy: 215, uts: 505, a: 17.3 },
    cu:     { name: 'copper (C110)',      E: 117, G: 44, rho: 8900, sy: 70,  uts: 220, a: 17 },
    pc:     { name: 'polycarbonate (PC)', E: 2.4, G: 0.85, rho: 1200, sy: 62, uts: 65, a: 65 },
    abs:    { name: 'ABS',                E: 2.2, G: 0.8, rho: 1050, sy: 40,  uts: 42, a: 90 },
    pa:     { name: 'nylon PA66 (dry)',   E: 2.8, G: 1.0, rho: 1140, sy: 80,  uts: 85, a: 80 },
  };
  const METALS = ['steel', 'al', 'ti', 'ss'];
  const STRUCT = ['steel', 'al', 'ti'];

  // ---------- Formatting ----------
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function f(x, sig = 3) {
    if (!isFinite(x)) return String(x);
    if (x === 0) return '0';
    const ax = Math.abs(x);
    if (ax >= 1e5 || ax < 1e-3) {
      const e = Math.floor(Math.log10(ax));
      const m = x / Math.pow(10, e);
      return trim(m.toPrecision(sig)) + '×10' + String(e).split('').map(c => SUP[c]).join('');
    }
    let s = trim(Number(x.toPrecision(sig)).toString());
    if (ax >= 1000) s = Number(s).toLocaleString('en-US');
    return s;
  }
  function trim(s) { return s.includes('e') ? s : s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }
  const PI = Math.PI;

  // ---------- Section properties ----------
  const Irect = (b, h) => b * h ** 3 / 12;
  const Icirc = d => PI * d ** 4 / 64;
  const Itube = (D, d) => PI * (D ** 4 - d ** 4) / 64;
  const Jcirc = d => PI * d ** 4 / 32;

  // ---------- Templates ----------
  const T = [];
  const add = t => T.push(t);

  add({ key: 'cant-stress', name: 'Cantilever bending stress', cat: 'mechanics', diff: 1,
    sketch: 'Draw the cantilever, tip load, wall reaction and wall moment.',
    gen(R) {
      const m = R.pick(['steel', 'al']), L = R.num(200, 800, 50), b = R.num(10, 40, 5), h = R.num(10, 50, 5), F = R.num(50, 800, 50);
      const M = F * L / 1000, I = Irect(b / 1000, h / 1000), s = M * (h / 2000) / I / 1e6;
      const sf = MAT[m].sy / s;
      return {
        q: `A ${L} mm long ${MAT[m].name} cantilever has a ${b} mm wide × ${h} mm tall rectangular section and carries ${F} N at the tip. What is the peak bending stress, and is it safe?`,
        answer: `**M** = F·L = ${F} × ${f(L / 1000)} = **${f(M)} N·m** (at the wall)\n**I** = bh³/12 = ${f(b / 1000)} × ${f(h / 1000)}³ / 12 = ${f(I)} m⁴\n**σ** = M·c/I with c = h/2 = ${f(h / 2)} mm → **${f(s)} MPa**\n\nYield ≈ ${MAT[m].sy} MPa → factor of safety ≈ **${f(sf, 2)}**${sf < 1.5 ? ' (too low: it yields or is marginal)' : sf < 3 ? ' (OK for a known static load)' : ' (comfortable)'}.`,
        look_for: ['Moment at the wall, I about the bending axis, c = h/2', 'Compares to yield'],
        mistakes: ['Swapping b and h (h is the dimension in the load direction)', 'mm vs m errors'],
        followup: `What happens to the stress if you double h? (It drops 4×, since σ ∝ 1/h².)`,
      };
    } });

  add({ key: 'cant-defl', name: 'Cantilever tip deflection', cat: 'mechanics', diff: 1,
    gen(R) {
      const m = R.pick(STRUCT), L = R.num(200, 1000, 50), d = R.num(10, 40, 2), F = R.num(20, 400, 20);
      const I = Icirc(d / 1000), del = F * (L / 1000) ** 3 / (3 * MAT[m].E * 1e9 * I) * 1000;
      return {
        q: `A solid round ${MAT[m].name} bar, Ø${d} mm and ${L} mm long, sticks out from a wall with ${F} N on the end. How far does the tip deflect?`,
        answer: `**I** = πd⁴/64 = ${f(I)} m⁴\n**δ** = FL³/(3EI) = ${F} × ${f(L / 1000)}³ / (3 × ${MAT[m].E}×10⁹ × ${f(I)})\n= **${f(del)} mm**\n\nScaling: δ ∝ L³ and ∝ 1/d⁴. Doubling the length gives 8× the deflection; doubling the diameter gives 1/16.`,
        look_for: ['Right I for a circle', 'Knows the L³ and d⁴ scaling'],
        mistakes: ['Using πd⁴/32 (that is J, for torsion)', 'Forgetting the factor 3'],
        followup: 'How much stiffer is it if both ends are fixed and the load is in the middle of a 2L span?',
      };
    } });

  add({ key: 'ss-point', name: 'Simply supported beam, centre load', cat: 'mechanics', diff: 1,
    sketch: 'Draw the beam, the reactions, and the shear and moment diagrams.',
    gen(R) {
      const L = R.num(0.5, 3, 0.25), P = R.num(200, 5000, 100), m = R.pick(['steel', 'al']), b = R.num(20, 60, 10), h = R.num(30, 100, 10);
      const M = P * L / 4, I = Irect(b / 1000, h / 1000), s = M * (h / 2000) / I / 1e6, del = P * L ** 3 / (48 * MAT[m].E * 1e9 * I) * 1000;
      return {
        q: `A ${MAT[m].name} beam, ${b} × ${h} mm (h vertical), spans ${f(L)} m between simple supports with ${f(P)} N at mid-span. Max moment, max stress and mid-span deflection?`,
        answer: `Reactions ${f(P / 2)} N each.\n**M_max** = PL/4 = **${f(M)} N·m**\n**I** = bh³/12 = ${f(I)} m⁴ → **σ** = Mc/I = **${f(s)} MPa**\n**δ** = PL³/(48EI) = **${f(del)} mm**`,
        look_for: ['Reactions first', 'Standard results PL/4 and PL³/48EI'],
        mistakes: ['Using the cantilever formulas', 'Wrong axis for I'],
        followup: 'Where along the beam is the shear force largest?',
      };
    } });

  add({ key: 'ss-udl', name: 'Beam under its own weight', cat: 'mechanics', diff: 2,
    gen(R) {
      const m = R.pick(['steel', 'al']), L = R.num(1, 4, 0.5), D = R.num(20, 60, 5), t = R.pick([2, 3, 4, 5]);
      const d = D - 2 * t, A = PI * ((D / 1000) ** 2 - (d / 1000) ** 2) / 4, w = MAT[m].rho * A * 9.81;
      const I = Itube(D / 1000, d / 1000), M = w * L * L / 8, del = 5 * w * L ** 4 / (384 * MAT[m].E * 1e9 * I) * 1000;
      return {
        q: `A ${MAT[m].name} tube, OD ${D} mm, wall ${t} mm, spans ${f(L)} m between two simple supports. How much does it sag under its own weight?`,
        answer: `**Weight per length** w = ρ·A·g = ${MAT[m].rho} × ${f(A)} × 9.81 = **${f(w)} N/m**\n**I** = π(D⁴ − d⁴)/64 with d = ${d} mm → ${f(I)} m⁴\n**δ** = 5wL⁴/(384EI) = **${f(del)} mm**\nM_max = wL²/8 = ${f(M)} N·m\n\nTip: sag under self-weight scales with L⁴, so long spans need intermediate supports.`,
        look_for: ['Turns density into a load per length', 'Uses the uniform-load formula'],
        mistakes: ['Using PL³/48EI with the total weight (too big by 1.6×)'],
        followup: 'How would a third support at mid-span change the sag?',
      };
    } });

  add({ key: 'hollow-solid', name: 'Hollow vs solid (same mass)', cat: 'mechanics', diff: 2,
    sketch: 'Sketch both cross-sections side by side with the same area.',
    gen(R) {
      const d0 = R.num(10, 30, 2), k = R.pick([1.5, 2, 2.5, 3]);
      const D = k * d0, di = Math.sqrt(D * D - d0 * d0); // same area
      const ratio = Itube(D, di) / Icirc(d0), zr = (Itube(D, di) / (D / 2)) / (Icirc(d0) / (d0 / 2));
      return {
        q: `A solid round bar is Ø${d0} mm. You replace it with a tube of OD ${f(D)} mm with the same cross-sectional area (same mass per length). How much stiffer and stronger in bending is the tube?`,
        answer: `Same area → ID = √(OD² − d²) = √(${f(D)}² − ${d0}²) = **${f(di)} mm** (wall ${f((D - di) / 2)} mm).\n\n**Stiffness ∝ I:** I_tube / I_solid = (OD⁴ − ID⁴)/d⁴ = **${f(ratio)}×** stiffer.\n**Strength ∝ I/c (section modulus):** **${f(zr)}×** stronger.\n\nMaterial far from the neutral axis does most of the work, so moving it outward wins. Limit: walls too thin buckle locally (keep D/t below ~50 for metal tubes in bending).`,
        look_for: ['Keeps area constant', 'Separates stiffness (I) from strength (I/c)', 'Mentions local buckling'],
        mistakes: ['Comparing equal outer diameters instead of equal mass'],
        followup: 'Why are bicycle frames and drone arms tubes?',
      };
    } });

  add({ key: 'h-scale', name: 'Section scaling (b, h, L)', cat: 'mechanics', diff: 1,
    gen(R) {
      const what = R.pick(['h', 'b', 'L']), k = R.pick([1.5, 2, 3]);
      const stiff = what === 'h' ? k ** 3 : what === 'b' ? k : 1 / k ** 3;
      const stress = what === 'h' ? 1 / k ** 2 : what === 'b' ? 1 / k : k;
      const label = { h: 'height (depth in the load direction)', b: 'width', L: 'length' }[what];
      return {
        q: `A rectangular cantilever with a tip load: you multiply its ${label} by ${k}, keeping everything else the same. What happens to tip stiffness and peak stress?`,
        answer: `Stiffness k = 3EI/L³ with I = bh³/12. Stress σ = 6FL/(bh²).\n\n- **Stiffness × ${f(stiff)}**\n- **Peak stress × ${f(stress)}**\n\n${what === 'h' ? 'Depth is the most powerful lever: stiffness goes with h³, stress with 1/h².' : what === 'b' ? 'Width only helps linearly. Adding depth is far more efficient.' : 'Length hurts fast: stiffness falls with L³.'}`,
        look_for: ['Scaling without plugging numbers'],
        mistakes: ['Treating b and h the same'],
        followup: 'How would you get 2× the stiffness with the least added mass?',
      };
    } });

  add({ key: 'axial', name: 'Axial stress, strain, elongation', cat: 'mechanics', diff: 1,
    gen(R) {
      const m = R.pick(METALS), d = R.num(4, 20, 1), L = R.num(100, 2000, 100), F = R.num(1, 40, 1) * 1000;
      const A = PI * (d / 1000) ** 2 / 4, s = F / A / 1e6, e = s / (MAT[m].E * 1000), dl = e * L;
      return {
        q: `A Ø${d} mm ${MAT[m].name} rod, ${L} mm long, is pulled with ${f(F)} N. Find the stress, strain and elongation. Does it yield?`,
        answer: `**A** = πd²/4 = ${f(A * 1e6)} mm²\n**σ** = F/A = **${f(s)} MPa**\n**ε** = σ/E = ${f(s)} / ${MAT[m].E * 1000} = **${f(e)}** (${f(e * 100)}%)\n**ΔL** = εL = **${f(dl)} mm**\n\nYield ≈ ${MAT[m].sy} MPa → ${s < MAT[m].sy ? `elastic, factor of safety ${f(MAT[m].sy / s, 2)}` : '**it yields**: the elastic numbers above no longer hold'}.`,
        look_for: ['Clean units: N/mm² = MPa', 'Checks yield'],
        mistakes: ['Using the diameter as the radius', 'E in GPa vs MPa slip (1 GPa = 1000 MPa)'],
        followup: 'What would the elongation be in aluminium of the same size and load?',
      };
    } });

  add({ key: 'ss-curve', name: 'Reading a tensile test', cat: 'materials', diff: 2,
    gen(R) {
      const m = R.pick(METALS), d = R.pick([6, 8, 10, 12.5]), L0 = R.pick([25, 50]);
      const A = PI * d * d / 4, F1 = Math.round(A * MAT[m].sy * 0.5 / 100) * 100, dl = F1 / A / (MAT[m].E * 1000) * L0;
      const Fy = Math.round(A * MAT[m].sy / 100) * 100, Fu = Math.round(A * MAT[m].uts / 100) * 100;
      return {
        q: `Tensile test on a Ø${d} mm specimen, gauge length ${L0} mm. In the linear region, ${f(F1)} N gives ${f(dl, 3)} mm extension. The 0.2% offset yield is at ${f(Fy)} N and the peak load is ${f(Fu)} N. Find E, yield strength and UTS. What material is it likely to be?`,
        answer: `A = πd²/4 = ${f(A)} mm²\n**E** = (F/A)/(ΔL/L₀) = (${f(F1)}/${f(A)}) / (${f(dl, 3)}/${L0}) ≈ **${f(MAT[m].E)} GPa**\n**Yield** = ${f(Fy)}/${f(A)} ≈ **${f(Fy / A)} MPa**\n**UTS** = ${f(Fu)}/${f(A)} ≈ **${f(Fu / A)} MPa**\n\nE ≈ ${MAT[m].E} GPa points to **${MAT[m].name}**. Modulus identifies the base metal; strength depends on alloy and heat treatment.`,
        look_for: ['Engineering stress and strain', 'Uses E to identify the material'],
        mistakes: ['Using crosshead travel instead of gauge-length extension'],
        followup: 'Why does engineering stress fall after the UTS?',
      };
    } });

  add({ key: 'mat-recall', name: 'Material properties recall', cat: 'materials', diff: 1,
    gen(R) {
      const m = R.pick(Object.keys(MAT)), x = MAT[m];
      return {
        q: `From memory: roughly what are the Young's modulus, density, yield strength and thermal expansion of ${x.name}?`,
        answer: `- **E** ≈ ${x.E} GPa\n- **ρ** ≈ ${f(x.rho)} kg/m³\n- **Yield** ≈ ${x.sy} MPa (varies a lot with grade and temper)\n- **α** ≈ ${x.a} ×10⁻⁶ /°C\n- Specific stiffness E/ρ ≈ ${f(x.E * 1e3 / x.rho)} MPa/(kg/m³)\n\nAnchors worth memorising: steel 200 GPa / 7.85 g/cc, aluminium 70 GPa / 2.7 g/cc, titanium 110 GPa / 4.4 g/cc, plastics 2–3 GPa / ~1.1 g/cc.`,
        look_for: ['Right order of magnitude without looking it up'],
        mistakes: ['Thinking a stronger alloy is stiffer'],
        followup: 'Steel, aluminium and titanium have nearly the same E/ρ. What does that mean for a tension member?',
      };
    } });

  add({ key: 'tie-mass', name: 'Lightest tie for a stiffness', cat: 'materials', diff: 2,
    gen(R) {
      const L = R.num(0.5, 2, 0.25), k = R.num(5, 50, 5); // kN/mm
      const rows = STRUCT.map(m => { const A = k * 1e6 * L / (MAT[m].E * 1e9); return { m, A, mass: A * L * MAT[m].rho }; });
      const best = rows.slice().sort((a, b) => a.mass - b.mass)[0];
      return {
        q: `A ${f(L)} m tension tie must have an axial stiffness of ${k} kN/mm. What mass does it need in steel, aluminium and titanium? Which is lightest?`,
        answer: `k = EA/L → A = kL/E, and mass = ρAL = k·L²·(ρ/E).\n\n${rows.map(r => `- **${MAT[r.m].name}:** A = ${f(r.A * 1e6)} mm², mass ≈ **${f(r.mass)} kg**`).join('\n')}\n\nLightest: **${MAT[best.m].name}**, but they're within a few percent, since E/ρ is almost identical for these metals. For tension stiffness, pick on cost and other needs. Carbon fibre (E/ρ about 2–3× higher along the fibres) is what actually wins.`,
        look_for: ['Derives mass ∝ ρ/E', 'Notices the metals tie'],
        mistakes: ['Picking titanium because it is "lighter and stronger"'],
        followup: 'Would the answer change for a beam in bending? (Yes: the index becomes E^½/ρ, which favours aluminium.)',
      };
    } });

  add({ key: 'thermal-stress', name: 'Thermal stress in a constrained bar', cat: 'mechanics', diff: 1,
    gen(R) {
      const m = R.pick(METALS), dT = R.num(20, 120, 10), L = R.num(200, 2000, 100);
      const s = MAT[m].E * 1e3 * MAT[m].a * 1e-6 * dT, free = MAT[m].a * 1e-6 * dT * L;
      return {
        q: `A ${L} mm ${MAT[m].name} bar is fixed between two rigid walls, then heated by ${dT} °C. What stress develops? How much would it have grown if free?`,
        answer: `Free growth: ΔL = α·ΔT·L = ${MAT[m].a}×10⁻⁶ × ${dT} × ${L} = **${f(free)} mm**\nBlocked → **σ = E·α·ΔT** = ${MAT[m].E}×10³ × ${MAT[m].a}×10⁻⁶ × ${dT} = **${f(s)} MPa** (compression)\n\nCompare yield ≈ ${MAT[m].sy} MPa: ${s > MAT[m].sy ? '**it yields**.' : `${f(s / MAT[m].sy * 100, 2)}% of yield.`} Stress doesn't depend on length. Slender bars may buckle first.`,
        look_for: ['Stress independent of length', 'Compression sign'],
        mistakes: ['Multiplying by length in the stress'],
        followup: 'What if the walls themselves are aluminium and the bar is steel?',
      };
    } });

  add({ key: 'fit-temp', name: 'Fits and thermal expansion', cat: 'gdt', diff: 2,
    gen(R) {
      const D = R.pick([30, 40, 47, 52, 62, 72, 80]), dT = R.num(40, 120, 10), i = R.pick([10, 15, 20, 25]);
      const grow = (23 - 12) * 1e-6 * dT * D * 1000; // µm
      const left = i - grow;
      return {
        q: `A steel bearing (OD ${D} mm) is pressed into an aluminium housing with ${i} µm of interference at 20 °C. The housing heats up by ${dT} °C. How much interference is left?`,
        answer: `Both grow, aluminium faster: Δ = (α_Al − α_steel)·ΔT·D = (23 − 12)×10⁻⁶ × ${dT} × ${D} mm = **${f(grow)} µm** lost.\n\nRemaining: ${i} − ${f(grow)} = **${f(left)} µm**${left <= 0 ? ' → **the fit goes loose**: the outer ring can creep and spin.' : '.'}\n\nThis is why aluminium housings use larger interference, steel liners, or anti-creep features.`,
        look_for: ['Uses the CTE difference', 'Draws the design conclusion'],
        mistakes: ['Using only aluminium expansion'],
        followup: 'What does more interference do at −40 °C?',
      };
    } });

  add({ key: 'torsion', name: 'Shaft torsion', cat: 'mechanics', diff: 1,
    sketch: 'Sketch the shaft with the applied torque and the shear stress distribution across the section.',
    gen(R) {
      const m = R.pick(['steel', 'al']), d = R.num(10, 50, 2), T = R.num(20, 800, 20), L = R.num(200, 1000, 100);
      const J = Jcirc(d / 1000), tau = T * (d / 2000) / J / 1e6, th = T * (L / 1000) / (MAT[m].G * 1e9 * J) * 180 / PI;
      return {
        q: `A solid Ø${d} mm ${MAT[m].name} shaft, ${L} mm long, carries ${T} N·m of torque. Max shear stress and angle of twist?`,
        answer: `**J** = πd⁴/32 = ${f(J)} m⁴\n**τ_max** = T·r/J = 16T/(πd³) = **${f(tau)} MPa** (at the surface)\n**θ** = TL/(GJ) = **${f(th)}°** (G ≈ ${MAT[m].G} GPa)\n\nShear yield ≈ 0.58 × ${MAT[m].sy} ≈ ${f(0.58 * MAT[m].sy)} MPa (von Mises) → factor of safety ≈ ${f(0.58 * MAT[m].sy / tau, 2)}.`,
        look_for: ['J not I', 'Twist in degrees with G'],
        mistakes: ['Using E instead of G', 'Comparing shear stress directly to tensile yield'],
        followup: 'How much torque capacity do you keep if you bore it out to a tube with ID = d/2? (~94%.)',
      };
    } });

  add({ key: 'power-torque', name: 'Power, torque and speed', cat: 'robotics', diff: 1,
    gen(R) {
      const P = R.pick([0.1, 0.25, 0.5, 1, 2, 5, 10, 50, 150]), n = R.pick([60, 100, 300, 1000, 3000, 6000, 12000]);
      const w = n * 2 * PI / 60, T = P * 1000 / w;
      return {
        q: `A motor delivers ${f(P)} kW at ${f(n)} rpm. What torque is that?`,
        answer: `ω = rpm × 2π/60 = ${f(n)} × 0.1047 = **${f(w)} rad/s**\n**T** = P/ω = ${f(P * 1000)} / ${f(w)} = **${f(T)} N·m**\n\nShortcut: T [N·m] ≈ 9549 × P[kW] / rpm.`,
        look_for: ['Converts rpm to rad/s'],
        mistakes: ['Forgetting the 2π/60'],
        followup: 'Through a 10:1 gearbox at 95% efficiency, what are the output torque and speed?',
      };
    } });

  add({ key: 'euler', name: 'Euler buckling', cat: 'mechanics', diff: 2,
    gen(R) {
      const m = R.pick(['steel', 'al']), L = R.num(0.5, 3, 0.25), d = R.num(10, 40, 2), end = R.pick(['pinned–pinned', 'fixed–free', 'fixed–fixed']);
      const K = { 'pinned–pinned': 1, 'fixed–free': 2, 'fixed–fixed': 0.5 }[end];
      const I = Icirc(d / 1000), P = PI * PI * MAT[m].E * 1e9 * I / (K * L) ** 2, A = PI * (d / 1000) ** 2 / 4, sy = A * MAT[m].sy * 1e6;
      return {
        q: `A solid Ø${d} mm ${MAT[m].name} strut, ${f(L)} m long, ${end}. What compressive load buckles it? Does it buckle or yield first?`,
        answer: `K = ${K} (${end}) → effective length ${f(K * L)} m\nI = πd⁴/64 = ${f(I)} m⁴\n**P_cr** = π²EI/(KL)² = **${f(P / 1000)} kN**\nYield load = A·σ_y = **${f(sy / 1000)} kN**\n\n${P < sy ? '**Buckling governs** (slender strut). A stronger alloy won\'t help; more I (a tube) or a shorter span will.' : '**Yielding governs** (stocky strut). Check Johnson\'s formula in this intermediate range.'}`,
        look_for: ['Right K for the end condition', 'Compares buckling with yielding'],
        mistakes: ['Using strength in the buckling formula'],
        followup: 'What buckling load would a tube of the same mass give?',
      };
    } });

  add({ key: 'hoop', name: 'Pressure vessel hoop stress', cat: 'mechanics', diff: 1,
    gen(R) {
      const p = R.num(0.5, 20, 0.5), D = R.num(50, 600, 50), t = R.pick([1, 1.5, 2, 3, 4, 6, 8]), m = R.pick(['steel', 'al', 'ss']);
      const h = p * (D / 2) / t, a = h / 2;
      return {
        q: `A thin-walled ${MAT[m].name} cylinder, Ø${D} mm, wall ${t} mm, holds ${f(p)} MPa (${f(p * 10)} bar) internal pressure. Hoop and axial stress?`,
        answer: `r/t = ${f(D / 2 / t)} ${D / 2 / t > 10 ? '(>10, thin-wall OK)' : '(<10: thin-wall is approximate, use Lamé)'}\n**σ_hoop** = pr/t = ${f(p)} × ${D / 2} / ${t} = **${f(h)} MPa**\n**σ_axial** = pr/(2t) = **${f(a)} MPa**\nYield ≈ ${MAT[m].sy} MPa → factor of safety ≈ ${f(MAT[m].sy / h, 2)} on hoop stress.`,
        look_for: ['Radius, not diameter', 'Hoop is 2× axial'],
        mistakes: ['Using D in place of r'],
        followup: 'Why do overpressured pipes split lengthwise?',
      };
    } });

  add({ key: 'springs', name: 'Springs in series and parallel', cat: 'mechanisms', diff: 1,
    gen(R) {
      const k1 = R.num(5, 50, 5), k2 = R.num(5, 50, 5), F = R.num(20, 200, 10), arr = R.pick(['series', 'parallel']);
      const k = arr === 'series' ? 1 / (1 / k1 + 1 / k2) : k1 + k2;
      return {
        q: `Two springs, ${k1} N/mm and ${k2} N/mm, are connected in ${arr}. What's the combined rate, and how far does ${F} N compress the pair?`,
        answer: `${arr === 'series' ? `Series: 1/k = 1/${k1} + 1/${k2} → **k = ${f(k)} N/mm** (softer than either)` : `Parallel: k = ${k1} + ${k2} = **${f(k)} N/mm**`}\nδ = F/k = ${F}/${f(k)} = **${f(F / k)} mm**\n\nMemory aid: springs combine the opposite way to resistors.`,
        look_for: ['Right combination rule'],
        mistakes: ['Adding rates for series springs'],
        followup: 'A bolted joint is a bolt spring and a clamped-member spring. Series or parallel once preloaded?',
      };
    } });

  add({ key: 'gear-train', name: 'Gear train torque, speed and inertia', cat: 'mechanisms', diff: 2,
    sketch: 'Draw the two-stage gear train with tooth counts.',
    gen(R) {
      const z1 = R.pick([12, 14, 15, 16, 18, 20]), z2 = R.pick([40, 45, 48, 50, 60, 72]), z3 = R.pick([12, 15, 18, 20]), z4 = R.pick([36, 40, 45, 54, 60]);
      const N = (z2 / z1) * (z4 / z3), Tin = R.num(0.2, 5, 0.1), n = R.pick([1500, 3000, 6000]), eta = 0.95 * 0.95, J = R.num(0.05, 2, 0.05);
      return {
        q: `Two spur stages: ${z1}T drives ${z2}T, then ${z3}T drives ${z4}T. The motor gives ${f(Tin)} N·m at ${n} rpm, 95% efficiency per stage. Output torque and speed? A ${f(J)} kg·m² load on the output looks like what inertia at the motor?`,
        answer: `**Ratio** N = (${z2}/${z1}) × (${z4}/${z3}) = **${f(N)}:1**\n**Speed out** = ${n}/${f(N)} = **${f(n / N)} rpm**\n**Torque out** = ${f(Tin)} × ${f(N)} × 0.95² = **${f(Tin * N * eta)} N·m**\n**Reflected inertia** = J/N² = ${f(J)}/${f(N * N)} = **${f(J / N / N)} kg·m²**`,
        look_for: ['Multiplies stage ratios', 'Efficiency per stage', 'N² for inertia'],
        mistakes: ['Dividing inertia by N, not N²'],
        followup: 'Why might a robot designer prefer a lower ratio?',
      };
    } });

  add({ key: 'bearing-l10', name: 'Bearing L10 life', cat: 'mechanisms', diff: 2,
    gen(R) {
      const type = R.pick(['ball', 'roller']), C = R.num(10, 80, 5), P = R.num(1, 12, 0.5), n = R.pick([500, 1000, 1500, 3000, 6000]);
      const p = type === 'ball' ? 3 : 10 / 3, L = (C / P) ** p, h = L * 1e6 / (n * 60);
      return {
        q: `A ${type} bearing has C = ${C} kN and sees P = ${f(P)} kN at ${n} rpm. What's its L10 life in hours? What if the load doubles?`,
        answer: `L10 = (C/P)^p million revs, p = ${type === 'ball' ? '3 (ball)' : '10/3 (roller)'}\n(${C}/${f(P)})^${type === 'ball' ? '3' : '3.33'} = **${f(L)} million revs**\nHours = L10 × 10⁶ / (rpm × 60) = **${f(h)} h**\n\nDouble the load → life ÷ ${type === 'ball' ? 8 : f(2 ** (10 / 3))} → **${f(h / 2 ** p)} h**. 90% of bearings reach L10.`,
        look_for: ['Exponent by bearing type', 'Converts to hours'],
        mistakes: ['Forgetting L10 is in millions of revolutions'],
        followup: 'What shortens real bearing life below L10?',
      };
    } });

  add({ key: 'lead-screw', name: 'Screw drive torque', cat: 'mechanisms', diff: 2,
    gen(R) {
      const F = R.num(200, 5000, 100), l = R.pick([2, 4, 5, 8, 10]), type = R.pick(['ball screw', 'lead screw']);
      const eta = type === 'ball screw' ? 0.9 : 0.35, T = F * l / 1000 / (2 * PI * eta);
      return {
        q: `A ${type} with a ${l} mm lead must push ${f(F)} N. What torque does it need? Will it back-drive?`,
        answer: `Energy balance: T·2π·η = F·l\n**T** = F·l / (2π·η) = ${f(F)} × ${l / 1000} / (2π × ${eta}) = **${f(T)} N·m** (η ≈ ${eta} for a ${type})\n\n${type === 'ball screw' ? '**Back-drives** easily (η ≈ 0.9). A vertical axis needs a brake.' : 'η < 0.5, so it is likely **self-locking** (won\'t back-drive), but vibration can still creep it.'}`,
        look_for: ['Energy method with efficiency'],
        mistakes: ['Forgetting η', 'Lead in mm vs m'],
        followup: 'How fast must the screw turn to move the load at 50 mm/s?',
      };
    } });

  add({ key: 'nat-freq', name: 'Natural frequency', cat: 'mechanics', diff: 2,
    gen(R) {
      const m = R.num(0.2, 10, 0.1), L = R.num(50, 300, 25), b = R.num(20, 50, 5), t = R.pick([3, 4, 5, 6, 8, 10]), mat = R.pick(['steel', 'al']);
      const I = Irect(b / 1000, t / 1000), k = 3 * MAT[mat].E * 1e9 * I / (L / 1000) ** 3, fn = Math.sqrt(k / m) / (2 * PI);
      return {
        q: `A ${f(m)} kg sensor sits on the end of a ${mat === 'steel' ? 'steel' : 'aluminium'} cantilever bracket: ${L} mm long, ${b} mm wide, ${t} mm thick (bending through the thickness). Estimate its natural frequency. Ignore the bracket's own mass.`,
        answer: `**k** = 3EI/L³ with I = bt³/12 = ${f(I)} m⁴ → **k = ${f(k / 1000)} kN/m**\n**f_n** = (1/2π)√(k/m) = (1/2π)√(${f(k)}/${f(m)}) = **${f(fn)} Hz**\n\n${fn < 30 ? 'Low: likely excited by vehicle or road inputs. Stiffen or shorten it.' : fn < 100 ? 'Moderate: check against motor and drivetrain excitation.' : 'High: usually clear of vehicle excitation.'} f_n ∝ √(k/m), so doubling stiffness only raises it ~41%.`,
        look_for: ['Stiffness from beam theory', 'Hz vs rad/s'],
        mistakes: ['Forgetting the 2π'],
        followup: 'Which raises f_n more: doubling thickness or halving length?',
      };
    } });

  add({ key: 'stackup', name: '1D tolerance stack-up', cat: 'gdt', diff: 2,
    sketch: 'Draw the loop diagram with arrows for each dimension and the gap.',
    gen(R) {
      const n = R.pick([2, 3, 4]), parts = [];
      for (let i = 0; i < n; i++) parts.push({ d: R.num(5, 40, 0.5), t: R.pick([0.02, 0.05, 0.1, 0.15]) });
      const sum = parts.reduce((a, p) => a + p.d, 0), gap0 = R.pick([0.2, 0.3, 0.4, 0.5]), H = Math.round((sum + gap0) * 100) / 100, tH = R.pick([0.05, 0.1, 0.2]);
      const nom = H - sum, wc = tH + parts.reduce((a, p) => a + p.t, 0), rss = Math.sqrt(tH * tH + parts.reduce((a, p) => a + p.t * p.t, 0));
      return {
        q: `A housing pocket is ${f(H, 4)} ± ${tH} mm. Inside sit ${n} parts: ${parts.map(p => `${p.d} ± ${p.t}`).join(', ')} mm. What is the gap, worst-case and RSS? Can it ever interfere?`,
        answer: `**Nominal gap** = ${f(H, 4)} − ${f(sum, 4)} = **${f(nom, 3)} mm**\n**Worst-case** ± = ${tH} + ${parts.map(p => p.t).join(' + ')} = ±${f(wc)} → gap **${f(nom - wc, 3)} to ${f(nom + wc, 3)} mm**\n**RSS** ± = √(${[tH, ...parts.map(p => p.t)].map(x => x + '²').join(' + ')}) = ±${f(rss)} → **${f(nom - rss, 3)} to ${f(nom + rss, 3)} mm**\n\n${nom - wc < 0 ? (nom - rss < 0 ? '**Interference even by RSS**: redesign.' : '**Worst-case interferes, RSS passes.** Decide by volume and consequence, or add float or a chamfer to absorb it.') : 'Always clears, even worst-case.'}`,
        look_for: ['Loop with correct signs', 'Both methods', 'A decision'],
        mistakes: ['Summing squares wrong', 'Forgetting the housing tolerance'],
        followup: 'Which single tolerance would you tighten first, and why?',
      };
    } });

  add({ key: 'bolt-torque', name: 'Bolt torque and preload', cat: 'mechanics', diff: 2,
    gen(R) {
      const sz = R.pick([{ m: 'M5', d: 5, As: 14.2 }, { m: 'M6', d: 6, As: 20.1 }, { m: 'M8', d: 8, As: 36.6 }, { m: 'M10', d: 10, As: 58 }, { m: 'M12', d: 12, As: 84.3 }]);
      const g = R.pick([{ c: '8.8', sp: 600 }, { c: '10.9', sp: 830 }, { c: '12.9', sp: 970 }]);
      const Fi = 0.75 * sz.As * g.sp, T = 0.2 * Fi * sz.d / 1000;
      return {
        q: `What preload and tightening torque would you target for an ${sz.m} class ${g.c} bolt (stress area ${sz.As} mm²) in a reusable joint?`,
        answer: `Proof strength ≈ ${g.sp} MPa → proof load = ${sz.As} × ${g.sp} = ${f(sz.As * g.sp)} N\n**Preload** ≈ 75% of proof = **${f(Fi / 1000)} kN**\n**Torque** T = K·F·d with K ≈ 0.2 (dry steel) = 0.2 × ${f(Fi)} × ${sz.d / 1000} = **${f(T)} N·m**\n\nFriction scatter makes torque-only preload ±25% or worse. Lubricated threads (K ≈ 0.15) reach the same preload at less torque. Over-torquing them yields the bolt.`,
        look_for: ['Preload from proof load', 'T = KFd with friction caveat'],
        mistakes: ['Using the nominal diameter area instead of stress area'],
        followup: 'How would you get tighter preload control? (Torque-angle, stretch measurement.)',
      };
    } });

  add({ key: 'von-mises', name: 'Combined stress and von Mises', cat: 'mechanics', diff: 2,
    gen(R) {
      const s = R.num(20, 300, 10), t = R.num(10, 150, 10), m = R.pick(METALS);
      const vm = Math.sqrt(s * s + 3 * t * t), tr = Math.sqrt(s * s + 4 * t * t);
      return {
        q: `A point on a ${MAT[m].name} shaft surface sees σ = ${s} MPa bending and τ = ${t} MPa torsion. Von Mises stress, Tresca equivalent, and factor of safety on yield?`,
        answer: `**von Mises** = √(σ² + 3τ²) = √(${s}² + 3×${t}²) = **${f(vm)} MPa**\n**Tresca** = √(σ² + 4τ²) = **${f(tr)} MPa** (more conservative)\nYield ≈ ${MAT[m].sy} MPa → factor of safety ≈ **${f(MAT[m].sy / vm, 2)}** (von Mises)`,
        look_for: ['Combined criterion, not adding σ and τ'],
        mistakes: ['σ + τ', 'Forgetting the factor 3'],
        followup: 'If the shaft rotates, why might fatigue govern instead?',
      };
    } });

  add({ key: 'mohr', name: "Mohr's circle", cat: 'mechanics', diff: 2,
    sketch: "Draw Mohr's circle for these stresses.",
    gen(R) {
      const sx = R.num(-60, 150, 10), sy = R.num(-60, 100, 10), txy = R.num(-80, 80, 10);
      const c = (sx + sy) / 2, r = Math.sqrt(((sx - sy) / 2) ** 2 + txy ** 2), th = 0.5 * Math.atan2(2 * txy, sx - sy) * 180 / PI;
      return {
        q: `Plane stress: σx = ${sx} MPa, σy = ${sy} MPa, τxy = ${txy} MPa. Principal stresses, max in-plane shear and principal angle?`,
        answer: `Centre C = (σx + σy)/2 = **${f(c)} MPa**\nRadius R = √(((σx − σy)/2)² + τ²) = **${f(r)} MPa**\n**σ₁** = ${f(c + r)} MPa, **σ₂** = ${f(c - r)} MPa\n**τ_max (in-plane)** = R = ${f(r)} MPa\n**θp** = ½·atan2(2τ, σx − σy) = ${f(th)}°`,
        look_for: ['Centre and radius quickly'],
        mistakes: ['Forgetting angles on the circle are doubled'],
        followup: 'What is the absolute max shear if σ₃ = 0?',
      };
    } });

  add({ key: 'units', name: 'US ↔ SI conversions', cat: 'estimation', diff: 1,
    gen(R) {
      const kind = R.pick(['ksi', 'psi', 'inlb', 'ftlb', 'lbf', 'in']);
      const v = { ksi: R.num(10, 120, 5), psi: R.num(10, 3000, 10), inlb: R.num(5, 500, 5), ftlb: R.num(5, 300, 5), lbf: R.num(1, 2000, 1), in: R.num(0.1, 40, 0.05) }[kind];
      const C = { ksi: [6.895, 'MPa', 'ksi'], psi: [0.006895, 'MPa', 'psi'], inlb: [0.113, 'N·m', 'in·lbf'], ftlb: [1.356, 'N·m', 'ft·lbf'], lbf: [4.448, 'N', 'lbf'], in: [25.4, 'mm', 'in'] }[kind];
      return {
        q: `Quick: convert ${f(v)} ${C[2]} to ${C[1]}.`,
        answer: `${f(v)} ${C[2]} × ${C[0]} = **${f(v * C[0])} ${C[1]}**\n\nAnchors: 1 ksi ≈ 6.9 MPa · 1 psi ≈ 6.9 kPa · 1 lbf ≈ 4.45 N · 1 in·lbf ≈ 0.113 N·m · 1 ft·lbf ≈ 1.36 N·m · 1 in = 25.4 mm · 1 MPa ≈ 145 psi.`,
        look_for: ['Fast and right to 2 significant figures'],
        mistakes: ['Confusing in·lbf and ft·lbf (12×)'],
        followup: 'Aluminium 6061-T6 yield is ~40 ksi. What is that in MPa?',
      };
    } });

  add({ key: 'incline', name: 'Block on a slope with friction', cat: 'mechanics', diff: 1,
    sketch: 'Draw the FBD: weight, normal force, friction, and the push force.',
    gen(R) {
      const m = R.num(5, 200, 5), th = R.num(5, 40, 5), mu = R.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);
      const W = m * 9.81, rad = th * PI / 180, slides = Math.tan(rad) > mu, up = W * (Math.sin(rad) + mu * Math.cos(rad));
      return {
        q: `A ${m} kg box sits on a ${th}° slope with μ = ${mu}. Does it slide on its own? What force parallel to the slope pushes it up at constant speed?`,
        answer: `Slides if tan θ > μ: tan ${th}° = ${f(Math.tan(rad))} ${slides ? '>' : '<'} ${mu} → **${slides ? 'it slides' : 'it stays put'}**.\n**Push up** = W(sin θ + μ cos θ) = ${f(W)} × (${f(Math.sin(rad))} + ${mu} × ${f(Math.cos(rad))}) = **${f(up)} N**`,
        look_for: ['Clean FBD', 'tan θ vs μ test'],
        mistakes: ['Friction direction wrong', 'Using sin for the normal force'],
        followup: 'What angle makes it start to slide?',
      };
    } });

  add({ key: 'heat-up', name: 'Heating time (Q = mcΔT)', cat: 'estimation', diff: 1,
    gen(R) {
      const mat = R.pick([{ n: 'aluminium', c: 900 }, { n: 'steel', c: 470 }, { n: 'water', c: 4186 }, { n: 'gear oil', c: 2000 }]);
      const m = R.num(0.5, 30, 0.5), dT = R.num(10, 80, 5), P = R.pick([50, 100, 250, 500, 1000, 2000]);
      const Q = m * mat.c * dT;
      return {
        q: `How long does ${P} W take to heat ${f(m)} kg of ${mat.n} by ${dT} °C, ignoring losses?`,
        answer: `Q = m·c·ΔT = ${f(m)} × ${mat.c} × ${dT} = **${f(Q / 1000)} kJ**\nt = Q/P = **${f(Q / P)} s** (${f(Q / P / 60)} min)\n\nReal parts lose heat while warming, so it takes longer. Specific heats worth memorising: water 4.19, oil ~2, aluminium 0.9, steel 0.47 kJ/kg·K.`,
        look_for: ['Energy then time'],
        mistakes: ['kJ vs J slips'],
        followup: 'Why does aluminium heat up faster than water of the same mass?',
      };
    } });

  add({ key: 'conduction', name: 'Conduction through a wall', cat: 'mechanics', diff: 2,
    gen(R) {
      const mat = R.pick([{ n: 'aluminium', k: 167 }, { n: 'steel', k: 50 }, { n: 'ABS plastic', k: 0.17 }, { n: 'polycarbonate', k: 0.2 }]);
      const t = R.pick([1, 2, 3, 5]), A = R.num(20, 400, 20), P = R.pick([1, 2, 5, 10, 20]);
      const Rth = (t / 1000) / (mat.k * A / 1e4), dT = P * Rth;
      return {
        q: `${P} W must pass through a ${t} mm thick ${mat.n} wall over ${A} cm². What temperature drop does the wall itself cause?`,
        answer: `R = t/(kA) = ${t / 1000} / (${mat.k} × ${f(A / 1e4)}) = **${f(Rth)} K/W**\nΔT = P·R = **${f(dT)} °C**\n\n${mat.k < 1 ? 'Plastic walls insulate: real designs add a metal spreader or thermal pad path.' : 'Metal walls conduct easily: the bottleneck is convection from the outside surface.'}`,
        look_for: ['Thermal resistance in series thinking'],
        mistakes: ['cm² to m² conversion'],
        followup: 'What dominates if the outside sees natural convection with h ≈ 10 W/m²K?',
      };
    } });

  add({ key: 'hydro', name: 'Hydrostatic pressure (IP67 depth)', cat: 'robotics', diff: 1,
    gen(R) {
      const d = R.pick([0.15, 0.5, 1, 2, 5, 10]), A = R.num(50, 600, 50);
      const p = 1000 * 9.81 * d, F = p * A / 1e4;
      return {
        q: `An enclosure lid of ${A} cm² sits ${d} m under water (think IP67/IP68 immersion). What pressure and total force act on the lid?`,
        answer: `p = ρgh = 1000 × 9.81 × ${d} = **${f(p / 1000)} kPa** (${f(p / 1e5)} bar)\nF = p·A = **${f(F)} N**\n\nSmall pressures but a large force on a big lid: the gasket and lid stiffness must hold without the lid bowing between bolts.`,
        look_for: ['ρgh and area'],
        mistakes: ['cm² to m²'],
        followup: 'What does the pressure difference become if the sealed box was hot (60 °C) and is dunked in 15 °C water?',
      };
    } });

  add({ key: 'snap-strain', name: 'Snap-fit strain', cat: 'consumer', diff: 2,
    sketch: 'Sketch the cantilever hook with L, t and the undercut y.',
    gen(R) {
      const L = R.num(4, 15, 0.5), t = R.num(0.8, 2.5, 0.1), y = R.num(0.3, 1.5, 0.1);
      const mat = R.pick([{ n: 'PC', e: 4 }, { n: 'PC/ABS', e: 2.5 }, { n: 'ABS', e: 2.5 }, { n: 'PA66-GF30', e: 1.5 }]);
      const eps = 1.5 * y * t / (L * L) * 100;
      return {
        q: `A constant-section cantilever snap in ${mat.n} has L = ${f(L)} mm, t = ${f(t)} mm, and deflects y = ${f(y)} mm over the undercut. Peak strain? Will it survive one-time assembly?`,
        answer: `**ε = 1.5·y·t / L²** = 1.5 × ${f(y)} × ${f(t)} / ${f(L)}² = **${f(eps)}%**\nAllowable for one-time assembly in ${mat.n} ≈ ${mat.e}%.\n\n${eps > mat.e ? `**Too high.** Lengthen the beam (strain ∝ 1/L²), thin it, taper it, or reduce the undercut.` : `**OK**, margin ${f(mat.e / eps, 2)}×.`}`,
        look_for: ['Strain-based check', 'Knows the levers (L² is the big one)'],
        mistakes: ['Checking stress against yield'],
        followup: 'What does a tapered beam do to the strain?',
      };
    } });

  add({ key: 'fos', name: 'Required section for a factor of safety', cat: 'mechanics', diff: 2,
    gen(R) {
      const F = R.num(1, 50, 1) * 1000, m = R.pick(METALS), n = R.pick([1.5, 2, 2.5, 3, 4]);
      const A = F * n / MAT[m].sy, d = Math.sqrt(4 * A / PI);
      return {
        q: `A ${MAT[m].name} tension rod carries ${f(F)} N. What minimum diameter gives a factor of safety of ${n} on yield?`,
        answer: `Allowable = σ_y / n = ${MAT[m].sy}/${n} = **${f(MAT[m].sy / n)} MPa**\nA = F / allowable = **${f(A)} mm²**\nd = √(4A/π) = **${f(d)} mm** → pick the next standard size up.\n\nIf it is a threaded rod, size the **thread stress area**, which is ~20–25% smaller than the nominal area.`,
        look_for: ['Allowable stress first', 'Rounds up to a standard size'],
        mistakes: ['Applying the factor the wrong way'],
        followup: 'What would change if the load were cyclic?',
      };
    } });

  add({ key: 'wheel-motor', name: 'Wheel torque for a robot', cat: 'robotics', diff: 2,
    sketch: 'Draw the robot on the slope with weight, normal force, rolling resistance and traction.',
    gen(R) {
      const m = R.num(20, 800, 10), g = R.pick([0, 5, 10, 15, 20]), crr = R.pick([0.02, 0.05, 0.1, 0.15]), r = R.num(0.05, 0.3, 0.025), n = R.pick([2, 4]), v = R.num(0.5, 3, 0.25);
      const th = Math.atan(g / 100), F = m * 9.81 * (Math.sin(th) + crr * Math.cos(th));
      return {
        q: `A ${m} kg ${n}-wheel robot climbs a ${g}% grade at ${f(v)} m/s, rolling resistance C_rr = ${crr}, wheel radius ${f(r * 1000)} mm. Torque and power per wheel?`,
        answer: `θ = atan(${g}/100) = ${f(th * 180 / PI)}°\nF = mg(sin θ + C_rr cos θ) = **${f(F)} N** total\nPer wheel: ${f(F / n)} N → **T = ${f(F / n * r)} N·m**\nWheel speed = v/r = ${f(v / r)} rad/s (${f(v / r * 60 / (2 * PI))} rpm)\n**Power per wheel** = ${f(F / n * v)} W (before drivetrain losses)\n\nAdd margin for acceleration and bumps, and check traction: μ ≈ 0.5 on dirt gives ${f(m * 9.81 * 0.5)} N available.`,
        look_for: ['FBD and C_rr', 'Per-wheel split', 'Traction check'],
        mistakes: ['Grade % used as degrees'],
        followup: 'What gear ratio would a 3,000 rpm motor need?',
      };
    } });


  // ---------- Duels: two setups, change the setup (not just the numbers) ----------
  // Each duel returns choices + correct so the app can ask "A, B or about the same?" before the reveal.
  const SECTIONS = {
    sq:    { name: '20 × 20 mm solid square bar',      I: Irect(20, 20), c: 10, A: 400 },
    rod:   { name: 'Ø22 mm solid round bar',           I: Icirc(22), c: 11, A: PI * 22 ** 2 / 4 },
    sqt:   { name: '25 × 25 × 2 mm square tube',       I: Irect(25, 25) - Irect(21, 21), c: 12.5, A: 625 - 441 },
    rt:    { name: 'Ø25 × 2 mm round tube',            I: Itube(25, 21), c: 12.5, A: PI * (625 - 441) / 4 },
    edge:  { name: '10 × 40 mm flat bar on edge',      I: Irect(10, 40), c: 20, A: 400 },
    flat:  { name: '10 × 40 mm flat bar laid flat',    I: Irect(40, 10), c: 5, A: 400 },
  };
  const SUPPORTS = {
    cant: { name: 'cantilever', P: { d: 1 / 3, m: 1, where: 'at the tip' }, W: { d: 1 / 8, m: 1 / 2, where: 'spread evenly' } },
    ss:   { name: 'simply supported beam', P: { d: 1 / 48, m: 1 / 4, where: 'at mid-span' }, W: { d: 5 / 384, m: 1 / 8, where: 'spread evenly' } },
    ff:   { name: 'beam with both ends fixed', P: { d: 1 / 192, m: 1 / 8, where: 'at mid-span' }, W: { d: 1 / 384, m: 1 / 12, where: 'spread evenly' } },
  };
  const ratioWord = r => r > 1.15 ? 'B' : r < 1 / 1.15 ? 'A' : 'same';
  const times = r => r >= 1 ? `${f(r, 2)}×` : `1/${f(1 / r, 2)}×`;
  function verdict(r, more) {
    const w = ratioWord(r);
    if (w === 'same') return { idx: 2, text: `**About the same** (B/A ≈ ${f(r, 2)}).` };
    const big = w === 'B' ? r : 1 / r;
    return { idx: w === 'A' ? 0 : 1, text: `**${w} ${more}, about ${f(big, 2)}× as much.**` };
  }
  function pickDiff(R, keys, n) {
    const ks = keys.slice(); const out = [];
    while (out.length < n && ks.length) out.push(ks.splice(Math.floor(R.rand() * ks.length), 1)[0]);
    return out;
  }
  function other(R, arr, cur) { const o = arr.filter(x => x !== cur); return R.pick(o); }

  add({ key: 'duel-beam', name: 'Beam duel', cat: 'mechanics', diff: 1,
    sketch: 'Sketch both beams side by side with supports and load before you decide.',
    gen(R) {
      const ask = R.pick(['defl', 'defl', 'stress']);
      const A = { m: R.pick(['steel', 'al', 'ti']), s: R.pick(Object.keys(SECTIONS)), sup: R.pick(['cant', 'ss', 'ff']), ld: R.pick(['P', 'P', 'W']), L: R.pick([300, 400, 500, 600]) };
      const B = { ...A };
      const changes = pickDiff(R, ['m', 's', 'sup', 'ld', 'L'], R.pick([1, 1, 2]));
      for (const k of changes) {
        if (k === 'm') B.m = other(R, ['steel', 'al', 'ti', 'pc'], A.m);
        if (k === 's') B.s = other(R, Object.keys(SECTIONS), A.s);
        if (k === 'sup') B.sup = other(R, ['cant', 'ss', 'ff'], A.sup);
        if (k === 'ld') B.ld = A.ld === 'P' ? 'W' : 'P';
        if (k === 'L') B.L = A.L * R.pick([0.5, 1.5, 2]);
      }
      const F = R.pick([200, 300, 500]);
      const desc = X => `${X.L} mm ${MAT[X.m].name} ${SUPPORTS[X.sup].name}, ${SECTIONS[X.s].name}, ${F} N ${X.ld === 'P' ? 'point load ' + SUPPORTS[X.sup].P.where : 'total load ' + SUPPORTS[X.sup].W.where}`;
      const coefD = X => SUPPORTS[X.sup][X.ld].d, coefM = X => SUPPORTS[X.sup][X.ld].m;
      const defl = X => coefD(X) * F * X.L ** 3 / (MAT[X.m].E * 1000 * SECTIONS[X.s].I);
      const stress = X => coefM(X) * F * X.L * SECTIONS[X.s].c / SECTIONS[X.s].I;
      const r = ask === 'defl' ? defl(B) / defl(A) : stress(B) / stress(A);
      const v = verdict(r, ask === 'defl' ? 'deflects more' : 'has the higher peak stress');
      const lines = [];
      if (A.m !== B.m) lines.push(ask === 'defl' ? `**Material:** E ${MAT[A.m].E} → ${MAT[B.m].E} GPa → deflection ×${f(MAT[A.m].E / MAT[B.m].E, 2)} (δ ∝ 1/E)` : `**Material:** no effect on stress! σ = Mc/I has no E in it. (Strength decides if it *survives* that stress: yield ${MAT[A.m].sy} vs ${MAT[B.m].sy} MPa.)`);
      if (A.s !== B.s) lines.push(ask === 'defl' ? `**Section:** I ${f(SECTIONS[A.s].I)} → ${f(SECTIONS[B.s].I)} mm⁴ → ×${f(SECTIONS[A.s].I / SECTIONS[B.s].I, 2)} (δ ∝ 1/I)` : `**Section:** I/c ${f(SECTIONS[A.s].I / SECTIONS[A.s].c)} → ${f(SECTIONS[B.s].I / SECTIONS[B.s].c)} mm³ → ×${f((SECTIONS[A.s].I / SECTIONS[A.s].c) / (SECTIONS[B.s].I / SECTIONS[B.s].c), 2)} (σ ∝ c/I)`);
      if (A.sup !== B.sup || A.ld !== B.ld) lines.push(ask === 'defl' ? `**Supports/load:** coefficient ${f(coefD(A), 3)} → ${f(coefD(B), 3)} (δ = k·FL³/EI) → ×${f(coefD(B) / coefD(A), 2)}` : `**Supports/load:** max moment M = k·F·L with k ${f(coefM(A), 3)} → ${f(coefM(B), 3)} → ×${f(coefM(B) / coefM(A), 2)}`);
      if (A.L !== B.L) lines.push(ask === 'defl' ? `**Length:** ×${f(B.L / A.L, 2)} → deflection ×${f((B.L / A.L) ** 3, 3)} (δ ∝ L³)` : `**Length:** ×${f(B.L / A.L, 2)} → stress ×${f(B.L / A.L, 2)} (M ∝ L)`);
      const mass = X => SECTIONS[X.s].A * X.L * MAT[X.m].rho * 1e-9;
      return {
        q: `**A:** ${desc(A)}.\n**B:** ${desc(B)}.\n\nWhich ${ask === 'defl' ? 'deflects more' : 'sees the higher peak bending stress'}: A, B, or about the same? Roughly by how much?`,
        choices: ['A', 'B', 'About the same'], correct: v.idx,
        answer: `${v.text}\n\n${lines.join('\n')}\n\n${ask === 'defl' ? `A ≈ ${f(defl(A))} mm, B ≈ ${f(defl(B))} mm.` : `A ≈ ${f(stress(A))} MPa, B ≈ ${f(stress(B))} MPa.`} Masses: A ${f(mass(A) * 1000)} g, B ${f(mass(B) * 1000)} g.\n\n**Gut-check rules:** δ ∝ FL³/(EI) · support factor; σ ∝ FL·c/I and **does not depend on the material**.`,
        look_for: ['Scales each factor separately (E, I, L³, supports)', 'Commits to an answer before calculating'],
        mistakes: ['Thinking a stiffer material lowers bending stress', 'Using L instead of L³ for deflection'],
        followup: 'Now make A and B the same mass. Does your answer change?',
      };
    } });

  add({ key: 'duel-shaft', name: 'Shaft duel (torsion)', cat: 'mechanics', diff: 1,
    gen(R) {
      const ask = R.pick(['twist', 'stress']);
      const kinds = {
        solid: { name: d => `solid Ø${d} mm`, J: d => Jcirc(d), r: d => d / 2, A: d => PI * d * d / 4 },
        tube:  { name: d => `Ø${d} mm tube with ${f(d * 0.1)} mm wall`, J: d => PI * (d ** 4 - (d * 0.8) ** 4) / 32, r: d => d / 2, A: d => PI * (d * d - (0.8 * d) ** 2) / 4 },
      };
      const A = { m: R.pick(['steel', 'al', 'ti']), k: R.pick(['solid', 'tube']), d: R.pick([10, 20, 30]), L: R.pick([200, 500, 1000]) };
      const B = { ...A };
      for (const c of pickDiff(R, ['m', 'k', 'd', 'L'], R.pick([1, 2]))) {
        if (c === 'm') B.m = other(R, ['steel', 'al', 'ti'], A.m);
        if (c === 'k') B.k = A.k === 'solid' ? 'tube' : 'solid';
        if (c === 'd') B.d = A.d * R.pick([1.5, 2]);
        if (c === 'L') B.L = A.L * R.pick([0.5, 2]);
      }
      const T = R.pick([20, 50, 100]);
      const tw = X => T * 1000 * X.L / (MAT[X.m].G * 1000 * kinds[X.k].J(X.d)) * 180 / PI;
      const st = X => T * 1000 * kinds[X.k].r(X.d) / kinds[X.k].J(X.d);
      const r = ask === 'twist' ? tw(B) / tw(A) : st(B) / st(A);
      const v = verdict(r, ask === 'twist' ? 'twists more' : 'has the higher shear stress');
      const desc = X => `${X.L} mm long ${MAT[X.m].name} shaft, ${kinds[X.k].name(X.d)}`;
      return {
        q: `Both carry ${T} N·m of torque.\n**A:** ${desc(A)}.\n**B:** ${desc(B)}.\n\nWhich ${ask === 'twist' ? 'twists through the bigger angle' : 'has the higher peak shear stress'}?`,
        choices: ['A', 'B', 'About the same'], correct: v.idx,
        answer: `${v.text}\n\n${ask === 'twist' ? `θ = TL/(GJ): ∝ L, ∝ 1/G, ∝ 1/d⁴. A ≈ ${f(tw(A), 2)}°, B ≈ ${f(tw(B), 2)}°.` : `τ = Tr/J ∝ 1/d³ and **independent of material and length**. A ≈ ${f(st(A))} MPa, B ≈ ${f(st(B))} MPa.`}\n\nMass per metre: A ${f(kinds[A.k].A(A.d) * MAT[A.m].rho * 1e-6, 2)} kg, B ${f(kinds[B.k].A(B.d) * MAT[B.m].rho * 1e-6, 2)} kg. A thin tube keeps most of the stiffness of a solid bar for much less mass, because the core carries little torque.`,
        look_for: ['d⁴ for stiffness, d³ for stress', 'Material and length don\'t change stress'],
        mistakes: ['Thinking the solid core matters a lot in torsion'],
      };
    } });

  add({ key: 'duel-column', name: 'Column duel (buckling)', cat: 'mechanics', diff: 2,
    sketch: 'Draw both columns with their end conditions and the buckled shape.',
    gen(R) {
      const ends = { pp: { n: 'pinned at both ends', K: 1 }, fp: { n: 'fixed at the base, pinned at the top', K: 0.7 }, ff: { n: 'fixed at both ends', K: 0.5 }, fr: { n: 'fixed at the base, free at the top', K: 2 } };
      const mats = ['steel', 'al', 'ti', 'hs'];
      const M = m => m === 'hs' ? { name: 'high-strength alloy steel (yield 900 MPa)', E: 205, sy: 900 } : MAT[m];
      const A = { m: R.pick(['steel', 'al']), e: R.pick(Object.keys(ends)), L: R.pick([500, 1000, 1500]), s: R.pick(['rod', 'rt', 'sq', 'sqt']) };
      const B = { ...A };
      for (const c of pickDiff(R, ['m', 'e', 'L', 's'], R.pick([1, 1, 2]))) {
        if (c === 'm') B.m = other(R, mats, A.m);
        if (c === 'e') B.e = other(R, Object.keys(ends), A.e);
        if (c === 'L') B.L = A.L * R.pick([0.5, 2]);
        if (c === 's') B.s = other(R, ['rod', 'rt', 'sq', 'sqt'], A.s);
      }
      const P = X => PI ** 2 * M(X.m).E * 1000 * SECTIONS[X.s].I / (ends[X.e].K * X.L) ** 2;
      const Py = X => M(X.m).sy * SECTIONS[X.s].A;
      const cap = X => Math.min(P(X), Py(X));
      const mode = X => P(X) < Py(X) ? `buckles at ≈ ${f(P(X) / 1000)} kN` : `would **yield first** at ≈ ${f(Py(X) / 1000)} kN (Euler gives ${f(P(X) / 1000)} kN, but it's too stocky to buckle)`;
      const r = cap(B) / cap(A);
      const v = verdict(r, 'carries more before failing');
      const desc = X => `${X.L} mm ${M(X.m).name} column, ${SECTIONS[X.s].name}, ${ends[X.e].n}`;
      return {
        q: `**A:** ${desc(A)}.\n**B:** ${desc(B)}.\n\nWhich takes more axial load before it buckles?`,
        choices: ['A', 'B', 'About the same'], correct: v.idx,
        answer: `${v.text}\n\nP_cr = π²EI/(KL)². A ${mode(A)}; B ${mode(B)}.\n\n- **Stiffness (E), not strength,** matters: high-strength steel has the same E as mild steel, so it buckles at the same load.\n- **End conditions** change K: fixed-free K = 2, pinned K = 1, fixed-pinned 0.7, fixed-fixed 0.5. That's up to a **16×** change.\n- **Length** enters squared.\n- Short, stocky columns hit **yield (σ = P/A)** before Euler buckling, so always check both.`,
        look_for: ['Uses E and I, not yield strength', 'K factor and L²'],
        mistakes: ['Picking the stronger alloy'],
      };
    } });

  add({ key: 'duel-spring', name: 'Spring duel', cat: 'mechanisms', diff: 1,
    gen(R) {
      const A = { d: R.pick([1, 1.5, 2]), D: R.pick([10, 15, 20]), n: R.pick([6, 8, 10]), m: 'steel' };
      const B = { ...A };
      for (const c of pickDiff(R, ['d', 'D', 'n', 'm'], R.pick([1, 2]))) {
        if (c === 'd') B.d = A.d * R.pick([0.5, 1.5, 2]);
        if (c === 'D') B.D = A.D * R.pick([0.5, 2]);
        if (c === 'n') B.n = A.n * R.pick([0.5, 2]);
        if (c === 'm') B.m = R.pick(['ti', 'cu']);
      }
      const k = X => MAT[X.m].G * 1000 * X.d ** 4 / (8 * X.D ** 3 * X.n);
      const r = k(B) / k(A);
      const v = verdict(r, 'is stiffer');
      const desc = X => `${MAT[X.m].name} wire Ø${f(X.d)} mm, coil diameter ${f(X.D)} mm, ${f(X.n)} active coils`;
      return {
        q: `Two compression springs.\n**A:** ${desc(A)}.\n**B:** ${desc(B)}.\n\nWhich is stiffer?`,
        choices: ['A', 'B', 'About the same'], correct: v.idx,
        answer: `${v.text}\n\nk = G·d⁴ / (8·D³·n). A ≈ ${f(k(A))} N/mm, B ≈ ${f(k(B))} N/mm.\n\n- Wire diameter is **d⁴**: tiny changes matter a lot.\n- Coil diameter is **D³**: bigger coils are much softer.\n- More coils = springs in series = softer (k ∝ 1/n). Cut a spring in half and each half is twice as stiff.`,
        look_for: ['d⁴ and D³ scaling', 'n as springs in series'],
        mistakes: ['Thinking more coils = stiffer'],
      };
    } });

  add({ key: 'duel-thermal', name: 'Thermal duel', cat: 'materials', diff: 2,
    gen(R) {
      const pool = ['steel', 'al', 'ti', 'ss', 'cu', 'pc'];
      const kind = R.pick(['bimetal', 'fit', 'hole']);
      const a = R.pick(pool), hot = R.rand() < 0.5;
      // Bimetal strips need a clear α difference, otherwise the answer is a coin toss.
      const b = kind === 'bimetal' ? R.pick(pool.filter(x => Math.abs(MAT[x].a - MAT[a].a) >= 3)) : other(R, pool, a);
      const ma = MAT[a], mb = MAT[b];
      if (kind === 'bimetal') {
        const outer = (hot ? (ma.a > mb.a ? 'top' : 'bottom') : (ma.a > mb.a ? 'bottom' : 'top'));
        const idx = outer === 'bottom' ? 0 : 1;
        return {
          q: `Top layer: ${ma.name}. Bottom layer: ${mb.name}. The two strips are bonded together, flat at room temperature. You ${hot ? 'heat it by 100 °C' : 'cool it by 100 °C'}. Which way does it curl?`,
          choices: ['Curls up (ends rise, top is the inside)', 'Curls down (ends drop, top is the outside)', 'Stays flat'], correct: idx,
          answer: `**It curls ${idx === 0 ? 'up' : 'down'}.**\n\nα: ${ma.name} ${ma.a}, ${mb.name} ${mb.a} ×10⁻⁶/K. When heated, the higher-α layer wants to be longer, so it ends up on the **outside** of the curve. When cooled, it shrinks more and ends up on the **inside**.\n\nHere the ${hot ? 'heated' : 'cooled'} ${ma.a > mb.a ? ma.name : mb.name} has the higher α, so the ${outer} layer is on the outside. The interface is in shear, and the layers are in opposite tension/compression.`,
          look_for: ['Compares α', 'Higher α goes on the outside when hot'],
          mistakes: ['Ignoring whether it is heated or cooled'],
        };
      }
      if (kind === 'fit') {
        const tighter = hot ? mb.a > ma.a : ma.a > mb.a; // hub a on shaft b
        const same = Math.abs(ma.a - mb.a) < 1.5;
        return {
          q: `A ${ma.name} hub is press-fit on a ${mb.name} shaft. The whole assembly is ${hot ? 'heated' : 'cooled'} by 80 °C. Does the fit get tighter, looser, or stay the same?`,
          choices: ['Tighter', 'Looser', 'About the same'], correct: same ? 2 : tighter ? 0 : 1,
          answer: `**${same ? 'About the same' : tighter ? 'Tighter' : 'Looser'}.**\n\nα hub = ${ma.a}, α shaft = ${mb.a} ×10⁻⁶/K. On ${hot ? 'heating' : 'cooling'}, the hub bore and the shaft both ${hot ? 'grow' : 'shrink'}; whichever changes more decides it. On a 20 mm fit, the change in interference is ≈ ${f(Math.abs(ma.a - mb.a) * 1e-6 * 20 * 80 * 1000, 2)} µm. Compare that with a typical press-fit interference of 10–40 µm: ${Math.abs(ma.a - mb.a) * 1.6 > 10 ? 'that is enough to matter a lot (lose the fit or crack the hub).' : 'small, but not zero.'}\n\nAlways check the fit at **both ends of the temperature range**.`,
          look_for: ['Compares α of hub vs shaft', 'Quantifies against interference'],
          mistakes: ['Gut feel'],
        };
      }
      return {
        q: `A ${ma.name} plate has a 20 mm hole. A ${mb.name} pin is a close sliding fit in it at room temperature. You ${hot ? 'heat' : 'cool'} both by 80 °C. Does the pin jam, get looser, or stay the same?`,
        choices: ['Jams (tighter)', 'Gets looser', 'About the same'],
        correct: Math.abs(ma.a - mb.a) < 1.5 ? 2 : (hot ? (mb.a > ma.a ? 0 : 1) : (ma.a > mb.a ? 0 : 1)),
        answer: `A hole grows **as if it were made of the plate material**: heating a plate makes holes bigger, not smaller.\n\nα plate = ${ma.a}, α pin = ${mb.a} ×10⁻⁶/K. Diameter change: plate hole ${f(ma.a * 20 * 80 / 1000, 2)} µm vs pin ${f(mb.a * 20 * 80 / 1000, 2)} µm (${hot ? 'growth' : 'shrinkage'}). The one that ${hot ? 'grows' : 'shrinks'} more decides whether the gap opens or closes.`,
        look_for: ['Hole expands like the material around it'],
        mistakes: ['Thinking the hole shrinks when heated'],
      };
    } });

  // ---------- Public API ----------
  function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function makeR(seed) {
    const rand = mulberry(seed);
    return {
      rand,
      pick: arr => arr[Math.floor(rand() * arr.length)],
      num: (lo, hi, step = 1) => { const n = Math.round((hi - lo) / step); return Math.round((lo + Math.floor(rand() * (n + 1)) * step) * 1e6) / 1e6; },
    };
  }
  /** Build a playable card for template `key` with `seed`. Instance id = "pz-<key>#<seed>". */
  function make(key, seed) {
    const t = T.find(x => x.key === key);
    if (!t) return null;
    const g = t.gen(makeR(seed));
    return {
      id: `pz-${key}#${seed}`, srsId: `pz-${key}`, q: g.q, cat: t.cat, companies: [], diff: t.diff,
      slot: 'puzzle', sketch: g.sketch || t.sketch || '', answer: g.answer, look_for: g.look_for || [],
      mistakes: g.mistakes || [], followup: g.followup || '', source: 'puzzle', puzzleName: t.name,
      choices: g.choices || null, correct: g.correct == null ? null : g.correct,
    };
  }
  function fromId(id) {
    const m = /^pz-(.+)#(\d+)$/.exec(id);
    return m ? make(m[1], +m[2]) : null;
  }
  window.PUZZLES = { templates: T.map(t => ({ key: t.key, name: t.name, cat: t.cat, diff: t.diff, srsId: 'pz-' + t.key })), make, fromId };
})();
