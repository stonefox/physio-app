// Pose specs for every exercise (see mannequin.js for the coordinate conventions).
// Floor y = 128. Supine figures lie head-left; prone/quadruped head-right; standing faces right.
// Front-view figures face the viewer; the figure's LEFT side is the near side (N, viewer's right).

const SUP = { x: 118, y: 119, torso: 180, neck: 180, armN: [0, 0], armF: [2, 2], legN: [52, -72, 0], legF: [52, -72, 0] };
const TABLE = [90, 0, 90]; // tabletop leg: thigh up, shin parallel to floor
const QUAD = { x: 78, y: 89, torso: 8, neck: 12, armN: [-90, -90], armF: [-90, -90], legN: [-90, 180, -110], legF: [-90, 180, -110] };
const STAND = { x: 100, y: 62, torso: 90, armN: [-95, -88], armF: [-85, -80], legN: [-90, -90, 0], legF: [-90, -90, 0] };
const FSTAND = { x: 100, y: 62, torso: 90, armN: [-80, -85], armF: [-100, -95], legN: [-90, -90, 10], legF: [-90, -90, 170] };
// Side-lying, seen from the front (head left, top leg = near).
const SIDE = { x: 118, y: 113, torso: 180, neck: 175, armN: [-5, 0], armF: [175, 180], legN: [2, 0, 90], legF: [0, 0, 90] };
// Top-down on a mat (head up).
const TOP = { x: 100, y: 78, torso: 90, armN: [-80, -85], armF: [-100, -95], legN: [-90, -90, -90], legF: [-90, -90, -90] };
const MAT = { type: 'mat', x: 62, y: 8, w: 76, h: 128 };

const P = (base, over = {}) => ({ ...base, ...over });

