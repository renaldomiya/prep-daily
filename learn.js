/* Learn: short lessons and the equation cheat sheet.
 * Each topic: id, title, emoji, intro (the intuition), ideas (bullets), eqs [[equation, meaning]],
 * numbers (typical values worth memorising), traps, practice { cats, gens } and an optional example.
 * Text supports **bold**. Equations are plain text so it all works offline.
 */
(() => {
  'use strict';
  const T = [];
  const add = t => T.push(t);

  add({ id: 'stress', title: 'Stress, strain & stiffness', emoji: '📏',
    intro: 'Stress is how hard the material inside a part is being pushed or pulled: force spread over area. Strain is how much it stretches as a fraction of its length. In the elastic range they are proportional, and the ratio is Young\'s modulus E. **Strength** (yield) decides whether it breaks or bends permanently; **stiffness** (E) decides how much it moves. They are different things.',
    ideas: [
      '**Stress σ** (MPa = N/mm²) = force / area. Normal stress acts perpendicular to a cut; shear stress τ acts along it.',
      '**Strain ε** is dimensionless (often in % or µε). 0.1% = 0.001 = 1000 µε.',
      '**E** (stiffness of the material) is the slope of the stress–strain line. Steel ≈ 200 GPa, aluminium ≈ 70 GPa: aluminium stretches 3× more for the same stress.',
      'A **part\'s** stiffness depends on material **and** geometry: k = EA/L for a rod. Short and fat = stiff.',
      '**Poisson\'s ratio ν**: stretch something and it gets thinner. Metals ≈ 0.3, rubber ≈ 0.5.',
      '**Factor of safety** = what it can take / what it sees (e.g. yield / working stress).',
    ],
    eqs: [
      ['σ = F / A', 'axial stress'],
      ['τ = V / A', 'average shear stress (single shear)'],
      ['ε = ΔL / L', 'strain'],
      ['σ = E · ε', 'Hooke\'s law (elastic only)'],
      ['ΔL = F·L / (A·E)', 'how much a rod stretches'],
      ['k = E·A / L', 'axial stiffness of a rod (N/m)'],
      ['ε_lateral = −ν · ε_axial', 'Poisson effect'],
      ['G = E / (2(1 + ν))', 'shear modulus (steel ≈ 79 GPa)'],
      ['FoS = σ_allowable / σ_working', 'factor of safety'],
    ],
    numbers: ['1 MPa = 1 N/mm²', 'Steel E 200 GPa, Al 70, Ti 115, plastics 2–3', 'Mild steel yield ≈ 250 MPa, 6061-T6 ≈ 275 MPa'],
    traps: ['Saying "stronger material = less deflection". Deflection depends on E, not yield strength.', 'Mixing mm and m: keep everything in N, mm, MPa or everything in N, m, Pa.'],
    example: 'A Ø10 mm steel rod, 1 m long, carries 10 kN. A = 78.5 mm² → σ = 127 MPa. ε = 127/200,000 = 0.064% → ΔL = 0.64 mm.',
    practice: { cats: ['mechanics', 'materials'], gens: ['axial', 'fos', 'ss-curve', 'tie-mass'] } });

  add({ id: 'ss-curve', title: 'The stress–strain curve', emoji: '📈',
    intro: 'Pull a sample until it breaks and plot stress against strain. The shape tells you almost everything about a material: how stiff it is, when it starts bending permanently, how strong it is and how much warning it gives before it breaks.',
    ideas: [
      '**Elastic region:** straight line, slope = E. Unload and it returns to zero.',
      '**Yield (σy):** permanent deformation starts. Mild steel has a visible yield point; aluminium doesn\'t, so use the **0.2% offset** line.',
      '**Strain hardening:** stress keeps rising as it deforms plastically, up to the **ultimate tensile strength (UTS)**.',
      '**Necking:** after UTS the sample thins locally, then **fractures**.',
      '**Ductile** (steel, Al): lots of plastic strain, warns you. **Brittle** (glass, cast iron, ceramics, cold plastics): breaks near the end of the straight line.',
      '**Toughness** = area under the curve (energy absorbed). **Resilience** = area under the elastic part (what a spring stores).',
      'Unloading from the plastic region follows a line **parallel to E**: the leftover strain is permanent set.',
    ],
    eqs: [
      ['E = Δσ / Δε', 'slope of the elastic line'],
      ['Elongation % = (L_break − L₀)/L₀ × 100', 'ductility'],
      ['U_resilience ≈ σy² / (2E)', 'elastic energy per volume'],
    ],
    numbers: ['Steel elongation 20–35%', '6061-T6 ≈ 10–12%', 'Glass ≈ 0%'],
    traps: ['Designing to UTS instead of yield for parts that must not bend permanently.', 'Forgetting temperature: plastics go brittle in the cold and soft when hot.'],
    practice: { cats: ['materials'], gens: ['ss-curve', 'mat-recall'] } });

  add({ id: 'bending', title: 'Beam bending stress', emoji: '🪵',
    intro: 'A beam under load bends: one side stretches (tension), the other squashes (compression), and the middle, the **neutral axis**, does neither. Stress grows linearly with distance from the neutral axis, so the outer surface works hardest. That is why material far from the middle (I-beams, tubes) is so effective.',
    ideas: [
      'Draw the **free-body diagram** and the **bending moment M** first. Maximum stress is where M is biggest.',
      'Cantilever with tip load: M_max = F·L at the wall. Simply supported, centre load: M_max = F·L/4 at the middle.',
      '**σ = M·c / I**: c = distance from neutral axis to the outer fibre, I = second moment of area.',
      '**Section modulus Z = I / c**, so σ = M / Z. Bigger Z, lower stress.',
      'Bending stress **does not depend on the material**. The material decides whether it survives that stress.',
      'Beams also carry **shear**; it peaks at the neutral axis and matters for short, deep beams and webs.',
    ],
    eqs: [
      ['σ = M·c / I = M / Z', 'bending stress at the outer fibre'],
      ['M_max = F·L', 'cantilever, tip load (at the wall)'],
      ['M_max = w·L² / 2', 'cantilever, uniform load w (N/m)'],
      ['M_max = F·L / 4', 'simply supported, centre load'],
      ['M_max = w·L² / 8', 'simply supported, uniform load'],
      ['M_max = F·L / 8', 'both ends fixed, centre load'],
      ['τ_max = 1.5 · V / A', 'rectangular section, peak shear'],
    ],
    numbers: ['A 20 × 20 mm steel bar, 300 mm cantilever, 200 N at the tip: σ ≈ 45 MPa'],
    traps: ['Using the wrong c (it is half the height for a symmetric section).', 'Thinking a stiffer material lowers bending stress.'],
    example: '200 N on a 300 mm cantilever, 20 × 20 mm: M = 60 N·m = 60,000 N·mm. I = 20·20³/12 = 13,333 mm⁴, c = 10 mm → σ = 45 MPa.',
    practice: { cats: ['mechanics'], gens: ['cant-stress', 'ss-point', 'ss-udl', 'duel-beam'] } });

  add({ id: 'sections', title: 'Section properties: hollow vs solid', emoji: '⭕',
    intro: 'The second moment of area I measures how well a cross-section resists bending. Material counts more the further it is from the neutral axis (with distance squared). Height matters cubed: stand a plank on edge and it gets far stiffer. A tube keeps most of a solid bar\'s stiffness with a fraction of the mass, because the core barely works.',
    ideas: [
      'Rectangle: I = b·h³/12. **Double the height → 8× stiffer**; double the width → 2×.',
      'Solid round: I = π·d⁴/64. **Double the diameter → 16× stiffer**.',
      'Tube: subtract the hole. Same mass, bigger diameter tube = much stiffer than the solid bar.',
      '**Parallel axis theorem** for built-up shapes: I = I_own + A·d².',
      'Very thin walls can **buckle locally** (dents, crimps), so you can\'t thin forever.',
      'Ribs on plastic parts: same idea. Height adds stiffness cheaply.',
    ],
    eqs: [
      ['I = b·h³ / 12', 'rectangle about its centre'],
      ['I = π·d⁴ / 64', 'solid circle'],
      ['I = π·(D⁴ − d⁴) / 64', 'round tube'],
      ['J = π·d⁴ / 32 = 2·I', 'polar moment (circles only)'],
      ['I = I_c + A·d²', 'parallel axis theorem'],
      ['Z = I / c', 'section modulus'],
      ['r = √(I / A)', 'radius of gyration (for buckling)'],
    ],
    numbers: ['2×4 on edge vs flat: ≈ 5.5× stiffer', 'Same-mass tube with 2× the diameter: ≈ 3–4× stiffer than the solid'],
    traps: ['Using d³ instead of d⁴ for stiffness (d³ is for stress, via Z).', 'Comparing hollow vs solid without saying "same mass" or "same outer diameter".'],
    practice: { cats: ['mechanics'], gens: ['hollow-solid', 'h-scale', 'duel-beam'] } });

  add({ id: 'deflection', title: 'Beam deflection', emoji: '↘️',
    intro: 'How much a beam sags depends on load, length, material stiffness E and section I, plus how it is supported. Length enters **cubed**, so a beam twice as long sags 8× as much. Supports matter just as much: fixing both ends makes a beam 4× stiffer than resting it on simple supports.',
    ideas: [
      'All the standard cases look like **δ = (coefficient) · F·L³ / (E·I)**. Memorise the coefficient.',
      '**EI** is the "bending stiffness". Doubling E or I halves the deflection.',
      'Real bolted ends are somewhere between pinned and fixed. FEA with perfectly rigid supports often over-predicts stiffness.',
      'Stiffness k = F / δ. A cantilever: k = 3EI / L³.',
      'Deflection limits often drive the design more than stress, e.g. L/360 for floors, or a 2.5 mm sag limit.',
    ],
    eqs: [
      ['δ = F·L³ / (3·E·I)', 'cantilever, tip load'],
      ['δ = w·L⁴ / (8·E·I)', 'cantilever, uniform load w (N/m)'],
      ['δ = F·L³ / (48·E·I)', 'simply supported, centre load'],
      ['δ = 5·w·L⁴ / (384·E·I)', 'simply supported, uniform load'],
      ['δ = F·L³ / (192·E·I)', 'both ends fixed, centre load'],
      ['θ_tip = F·L² / (2·E·I)', 'cantilever tip slope'],
    ],
    numbers: ['Cantilever is 16× floppier than a simply supported beam of the same length with the same centre load'],
    traps: ['Mixing units: E in N/mm² (MPa) with I in mm⁴ and L in mm gives δ in mm.', 'Using L² or L instead of L³.'],
    example: '20 × 20 mm aluminium, 300 mm cantilever, 200 N: δ = 200·300³ / (3·70,000·13,333) ≈ 1.9 mm.',
    practice: { cats: ['mechanics'], gens: ['cant-defl', 'ss-point', 'duel-beam', 'h-scale'] } });

  add({ id: 'torsion', title: 'Torsion & shafts', emoji: '🌀',
    intro: 'Twist a shaft and shear stress builds up, zero at the centre and highest at the surface. The core does little work, which is why hollow shafts are so efficient. Torque, speed and power are tied together: P = T·ω.',
    ideas: [
      '**τ = T·r / J**: stress at the surface. Grows with 1/d³.',
      '**θ = T·L / (G·J)**: angle of twist. Stiffness grows with d⁴.',
      '**Open sections** (a slit tube, an I-beam, a C-channel) are terrible in torsion. A closed tube can be 100× stiffer.',
      'Power: P = T·ω, ω in rad/s. rpm × 2π/60 = rad/s.',
      'Shafts often see **bending + torsion** together: combine them with von Mises.',
    ],
    eqs: [
      ['τ = T·r / J', 'shear stress at radius r'],
      ['τ_max = 16·T / (π·d³)', 'solid shaft'],
      ['θ = T·L / (G·J)', 'twist angle in radians'],
      ['J = π·d⁴ / 32', 'solid circle'],
      ['J = π·(D⁴ − d⁴) / 32', 'tube'],
      ['P = T·ω', 'power (W) = torque (N·m) × rad/s'],
      ['ω = 2π·n / 60', 'rpm to rad/s'],
    ],
    numbers: ['1 kW at 1000 rpm ≈ 9.5 N·m', 'Steel G ≈ 79 GPa, Al ≈ 26 GPa'],
    traps: ['Using rpm directly in P = Tω.', 'Thinking the solid core adds a lot in torsion.'],
    practice: { cats: ['mechanics', 'robotics'], gens: ['torsion', 'power-torque', 'duel-shaft'] } });

  add({ id: 'buckling', title: 'Buckling (columns)', emoji: '🥢',
    intro: 'A long, slender part in compression doesn\'t crush: it suddenly bows sideways and collapses at a load far below its yield strength. Buckling depends on **stiffness (E and I)** and length squared, not on strength. A short, stubby part yields instead.',
    ideas: [
      'Euler load: P_cr = π²·E·I / (K·L)². **Double the length → 1/4 the load.**',
      '**End conditions** set K: fixed–free 2, pinned–pinned 1, fixed–pinned 0.7, fixed–fixed 0.5.',
      'A higher-strength steel does **nothing** for a slender column: E is the same.',
      'Check both: P_yield = σy·A. The lower one wins. The **slenderness ratio** KL/r tells you which regime you are in.',
      'Thin walls, webs and sheet panels buckle locally too.',
    ],
    eqs: [
      ['P_cr = π²·E·I / (K·L)²', 'Euler buckling load'],
      ['σ_cr = π²·E / (K·L / r)²', 'critical stress'],
      ['K: 2 / 1 / 0.7 / 0.5', 'fixed–free / pinned / fixed–pinned / fixed–fixed'],
      ['r = √(I / A)', 'radius of gyration'],
    ],
    numbers: ['Fixed–free vs fixed–fixed: 16× difference in buckling load'],
    traps: ['Choosing a stronger alloy to fix buckling.', 'Forgetting to check yield for short columns.'],
    practice: { cats: ['mechanics'], gens: ['euler', 'duel-column'] } });

  add({ id: 'combined', title: 'Combined stress, Mohr & von Mises', emoji: '⚖️',
    intro: 'Real parts see several stresses at once: bending plus torsion in a shaft, pressure plus bending in a pipe. To compare with a single yield strength, you combine them into one "equivalent" stress. Von Mises is the standard for ductile metals.',
    ideas: [
      '**Principal stresses** σ₁, σ₂ are the max and min normal stresses, on planes with zero shear.',
      '**Mohr\'s circle**: centre at the average normal stress, radius = max shear.',
      '**Von Mises** (ductile metals): yield when σ_vm ≥ σy. Usually the best predictor.',
      '**Tresca** (max shear): a bit more conservative.',
      'Brittle materials: use max principal stress instead.',
    ],
    eqs: [
      ['σ₁,₂ = (σx+σy)/2 ± √(((σx−σy)/2)² + τxy²)', 'principal stresses'],
      ['τ_max = √(((σx−σy)/2)² + τxy²)', 'max in-plane shear (Mohr radius)'],
      ['σ_vm = √(σ² + 3τ²)', 'von Mises for bending σ + torsion τ'],
      ['σ_vm = √(σ₁² − σ₁σ₂ + σ₂²)', 'von Mises, 2D principal'],
      ['τ_max = σy / 2', 'Tresca yield in shear'],
    ],
    numbers: ['Shear yield ≈ 0.58 × tensile yield (von Mises)'],
    traps: ['Adding bending and shear stresses directly.'],
    practice: { cats: ['mechanics'], gens: ['von-mises', 'mohr'] } });

  add({ id: 'pressure', title: 'Pressure vessels & fluids', emoji: '🫙',
    intro: 'Pressure pushes outward on everything. In a thin cylinder, the walls must hold the pressure around the circumference (hoop) and along the length (axial). Hoop stress is twice axial, so overpressured pipes split lengthwise. Pressure also grows with depth in a fluid, which sets waterproofing ratings.',
    ideas: [
      'Thin-wall rule works when t < r/10.',
      '**Hoop = p·r/t, axial = p·r/(2t)**. A sphere has p·r/(2t) everywhere, so it is the most efficient shape.',
      'Hydrostatic pressure depends only on **depth**, not on the container shape.',
      'Pipe flow (laminar): flow rate ∝ d⁴ for the same pressure drop. Double the diameter → 16× the flow.',
      '**Bernoulli**: faster flow = lower pressure (no losses, same height).',
    ],
    eqs: [
      ['σ_hoop = p·r / t', 'thin cylinder'],
      ['σ_axial = p·r / (2t)', 'thin cylinder'],
      ['σ = p·r / (2t)', 'thin sphere'],
      ['p = ρ·g·h', 'hydrostatic pressure'],
      ['p + ½ρv² + ρgh = const', 'Bernoulli'],
      ['A₁v₁ = A₂v₂', 'continuity (incompressible)'],
      ['Q = π·d⁴·Δp / (128·μ·L)', 'Poiseuille laminar flow'],
      ['Re = ρ·v·d / μ', 'Reynolds number (laminar < ~2300)'],
      ['F_drag = ½·ρ·v²·Cd·A', 'drag force'],
    ],
    numbers: ['1 bar = 100 kPa ≈ 14.5 psi', '10 m of water ≈ 1 bar', 'Air ρ ≈ 1.2 kg/m³, water 1000 kg/m³'],
    traps: ['Using diameter instead of radius in p·r/t.'],
    practice: { cats: ['mechanics', 'robotics'], gens: ['hoop', 'hydro'] } });

  add({ id: 'thermal', title: 'Thermal expansion & thermal stress', emoji: '🌡️',
    intro: 'Most materials grow when heated. If they are free, nothing happens except a change in size. If they are held, or bonded to something that grows a different amount, big stresses appear. Most "what happens when you heat it" puzzles come down to comparing α (expansion coefficients).',
    ideas: [
      'Free growth: ΔL = α·L·ΔT.',
      'Fully restrained: σ = E·α·ΔT, **independent of length**. Steel heated 80 °C and held ≈ 190 MPa.',
      'A **hole** grows as if it were filled with the plate material. Heating opens holes.',
      '**Bimetal strip**: when heated, the higher-α layer ends up on the **outside** of the curve.',
      '**Fits**: aluminium hub on steel shaft gets **looser when hot** (Al grows ~2× more).',
      'Steel bolt clamping aluminium: heat it and the aluminium grows more, so **bolt tension rises**.',
      'Fixes: expansion gaps, slots, sliding supports, one fixed and one floating bearing, flexible joints.',
    ],
    eqs: [
      ['ΔL = α·L·ΔT', 'free thermal growth'],
      ['σ = E·α·ΔT', 'fully restrained thermal stress'],
      ['Δd = α·d·ΔT', 'diameter change (holes too)'],
      ['Δδ_fit = (α_hub − α_shaft)·d·ΔT', 'change in clearance of a fit'],
    ],
    numbers: ['α (×10⁻⁶/K): steel 12, stainless 17, Al 23, Ti 9, Cu 17, brass 19, plastics 60–100', '1 m of Al heated 10 °C grows 0.23 mm'],
    traps: ['Saying a heated hole shrinks.', 'Forgetting that it is the **difference** in α that matters for joints.'],
    practice: { cats: ['mechanics', 'materials', 'puzzles'], gens: ['thermal-stress', 'fit-temp', 'duel-thermal'] } });

  add({ id: 'materials', title: 'Materials: what to pick and why', emoji: '🧱',
    intro: 'Material choice is a trade-off between stiffness, strength, weight, cost, how it is made and the environment. Interviewers like it when you name the property that actually matters for the job, e.g. stiffness per weight for a drone arm, not "it\'s strong".',
    ideas: [
      '**Specific stiffness E/ρ** is almost the same for steel, aluminium and titanium (~25). For bending stiffness at equal mass, lighter materials win because the part can be thicker.',
      '**Steel**: stiff, strong, cheap, heavy, rusts. **Aluminium**: light, easy to machine and extrude, 1/3 the stiffness. **Titanium**: strong and light, expensive, hard to machine. **Stainless**: corrosion, weaker than many steels.',
      '**Plastics**: cheap in volume (injection moulding), E 50–100× lower than metals, creep under constant load, sensitive to temperature.',
      '**Carbon fibre**: very stiff and light in the fibre direction, brittle, needs careful joints, galvanic with aluminium.',
      'Think about **fatigue, corrosion, temperature, manufacturing process and cost** as well as strength.',
    ],
    eqs: [
      ['E / ρ', 'specific stiffness (tension)'],
      ['√E / ρ', 'index for the lightest beam of a given stiffness (shape fixed, thickness free)'],
      ['σy / ρ', 'specific strength'],
      ['m = ρ·V', 'mass'],
    ],
    numbers: ['Steel: E 200 GPa, ρ 7850, σy 250–1000 MPa', 'Al 6061-T6: 69 GPa, 2700, 275 MPa', 'Ti-6Al-4V: 114 GPa, 4430, 880 MPa', '304 SS: 193 GPa, 8000, 215 MPa', 'ABS / PC / Nylon: 2–3 GPa, ~1100, 40–80 MPa'],
    traps: ['Saying titanium is "stronger and stiffer than steel": it is stronger than mild steel, but less stiff.', 'Ignoring creep and temperature for plastics.'],
    practice: { cats: ['materials'], gens: ['mat-recall', 'tie-mass', 'ss-curve'] } });

  add({ id: 'fatigue', title: 'Fatigue & stress concentrations', emoji: '🔁',
    intro: 'Parts that survive a big load once can still crack under a smaller load repeated millions of times. Cracks start at stress raisers: sharp corners, holes, threads, scratches, weld toes. Most real mechanical failures are fatigue.',
    ideas: [
      '**Kt** (stress concentration factor) multiplies the nominal stress at a notch. Sharp corners can be 2–3+.',
      'Fatigue fracture surface: smooth zone with **beach marks** (slow crack growth) plus a small rough zone (final fast fracture).',
      'Steel has an **endurance limit** (~0.5 × UTS, polished); aluminium does not: it eventually fails at any cyclic stress.',
      '**Mean stress** hurts: tension preload + cycling is worse than cycling about zero (Goodman line).',
      '**Fixes**: bigger fillet radii, smooth finish, shot peening, avoid holes in high-stress spots, move welds, reduce stress range.',
      'A static test does **not** prove fatigue life.',
    ],
    eqs: [
      ['σ_peak = Kt · σ_nominal', 'stress at a notch'],
      ['Se ≈ 0.5 · UTS', 'steel endurance limit (polished sample, ~10⁶ cycles)'],
      ['σa / Se + σm / UTS = 1 / n', 'Goodman (alternating σa, mean σm)'],
      ['N ∝ (1/σ)^b, b ≈ 8–12', 'S–N curve: small stress drop, big life gain'],
    ],
    numbers: ['Hole in a wide plate: Kt ≈ 3', '10% lower stress can mean ~2–3× more life'],
    traps: ['Ignoring Kt because "it is ductile".'],
    practice: { cats: ['mechanics', 'materials', 'puzzles'], gens: ['fos'] } });

  add({ id: 'bolts', title: 'Bolted joints', emoji: '🔩',
    intro: 'A bolt is a stiff spring that clamps parts together. The clamp (preload) is what makes a joint work: friction carries side loads, and the joint stays tight under cycling. Most of the wrench torque is lost to friction, so torque is a rough way to set preload.',
    ideas: [
      '**T = K·F·d**, K ≈ 0.2 dry, ~0.15 lubricated. Only ~10–15% of torque stretches the bolt.',
      'Side (shear) loads should be carried by **friction**: μ·F_preload per interface. Bolts in bearing are a backup.',
      '**Double shear** (clevis): two cut planes, so half the stress of single shear.',
      'Check **bearing** (F / (d·t)) and **tear-out** (edge distance ≥ 1.5–2d) as well as bolt shear.',
      'External load mostly reduces clamp on the parts; the bolt only feels a fraction (stiff joint, soft bolt is good).',
      'Loosening comes from **transverse slip**; fixes: more preload, longer bolts, locking features.',
      'Threads into aluminium need ~2d engagement, or inserts.',
    ],
    eqs: [
      ['T = K · F · d', 'torque–preload'],
      ['F_friction = μ · F_preload · n', 'slip resistance (n interfaces)'],
      ['τ = F / (n · π·d²/4)', 'bolt shear, n = shear planes'],
      ['σ_bearing = F / (d · t)', 'hole bearing stress'],
      ['σ_bolt = F / A_s', 'tensile stress on the thread stress area'],
      ['F_preload ≈ 0.75 · A_s · σ_proof', 'typical reusable preload target'],
    ],
    numbers: ['M8 class 8.8: A_s 36.6 mm², ~25 N·m dry', 'M6 8.8: A_s 20.1 mm², ~10 N·m'],
    traps: ['Using single shear for a clevis.', 'Changing to lubricated bolts and keeping the dry torque spec (risk of over-stretching).'],
    practice: { cats: ['mechanics', 'dfm', 'puzzles'], gens: ['bolt-torque'] } });

  add({ id: 'springs', title: 'Springs & stiffness chains', emoji: '➰',
    intro: 'Coil springs are wire in torsion. Their stiffness depends hugely on wire diameter (to the 4th power) and coil diameter (cubed). Springs combine like resistors in reverse: series gets softer, parallel gets stiffer. The same rule applies to any chain of parts: the softest link controls.',
    ideas: [
      'More coils = softer. **Cut a spring in half and each half is 2× stiffer.**',
      '**Series**: 1/k = 1/k₁ + 1/k₂. Softer than the softest.',
      '**Parallel**: k = k₁ + k₂.',
      'Stored energy = ½·k·x². Peak force on impact rises with stiffness.',
      'A structure is springs in series (bracket, bolts, bearing, housing). Find the soft one first.',
    ],
    eqs: [
      ['F = k · x', 'Hooke\'s law'],
      ['k = G·d⁴ / (8·D³·n)', 'coil spring (d wire, D coil, n active coils)'],
      ['τ = 8·F·D / (π·d³) · Kw', 'wire shear stress (Kw ≈ 1.1–1.3 Wahl factor)'],
      ['1/k = 1/k₁ + 1/k₂', 'series'],
      ['k = k₁ + k₂', 'parallel'],
      ['E = ½ · k · x²', 'stored energy'],
    ],
    numbers: [],
    traps: ['Thinking more coils is stiffer.'],
    practice: { cats: ['mechanisms', 'puzzles'], gens: ['springs', 'duel-spring'] } });

  add({ id: 'drives', title: 'Gears, belts & screws', emoji: '⚙️',
    intro: 'Transmissions trade speed for torque. Gear down by N and you get N× the torque (minus losses) at 1/N the speed. Inertia on the far side looks N² smaller from the motor, which is why small fast motors with gearboxes work so well in robots.',
    ideas: [
      'Ratio N = teeth_out / teeth_in (or diameter ratio for belts).',
      'Torque out = N · torque in · efficiency. Speed out = speed in / N.',
      'Reflected inertia = J_load / N². Good for control, but backlash and compliance add up.',
      'Spur ~98% per stage, planetary ~95–97%, worm 40–90% (often self-locking), belts ~95%.',
      '**Lead screws** convert rotation to force; low efficiency ones can hold a load without power. Ball screws ~90% efficient but back-drive.',
      'The smaller gear (pinion) sees more cycles, so it usually wears first.',
    ],
    eqs: [
      ['N = z_out / z_in', 'gear ratio'],
      ['T_out = N · T_in · η', 'output torque'],
      ['ω_out = ω_in / N', 'output speed'],
      ['J_reflected = J_load / N²', 'inertia seen by the motor'],
      ['T = F · l / (2π · η)', 'screw torque to push force F (lead l)'],
      ['v = r · ω', 'belt / wheel surface speed'],
      ['T = F · r', 'torque from force at radius'],
    ],
    numbers: ['Bearing life L10 = (C/P)³ million revs for ball bearings'],
    traps: ['Forgetting efficiency in multi-stage gearboxes (they multiply).'],
    practice: { cats: ['mechanisms', 'robotics'], gens: ['gear-train', 'lead-screw', 'bearing-l10'] } });

  add({ id: 'motors', title: 'Motors, power & robot drive', emoji: '🔋',
    intro: 'Sizing a motor is a force balance: what force do you need at the wheel or joint, at what speed? Then torque = force × radius and power = torque × speed. Add margin for acceleration, bumps and heat.',
    ideas: [
      'Force needed: F = m·a + rolling resistance + grade + drag.',
      'Rolling resistance: C_rr·m·g (0.01 tyres on road, 0.05–0.15 on dirt or grass).',
      'Grade: m·g·sin θ. A 10% grade ≈ 5.7°.',
      'DC motors: torque ∝ current, speed ∝ voltage. **Stall** = max torque, max current, max heat.',
      'Continuous rating is limited by heat. Peak torque is short bursts only.',
      'Traction limit: μ·N. No amount of torque helps past that.',
    ],
    eqs: [
      ['F = m·a', 'Newton\'s 2nd law'],
      ['F_roll = C_rr · m · g', 'rolling resistance'],
      ['F_grade = m · g · sin θ', 'slope'],
      ['T_wheel = F · r', 'wheel torque'],
      ['P = F · v = T · ω', 'power'],
      ['T = Kt · I', 'motor torque from current'],
      ['P_loss = I² · R', 'copper loss (heat)'],
      ['ΔN = m·a·h / L', 'load transfer when braking or accelerating'],
    ],
    numbers: ['1 hp ≈ 746 W', 'g = 9.81 m/s²'],
    traps: ['Using grade % as degrees.', 'Sizing only for steady speed, not acceleration.'],
    practice: { cats: ['robotics', 'estimation'], gens: ['wheel-motor', 'power-torque', 'incline'] } });

  add({ id: 'vibration', title: 'Vibration & resonance', emoji: '〰️',
    intro: 'Everything has natural frequencies. Shake it near one and a small force makes a big motion (resonance). Stiffer = higher frequency, heavier = lower. Unbalanced rotors shake with force that grows with speed squared.',
    ideas: [
      'f_n = (1/2π)·√(k/m). Quadruple stiffness to double the frequency.',
      'Shortcut: f_n ≈ 15.8 / √(δ_static in mm) Hz.',
      'Keep structure modes well above (or below) forcing frequencies: motor speed, prop speed, gear mesh.',
      'Isolation mounts only isolate above **√2 × f_n**; near f_n they make it worse.',
      'Unbalance force = m·e·ω²: double the speed, 4× the shake.',
      'Fixes: change stiffness or mass, add damping, balance the rotor, avoid that speed.',
    ],
    eqs: [
      ['f_n = (1/2π) · √(k/m)', 'natural frequency (Hz)'],
      ['f_n ≈ 15.8 / √δ_mm', 'from static sag in mm'],
      ['F = m · e · ω²', 'unbalance force'],
      ['f / f_n > √2', 'isolation starts working'],
      ['ω = 2π · f', 'Hz to rad/s'],
    ],
    numbers: ['A part that sags 1 mm under its own weight: ~16 Hz'],
    traps: ['Adding soft mounts without checking where f_n lands.'],
    practice: { cats: ['mechanics', 'robotics'], gens: ['nat-freq'] } });

  add({ id: 'heat', title: 'Heat transfer', emoji: '🔥',
    intro: 'Heat moves three ways: conduction (through solids), convection (to a moving fluid) and radiation (as light, matters when hot or in vacuum). For electronics and motors, the question is usually: how many degrees rise for this many watts?',
    ideas: [
      'Think in **thermal resistance**: ΔT = Q · R, and resistances add in series like electrical ones.',
      'Conduction R = L/(k·A). Convection R = 1/(h·A). Big area and good contact are the cheap wins.',
      'h: natural air 5–10, fan 25–100, water 500–10,000 W/m²K.',
      'Radiation ∝ T⁴ and emissivity: black paint helps, shiny metal doesn\'t radiate well.',
      '**Lumped cooling**: small metal parts cool with time constant τ = ρ·c·V/(h·A).',
      'Heating time: Q = m·c·ΔT, time = Q / power.',
    ],
    eqs: [
      ['Q = k·A·ΔT / L', 'conduction'],
      ['Q = h·A·ΔT', 'convection'],
      ['Q = ε·σ·A·(T₁⁴ − T₂⁴)', 'radiation, σ = 5.67×10⁻⁸, T in K'],
      ['ΔT = Q · R_total', 'thermal resistance chain'],
      ['Q = m · c · ΔT', 'energy to heat something'],
      ['τ = ρ·c·V / (h·A)', 'lumped cooling time constant'],
      ['Bi = h·L / k', 'Biot number (< 0.1: lumped is fine)'],
    ],
    numbers: ['k (W/mK): Cu 400, Al 170–200, steel 50, stainless 16, plastic 0.2, air 0.026', 'c (J/kgK): water 4186, Al 900, steel 470'],
    traps: ['Saying conductivity alone decides which cools faster.'],
    practice: { cats: ['mechanics', 'estimation', 'puzzles'], gens: ['conduction', 'heat-up'] } });

  add({ id: 'tolerances', title: 'Tolerances, fits & GD&T basics', emoji: '📐',
    intro: 'Every dimension varies. Tolerance analysis asks: when all the parts vary, does the assembly still fit and work? Worst case adds every tolerance; statistical (RSS) assumes they rarely all hit the limit together.',
    ideas: [
      'Draw the **loop**: from one surface, through each part, to the gap you care about. Signs matter.',
      '**Worst case**: sum of all tolerances. Safe, can be expensive.',
      '**RSS**: √(sum of squares). Realistic for many parts made in a stable process.',
      'Fits: clearance (slides), transition, interference (press). Shaft/hole e.g. H7/g6 sliding, H7/p6 press.',
      'GD&T: **datums** set how you hold the part; position, flatness, perpendicularity, profile control form and location.',
      '**MMC** bonus tolerance: as a hole gets bigger than its smallest size, its position tolerance can grow by the same amount.',
    ],
    eqs: [
      ['Gap_nom = Σ(+dims) − Σ(−dims)', 'nominal stack'],
      ['Tol_WC = Σ tᵢ', 'worst case'],
      ['Tol_RSS = √(Σ tᵢ²)', 'root sum square'],
      ['Virtual condition (hole) = MMC − position tol', 'what the mating pin must clear'],
    ],
    numbers: ['Machined parts ±0.05–0.1 mm typical, ±0.01 needs grinding', 'Injection moulded ±0.1 mm typical'],
    traps: ['Mixing ± and bilateral tolerances in a stack without converting to a mean ± tolerance.'],
    practice: { cats: ['gdt', 'dfm'], gens: ['stackup', 'fit-temp'] } });

  add({ id: 'estimation', title: 'Estimation toolkit', emoji: '🧮',
    intro: 'Fermi questions test whether you can break an unknown into pieces you can guess, keep units straight and sanity-check the result. A good answer states assumptions out loud, rounds aggressively and finishes with "does that seem reasonable?"',
    ideas: [
      'Break it down: quantity = (count) × (per-unit amount) × (fraction).',
      'Round to 1 significant figure; carry powers of 10.',
      'State assumptions and give a range.',
      'Sanity-check against something you know (a car, a person, a phone).',
      'Say what you\'d measure to tighten the number.',
    ],
    eqs: [
      ['E = ½ · m · v²', 'kinetic energy'],
      ['E = m · g · h', 'potential energy'],
      ['P = E / t', 'power'],
      ['p = m · v, F·Δt = Δp', 'momentum and impulse'],
      ['v² = u² + 2·a·s', 'constant acceleration'],
      ['s = u·t + ½·a·t²', 'constant acceleration'],
    ],
    numbers: ['1 in = 25.4 mm', '1 lbf = 4.45 N', '1 psi = 6.9 kPa', '1 kWh = 3.6 MJ', 'Person ≈ 70–80 kg, ~100 W at rest', 'Car ≈ 1500–2000 kg', 'Li-ion ≈ 150–250 Wh/kg', 'Gasoline ≈ 12 kWh/kg'],
    traps: ['Doing precise maths instead of talking through assumptions.'],
    practice: { cats: ['estimation'], gens: ['units', 'heat-up'] } });

  add({ id: 'dfm', title: 'Design for manufacturing (quick rules)', emoji: '🏭',
    intro: 'A good design is one that can be made reliably and cheaply. Each process has rules of thumb; interviewers love hearing them because they show you have thought past CAD.',
    ideas: [
      '**Injection moulding**: uniform walls (1.5–3 mm), draft 1–2°, ribs 50–60% of wall, avoid undercuts, radius corners.',
      '**Machining**: internal corners need a radius (tool), avoid deep narrow pockets (depth < 4× width), fewer setups, standard hole sizes.',
      '**Sheet metal**: bend radius ≥ thickness, holes ≥ 2t from bends, relief cuts.',
      '**3D printing**: overhangs > 45° need support, layer lines are weak in the Z direction.',
      '**Assembly**: fewer parts, self-locating features, one direction of assembly, poka-yoke (can only fit one way).',
    ],
    eqs: [
      ['ε_snap ≈ 1.5 · y · t / L²', 'snap-fit strain (straight cantilever arm)'],
    ],
    numbers: ['Allowable snap-fit strain: ABS ~2–3%, PC ~4%, nylon ~4–6%'],
    traps: ['Specifying tight tolerances everywhere.'],
    practice: { cats: ['dfm', 'consumer'], gens: ['snap-strain'] } });

  // Which lesson goes with a generated puzzle template or a deck category.
  const BY_GEN = {};
  T.forEach(t => (t.practice.gens || []).forEach(g => { if (!BY_GEN[g]) BY_GEN[g] = t.id; }));
  const BY_CAT = { mechanics: 'bending', materials: 'materials', mechanisms: 'drives', robotics: 'motors', gdt: 'tolerances',
    dfm: 'dfm', consumer: 'dfm', estimation: 'estimation' };

  window.LEARN = { topics: T, byGen: BY_GEN, byCat: BY_CAT };
})();