export const POSES = {
  // ── Mobility ───────────────────────────────────────────────
  'm-puppy': {
    view: 'side', muscles: ['lats', 'upperback'], arrows: [{ at: 'shoulder', offset: -10 }],
    start: QUAD,
    end: P(QUAD, { torso: -18, neck: -15, armN: [-32, -14], armF: [-30, -12] }),
  },
  'm-hipflexor': {
    view: 'side', muscles: ['hipflexor'], arrows: [{ at: 'armN.hand', offset: -10 }],
    props: [{ type: 'roller', x: 74, y: 121, r: 7 }],
    start: { x: 95, y: 89, torso: 90, armN: [-90, -85], armF: [-80, -75], legN: [-100, 180, -100], legF: [-10, -90, 0] },
    end: { x: 99, y: 90, torso: 93, armN: [95, 92], armF: [80, 85], legN: [-108, 178, -100], legF: [-17, -95, 0] },
  },
  'm-addrock': {
    view: 'side', muscles: ['adductor'], arrows: [{ at: 'pelvis', offset: -12 }],
    start: QUAD,
    end: { x: 60, y: 96, torso: 7, neck: 10, armN: [-58, -76], armF: [-58, -76], legN: [-52, 180, -110], legF: [-52, 180, -110] },
  },
  'm-9090': {
    view: 'front', muscles: ['gluteMed'], arrows: [{ at: 'armN.hand' }], hold: { arm: 'N', type: 'db' },
    start: { x: 100, y: 112, torso: 90, armN: [-110, 120], armF: [-70, 60], legN: [-12, -100, -100], legF: [-100, -2, 0], lenN: { shin: 0.45 }, lenF: { thigh: 0.35, shin: 0.85 } },
    end: { x: 102, y: 112, torso: 75, armN: [-15, -15], armF: [-30, -20], legN: [-12, -100, -100], legF: [-100, -2, 0], lenN: { shin: 0.45 }, lenF: { thigh: 0.35, shin: 0.85 } },
  },
  'm-latrock': {
    view: 'side', muscles: ['lats'], arrows: [{ at: 'pelvis', offset: -12 }],
    props: [{ type: 'roller', x: 146, y: 120, r: 8 }],
    start: { x: 72, y: 89, torso: 10, neck: 12, armN: [-38, -30], armF: [-36, -28], legN: [-90, 180, -110], legF: [-90, 180, -110] },
    end: { x: 52, y: 104, torso: 0, neck: 0, armN: [-6, -4], armF: [-5, -3], legN: [-36, 180, -110], legF: [-36, 180, -110] },
  },
  'm-thread': {
    view: 'side', muscles: ['upperback'], arrows: [{ at: 'armN.hand', bend: 0.5 }],
    start: P(QUAD, { armN: [80, 85], neck: 30 }),
    end: P(QUAD, { torso: 2, neck: -20, armN: [-100, -160], lenN: { upper: 0.8, fore: 0.9 } }),
  },

  // ── A: Deep core ───────────────────────────────────────────
  'a-breathing': {
    view: 'side', muscles: ['core'], props: [{ type: 'pillow', x: 62, y: 117, w: 22, h: 7 }], dur: 4,
    start: P(SUP, { neck: 178, armN: [0, 145], armF: [-2, 140] }),
    end: P(SUP, { neck: 178, armN: [2, 138], armF: [0, 134] }),
  },
  'a-heelslide': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }],
    start: SUP,
    end: P(SUP, { legN: [4, 0, 90] }),
  },
  'a-fallout': {
    view: 'front', noFloor: true, muscles: ['core'], props: [MAT], arrows: [{ at: 'legN.knee' }],
    start: P(TOP, { legN: [-78, -95, -90], legF: [-102, -85, -90], lenN: { thigh: 0.5, shin: 0.5 }, lenF: { thigh: 0.5, shin: 0.5 } }),
    end: P(TOP, { legN: [-25, -130, -90], legF: [-102, -85, -90], lenN: { thigh: 0.85, shin: 0.45 }, lenF: { thigh: 0.5, shin: 0.5 } }),
  },
  'a-bklift': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }],
    start: SUP,
    end: P(SUP, { legN: TABLE }),
  },
  'a-deadbug-legs': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }],
    start: P(SUP, { legN: TABLE, legF: TABLE, armN: [90, 90], armF: [92, 92] }),
    end: P(SUP, { legN: [10, 8, 95], legF: TABLE, armN: [90, 90], armF: [92, 92] }),
  },
  'a-curlup': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'head', offset: -10 }],
    start: P(SUP, { legF: [6, 0, 90], armN: [-10, 0], armF: [-8, 2] }),
    end: P(SUP, { torso: 168, neck: 160, legF: [6, 0, 90], armN: [-20, -5], armF: [-18, -3] }),
  },
  'a-legext': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }],
    start: P(SUP, { legN: TABLE }),
    end: P(SUP, { legN: [22, 20, 110] }),
  },
  'a-toetap-overhead': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }], hold: { arm: 'both', type: 'db' },
    start: P(SUP, { legN: TABLE, legF: TABLE, armN: [150, 150], armF: [152, 152] }),
    end: P(SUP, { legN: [55, -55, 0], legF: TABLE, armN: [150, 150], armF: [152, 152] }),
  },
  'a-plank': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'shoulder', offset: -12 }],
    start: { x: 80, y: 105, torso: 5, neck: 0, armN: [-90, 0], armF: [-90, 0], legN: [193, 193, -100], legF: [193, 193, -100] },
    end: { x: 85, y: 104, torso: 3, neck: 0, armN: [-100, 0], armF: [-100, 0], legN: [192, 192, -100], legF: [192, 192, -100] },
  },
  'a-deadbug': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }, { at: 'armF.hand' }],
    start: P(SUP, { legN: TABLE, legF: TABLE, armN: [90, 90], armF: [92, 92] }),
    end: P(SUP, { legN: [10, 8, 95], legF: TABLE, armN: [90, 90], armF: [172, 174] }),
  },
  'a-birddog': {
    view: 'side', muscles: ['glute', 'core'], arrows: [{ at: 'legN.foot' }, { at: 'armF.hand' }],
    start: QUAD,
    end: P(QUAD, { legN: [178, 178, -95], armF: [5, 5] }),
  },
  'a-overhead-bench': {
    view: 'side', muscles: ['core', 'lats'], arrows: [{ at: 'armN.hand', bend: 0.45 }], hold: { arm: 'both', type: 'db' },
    props: [{ type: 'bench', x: 56, y: 100, w: 104 }],
    start: { x: 122, y: 91, torso: 180, neck: 180, armN: [90, 90], armF: [92, 92], legN: [50, -70, 0], legF: [50, -70, 0] },
    end: { x: 122, y: 91, torso: 180, neck: 180, armN: [168, 170], armF: [170, 172], legN: [50, -70, 0], legF: [50, -70, 0] },
  },
  'a-deadbug-weighted': {
    view: 'side', muscles: ['core'], arrows: [{ at: 'legN.foot' }], hold: { arm: 'both', type: 'db' },
    start: P(SUP, { legN: TABLE, legF: TABLE, armN: [90, 90], armF: [92, 92] }),
    end: P(SUP, { legN: [10, 8, 95], legF: TABLE, armN: [150, 150], armF: [152, 152] }),
  },
  'a-bear': {
    view: 'side', muscles: ['core', 'quad'], arrows: [{ at: 'legN.knee', offset: -6 }],
    start: QUAD,
    end: { x: 78, y: 83, torso: 6, neck: 10, armN: [-88, -88], armF: [-88, -88], legN: [-96, 200, -100], legF: [-96, 200, -100] },
  },
  'a-pallof': {
    view: 'side', muscles: ['obliques', 'core'], arrows: [{ at: 'armN.hand' }],
    props: [{ type: 'anchor', x: 22, y: 42, x2: 122, y2: 42 }],
    start: P(STAND, { y: 64, armN: [-70, 60], armF: [-72, 58], legN: [-85, -95, 0], legF: [-95, -85, 0] }),
    end: P(STAND, { y: 64, armN: [-2, -2], armF: [0, 0], legN: [-85, -95, 0], legF: [-95, -85, 0] }),
  },

  // ── B: Hip strength ────────────────────────────────────────
  'b-add-lying': {
    view: 'front', noFloor: true, muscles: ['adductor'], musclesSide: 'N', props: [MAT, { type: 'anchor', x: 178, y: 122, x2: 136, y2: 120 }], arrows: [{ at: 'legN.ankle' }],
    start: P(TOP, { legN: [-55, -55, -55] }),
    end: P(TOP, { legN: [-93, -93, -93] }),
  },
  'b-abduction': {
    view: 'front', muscles: ['gluteMed'], arrows: [{ at: 'legN.foot', offset: -8 }],
    start: SIDE,
    end: P(SIDE, { legN: [26, 26, 116] }),
  },
  'b-clam': {
    view: 'front', muscles: ['gluteMed'], arrows: [{ at: 'legN.knee', offset: -8 }],
    start: P(SIDE, { legN: [4, -8, 80], legF: [-2, -4, 80], lenN: { thigh: 0.7, shin: 0.75 }, lenF: { thigh: 0.7, shin: 0.75 } }),
    end: P(SIDE, { legN: [40, -38, 80], legF: [-2, -4, 80], lenN: { thigh: 0.7, shin: 0.85 }, lenF: { thigh: 0.7, shin: 0.75 } }),
  },
  'b-add-standing': {
    view: 'front', muscles: ['adductor'], musclesSide: 'N', props: [{ type: 'anchor', x: 186, y: 118, x2: 140, y2: 118 }], arrows: [{ at: 'legN.ankle' }],
    start: P(FSTAND, { legN: [-62, -62, 20], legF: [-92, -92, 170] }),
    end: P(FSTAND, { legN: [-95, -95, 5], legF: [-92, -92, 170] }),
  },
  'b-toetaps': {
    view: 'front', muscles: ['gluteMed'], band: 'ankles', arrows: [{ at: 'legN.foot' }],
    start: P(FSTAND, { y: 66, legN: [-84, -96, 10], legF: [-96, -84, 170], lenN: { thigh: 0.95 }, lenF: { thigh: 0.95 } }),
    end: P(FSTAND, { y: 66, legN: [-60, -68, 10], legF: [-96, -84, 170], lenN: { thigh: 0.95 }, lenF: { thigh: 0.95 } }),
  },
  'b-clam-banded': {
    view: 'front', muscles: ['gluteMed'], band: 'knees', arrows: [{ at: 'legN.knee', offset: -8 }],
    start: P(SIDE, { legN: [4, -8, 80], legF: [-2, -4, 80], lenN: { thigh: 0.7, shin: 0.75 }, lenF: { thigh: 0.7, shin: 0.75 } }),
    end: P(SIDE, { legN: [36, -36, 80], legF: [-2, -4, 80], lenN: { thigh: 0.7, shin: 0.85 }, lenF: { thigh: 0.7, shin: 0.75 } }),
  },
  'b-sideplank-knees': {
    view: 'front', muscles: ['gluteMed', 'obliques'], arrows: [{ at: 'pelvis', offset: 10 }],
    start: { x: 118, y: 117, torso: 154, neck: 160, armF: [-88, 180], armN: [-15, 10], legN: [-2, -10, 80], legF: [-2, -10, 80], lenN: { shin: 0.4 }, lenF: { shin: 0.4 } },
    end: { x: 118, y: 106, torso: 168, neck: 170, armF: [-88, 180], armN: [-15, 10], legN: [-17, -20, 80], legF: [-17, -20, 80], lenN: { shin: 0.4 }, lenF: { shin: 0.4 } },
  },
  'b-copenhagen-bent': {
    view: 'front', muscles: ['adductor'], musclesSide: 'N', arrows: [{ at: 'pelvis', offset: 10 }],
    props: [{ type: 'bench', x: 142, y: 86, w: 44 }],
    start: { x: 118, y: 116, torso: 156, neck: 160, armF: [-88, 180], armN: [-15, 10], legN: [22, -30, 80], legF: [-4, -4, 90], lenN: { shin: 0.55 } },
    end: { x: 120, y: 100, torso: 186, neck: 180, armF: [-88, 180], armN: [-15, 10], legN: [-2, -40, 80], legF: [-2, -2, 90], lenN: { shin: 0.55 } },
  },
  'b-sideplank': {
    view: 'front', muscles: ['gluteMed', 'obliques'], arrows: [{ at: 'pelvis', offset: 10 }],
    start: { x: 120, y: 117, torso: 154, neck: 160, armF: [-88, 180], armN: [-15, 10], legN: [-6, -6, 90], legF: [-8, -8, 90] },
    end: { x: 120, y: 103, torso: 168, neck: 170, armF: [-88, 180], armN: [-15, 10], legN: [-18, -18, 72], legF: [-20, -20, 70] },
  },
  'b-slbridge': {
    view: 'side', muscles: ['glute', 'hamstring'], musclesSide: 'N', arrows: [{ at: 'pelvis', offset: -10 }],
    start: P(SUP, { legF: [60, 60, 150] }),
    end: { x: 115, y: 100, torso: 208, neck: 180, armN: [0, 0], armF: [2, 2], legN: [20, -81, 0], legF: [22, 22, 112] },
  },
  'b-sideplank-lift': {
    view: 'front', muscles: ['gluteMed', 'obliques'], arrows: [{ at: 'legN.foot', offset: -8 }],
    start: { x: 120, y: 103, torso: 168, neck: 170, armF: [-88, 180], armN: [-15, 10], legN: [-18, -18, 72], legF: [-20, -20, 70] },
    end: { x: 120, y: 103, torso: 168, neck: 170, armF: [-88, 180], armN: [-15, 10], legN: [8, 8, 98], legF: [-20, -20, 70] },
  },
  'b-slbridge-march': {
    view: 'side', muscles: ['glute', 'hamstring'], arrows: [{ at: 'legF.foot' }],
    start: { x: 115, y: 100, torso: 208, neck: 180, armN: [0, 0], armF: [2, 2], legN: [20, -81, 0], legF: [20, -81, 0] },
    end: { x: 115, y: 100, torso: 208, neck: 180, armN: [0, 0], armF: [2, 2], legN: [20, -81, 0], legF: [80, -5, 85] },
  },
  'b-copenhagen-long': {
    view: 'front', muscles: ['adductor'], musclesSide: 'N', arrows: [{ at: 'pelvis', offset: 10 }],
    props: [{ type: 'bench', x: 160, y: 92, w: 34 }],
    start: { x: 112, y: 116, torso: 160, neck: 165, armF: [-88, 180], armN: [-15, 10], legN: [10, 10, 90], legF: [-6, -6, 90] },
    end: { x: 114, y: 100, torso: 184, neck: 180, armF: [-88, 180], armN: [-15, 10], legN: [-4, -4, 86], legF: [-4, -4, 86] },
  },

  // ── C: Single leg / level pelvis ───────────────────────────
  'c-slstand': {
    view: 'front', muscles: ['gluteMed'], arrows: [{ at: 'legF.foot' }],
    start: FSTAND,
    end: P(FSTAND, { legF: [-95, -95, 170], lenF: { thigh: 0.55, shin: 0.85 }, armN: [-60, -60], armF: [-120, -120] }),
  },
  'c-splitshift': {
    view: 'side', muscles: ['glute', 'quad'], arrows: [{ at: 'pelvis', offset: -10 }],
    start: { x: 92, y: 64, torso: 90, armN: [-95, -88], armF: [-85, -80], legN: [-74, -96, 0], legF: [-110, -110, -20] },
    end: { x: 104, y: 66, torso: 92, armN: [-95, -88], armF: [-85, -80], legN: [-92, -100, 0], legF: [-128, -125, -40] },
  },
  'c-stepup-low': {
    view: 'side', muscles: ['glute', 'quad'], arrows: [{ at: 'pelvis', offset: -12 }],
    props: [{ type: 'step', x: 108, w: 46, h: 14 }],
    start: { x: 100, y: 62, torso: 95, armN: [-90, -80], armF: [-95, -85], legN: [-45, -90, 0], legF: [-95, -95, 0] },
    end: { x: 124, y: 48, torso: 92, armN: [-95, -85], armF: [-85, -80], legN: [-90, -90, 0], legF: [-100, -140, -50] },
  },
  'c-curtsy-wall': {
    view: 'side', muscles: ['gluteMed', 'glute'], arrows: [{ at: 'armN.hand', offset: 8 }, { at: 'pelvis', offset: -10 }],
    props: [{ type: 'wall', x: 176 }],
    start: { x: 135, y: 62, torso: 92, neck: 95, armN: [-10, 5], armF: [-8, 8], legN: [-90, -90, 0], legF: [-90, -90, 0] },
    end: { x: 112, y: 86, torso: 40, neck: 35, armN: [38, 40], armF: [40, 42], legN: [-28, -100, 0], legF: [-140, -175, -100] },
  },
  'c-stepup-high': {
    view: 'side', muscles: ['glute', 'quad'], arrows: [{ at: 'pelvis', offset: -12 }],
    props: [{ type: 'step', x: 110, w: 46, h: 26 }],
    start: { x: 98, y: 64, torso: 98, armN: [-90, -80], armF: [-95, -85], legN: [-22, -100, 0], legF: [-95, -95, 0] },
    end: { x: 126, y: 36, torso: 92, armN: [-95, -85], armF: [-85, -80], legN: [-90, -90, 0], legF: [-100, -140, -50] },
  },
  'c-rdl-supported': {
    view: 'side', muscles: ['glute', 'hamstring'], musclesSide: 'N', arrows: [{ at: 'head', offset: -10 }],
    props: [{ type: 'bench', x: 150, y: 84, w: 36 }],
    start: { x: 100, y: 62, torso: 90, neck: 90, armN: [-90, -88], armF: [-30, -30], legN: [-92, -90, 0], legF: [-95, -95, 0] },
    end: { x: 94, y: 64, torso: 8, neck: 5, armN: [-90, -88], armF: [-50, -45], legN: [-82, -96, 0], legF: [178, 178, -95] },
  },
  'c-march-banded': {
    view: 'side', muscles: ['hipflexor', 'gluteMed'], band: 'knees', arrows: [{ at: 'legN.knee', offset: -8 }],
    start: STAND,
    end: P(STAND, { legN: [-5, -92, -10], armN: [-60, -40], armF: [-115, -100] }),
  },
  'c-slsquat-box': {
    view: 'side', muscles: ['glute', 'quad'], arrows: [{ at: 'pelvis', offset: 10 }],
    props: [{ type: 'box', x: 46, w: 34, h: 32 }],
    start: { x: 92, y: 62, torso: 90, armN: [-80, -60], armF: [-80, -60], legN: [-80, -98, 0], legF: [-70, -70, 10] },
    end: { x: 74, y: 88, torso: 62, neck: 70, armN: [-5, 0], armF: [-3, 2], legN: [-14, -96, 0], legF: [-10, -10, 80] },
  },
  'c-revlunge': {
    view: 'side', muscles: ['glute', 'quad'], arrows: [{ at: 'legF.knee', offset: 10 }],
    start: { x: 126, y: 62, torso: 90, armN: [-95, -88], armF: [-85, -80], legN: [-90, -90, 0], legF: [-90, -90, 0] },
    end: { x: 100, y: 88, torso: 92, armN: [-95, -88], armF: [-85, -80], legN: [-10, -91, 0], legF: [-110, 182, -100] },
  },
  'c-latstep': {
    view: 'front', muscles: ['gluteMed', 'quad'], musclesSide: 'N', arrows: [{ at: 'legF.foot' }],
    props: [{ type: 'step', x: 100, w: 40, h: 16 }],
    start: { x: 102, y: 46, torso: 90, armN: [-60, -60], armF: [-120, -120], legN: [-90, -90, 10], legF: [-100, -95, 170], lenF: { thigh: 0.95 } },
    end: { x: 104, y: 60, torso: 90, armN: [-30, -40], armF: [-150, -140], legN: [-92, -88, 10], legF: [-110, -98, 170], lenN: { thigh: 0.65, shin: 0.92 } },
  },
  'c-rdl-kb': {
    view: 'side', muscles: ['glute', 'hamstring'], musclesSide: 'N', arrows: [{ at: 'head', offset: -10 }], hold: { arm: 'F', type: 'kb' },
    start: { x: 100, y: 62, torso: 90, neck: 90, armN: [-80, -80], armF: [-90, -90], legN: [-92, -90, 0], legF: [-95, -95, 0] },
    end: { x: 94, y: 64, torso: 8, neck: 5, armN: [-60, -60], armF: [-90, -90], legN: [-82, -96, 0], legF: [178, 178, -95] },
  },
  'c-bulgarian': {
    view: 'side', muscles: ['glute', 'quad'], musclesSide: 'N', arrows: [{ at: 'pelvis', offset: -10 }],
    props: [{ type: 'bench', x: 28, y: 94, w: 40 }],
    start: { x: 115, y: 60, torso: 92, armN: [-95, -88], armF: [-85, -80], legN: [-80, -95, 0], legF: [-130, 186, 100] },
    end: { x: 96, y: 86, torso: 95, armN: [-95, -88], armF: [-85, -80], legN: [-10, -107, 0], legF: [-100, 140, 110] },
  },
  'c-latstep-high': {
    view: 'front', muscles: ['gluteMed', 'quad'], musclesSide: 'N', arrows: [{ at: 'legF.foot' }],
    props: [{ type: 'step', x: 100, w: 40, h: 26 }],
    start: { x: 102, y: 36, torso: 90, armN: [-60, -60], armF: [-120, -120], legN: [-90, -90, 10], legF: [-100, -95, 170], lenF: { thigh: 0.95 } },
    end: { x: 104, y: 56, torso: 90, armN: [-30, -40], armF: [-150, -140], legN: [-92, -88, 10], legF: [-110, -98, 170], lenN: { thigh: 0.55, shin: 0.85 } },
  },

  // ── Extras ─────────────────────────────────────────────────
  'x-tyi': {
    view: 'front', noFloor: true, muscles: ['upperback'], props: [MAT], hold: { arm: 'both', type: 'db' }, arrows: [{ at: 'armN.hand', offset: -6 }],
    start: P(TOP, { y: 82, armN: [0, 0], armF: [180, 180] }),
    end: P(TOP, { y: 82, armN: [45, 45], armF: [135, 135] }),
  },
};
