// Optimus — app.js
(function () {
  'use strict';

  // =======================================================================
  // 1. PROGRAMME, CLÉ LOCALSTORAGE, URL FIREBASE & ANATOMIE (19 ZONES)
  // =======================================================================
  const STORAGE_KEY = 'upper_ab_tracker_v2'; // Ancienne clé conservée intacte pour la migration
  const FIREBASE_CFG_KEY = 'upper_ab_firebase_cfg_v1';
  const AUTH_SESSION_KEY = 'upper_ab_auth_v1';
  const THEME_STORAGE_KEY = 'optimus_theme_v1';
  const SIGNUP_GUARD_KEY = 'optimus_signup_guard_v1';
  const FIREBASE_DB_ROOT = 'https://applimuscle-default-rtdb.europe-west1.firebasedatabase.app';
  const SYNTHETIC_EMAIL_DOMAIN = 'applimuscle.local';

  // Clé API Web Firebase
  const DEFAULT_FIREBASE_API_KEY = 'AIzaSyCEstQVNv93SdBSkqfNMQmpl0E32CsDixw';
  const DEFAULT_STRIPE_MONETIZATION = {
    indepUrl: 'https://buy.stripe.com/eVq28r4Uy5pf0gD6sE5Vu03',
    coachUrl: 'https://buy.stripe.com/eVq5kD9aO6tj4wTg3e5Vu02',
    portalUrl: 'https://billing.stripe.com/p/login/14A7sL0Eig3T1kH6sE5Vu00'
  };
  const DEFAULT_COACH_MAX_PROGRESS_STUDENTS = 3;
  const COACH_QUOTA_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 30, 50];

  const DEFAULT_EXERCISES = {
    bench: {
      id: 'bench',
      name: 'Horizontal Bench Press (Hammer Strength)',
      shortName: 'Horizontal Bench Press',
      group: 'Pecs',
      sets: 2,
      minReps: 5,
      maxReps: 8,
      unilateral: false,
      canToggleUnilateral: false
    },
    incline: {
      id: 'incline',
      name: 'Incline Press (Hammer Strength, avec cales)',
      shortName: 'Incline Press (cales)',
      group: 'Pecs',
      sets: 2,
      minReps: 5,
      maxReps: 8,
      unilateral: false,
      canToggleUnilateral: false
    },
    triceps: {
      id: 'triceps',
      name: 'Machine assise Triceps',
      shortName: 'Machine Triceps',
      group: 'Triceps',
      sets: 3,
      minReps: 6,
      maxReps: 9,
      unilateral: false,
      canToggleUnilateral: false
    },
    lat_raises: {
      id: 'lat_raises',
      name: 'Élévations latérales double poulie (manchons + appui dorsal)',
      shortName: 'Élévations latérales poulie',
      group: 'Épaules',
      sets: 3,
      minReps: 7,
      maxReps: 10,
      unilateral: false,
      canToggleUnilateral: true
    },
    abdos_poulie: {
      id: 'abdos_poulie',
      name: 'Abdos à la poulie',
      shortName: 'Abdos à la poulie',
      group: 'Abdos',
      sets: 3,
      minReps: 8,
      maxReps: 12,
      unilateral: false,
      canToggleUnilateral: false
    },
    leg_ext: {
      id: 'leg_ext',
      name: 'Leg Extension',
      shortName: 'Leg Extension',
      group: 'Jambes',
      sets: 2,
      minReps: 8,
      maxReps: 12,
      unilateral: false,
      canToggleUnilateral: true
    },
    panatta_lat: {
      id: 'panatta_lat',
      name: 'Panatta Super Lat (prise neutre, unilatéral)',
      shortName: 'Panatta Super Lat',
      group: 'Dos',
      sets: 2,
      minReps: 5,
      maxReps: 8,
      unilateral: true,
      canToggleUnilateral: true
    },
    low_row: {
      id: 'low_row',
      name: 'Iso-Lateral Low Row (coudes ouverts, finish trapèze médian)',
      shortName: 'Iso-Lateral Low Row',
      group: 'Dos',
      sets: 2,
      minReps: 5,
      maxReps: 8,
      unilateral: false,
      canToggleUnilateral: false
    },
    pullover: {
      id: 'pullover',
      name: 'Panatta Pull Over',
      shortName: 'Panatta Pull Over',
      group: 'Dos',
      sets: 2,
      minReps: 5,
      maxReps: 8,
      unilateral: false,
      canToggleUnilateral: false
    },
    biceps: {
      id: 'biceps',
      name: 'Machine assise Biceps',
      shortName: 'Machine Biceps',
      group: 'Biceps',
      sets: 3,
      minReps: 6,
      maxReps: 9,
      unilateral: false,
      canToggleUnilateral: false
    },
    leg_curl: {
      id: 'leg_curl',
      name: 'Leg Curl',
      shortName: 'Leg Curl',
      group: 'Jambes',
      sets: 2,
      minReps: 8,
      maxReps: 12,
      unilateral: false,
      canToggleUnilateral: true
    }
  };

  const ANATOMY_MUSCLES = {
    pecs:       { name: 'Pectoraux',                group: 'Pecs',    pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    delt_ant:   { name: 'Deltoïdes antérieurs',     group: 'Épaules', pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    delt_lat:   { name: 'Deltoïdes latéraux',       group: 'Épaules', pasAssez: 4, bien: 6, parfaitMin: 9,  parfaitMax: 16 },
    delt_post:  { name: 'Deltoïdes postérieurs',    group: 'Épaules', pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 14 },
    traps:      { name: 'Trapèzes / Rhomboïdes',    group: 'Dos',     pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 14 },
    lats:       { name: 'Grand dorsal',             group: 'Dos',     pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 15 },
    tri_long:   { name: 'Triceps — Chef long',      group: 'Triceps', pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    tri_lat:    { name: 'Triceps — Chef latéral',   group: 'Triceps', pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    tri_med:    { name: 'Triceps — Chef médial',    group: 'Triceps', pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    biceps:     { name: 'Biceps brachial',          group: 'Biceps',  pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    forearms:   { name: 'Avant-bras',               group: 'Biceps',  pasAssez: 2, bien: 4, parfaitMin: 5,  parfaitMax: 12 },
    abs:        { name: 'Abdominaux (Grand droit)', group: 'Abdos',   pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    obliques:   { name: 'Obliques',                 group: 'Abdos',   pasAssez: 2, bien: 4, parfaitMin: 5,  parfaitMax: 10 },
    lower_back: { name: 'Lombaires',                group: 'Dos',     pasAssez: 2, bien: 4, parfaitMin: 5,  parfaitMax: 10 },
    glutes:     { name: 'Fessiers',                 group: 'Jambes',  pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 14 },
    quads:      { name: 'Quadriceps',               group: 'Jambes',  pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    adductors:  { name: 'Adducteurs',               group: 'Jambes',  pasAssez: 2, bien: 4, parfaitMin: 5,  parfaitMax: 10 },
    abductors:  { name: 'Abducteurs (Moyen fessier)', group: 'Jambes', pasAssez: 2, bien: 4, parfaitMin: 5,  parfaitMax: 12 },
    hamstrings: { name: 'Ischio-jambiers',          group: 'Jambes',  pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    calves:     { name: 'Mollets',                  group: 'Jambes',  pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 14 }
  };

  const DEFAULT_ANATOMY_MAP = {
    bench:        { pecs: 1, delt_ant: 0.5, tri_lat: 0.5, tri_med: 0.5, tri_long: 0.25 },
    incline:      { pecs: 1, delt_ant: 0.75, tri_lat: 0.5, tri_med: 0.5, tri_long: 0.25 },
    triceps:      { tri_lat: 1, tri_med: 1, tri_long: 0.75 },
    lat_raises:   { delt_lat: 1, traps: 0.25 },
    abdos_poulie: { abs: 1, obliques: 0.25 },
    leg_ext:      { quads: 1 },
    panatta_lat:  { lats: 1, biceps: 0.25, delt_post: 0.25, forearms: 0.25, traps: 0.25 },
    low_row:      { traps: 1, lats: 0.5, delt_post: 0.5, biceps: 0.25, forearms: 0.25 },
    pullover:     { lats: 1, pecs: 0.25, tri_long: 0.25 },
    biceps:       { biceps: 1, forearms: 0.5 },
    leg_curl:     { hamstrings: 1, calves: 0.25 }
  };

  const INDIRECT_FACTORS = {
    bench: { Triceps: 0.5 },
    incline: { Triceps: 0.5 },
    panatta_lat: { Biceps: 0.25 },
    low_row: { Biceps: 0.25 }
  };

  const GROUP_THRESHOLDS = {
    'Pecs':    { pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    'Dos':     { pasAssez: 4, bien: 7, parfaitMin: 10, parfaitMax: 16 },
    'Épaules': { pasAssez: 4, bien: 6, parfaitMin: 9,  parfaitMax: 16 },
    'Triceps': { pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    'Biceps':  { pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 14 },
    'Abdos':   { pasAssez: 3, bien: 5, parfaitMin: 6,  parfaitMax: 12 },
    'Jambes':  { pasAssez: 4, bien: 6, parfaitMin: 8,  parfaitMax: 16 }
  };
  const DEFAULT_THRESHOLD = { pasAssez: 4, bien: 6, parfaitMin: 8, parfaitMax: 14 };

  const SESSION_A_IDS = ['bench', 'incline', 'triceps', 'lat_raises', 'abdos_poulie', 'leg_ext'];
  const SESSION_B_IDS = ['panatta_lat', 'low_row', 'pullover', 'biceps', 'lat_raises', 'leg_curl'];
  const DEFAULT_EXERCISE_IDS = [
    'bench', 'incline', 'triceps', 'lat_raises', 'abdos_poulie', 'leg_ext',
    'panatta_lat', 'low_row', 'pullover', 'biceps', 'leg_curl'
  ];
  const GROUP_ORDER = ['Pecs', 'Dos', 'Épaules', 'Triceps', 'Biceps', 'Abdos', 'Jambes'];
  const MACHINE_BRANDS = ["Panatta", "Hammer Strength", "Technogym", "Matrix", "Life Fitness", "Cybex", "Nautilus", "Gym80", "Booty Builder", "Precor", "Prime Fitness", "Atlantis", "Arsenal Strength", "Gymleco", "Hoist", "Eleiko", "Watson", "Star Trac", "Freemotion", "Poulies & Charges libres"];

  const MACHINE_LIBRARY = [{"id": "panatta_lat", "brand": "Panatta", "name": "Panatta Super Lat (prise neutre, unilatéral)", "shortName": "Panatta Super Lat", "group": "Dos", "sets": 2, "minReps": 5, "maxReps": 8, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "pullover", "brand": "Panatta", "name": "Panatta Pull Over", "shortName": "Panatta Pull Over", "group": "Dos", "sets": 2, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "pan_bench", "brand": "Panatta", "name": "Panatta Super Horizontal Bench Press", "shortName": "Panatta Horizontal Bench", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_incline", "brand": "Panatta", "name": "Panatta Super Incline Chest Press", "shortName": "Panatta Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_decline", "brand": "Panatta", "name": "Panatta Super Declined Chest Press", "shortName": "Panatta Declined Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_pecdeck", "brand": "Panatta", "name": "Panatta Super Peck Back (Pec Deck)", "shortName": "Panatta Pec Deck", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "pan_highrow", "brand": "Panatta", "name": "Panatta Super High Row", "shortName": "Panatta Super High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "pan_rowcirc", "brand": "Panatta", "name": "Panatta Super Rowing Circular", "shortName": "Panatta Rowing Circular", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "pan_vertrow", "brand": "Panatta", "name": "Panatta Super Vertical Row", "shortName": "Panatta Vertical Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "pan_deltpress", "brand": "Panatta", "name": "Panatta Super Deltoid Press", "shortName": "Panatta Deltoid Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_latraise", "brand": "Panatta", "name": "Panatta FreeWeight Lateral Deltoid", "shortName": "Panatta Lateral Deltoid", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "pan_reardelt", "brand": "Panatta", "name": "Panatta Rear Deltoid / Peck Back inversé", "shortName": "Panatta Rear Deltoid", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "pan_armcurl", "brand": "Panatta", "name": "Panatta Super Arm Curl (Biceps)", "shortName": "Panatta Arm Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "pan_triceps", "brand": "Panatta", "name": "Panatta Triceps Press / Dip Machine", "shortName": "Panatta Triceps Press", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "pan_tri_ovh", "brand": "Panatta", "name": "Panatta Overhead Triceps Extension", "shortName": "Panatta Overhead Triceps", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_long": 1, "tri_lat": 0.75, "tri_med": 0.75}}, {"id": "pan_forearm", "brand": "Panatta", "name": "Panatta Forearm / Wrist Curl Machine", "shortName": "Panatta Forearm Machine", "group": "Biceps", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"forearms": 1, "biceps": 0.25}}, {"id": "pan_pendulum", "brand": "Panatta", "name": "Panatta Super Pendulum Squat", "shortName": "Panatta Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_hacksquat", "brand": "Panatta", "name": "Panatta Super Hack Squat", "shortName": "Panatta Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_legpress", "brand": "Panatta", "name": "Panatta Super Leg Press 45°", "shortName": "Panatta Leg Press 45°", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_legext", "brand": "Panatta", "name": "Panatta Leg Extension Circular", "shortName": "Panatta Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "pan_legcurl", "brand": "Panatta", "name": "Panatta Seated / Standing Leg Curl", "shortName": "Panatta Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pan_hipthrust", "brand": "Panatta", "name": "Panatta Super Glute Builder (Hip Thrust)", "shortName": "Panatta Glute Builder", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "pan_calf", "brand": "Panatta", "name": "Panatta Standing / Seated Calf Machine", "shortName": "Panatta Calf Machine", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "pan_abcrunch", "brand": "Panatta", "name": "Panatta Ab Crunch Machine", "shortName": "Panatta Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "pan_abductor", "brand": "Panatta", "name": "Panatta Hip Abductor Machine", "shortName": "Panatta Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "pan_vertchest", "brand": "Panatta", "name": "Panatta Super Vertical Chest Press", "shortName": "Panatta Vertical Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_chestfly", "brand": "Panatta", "name": "Panatta Super Chest Flight (Écartés convergent)", "shortName": "Panatta Chest Flight", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "pan_widechest", "brand": "Panatta", "name": "Panatta Super Wide Chest Press", "shortName": "Panatta Wide Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_tbar", "brand": "Panatta", "name": "Panatta Super T-Bar Row (appui poitrine)", "shortName": "Panatta T-Bar Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "pan_lowrow", "brand": "Panatta", "name": "Panatta Super Low Row (unilatéral)", "shortName": "Panatta Super Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "pan_dualpull", "brand": "Panatta", "name": "Panatta Super Dual Lat Pulldown", "shortName": "Panatta Dual Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "pan_shrug", "brand": "Panatta", "name": "Panatta Super Shrug Machine", "shortName": "Panatta Shrug Machine", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"traps": 1, "forearms": 0.25}}, {"id": "pan_lowerback", "brand": "Panatta", "name": "Panatta Lower Back Machine", "shortName": "Panatta Lower Back", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "pan_frontdelt", "brand": "Panatta", "name": "Panatta Super Front Deltoid Press", "shortName": "Panatta Front Deltoid", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pan_preacher", "brand": "Panatta", "name": "Panatta Super Scott Bench / Preacher Curl", "shortName": "Panatta Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "pan_squat", "brand": "Panatta", "name": "Panatta Super Squat Machine", "shortName": "Panatta Super Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_beltsquat", "brand": "Panatta", "name": "Panatta Super Belt Squat", "shortName": "Panatta Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_horizpress", "brand": "Panatta", "name": "Panatta Horizontal Leg Press", "shortName": "Panatta Horizontal Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pan_lyingcurl", "brand": "Panatta", "name": "Panatta Lying Leg Curl (Ischios allongé)", "shortName": "Panatta Lying Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pan_adductor", "brand": "Panatta", "name": "Panatta Hip Adductor Machine", "shortName": "Panatta Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "pan_glute_kick", "brand": "Panatta", "name": "Panatta Super Standing Glute (Kickback)", "shortName": "Panatta Standing Glute", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "pan_rotary", "brand": "Panatta", "name": "Panatta Rotary Torso (Obliques)", "shortName": "Panatta Rotary Torso", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "bench", "brand": "Hammer Strength", "name": "Horizontal Bench Press (Hammer Strength)", "shortName": "Horizontal Bench Press", "group": "Pecs", "sets": 2, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "incline", "brand": "Hammer Strength", "name": "Incline Press (Hammer Strength, avec cales)", "shortName": "Incline Press (cales)", "group": "Pecs", "sets": 2, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "low_row", "brand": "Hammer Strength", "name": "Iso-Lateral Low Row (coudes ouverts, finish trapèze médian)", "shortName": "Iso-Lateral Low Row", "group": "Dos", "sets": 2, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_decline", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Decline Press", "shortName": "HS Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_widechest", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Wide Chest Press", "shortName": "HS Wide Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_highrow", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral High Row", "shortName": "HS High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_dyrow", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral D.Y. Row", "shortName": "HS D.Y. Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_pulldown", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Front Lat Pulldown", "shortName": "HS Front Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "hs_shoulder", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Shoulder Press", "shortName": "HS Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_dip", "brand": "Hammer Strength", "name": "Hammer Strength Seated Dip (Triceps)", "shortName": "HS Seated Dip", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "hs_biceps", "brand": "Hammer Strength", "name": "Hammer Strength MTS Biceps Curl", "shortName": "HS Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "hs_gripper", "brand": "Hammer Strength", "name": "Hammer Strength Gripper (Avant-bras)", "shortName": "HS Gripper", "group": "Biceps", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"forearms": 1, "biceps": 0.25}}, {"id": "hs_shrug", "brand": "Hammer Strength", "name": "Hammer Strength Ground Base Shrug", "shortName": "HS Shrug", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"traps": 1, "forearms": 0.25}}, {"id": "hs_vsquat", "brand": "Hammer Strength", "name": "Hammer Strength V-Squat", "shortName": "HS V-Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "hs_legpress", "brand": "Hammer Strength", "name": "Hammer Strength Linear Leg Press", "shortName": "HS Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "hs_beltsquat", "brand": "Hammer Strength", "name": "Hammer Strength Belt Squat", "shortName": "HS Belt Squat", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "hs_legext", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Leg Extension", "shortName": "HS Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "hs_legcurl", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Kneeling Leg Curl", "shortName": "HS Kneeling Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "hs_calf", "brand": "Hammer Strength", "name": "Hammer Strength Seated Calf Raise", "shortName": "HS Seated Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "hs_superinc", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Super Incline Press", "shortName": "HS Super Incline", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_mts_chest", "brand": "Hammer Strength", "name": "Hammer Strength MTS Chest Press", "shortName": "HS MTS Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_mts_inc", "brand": "Hammer Strength", "name": "Hammer Strength MTS Incline Press", "shortName": "HS MTS Incline", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "hs_pecfly", "brand": "Hammer Strength", "name": "Hammer Strength Select Pec Fly", "shortName": "HS Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "hs_reardelt", "brand": "Hammer Strength", "name": "Hammer Strength Select Rear Delt", "shortName": "HS Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "hs_mts_pull", "brand": "Hammer Strength", "name": "Hammer Strength MTS Front Pulldown", "shortName": "HS MTS Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "hs_mts_row", "brand": "Hammer Strength", "name": "Hammer Strength MTS Row", "shortName": "HS MTS Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_iso_row", "brand": "Hammer Strength", "name": "Hammer Strength Iso-Lateral Row (prise haute/basse)", "shortName": "HS Iso-Lateral Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_tbar", "brand": "Hammer Strength", "name": "Hammer Strength Plate-Loaded T-Bar Row", "shortName": "HS T-Bar Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "hs_latraise", "brand": "Hammer Strength", "name": "Hammer Strength Select Lateral Raise", "shortName": "HS Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "hs_preacher", "brand": "Hammer Strength", "name": "Hammer Strength Plate-Loaded Seated Biceps (Preacher)", "shortName": "HS Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "hs_mts_tri", "brand": "Hammer Strength", "name": "Hammer Strength MTS Triceps Extension", "shortName": "HS MTS Triceps", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "hs_pendulum", "brand": "Hammer Strength", "name": "Hammer Strength Plate-Loaded Pendulum Squat", "shortName": "HS Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "hs_hacksquat", "brand": "Hammer Strength", "name": "Hammer Strength Linear Hack Squat", "shortName": "HS Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "hs_seatedcurl", "brand": "Hammer Strength", "name": "Hammer Strength Select Seated Leg Curl", "shortName": "HS Seated Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "hs_glutedrive", "brand": "Hammer Strength", "name": "Hammer Strength Glute Drive (Hip Thrust)", "shortName": "HS Glute Drive", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "hs_adductor", "brand": "Hammer Strength", "name": "Hammer Strength Select Hip Adduction", "shortName": "HS Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "hs_abductor", "brand": "Hammer Strength", "name": "Hammer Strength Select Hip Abduction", "shortName": "HS Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "hs_abcrunch", "brand": "Hammer Strength", "name": "Hammer Strength MTS Abdominal Crunch", "shortName": "HS MTS Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "tg_chest", "brand": "Technogym", "name": "Technogym Pure Chest Press", "shortName": "Technogym Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_incline", "brand": "Technogym", "name": "Technogym Pure Incline Chest Press", "shortName": "Technogym Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_pecfly", "brand": "Technogym", "name": "Technogym Selection Pec Fly (Pectoraux)", "shortName": "Technogym Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "tg_reardelt", "brand": "Technogym", "name": "Technogym Selection Rear Delt (Oiseau machine)", "shortName": "Technogym Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "tg_pulldown", "brand": "Technogym", "name": "Technogym Pure Pulldown", "shortName": "Technogym Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "tg_lowrow", "brand": "Technogym", "name": "Technogym Pure Low Row", "shortName": "Technogym Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "tg_row", "brand": "Technogym", "name": "Technogym Pure Row (Tirage horizontal)", "shortName": "Technogym Pure Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "tg_shoulder", "brand": "Technogym", "name": "Technogym Pure Shoulder Press", "shortName": "Technogym Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_latraise", "brand": "Technogym", "name": "Technogym Selection Lateral Raise", "shortName": "Technogym Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "tg_biceps", "brand": "Technogym", "name": "Technogym Pure Biceps Curl", "shortName": "Technogym Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "tg_triceps", "brand": "Technogym", "name": "Technogym Selection Arm Extension (Triceps)", "shortName": "Technogym Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "tg_legpress", "brand": "Technogym", "name": "Technogym Pure Linear Leg Press", "shortName": "Technogym Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "tg_legext", "brand": "Technogym", "name": "Technogym Selection Leg Extension", "shortName": "Technogym Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "tg_legcurl", "brand": "Technogym", "name": "Technogym Selection Seated Leg Curl", "shortName": "Technogym Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "tg_hipthrust", "brand": "Technogym", "name": "Technogym Pure Hip Thrust", "shortName": "Technogym Hip Thrust", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "tg_adductor", "brand": "Technogym", "name": "Technogym Selection Adductor", "shortName": "Technogym Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "tg_abductor", "brand": "Technogym", "name": "Technogym Selection Hip Abductor (Abducteurs / Moyen fessier)", "shortName": "Technogym Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "tg_abcrunch", "brand": "Technogym", "name": "Technogym Selection Abdominal Crunch", "shortName": "Technogym Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "tg_rotary", "brand": "Technogym", "name": "Technogym Selection Rotary Torso (Obliques)", "shortName": "Technogym Rotary Torso", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "tg_lowerback", "brand": "Technogym", "name": "Technogym Selection Lower Back", "shortName": "Technogym Lower Back", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "tg_calf", "brand": "Technogym", "name": "Technogym Pure Standing Calf", "shortName": "Technogym Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "tg_widechest", "brand": "Technogym", "name": "Technogym Pure Wide Chest Press", "shortName": "Technogym Wide Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_decline", "brand": "Technogym", "name": "Technogym Pure Decline Chest Press", "shortName": "Technogym Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_sel_chest", "brand": "Technogym", "name": "Technogym Selection Chest Press", "shortName": "Technogym Sel. Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_vert_tract", "brand": "Technogym", "name": "Technogym Selection Vertical Traction (Lat Pulldown)", "shortName": "Technogym Vert. Traction", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "tg_highrow", "brand": "Technogym", "name": "Technogym Pure High Row", "shortName": "Technogym High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "tg_dipchin", "brand": "Technogym", "name": "Technogym Selection Chin/Dip Assist (Dips & Tractions)", "shortName": "Technogym Chin/Dip", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.75, "tri_med": 0.75, "tri_long": 0.5}}, {"id": "tg_sel_sh", "brand": "Technogym", "name": "Technogym Selection Shoulder Press", "shortName": "Technogym Sel. Shoulder", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "tg_sel_bi", "brand": "Technogym", "name": "Technogym Selection Arm Curl (Biceps)", "shortName": "Technogym Sel. Biceps", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "tg_hacksquat", "brand": "Technogym", "name": "Technogym Pure Hack Squat", "shortName": "Technogym Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "tg_beltsquat", "brand": "Technogym", "name": "Technogym Pure Belt Squat", "shortName": "Technogym Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "tg_rearkick", "brand": "Technogym", "name": "Technogym Pure Rear Kick (Fessiers)", "shortName": "Technogym Rear Kick", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "tg_lyingcurl", "brand": "Technogym", "name": "Technogym Selection Leg Curl (Allongé)", "shortName": "Technogym Lying Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "tg_stand_abd", "brand": "Technogym", "name": "Technogym Pure Standing Abductor", "shortName": "Technogym Stand. Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "mx_chest", "brand": "Matrix", "name": "Matrix Converging Chest Press", "shortName": "Matrix Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "mx_incline", "brand": "Matrix", "name": "Matrix Magnum Incline Chest Press", "shortName": "Matrix Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "mx_pecfly", "brand": "Matrix", "name": "Matrix Pec Fly (Pectoraux)", "shortName": "Matrix Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "mx_reardelt", "brand": "Matrix", "name": "Matrix Rear Delt Fly", "shortName": "Matrix Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "mx_pulldown", "brand": "Matrix", "name": "Matrix Diverging Lat Pulldown", "shortName": "Matrix Lat Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "mx_row", "brand": "Matrix", "name": "Matrix Diverging Seated Row", "shortName": "Matrix Seated Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "mx_shoulder", "brand": "Matrix", "name": "Matrix Converging Shoulder Press", "shortName": "Matrix Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "mx_latraise", "brand": "Matrix", "name": "Matrix Lateral Raise Machine", "shortName": "Matrix Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "mx_biceps", "brand": "Matrix", "name": "Matrix Biceps Curl Machine", "shortName": "Matrix Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "mx_triceps", "brand": "Matrix", "name": "Matrix Triceps Press / Extension", "shortName": "Matrix Triceps Press", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "mx_legpress", "brand": "Matrix", "name": "Matrix Magnum 45° Leg Press", "shortName": "Matrix Leg Press 45°", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "mx_hacksquat", "brand": "Matrix", "name": "Matrix Magnum Hack Squat", "shortName": "Matrix Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "mx_legext", "brand": "Matrix", "name": "Matrix Leg Extension", "shortName": "Matrix Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "mx_seatedcurl", "brand": "Matrix", "name": "Matrix Seated Leg Curl", "shortName": "Matrix Seated Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "mx_lyingcurl", "brand": "Matrix", "name": "Matrix Lying Leg Curl (Ischios allongé)", "shortName": "Matrix Lying Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "mx_glute", "brand": "Matrix", "name": "Matrix Glute Trainer", "shortName": "Matrix Glute Trainer", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "mx_adductor", "brand": "Matrix", "name": "Matrix Hip Adductor", "shortName": "Matrix Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "mx_abcrunch", "brand": "Matrix", "name": "Matrix Abdominal Crunch", "shortName": "Matrix Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "mx_rotary", "brand": "Matrix", "name": "Matrix Rotary Torso (Obliques)", "shortName": "Matrix Rotary Torso", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "mx_backext", "brand": "Matrix", "name": "Matrix Back Extension (Lombaires)", "shortName": "Matrix Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "mx_calf", "brand": "Matrix", "name": "Matrix Calf Extension", "shortName": "Matrix Calf Extension", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "mx_abductor", "brand": "Matrix", "name": "Matrix Hip Abductor", "shortName": "Matrix Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "mx_decline", "brand": "Matrix", "name": "Matrix Magnum Decline Chest Press", "shortName": "Matrix Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "mx_widechest", "brand": "Matrix", "name": "Matrix Magnum Wide Chest Press", "shortName": "Matrix Wide Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "mx_lowrow", "brand": "Matrix", "name": "Matrix Magnum Low Row (Plate-Loaded)", "shortName": "Matrix Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "mx_highrow", "brand": "Matrix", "name": "Matrix Magnum High Row (Plate-Loaded)", "shortName": "Matrix High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "mx_tbar", "brand": "Matrix", "name": "Matrix Magnum Chest-Supported T-Bar Row", "shortName": "Matrix T-Bar Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "mx_preacher", "brand": "Matrix", "name": "Matrix Magnum Plate-Loaded Biceps Curl", "shortName": "Matrix PL Biceps", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "mx_dip", "brand": "Matrix", "name": "Matrix Magnum Seated Dip (Triceps)", "shortName": "Matrix Seated Dip", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "mx_vsquat", "brand": "Matrix", "name": "Matrix Magnum V-Squat", "shortName": "Matrix V-Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "mx_beltsquat", "brand": "Matrix", "name": "Matrix Magnum Belt Squat", "shortName": "Matrix Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "mx_vertpress", "brand": "Matrix", "name": "Matrix Ultra Seated Leg Press", "shortName": "Matrix Seated Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "mx_standcalf", "brand": "Matrix", "name": "Matrix Magnum Standing Calf Raise", "shortName": "Matrix Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "mx_dipchin", "brand": "Matrix", "name": "Matrix Ultra Assisted Chin / Dip", "shortName": "Matrix Assisted Chin/Dip", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "lf_chest", "brand": "Life Fitness", "name": "Life Fitness Signature Chest Press", "shortName": "LF Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "lf_pecfly", "brand": "Life Fitness", "name": "Life Fitness Insignia Pec Fly", "shortName": "LF Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "lf_pulldown", "brand": "Life Fitness", "name": "Life Fitness Signature Lat Pulldown", "shortName": "LF Lat Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "lf_row", "brand": "Life Fitness", "name": "Life Fitness Signature Seated Row", "shortName": "LF Seated Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "lf_shoulder", "brand": "Life Fitness", "name": "Life Fitness Insignia Shoulder Press", "shortName": "LF Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "lf_biceps", "brand": "Life Fitness", "name": "Life Fitness Signature Biceps Curl", "shortName": "LF Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "lf_triceps", "brand": "Life Fitness", "name": "Life Fitness Signature Triceps Extension", "shortName": "LF Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "lf_legpress", "brand": "Life Fitness", "name": "Life Fitness Linear Leg Press", "shortName": "LF Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "lf_legext", "brand": "Life Fitness", "name": "Life Fitness Signature Leg Extension", "shortName": "LF Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "lf_legcurl", "brand": "Life Fitness", "name": "Life Fitness Signature Seated Leg Curl", "shortName": "LF Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "lf_adductor", "brand": "Life Fitness", "name": "Life Fitness Signature Hip Adduction", "shortName": "LF Hip Adduction", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "lf_abcrunch", "brand": "Life Fitness", "name": "Life Fitness Insignia Abdominal Crunch", "shortName": "LF Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "lf_rotary", "brand": "Life Fitness", "name": "Life Fitness Signature Torso Rotation", "shortName": "LF Torso Rotation", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "lf_backext", "brand": "Life Fitness", "name": "Life Fitness Signature Back Extension", "shortName": "LF Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "lf_calf", "brand": "Life Fitness", "name": "Life Fitness Signature Calf Extension", "shortName": "LF Calf Extension", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "lf_abductor", "brand": "Life Fitness", "name": "Life Fitness Signature Hip Abduction", "shortName": "LF Hip Abduction", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "lf_incline", "brand": "Life Fitness", "name": "Life Fitness Signature Incline Press", "shortName": "LF Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "lf_decline", "brand": "Life Fitness", "name": "Life Fitness Signature Decline Press", "shortName": "LF Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "lf_reardelt", "brand": "Life Fitness", "name": "Life Fitness Insignia Rear Delt", "shortName": "LF Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "lf_latraise", "brand": "Life Fitness", "name": "Life Fitness Insignia Lateral Raise", "shortName": "LF Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "lf_highrow", "brand": "Life Fitness", "name": "Life Fitness Signature High Row", "shortName": "LF High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "lf_assist_dip", "brand": "Life Fitness", "name": "Life Fitness Signature Assisted Dip / Chin", "shortName": "LF Assisted Dip/Chin", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.75, "tri_med": 0.75, "tri_long": 0.5}}, {"id": "lf_preacher", "brand": "Life Fitness", "name": "Life Fitness Insignia Biceps Curl (Pupitre)", "shortName": "LF Insignia Biceps", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "lf_dip_tri", "brand": "Life Fitness", "name": "Life Fitness Insignia Triceps Press", "shortName": "LF Triceps Press", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "lf_lyingcurl", "brand": "Life Fitness", "name": "Life Fitness Signature Prone Leg Curl", "shortName": "LF Prone Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "lf_glute", "brand": "Life Fitness", "name": "Life Fitness Signature Glute Machine", "shortName": "LF Glute Machine", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "lf_seatedpress", "brand": "Life Fitness", "name": "Life Fitness Insignia Seated Leg Press", "shortName": "LF Seated Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "lf_standcalf", "brand": "Life Fitness", "name": "Life Fitness Signature Standing Calf", "shortName": "LF Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "cy_chest", "brand": "Cybex", "name": "Cybex Eagle Chest Press", "shortName": "Cybex Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "cy_fly", "brand": "Cybex", "name": "Cybex Eagle Fly (Pectoraux)", "shortName": "Cybex Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "cy_reardelt", "brand": "Cybex", "name": "Cybex Eagle Rear Delt", "shortName": "Cybex Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "cy_pulldown", "brand": "Cybex", "name": "Cybex Eagle Lat Pulldown", "shortName": "Cybex Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "cy_row", "brand": "Cybex", "name": "Cybex Eagle Row", "shortName": "Cybex Eagle Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "cy_overhead", "brand": "Cybex", "name": "Cybex Eagle Overhead Press", "shortName": "Cybex Overhead Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "cy_armcurl", "brand": "Cybex", "name": "Cybex Eagle Arm Curl (Biceps)", "shortName": "Cybex Arm Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "cy_armext", "brand": "Cybex", "name": "Cybex Eagle Arm Extension (Triceps)", "shortName": "Cybex Arm Extension", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "cy_squatpress", "brand": "Cybex", "name": "Cybex Squat Press (Leg Press)", "shortName": "Cybex Squat Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "cy_hacksquat", "brand": "Cybex", "name": "Cybex Plate-Loaded Hack Squat", "shortName": "Cybex Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "cy_legext", "brand": "Cybex", "name": "Cybex Eagle Leg Extension", "shortName": "Cybex Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "cy_legcurl", "brand": "Cybex", "name": "Cybex Eagle Seated Leg Curl", "shortName": "Cybex Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "cy_adductor", "brand": "Cybex", "name": "Cybex Eagle Hip Adduction", "shortName": "Cybex Hip Adduction", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "cy_abs", "brand": "Cybex", "name": "Cybex Eagle Abdominal", "shortName": "Cybex Abdominal", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "cy_calf", "brand": "Cybex", "name": "Cybex Eagle Calf", "shortName": "Cybex Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "cy_abductor", "brand": "Cybex", "name": "Cybex Eagle Hip Abduction", "shortName": "Cybex Hip Abduction", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "cy_incline", "brand": "Cybex", "name": "Cybex Plate-Loaded Incline Press", "shortName": "Cybex Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "cy_decline", "brand": "Cybex", "name": "Cybex Plate-Loaded Decline Press", "shortName": "Cybex Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "cy_latraise", "brand": "Cybex", "name": "Cybex Prestige VRS Lateral Raise", "shortName": "Cybex Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "cy_pl_pull", "brand": "Cybex", "name": "Cybex Plate-Loaded Pulldown", "shortName": "Cybex PL Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "cy_pl_row", "brand": "Cybex", "name": "Cybex Plate-Loaded Bent-Over / Seated Row", "shortName": "Cybex PL Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "cy_lyingcurl", "brand": "Cybex", "name": "Cybex Eagle Prone Leg Curl", "shortName": "Cybex Prone Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "cy_glute", "brand": "Cybex", "name": "Cybex Eagle Glute Machine", "shortName": "Cybex Glute Machine", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "cy_rotary", "brand": "Cybex", "name": "Cybex Eagle Torso Rotation", "shortName": "Cybex Torso Rotation", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "cy_backext", "brand": "Cybex", "name": "Cybex Eagle Back Extension", "shortName": "Cybex Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "cy_seatedpress", "brand": "Cybex", "name": "Cybex Eagle Leg Press (Assis)", "shortName": "Cybex Eagle Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "na_chest", "brand": "Nautilus", "name": "Nautilus Nitro Chest Press", "shortName": "Nautilus Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "na_incline", "brand": "Nautilus", "name": "Nautilus Leverage Incline Press", "shortName": "Nautilus Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "na_pullover", "brand": "Nautilus", "name": "Nautilus Nitro Pullover (Grand dorsal)", "shortName": "Nautilus Pullover", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "na_pulldown", "brand": "Nautilus", "name": "Nautilus Nitro Lat Pulldown", "shortName": "Nautilus Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "na_highrow", "brand": "Nautilus", "name": "Nautilus Leverage High Row", "shortName": "Nautilus High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "na_latraise", "brand": "Nautilus", "name": "Nautilus Nitro Lateral Raise", "shortName": "Nautilus Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "na_biceps", "brand": "Nautilus", "name": "Nautilus Nitro Biceps Curl", "shortName": "Nautilus Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "na_triceps", "brand": "Nautilus", "name": "Nautilus Nitro Triceps Extension", "shortName": "Nautilus Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "na_glutedrive", "brand": "Nautilus", "name": "Nautilus Glute Drive (Hip Thrust)", "shortName": "Nautilus Glute Drive", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "na_legpress", "brand": "Nautilus", "name": "Nautilus Leverage Leg Press", "shortName": "Nautilus Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "na_legext", "brand": "Nautilus", "name": "Nautilus Nitro Leg Extension", "shortName": "Nautilus Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "na_legcurl", "brand": "Nautilus", "name": "Nautilus Nitro Prone Leg Curl", "shortName": "Nautilus Prone Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "na_lowerback", "brand": "Nautilus", "name": "Nautilus Nitro Lower Back", "shortName": "Nautilus Lower Back", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "na_abductor", "brand": "Nautilus", "name": "Nautilus Nitro Hip Abduction", "shortName": "Nautilus Hip Abduction", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "na_decline", "brand": "Nautilus", "name": "Nautilus Leverage Decline Chest Press", "shortName": "Nautilus Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "na_pecfly", "brand": "Nautilus", "name": "Nautilus Impact Pec Fly", "shortName": "Nautilus Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "na_reardelt", "brand": "Nautilus", "name": "Nautilus Impact Rear Delt", "shortName": "Nautilus Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "na_shoulder", "brand": "Nautilus", "name": "Nautilus Nitro Overhead Shoulder Press", "shortName": "Nautilus Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "na_midrow", "brand": "Nautilus", "name": "Nautilus Nitro Mid Row", "shortName": "Nautilus Mid Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "na_lowrow", "brand": "Nautilus", "name": "Nautilus Leverage Low Row", "shortName": "Nautilus Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "na_seatedcurl", "brand": "Nautilus", "name": "Nautilus Impact Seated Leg Curl", "shortName": "Nautilus Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "na_adductor", "brand": "Nautilus", "name": "Nautilus Nitro Hip Adduction", "shortName": "Nautilus Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "na_abcrunch", "brand": "Nautilus", "name": "Nautilus Nitro Abdominal Crunch", "shortName": "Nautilus Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "na_calf", "brand": "Nautilus", "name": "Nautilus Impact Seated / Standing Calf", "shortName": "Nautilus Calf Machine", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "g80_chest", "brand": "Gym80", "name": "Gym80 Pure Kraft Chest Press", "shortName": "Gym80 Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "g80_incline", "brand": "Gym80", "name": "Gym80 Pure Kraft Incline Chest Press", "shortName": "Gym80 Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "g80_butterfly", "brand": "Gym80", "name": "Gym80 Sygnum Butterfly (Pec Deck)", "shortName": "Gym80 Butterfly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "g80_pulldown", "brand": "Gym80", "name": "Gym80 Pure Kraft Lat Pulldown", "shortName": "Gym80 Lat Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "g80_dualrow", "brand": "Gym80", "name": "Gym80 Pure Kraft Dual Row", "shortName": "Gym80 Dual Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "g80_shoulder", "brand": "Gym80", "name": "Gym80 Pure Kraft Shoulder Press", "shortName": "Gym80 Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "g80_latraise", "brand": "Gym80", "name": "Gym80 Sygnum Lateral Raise", "shortName": "Gym80 Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "g80_preacher", "brand": "Gym80", "name": "Gym80 Pure Kraft Preacher Curl", "shortName": "Gym80 Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "g80_triceps", "brand": "Gym80", "name": "Gym80 Sygnum Triceps Press", "shortName": "Gym80 Triceps Press", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "g80_pendulum", "brand": "Gym80", "name": "Gym80 Pure Kraft Pendulum Squat", "shortName": "Gym80 Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "g80_legpress", "brand": "Gym80", "name": "Gym80 Pure Kraft Leg Press 45°", "shortName": "Gym80 Leg Press 45°", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "g80_legext", "brand": "Gym80", "name": "Gym80 Sygnum Leg Extension", "shortName": "Gym80 Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "g80_legcurl", "brand": "Gym80", "name": "Gym80 Sygnum Lying Leg Curl", "shortName": "Gym80 Lying Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "g80_calf", "brand": "Gym80", "name": "Gym80 Sygnum Seated Calf", "shortName": "Gym80 Seated Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "g80_abductor", "brand": "Gym80", "name": "Gym80 Sygnum Hip Abductor", "shortName": "Gym80 Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "g80_decline", "brand": "Gym80", "name": "Gym80 Pure Kraft Decline Chest Press", "shortName": "Gym80 Decline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "g80_widechest", "brand": "Gym80", "name": "Gym80 Pure Kraft Wide Chest Press", "shortName": "Gym80 Wide Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "g80_highrow", "brand": "Gym80", "name": "Gym80 Pure Kraft High Row", "shortName": "Gym80 High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "g80_lowrow", "brand": "Gym80", "name": "Gym80 Pure Kraft Low Row", "shortName": "Gym80 Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "g80_pullover", "brand": "Gym80", "name": "Gym80 Sygnum Pullover Machine", "shortName": "Gym80 Pullover", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "g80_reardelt", "brand": "Gym80", "name": "Gym80 Sygnum Butterfly Reverse (Rear Delt)", "shortName": "Gym80 Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "g80_tri_ovh", "brand": "Gym80", "name": "Gym80 Pure Kraft Overhead Triceps", "shortName": "Gym80 Overhead Triceps", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_long": 1, "tri_lat": 0.75, "tri_med": 0.75}}, {"id": "g80_hacksquat", "brand": "Gym80", "name": "Gym80 Pure Kraft Hack Squat", "shortName": "Gym80 Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "g80_beltsquat", "brand": "Gym80", "name": "Gym80 Pure Kraft Belt Squat", "shortName": "Gym80 Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "g80_seatedcurl", "brand": "Gym80", "name": "Gym80 Sygnum Seated Leg Curl", "shortName": "Gym80 Seated Leg Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "g80_hipthrust", "brand": "Gym80", "name": "Gym80 Pure Kraft Glute Builder (Hip Thrust)", "shortName": "Gym80 Hip Thrust", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "g80_adductor", "brand": "Gym80", "name": "Gym80 Sygnum Hip Adductor", "shortName": "Gym80 Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "g80_abcrunch", "brand": "Gym80", "name": "Gym80 Sygnum Abdominal Crunch", "shortName": "Gym80 Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "bb_v8", "brand": "Booty Builder", "name": "Booty Builder Platinum V8 (Hip Thrust)", "shortName": "Booty Builder V8", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "bb_standing", "brand": "Booty Builder", "name": "Booty Builder Standing Hip Thrust", "shortName": "BB Standing Hip Thrust", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "bb_beltsquat", "brand": "Booty Builder", "name": "Booty Builder Belt Squat", "shortName": "BB Belt Squat", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "bb_backext", "brand": "Booty Builder", "name": "Booty Builder 45° Back Extension", "shortName": "BB 45° Back Ext.", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "bb_abductor", "brand": "Booty Builder", "name": "Booty Builder Standing Hip Abductor", "shortName": "BB Standing Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "bb_seated_abd", "brand": "Booty Builder", "name": "Booty Builder Seated Hip Abductor", "shortName": "BB Seated Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "bb_adductor", "brand": "Booty Builder", "name": "Booty Builder Hip Adductor", "shortName": "BB Hip Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "bb_pendulum", "brand": "Booty Builder", "name": "Booty Builder Pendulum Squat", "shortName": "BB Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "bb_hacksquat", "brand": "Booty Builder", "name": "Booty Builder Hack Squat", "shortName": "BB Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "bb_kickback", "brand": "Booty Builder", "name": "Booty Builder Glute Kickback Machine", "shortName": "BB Glute Kickback", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "bb_split", "brand": "Booty Builder", "name": "Booty Builder Split Squat / Lunge Machine", "shortName": "BB Split Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "bb_legpress", "brand": "Booty Builder", "name": "Booty Builder 45° Leg Press", "shortName": "BB Leg Press 45°", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pr_chest", "brand": "Precor", "name": "Precor Discovery Chest Press", "shortName": "Precor Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pr_incline", "brand": "Precor", "name": "Precor Discovery Incline Press", "shortName": "Precor Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pr_pecfly", "brand": "Precor", "name": "Precor Resolute Pec Fly (Pectoraux)", "shortName": "Precor Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "pr_reardelt", "brand": "Precor", "name": "Precor Resolute Rear Delt", "shortName": "Precor Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "pr_pulldown", "brand": "Precor", "name": "Precor Discovery Pulldown", "shortName": "Precor Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "pr_lowrow", "brand": "Precor", "name": "Precor Discovery Diverging Low Row", "shortName": "Precor Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "pr_seatedrow", "brand": "Precor", "name": "Precor Resolute Seated Row", "shortName": "Precor Seated Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "pr_shoulder", "brand": "Precor", "name": "Precor Discovery Shoulder Press", "shortName": "Precor Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pr_latraise", "brand": "Precor", "name": "Precor Vitality Lateral Raise", "shortName": "Precor Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "pr_biceps", "brand": "Precor", "name": "Precor Resolute Biceps Curl", "shortName": "Precor Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "pr_triceps", "brand": "Precor", "name": "Precor Resolute Triceps Extension", "shortName": "Precor Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "pr_legpress", "brand": "Precor", "name": "Precor Discovery Angled Leg Press", "shortName": "Precor Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pr_hacksquat", "brand": "Precor", "name": "Precor Discovery Hack Squat", "shortName": "Precor Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pr_legext", "brand": "Precor", "name": "Precor Resolute Leg Extension", "shortName": "Precor Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "pr_seatedcurl", "brand": "Precor", "name": "Precor Resolute Seated Leg Curl", "shortName": "Precor Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pr_pronecurl", "brand": "Precor", "name": "Precor Resolute Prone Leg Curl", "shortName": "Precor Prone Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pr_adductor", "brand": "Precor", "name": "Precor Resolute Inner Thigh (Adductor)", "shortName": "Precor Adductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "pr_abductor", "brand": "Precor", "name": "Precor Resolute Outer Thigh (Abductor)", "shortName": "Precor Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "pr_abcrunch", "brand": "Precor", "name": "Precor Resolute Abdominal Crunch", "shortName": "Precor Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "pr_backext", "brand": "Precor", "name": "Precor Resolute Back Extension", "shortName": "Precor Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "pm_chest", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Chest Press (SmartStrength)", "shortName": "Prime Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pm_incline", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Incline Press", "shortName": "Prime Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pm_fly", "brand": "Prime Fitness", "name": "Prime Hybrid Chest Fly / Pec Deck", "shortName": "Prime Chest Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "pm_pulldown", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Lat Pulldown", "shortName": "Prime Lat Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "pm_extremerow", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Extreme Row", "shortName": "Prime Extreme Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "pm_seatedrow", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Seated Row", "shortName": "Prime Seated Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "pm_shoulder", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Shoulder Press", "shortName": "Prime Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "pm_latraise", "brand": "Prime Fitness", "name": "Prime Standing Lateral Raise", "shortName": "Prime Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "pm_reardelt", "brand": "Prime Fitness", "name": "Prime Rear Delt Fly", "shortName": "Prime Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "pm_preacher", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Preacher Curl", "shortName": "Prime Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "pm_triceps", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Triceps Extension", "shortName": "Prime Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "pm_squat", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Squat", "shortName": "Prime Squat Machine", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pm_legpress", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Leg Press", "shortName": "Prime Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "pm_legext", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Leg Extension", "shortName": "Prime Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "pm_seatedcurl", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Seated Leg Curl", "shortName": "Prime Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pm_lyingcurl", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Lying Leg Curl", "shortName": "Prime Lying Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "pm_abductor", "brand": "Prime Fitness", "name": "Prime Hip Abductor", "shortName": "Prime Abductor", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "pm_abcrunch", "brand": "Prime Fitness", "name": "Prime Plate-Loaded Ab Crunch", "shortName": "Prime Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "at_chest", "brand": "Atlantis", "name": "Atlantis Converging Chest Press", "shortName": "Atlantis Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "at_incline", "brand": "Atlantis", "name": "Atlantis Plate-Loaded Incline Press", "shortName": "Atlantis Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "at_pecdeck", "brand": "Atlantis", "name": "Atlantis Precision Pec Deck", "shortName": "Atlantis Pec Deck", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "at_pulldown", "brand": "Atlantis", "name": "Atlantis Plate-Loaded Lat Pulldown", "shortName": "Atlantis Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "at_highrow", "brand": "Atlantis", "name": "Atlantis Plate-Loaded High Row", "shortName": "Atlantis High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "at_lowrow", "brand": "Atlantis", "name": "Atlantis Plate-Loaded Low Row", "shortName": "Atlantis Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "at_pullover", "brand": "Atlantis", "name": "Atlantis Pullover Machine", "shortName": "Atlantis Pullover", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "at_shoulder", "brand": "Atlantis", "name": "Atlantis Converging Shoulder Press", "shortName": "Atlantis Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "at_latraise", "brand": "Atlantis", "name": "Atlantis Standing Lateral Raise", "shortName": "Atlantis Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "at_reardelt", "brand": "Atlantis", "name": "Atlantis Rear Delt Machine", "shortName": "Atlantis Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "at_preacher", "brand": "Atlantis", "name": "Atlantis Plate-Loaded Preacher Curl", "shortName": "Atlantis Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "at_triceps", "brand": "Atlantis", "name": "Atlantis Triceps Press / Dip Machine", "shortName": "Atlantis Triceps Press", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "at_pendulum", "brand": "Atlantis", "name": "Atlantis Pendulum Squat", "shortName": "Atlantis Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "at_hacksquat", "brand": "Atlantis", "name": "Atlantis Hack Squat", "shortName": "Atlantis Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "at_legpress", "brand": "Atlantis", "name": "Atlantis 45° Leg Press", "shortName": "Atlantis Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "at_legext", "brand": "Atlantis", "name": "Atlantis Precision Leg Extension", "shortName": "Atlantis Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "at_lyingcurl", "brand": "Atlantis", "name": "Atlantis Lying Leg Curl", "shortName": "Atlantis Lying Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "at_standcalf", "brand": "Atlantis", "name": "Atlantis Standing Calf Raise", "shortName": "Atlantis Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "as_chest", "brand": "Arsenal Strength", "name": "Arsenal Strength M1 Chest Press", "shortName": "Arsenal Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "as_incline", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Incline Press", "shortName": "Arsenal Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "as_pulldown", "brand": "Arsenal Strength", "name": "Arsenal Strength M1 Lat Pulldown", "shortName": "Arsenal Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "as_lowrow", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Low Row", "shortName": "Arsenal Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "as_tbar", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded T-Bar Row", "shortName": "Arsenal T-Bar Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "as_shoulder", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Shoulder Press", "shortName": "Arsenal Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "as_latraise", "brand": "Arsenal Strength", "name": "Arsenal Strength Standing Lateral Raise", "shortName": "Arsenal Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "as_biceps", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Biceps Curl", "shortName": "Arsenal Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "as_triceps", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Triceps Dip", "shortName": "Arsenal Triceps Dip", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "as_pendulum", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Pendulum Squat", "shortName": "Arsenal Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "as_legpress", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Linear Leg Press", "shortName": "Arsenal Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "as_vertpress", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Vertical Leg Press", "shortName": "Arsenal Vert. Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "as_hacksquat", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Linear Hack Squat", "shortName": "Arsenal Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "as_beltsquat", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Belt Squat", "shortName": "Arsenal Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "as_glutedrive", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Hip Thrust", "shortName": "Arsenal Hip Thrust", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "as_standcalf", "brand": "Arsenal Strength", "name": "Arsenal Strength Reloaded Standing Calf", "shortName": "Arsenal Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "gl_chest", "brand": "Gymleco", "name": "Gymleco Plate-Loaded Chest Press", "shortName": "Gymleco Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "gl_incline", "brand": "Gymleco", "name": "Gymleco Plate-Loaded Incline Press", "shortName": "Gymleco Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "gl_pecdeck", "brand": "Gymleco", "name": "Gymleco Pec Deck Fly", "shortName": "Gymleco Pec Deck", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "gl_pulldown", "brand": "Gymleco", "name": "Gymleco Lat Pulldown Machine", "shortName": "Gymleco Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "gl_lowrow", "brand": "Gymleco", "name": "Gymleco Low Row (Iso-Latéral)", "shortName": "Gymleco Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "gl_highrow", "brand": "Gymleco", "name": "Gymleco High Row Machine", "shortName": "Gymleco High Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "gl_shoulder", "brand": "Gymleco", "name": "Gymleco Shoulder Press", "shortName": "Gymleco Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "gl_latraise", "brand": "Gymleco", "name": "Gymleco Lateral Raise Machine", "shortName": "Gymleco Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "gl_reardelt", "brand": "Gymleco", "name": "Gymleco Rear Delt Machine", "shortName": "Gymleco Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "gl_biceps", "brand": "Gymleco", "name": "Gymleco Biceps Curl Machine", "shortName": "Gymleco Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "gl_triceps", "brand": "Gymleco", "name": "Gymleco Triceps Extension Machine", "shortName": "Gymleco Triceps Ext.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "gl_pendulum", "brand": "Gymleco", "name": "Gymleco Pendulum Squat", "shortName": "Gymleco Pendulum Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "gl_legpress", "brand": "Gymleco", "name": "Gymleco 45° Leg Press", "shortName": "Gymleco Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "gl_legext", "brand": "Gymleco", "name": "Gymleco Leg Extension", "shortName": "Gymleco Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "gl_seatedcurl", "brand": "Gymleco", "name": "Gymleco Seated Leg Curl", "shortName": "Gymleco Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "gl_standcalf", "brand": "Gymleco", "name": "Gymleco Standing Calf Raise", "shortName": "Gymleco Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "ho_chest", "brand": "Hoist", "name": "Hoist ROC-IT Chest Press", "shortName": "Hoist Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "ho_incline", "brand": "Hoist", "name": "Hoist ROC-IT Incline Press", "shortName": "Hoist Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "ho_pecfly", "brand": "Hoist", "name": "Hoist ROC-IT Pec Fly", "shortName": "Hoist Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "ho_pulldown", "brand": "Hoist", "name": "Hoist ROC-IT Lat Pulldown", "shortName": "Hoist Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "ho_midrow", "brand": "Hoist", "name": "Hoist ROC-IT Mid Row", "shortName": "Hoist Mid Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "ho_shoulder", "brand": "Hoist", "name": "Hoist ROC-IT Shoulder Press", "shortName": "Hoist Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "ho_latraise", "brand": "Hoist", "name": "Hoist ROC-IT Lateral Raise", "shortName": "Hoist Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "ho_biceps", "brand": "Hoist", "name": "Hoist ROC-IT Biceps Curl", "shortName": "Hoist Biceps Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "ho_triceps", "brand": "Hoist", "name": "Hoist ROC-IT Triceps Press", "shortName": "Hoist Triceps Press", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "ho_legpress", "brand": "Hoist", "name": "Hoist ROC-IT Leg Press", "shortName": "Hoist Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "ho_legext", "brand": "Hoist", "name": "Hoist ROC-IT Leg Extension", "shortName": "Hoist Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "ho_legcurl", "brand": "Hoist", "name": "Hoist ROC-IT Seated Leg Curl", "shortName": "Hoist Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "ho_abcrunch", "brand": "Hoist", "name": "Hoist ROC-IT Abdominal Crunch", "shortName": "Hoist Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "ho_rotary", "brand": "Hoist", "name": "Hoist ROC-IT Rotary Torso", "shortName": "Hoist Rotary Torso", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "ho_backext", "brand": "Hoist", "name": "Hoist ROC-IT Back Extension", "shortName": "Hoist Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "ho_calf", "brand": "Hoist", "name": "Hoist ROC-IT Calf Raise", "shortName": "Hoist Calf Raise", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "el_chest", "brand": "Eleiko", "name": "Eleiko Plate-Loaded Chest Press", "shortName": "Eleiko Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "el_incline", "brand": "Eleiko", "name": "Eleiko Plate-Loaded Incline Press", "shortName": "Eleiko Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "el_pulldown", "brand": "Eleiko", "name": "Eleiko Prestera Lat Pulldown", "shortName": "Eleiko Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "el_lowrow", "brand": "Eleiko", "name": "Eleiko Prestera Low Row", "shortName": "Eleiko Low Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "el_sealrow", "brand": "Eleiko", "name": "Eleiko Seal Row Bench (Barre)", "shortName": "Eleiko Seal Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "el_shoulder", "brand": "Eleiko", "name": "Eleiko Plate-Loaded Shoulder Press", "shortName": "Eleiko Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "el_beltsquat", "brand": "Eleiko", "name": "Eleiko Prestera Belt Squat", "shortName": "Eleiko Belt Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "el_legpress", "brand": "Eleiko", "name": "Eleiko 45° Leg Press", "shortName": "Eleiko Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "el_hacksquat", "brand": "Eleiko", "name": "Eleiko Hack Squat", "shortName": "Eleiko Hack Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "el_legext", "brand": "Eleiko", "name": "Eleiko Leg Extension", "shortName": "Eleiko Leg Extension", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "el_legcurl", "brand": "Eleiko", "name": "Eleiko Seated Leg Curl", "shortName": "Eleiko Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "el_ghd", "brand": "Eleiko", "name": "Eleiko Glute Ham Developer (GHD)", "shortName": "Eleiko GHD", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "glutes": 0.5, "lower_back": 0.5, "calves": 0.25}}, {"id": "el_backext", "brand": "Eleiko", "name": "Eleiko 45° Back Extension", "shortName": "Eleiko Back Extension", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "el_calf", "brand": "Eleiko", "name": "Eleiko Standing Calf Raise", "shortName": "Eleiko Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "wa_chest", "brand": "Watson", "name": "Watson Plate-Loaded Chest Press", "shortName": "Watson Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "wa_incline", "brand": "Watson", "name": "Watson Plate-Loaded Incline Press", "shortName": "Watson Incline Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "wa_row", "brand": "Watson", "name": "Watson Chest-Supported Row", "shortName": "Watson Supported Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "wa_pulldown", "brand": "Watson", "name": "Watson Plate-Loaded Lat Pulldown", "shortName": "Watson Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "wa_shoulder", "brand": "Watson", "name": "Watson Plate-Loaded Shoulder Press", "shortName": "Watson Shoulder Press", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "wa_latraise", "brand": "Watson", "name": "Watson Standing Lateral Raise", "shortName": "Watson Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "wa_preacher", "brand": "Watson", "name": "Watson Plate-Loaded Preacher Curl", "shortName": "Watson Preacher Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "wa_triceps", "brand": "Watson", "name": "Watson Plate-Loaded Dip / Triceps", "shortName": "Watson Triceps Dip", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "wa_legpress", "brand": "Watson", "name": "Watson Animal Leg Press", "shortName": "Watson Animal Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "wa_powersquat", "brand": "Watson", "name": "Watson Power Squat Machine", "shortName": "Watson Power Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "wa_standcalf", "brand": "Watson", "name": "Watson Standing Calf Machine", "shortName": "Watson Standing Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "wa_seatedcalf", "brand": "Watson", "name": "Watson Seated Calf Machine", "shortName": "Watson Seated Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "st_chest", "brand": "Star Trac", "name": "Star Trac Impact Chest Press", "shortName": "Star Trac Chest Press", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "st_incline", "brand": "Star Trac", "name": "Star Trac Leverage Incline Press", "shortName": "Star Trac Incline", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "st_pecfly", "brand": "Star Trac", "name": "Star Trac Inspiration Pec Fly", "shortName": "Star Trac Pec Fly", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "st_reardelt", "brand": "Star Trac", "name": "Star Trac Inspiration Rear Delt", "shortName": "Star Trac Rear Delt", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "st_pulldown", "brand": "Star Trac", "name": "Star Trac Impact Lat Pulldown", "shortName": "Star Trac Pulldown", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "st_row", "brand": "Star Trac", "name": "Star Trac Impact Seated Row", "shortName": "Star Trac Seated Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "st_shoulder", "brand": "Star Trac", "name": "Star Trac Impact Shoulder Press", "shortName": "Star Trac Shoulder", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "st_latraise", "brand": "Star Trac", "name": "Star Trac Impact Lateral Raise", "shortName": "Star Trac Lateral Raise", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "st_biceps", "brand": "Star Trac", "name": "Star Trac Impact Biceps Curl", "shortName": "Star Trac Biceps", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "st_triceps", "brand": "Star Trac", "name": "Star Trac Impact Triceps Extension", "shortName": "Star Trac Triceps", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "st_legpress", "brand": "Star Trac", "name": "Star Trac Impact Leg Press", "shortName": "Star Trac Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "st_legext", "brand": "Star Trac", "name": "Star Trac Impact Leg Extension", "shortName": "Star Trac Leg Ext.", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "st_legcurl", "brand": "Star Trac", "name": "Star Trac Impact Seated Leg Curl", "shortName": "Star Trac Seated Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "st_abcrunch", "brand": "Star Trac", "name": "Star Trac Impact Abdominal Crunch", "shortName": "Star Trac Ab Crunch", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fm_chest", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Chest", "shortName": "Freemotion Cable Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fm_epic_chest", "brand": "Freemotion", "name": "Freemotion Epic Chest Press", "shortName": "Freemotion Epic Chest", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fm_lat", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Lat", "shortName": "Freemotion Cable Lat", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fm_epic_pull", "brand": "Freemotion", "name": "Freemotion Epic Lat Pulldown", "shortName": "Freemotion Epic Pull", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fm_row", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Row", "shortName": "Freemotion Cable Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "fm_shoulder", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Shoulder", "shortName": "Freemotion Cable Sh.", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fm_biceps", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Biceps", "shortName": "Freemotion Cable Bi.", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fm_triceps", "brand": "Freemotion", "name": "Freemotion EXT Dual Cable Triceps", "shortName": "Freemotion Cable Tri.", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "fm_squat", "brand": "Freemotion", "name": "Freemotion EXT Squat Machine", "shortName": "Freemotion Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fm_epic_press", "brand": "Freemotion", "name": "Freemotion Epic Leg Press", "shortName": "Freemotion Leg Press", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fm_epic_ext", "brand": "Freemotion", "name": "Freemotion Epic Leg Extension", "shortName": "Freemotion Leg Ext.", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "fm_calf", "brand": "Freemotion", "name": "Freemotion EXT Calf Raise", "shortName": "Freemotion Calf", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "lat_raises", "brand": "Poulies & Charges libres", "name": "Élévations latérales double poulie (manchons + appui dorsal)", "shortName": "Élévations latérales poulie", "group": "Épaules", "sets": 3, "minReps": 7, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "abdos_poulie", "brand": "Poulies & Charges libres", "name": "Abdos à la poulie", "shortName": "Abdos à la poulie", "group": "Abdos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fw_bench_bb", "brand": "Poulies & Charges libres", "name": "Développé couché barre", "shortName": "Développé couché barre", "group": "Pecs", "sets": 3, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_bench_db", "brand": "Poulies & Charges libres", "name": "Développé couché haltères", "shortName": "Développé couché haltères", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_inc_db", "brand": "Poulies & Charges libres", "name": "Développé incliné haltères", "shortName": "Développé incliné haltères", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_cable_fly", "brand": "Poulies & Charges libres", "name": "Écartés poulie vis-à-vis (Pectoraux)", "shortName": "Écartés poulie", "group": "Pecs", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "fw_dips", "brand": "Poulies & Charges libres", "name": "Dips lestés (Pecs / Triceps)", "shortName": "Dips lestés", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.75, "tri_med": 0.75, "tri_long": 0.5}}, {"id": "fw_pullups", "brand": "Poulies & Charges libres", "name": "Tractions lestées (pronation / neutre)", "shortName": "Tractions lestées", "group": "Dos", "sets": 3, "minReps": 5, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fw_lat_cable", "brand": "Poulies & Charges libres", "name": "Tirage vertical poulie haute", "shortName": "Tirage vertical poulie", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fw_row_cable", "brand": "Poulies & Charges libres", "name": "Tirage horizontal poulie basse (prise serrée)", "shortName": "Tirage horizontal poulie", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_row_bb", "brand": "Poulies & Charges libres", "name": "Rowing barre / T-Bar Row", "shortName": "Rowing barre / T-Bar", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_row_db", "brand": "Poulies & Charges libres", "name": "Rowing haltère unilatéral", "shortName": "Rowing haltère", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_pullover_c", "brand": "Poulies & Charges libres", "name": "Pull-over poulie haute corde", "shortName": "Pull-over poulie", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "fw_facepull", "brand": "Poulies & Charges libres", "name": "Face Pull poulie corde (Delt. post. / Trapèzes)", "shortName": "Face Pull poulie", "group": "Épaules", "sets": 3, "minReps": 12, "maxReps": 16, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "fw_reardelt_c", "brand": "Poulies & Charges libres", "name": "Oiseau poulie / haltères (Deltoïdes postérieurs)", "shortName": "Oiseau poulie / haltères", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "fw_shrugs", "brand": "Poulies & Charges libres", "name": "Shrugs barre / haltères (Trapèzes)", "shortName": "Shrugs barre / haltères", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"traps": 1, "forearms": 0.25}}, {"id": "fw_ohp", "brand": "Poulies & Charges libres", "name": "Développé militaire barre / haltères", "shortName": "Développé militaire", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_lat_db", "brand": "Poulies & Charges libres", "name": "Élévations latérales haltères", "shortName": "Élévations lat. haltères", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "fw_tri_push", "brand": "Poulies & Charges libres", "name": "Extension triceps poulie haute (barre / corde)", "shortName": "Pushdown triceps poulie", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "fw_tri_ovh", "brand": "Poulies & Charges libres", "name": "Extension triceps nuque poulie / haltère (Chef long)", "shortName": "Extension nuque triceps", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_long": 1, "tri_lat": 0.75, "tri_med": 0.75}}, {"id": "fw_skull", "brand": "Poulies & Charges libres", "name": "Barre au front / Skullcrusher", "shortName": "Barre au front", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_long": 1, "tri_lat": 0.75, "tri_med": 0.75}}, {"id": "fw_curl_bb", "brand": "Poulies & Charges libres", "name": "Curl barre EZ / droite", "shortName": "Curl barre EZ", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_curl_inc", "brand": "Poulies & Charges libres", "name": "Curl incliné haltères", "shortName": "Curl incliné haltères", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_curl_cable", "brand": "Poulies & Charges libres", "name": "Curl biceps poulie basse", "shortName": "Curl poulie basse", "group": "Biceps", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_hammer", "brand": "Poulies & Charges libres", "name": "Curl marteau haltères / corde (Biceps & Avant-bras)", "shortName": "Curl marteau", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.75}}, {"id": "fw_rev_curl", "brand": "Poulies & Charges libres", "name": "Reverse Curl barre EZ / poulie (Avant-bras)", "shortName": "Reverse Curl", "group": "Biceps", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"forearms": 1, "biceps": 0.25}}, {"id": "fw_wrist", "brand": "Poulies & Charges libres", "name": "Curl poignets barre / haltères (Avant-bras)", "shortName": "Curl poignets", "group": "Biceps", "sets": 3, "minReps": 12, "maxReps": 16, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"forearms": 1, "biceps": 0.25}}, {"id": "fw_legraise", "brand": "Poulies & Charges libres", "name": "Relevés de jambes suspendu (Abdos)", "shortName": "Relevés de jambes", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fw_woodchop", "brand": "Poulies & Charges libres", "name": "Woodchopper / Rotation poulie (Obliques)", "shortName": "Woodchopper poulie", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "fw_hyperext", "brand": "Poulies & Charges libres", "name": "Banc à lombaires 45° / Hyperextension", "shortName": "Banc à lombaires", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "fw_squat", "brand": "Poulies & Charges libres", "name": "Squat barre (Quadriceps / Fessiers)", "shortName": "Squat barre", "group": "Jambes", "sets": 3, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_bulgarian", "brand": "Poulies & Charges libres", "name": "Squat bulgare haltères (unilatéral)", "shortName": "Squat bulgare", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_lunges", "brand": "Poulies & Charges libres", "name": "Fentes marchées haltères", "shortName": "Fentes haltères", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_rdl", "brand": "Poulies & Charges libres", "name": "Soulevé de terre roumain barre / haltères", "shortName": "Soulevé de terre roumain", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "glutes": 0.75, "lower_back": 0.5, "forearms": 0.25}}, {"id": "fw_hipthrust", "brand": "Poulies & Charges libres", "name": "Hip Thrust barre", "shortName": "Hip Thrust barre", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "fw_adduct_c", "brand": "Poulies & Charges libres", "name": "Adduction hanche poulie (sangle cheville)", "shortName": "Adduction poulie", "group": "Jambes", "sets": 3, "minReps": 12, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"adductors": 1}}, {"id": "fw_calf_st", "brand": "Poulies & Charges libres", "name": "Mollets debout barre / Smith Machine", "shortName": "Mollets debout Smith", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}, {"id": "fw_abduct_c", "brand": "Poulies & Charges libres", "name": "Abduction hanche poulie (sangle cheville)", "shortName": "Abduction poulie", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abductors": 1, "glutes": 0.5}}, {"id": "fw_inc_bb", "brand": "Poulies & Charges libres", "name": "Développé incliné barre", "shortName": "Développé incliné barre", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_dec_bb", "brand": "Poulies & Charges libres", "name": "Développé décliné barre / haltères", "shortName": "Développé décliné", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.25, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_smith_bp", "brand": "Poulies & Charges libres", "name": "Développé couché Smith Machine", "shortName": "Couché Smith Machine", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_smith_inc", "brand": "Poulies & Charges libres", "name": "Développé incliné Smith Machine", "shortName": "Incliné Smith Machine", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.75, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_fly_db", "brand": "Poulies & Charges libres", "name": "Écartés couché / incliné haltères", "shortName": "Écartés haltères", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "fw_fly_low", "brand": "Poulies & Charges libres", "name": "Écartés poulie basse (Haut des pecs)", "shortName": "Écartés poulie basse", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "fw_fly_high", "brand": "Poulies & Charges libres", "name": "Écartés poulie haute (Bas des pecs)", "shortName": "Écartés poulie haute", "group": "Pecs", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"pecs": 1, "delt_ant": 0.25}}, {"id": "fw_pushups", "brand": "Poulies & Charges libres", "name": "Pompes lestées / déficit", "shortName": "Pompes lestées", "group": "Pecs", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"pecs": 1, "delt_ant": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_lat_narrow", "brand": "Poulies & Charges libres", "name": "Tirage vertical poulie prise serrée neutre", "shortName": "Tirage vert. prise serrée", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fw_lat_uni", "brand": "Poulies & Charges libres", "name": "Tirage vertical unilatéral poulie haute", "shortName": "Tirage vert. unilatéral", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "biceps": 0.25, "delt_post": 0.25, "forearms": 0.25, "traps": 0.25}}, {"id": "fw_row_wide", "brand": "Poulies & Charges libres", "name": "Tirage horizontal poulie basse prise large (Haut du dos)", "shortName": "Tirage horiz. prise large", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_row_uni_c", "brand": "Poulies & Charges libres", "name": "Tirage horizontal unilatéral poulie basse", "shortName": "Tirage horiz. unilatéral", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_seal_row", "brand": "Poulies & Charges libres", "name": "Seal Row banc surélevé (barre / haltères)", "shortName": "Seal Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_pendlay", "brand": "Poulies & Charges libres", "name": "Pendlay Row barre", "shortName": "Pendlay Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"traps": 1, "lats": 0.5, "delt_post": 0.5, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_meadows", "brand": "Poulies & Charges libres", "name": "Meadows Row Landmine (unilatéral)", "shortName": "Meadows Row", "group": "Dos", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"lats": 1, "traps": 0.5, "delt_post": 0.25, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_pullover_db", "brand": "Poulies & Charges libres", "name": "Pull-over haltère sur banc", "shortName": "Pull-over haltère", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lats": 1, "pecs": 0.25, "tri_long": 0.25}}, {"id": "fw_kelso", "brand": "Poulies & Charges libres", "name": "Kelso Shrugs sur banc incliné (Trapèzes médians)", "shortName": "Kelso Shrugs", "group": "Dos", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"traps": 1, "forearms": 0.25}}, {"id": "fw_rackpull", "brand": "Poulies & Charges libres", "name": "Rack Pull barre (Haut du dos / Lombaires)", "shortName": "Rack Pull", "group": "Dos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"lower_back": 1, "glutes": 0.5, "hamstrings": 0.5}}, {"id": "fw_smith_ohp", "brand": "Poulies & Charges libres", "name": "Développé militaire Smith Machine", "shortName": "Militaire Smith Machine", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_arnold", "brand": "Poulies & Charges libres", "name": "Développé Arnold haltères", "shortName": "Développé Arnold", "group": "Épaules", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Triceps": 0.5}, "anatomy": {"delt_ant": 1, "delt_lat": 0.5, "tri_lat": 0.5, "tri_med": 0.5, "tri_long": 0.25}}, {"id": "fw_lat_uni_c", "brand": "Poulies & Charges libres", "name": "Élévations latérales unilatérales poulie basse", "shortName": "Élév. lat. poulie unilat.", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "fw_y_raise", "brand": "Poulies & Charges libres", "name": "Y-Raises poulie / haltères (Deltoïdes)", "shortName": "Y-Raises", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_lat": 1, "traps": 0.25}}, {"id": "fw_front_raise", "brand": "Poulies & Charges libres", "name": "Élévations frontales haltères / poulie", "shortName": "Élévations frontales", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_ant": 1, "pecs": 0.25}}, {"id": "fw_upright_row", "brand": "Poulies & Charges libres", "name": "Tirage menton barre EZ / poulie (prise large)", "shortName": "Tirage menton", "group": "Épaules", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": {"Biceps": 0.25}, "anatomy": {"delt_lat": 1, "traps": 0.75, "biceps": 0.25, "forearms": 0.25}}, {"id": "fw_rear_inc_db", "brand": "Poulies & Charges libres", "name": "Oiseau sur banc incliné haltères (Delt. post.)", "shortName": "Oiseau banc incliné", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "fw_rear_cross", "brand": "Poulies & Charges libres", "name": "Écartés inversés poulie croisée (Delt. post.)", "shortName": "Reverse Fly poulie", "group": "Épaules", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"delt_post": 1, "traps": 0.5}}, {"id": "fw_close_bp", "brand": "Poulies & Charges libres", "name": "Développé couché prise serrée (Triceps)", "shortName": "Couché prise serrée", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5, "pecs": 0.5, "delt_ant": 0.5}}, {"id": "fw_tri_uni_c", "brand": "Poulies & Charges libres", "name": "Extension triceps unilatérale poulie haute", "shortName": "Ext. triceps unilatérale", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "fw_tri_katana", "brand": "Poulies & Charges libres", "name": "Extension triceps croisée poulie (Katana / Chef long)", "shortName": "Triceps Katana poulie", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_long": 1, "tri_lat": 0.75, "tri_med": 0.75}}, {"id": "fw_tri_kick", "brand": "Poulies & Charges libres", "name": "Kickback triceps poulie basse", "shortName": "Kickback triceps poulie", "group": "Triceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.5}}, {"id": "fw_jm_press", "brand": "Poulies & Charges libres", "name": "JM Press barre / Smith Machine", "shortName": "JM Press", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "fw_dips_tri", "brand": "Poulies & Charges libres", "name": "Dips buste droit / entre deux bancs (Triceps)", "shortName": "Dips Triceps", "group": "Triceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"tri_lat": 1, "tri_med": 1, "tri_long": 0.75}}, {"id": "fw_chinups", "brand": "Poulies & Charges libres", "name": "Tractions supination lestées (Chin-ups)", "shortName": "Tractions supination", "group": "Biceps", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "lats": 0.75, "forearms": 0.5}}, {"id": "fw_preacher_ez", "brand": "Poulies & Charges libres", "name": "Curl pupitre (Larry Scott) barre EZ / haltère", "shortName": "Curl pupitre EZ", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_spider_curl", "brand": "Poulies & Charges libres", "name": "Spider Curl banc incliné (barre EZ / haltères)", "shortName": "Spider Curl", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_bayesian", "brand": "Poulies & Charges libres", "name": "Curl Bayesian poulie basse (étirement maximal)", "shortName": "Curl Bayesian poulie", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_conc_curl", "brand": "Poulies & Charges libres", "name": "Curl concentré haltère (unilatéral)", "shortName": "Curl concentré", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.5}}, {"id": "fw_zottman", "brand": "Poulies & Charges libres", "name": "Curl Zottman haltères (Biceps & Avant-bras)", "shortName": "Curl Zottman", "group": "Biceps", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"biceps": 1, "forearms": 0.75}}, {"id": "fw_farmer", "brand": "Poulies & Charges libres", "name": "Farmer Walk lourd (Poigne & Avant-bras)", "shortName": "Farmer Walk", "group": "Biceps", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"forearms": 1, "biceps": 0.25}}, {"id": "fw_abwheel", "brand": "Poulies & Charges libres", "name": "Roue abdominale (Ab Wheel)", "shortName": "Ab Wheel", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fw_crunch_dec", "brand": "Poulies & Charges libres", "name": "Crunch décliné lesté", "shortName": "Crunch décliné", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fw_dragonflag", "brand": "Poulies & Charges libres", "name": "Dragon Flag / Relevés jambes banc", "shortName": "Dragon Flag", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"abs": 1, "obliques": 0.25}}, {"id": "fw_pallof", "brand": "Poulies & Charges libres", "name": "Pallof Press poulie (Gainage / Obliques)", "shortName": "Pallof Press", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "fw_sidebend", "brand": "Poulies & Charges libres", "name": "Flexions latérales poulie / haltère (Obliques)", "shortName": "Side Bend", "group": "Abdos", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"obliques": 1, "abs": 0.25}}, {"id": "fw_front_squat", "brand": "Poulies & Charges libres", "name": "Front Squat barre (Quadriceps)", "shortName": "Front Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_smith_squat", "brand": "Poulies & Charges libres", "name": "Squat Smith Machine (pieds avancés)", "shortName": "Squat Smith Machine", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_sissy_squat", "brand": "Poulies & Charges libres", "name": "Sissy Squat (Quadriceps)", "shortName": "Sissy Squat", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1}}, {"id": "fw_goblet_sq", "brand": "Poulies & Charges libres", "name": "Goblet Squat haltère / Kettlebell", "shortName": "Goblet Squat", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_stepup", "brand": "Poulies & Charges libres", "name": "Step-Up lesté sur box (unilatéral)", "shortName": "Step-Up lesté", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"quads": 1, "glutes": 0.5, "adductors": 0.25}}, {"id": "fw_deadlift", "brand": "Poulies & Charges libres", "name": "Soulevé de terre classique barre", "shortName": "Soulevé de terre", "group": "Jambes", "sets": 3, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "glutes": 0.75, "lower_back": 0.75, "quads": 0.5, "traps": 0.5, "forearms": 0.5}}, {"id": "fw_sumo_dl", "brand": "Poulies & Charges libres", "name": "Soulevé de terre sumo barre", "shortName": "Soulevé de terre sumo", "group": "Jambes", "sets": 3, "minReps": 5, "maxReps": 8, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "quads": 0.75, "adductors": 0.75, "hamstrings": 0.5, "lower_back": 0.5, "forearms": 0.5}}, {"id": "fw_goodmorning", "brand": "Poulies & Charges libres", "name": "Good Morning barre / Smith Machine", "shortName": "Good Morning", "group": "Jambes", "sets": 3, "minReps": 6, "maxReps": 10, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "glutes": 0.75, "lower_back": 0.5, "forearms": 0.25}}, {"id": "fw_nordic", "brand": "Poulies & Charges libres", "name": "Nordic Hamstring Curl (Ischio-jambiers)", "shortName": "Nordic Curl", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"hamstrings": 1, "calves": 0.25}}, {"id": "fw_kickback_c", "brand": "Poulies & Charges libres", "name": "Kickback fessier poulie basse (sangle cheville)", "shortName": "Kickback poulie", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.25}}, {"id": "fw_pullthrough", "brand": "Poulies & Charges libres", "name": "Cable Pull-Through poulie basse (Fessiers / Ischios)", "shortName": "Cable Pull-Through", "group": "Jambes", "sets": 3, "minReps": 8, "maxReps": 12, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "hamstrings": 0.5, "quads": 0.25}}, {"id": "fw_rev_hyper", "brand": "Poulies & Charges libres", "name": "Reverse Hyperextension (Fessiers / Lombaires)", "shortName": "Reverse Hyper", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": false, "canToggleUnilateral": true, "indirect": null, "anatomy": {"glutes": 1, "lower_back": 0.75, "hamstrings": 0.5}}, {"id": "fw_calf_uni", "brand": "Poulies & Charges libres", "name": "Mollets debout unilatéral haltère sur cale", "shortName": "Mollets unilatéral", "group": "Jambes", "sets": 3, "minReps": 10, "maxReps": 15, "unilateral": true, "canToggleUnilateral": true, "indirect": null, "anatomy": {"calves": 1}}];

  const MACHINE_LIBRARY_BY_ID = {};
  MACHINE_LIBRARY.forEach((m) => { MACHINE_LIBRARY_BY_ID[m.id] = m; });

  const MUSCLE_FILTER_ORDER = [
    'pecs', 'lats', 'traps', 'delt_ant', 'delt_lat', 'delt_post',
    'biceps', 'tri_long', 'tri_lat', 'tri_med', 'forearms',
    'abs', 'obliques', 'lower_back',
    'quads', 'hamstrings', 'glutes', 'adductors', 'abductors', 'calves'
  ];


  // =======================================================================
  // 2. UTILITAIRES
  // =======================================================================
  function getTodayISO() {
    const d = new Date();
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().split('T')[0];
  }

  function formatDateFR(iso) {
    if (!iso) return '';
    const p = iso.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function getMondayISO(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const day = dt.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    dt.setDate(dt.getDate() + diff);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function formatWeekRange(mondayISO) {
    const [y, m, d] = mondayISO.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(y, m - 1, d + 6);
    const sStr = `${String(start.getDate()).padStart(2, '0')}/${String(start.getMonth() + 1).padStart(2, '0')}`;
    const eStr = `${String(end.getDate()).padStart(2, '0')}/${String(end.getMonth() + 1).padStart(2, '0')}/${end.getFullYear()}`;
    return `Semaine du ${sStr} au ${eStr}`;
  }

  function formatSetsNum(n) {
    const rounded = Math.round(n * 100) / 100;
    return String(rounded).replace('.', ',');
  }

  function getVolumeLevel(setsCount, group) {
    const t = GROUP_THRESHOLDS[group] || DEFAULT_THRESHOLD;
    const target = `${t.parfaitMin}–${t.parfaitMax}`;
    if (setsCount <= 0)            return { cls: 'vol-zero',        label: 'Non travaillé', target, fill: '#3F3F46', stroke: '#71717A' };
    if (setsCount > t.parfaitMax)  return { cls: 'vol-trop-gros',   label: 'Trop de volume',     target, fill: '#05070a', stroke: '#e4e4e7' };
    if (setsCount >= t.parfaitMin) return { cls: 'vol-parfait',     label: 'Parfait',       target, fill: '#10B981', stroke: '#d1fae5' };
    if (setsCount >= t.bien)       return { cls: 'vol-bien',        label: 'Bien',          target, fill: '#EAB308', stroke: '#fef9c3' };
    if (setsCount >= t.pasAssez)   return { cls: 'vol-pas-assez',   label: 'Pas assez',     target, fill: '#F97316', stroke: '#ffedd5' };
    return { cls: 'vol-insuffisant', label: 'Insuffisant', target, fill: '#EF4444', stroke: '#fee2e2' };
  }

  function getAnatomyLevel(setsCount, muscleKey) {
    const m = ANATOMY_MUSCLES[muscleKey] || DEFAULT_THRESHOLD;
    const target = `${m.parfaitMin}–${m.parfaitMax}`;
    if (setsCount <= 0)            return { cls: 'vol-zero',        label: 'Non travaillé', target, fill: '#27272A', stroke: '#52525B' };
    if (setsCount > m.parfaitMax)  return { cls: 'vol-trop-gros',   label: 'Trop de volume',     target, fill: '#05070a', stroke: '#f4f4f5' };
    if (setsCount >= m.parfaitMin) return { cls: 'vol-parfait',     label: 'Parfait',       target, fill: '#10B981', stroke: '#a7f3d0' };
    if (setsCount >= m.bien)       return { cls: 'vol-bien',        label: 'Bien',          target, fill: '#EAB308', stroke: '#fef08a' };
    if (setsCount >= m.pasAssez)   return { cls: 'vol-pas-assez',   label: 'Pas assez',     target, fill: '#F97316', stroke: '#fed7aa' };
    return { cls: 'vol-insuffisant', label: 'Insuffisant', target, fill: '#EF4444', stroke: '#fecaca' };
  }

  function getAnatomyProfileForExercise(exId, cfg) {
    if (DEFAULT_ANATOMY_MAP[exId]) return DEFAULT_ANATOMY_MAP[exId];
    if (cfg && cfg.anatomy && typeof cfg.anatomy === 'object') return cfg.anatomy;
    if (MACHINE_LIBRARY_BY_ID[exId] && MACHINE_LIBRARY_BY_ID[exId].anatomy) return MACHINE_LIBRARY_BY_ID[exId].anatomy;
    const grp = (cfg && cfg.group) || '';
    if (grp === 'Pecs') return { pecs: 1, delt_ant: 0.5, tri_lat: 0.5, tri_med: 0.5 };
    if (grp === 'Dos') return { lats: 1, traps: 0.5, biceps: 0.25 };
    if (grp === 'Épaules') return { delt_lat: 1 };
    if (grp === 'Triceps') return { tri_lat: 1, tri_med: 1, tri_long: 0.75 };
    if (grp === 'Biceps') return { biceps: 1, forearms: 0.5 };
    if (grp === 'Abdos') return { abs: 1 };
    if (grp === 'Jambes') return { quads: 1, hamstrings: 0.5 };
    return {};
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getStoredTheme() {
    try {
      const t = localStorage.getItem(THEME_STORAGE_KEY);
      if (t === 'light' || t === 'dark') return t;
    } catch (e) {}
    return 'dark';
  }

  function getActiveTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function updateThemeUI(theme) {
    const isLight = theme === 'light';
    const badgeEl = document.getElementById('theme-status-badge');
    if (badgeEl) {
      badgeEl.textContent = isLight ? 'Mode clair' : 'Mode sombre';
      badgeEl.className = isLight ? 'badge badge-amber' : 'badge badge-neutral';
    }
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === theme);
    });
  }

  function applyTheme(theme, persist = false) {
    const safeTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', safeTheme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', safeTheme === 'light' ? '#F5F5F7' : '#050506');
    try { localStorage.setItem(THEME_STORAGE_KEY, safeTheme); } catch (e) {}
    updateThemeUI(safeTheme);
    if (persist && state && state.settings) {
      state.settings.theme = safeTheme;
      if (!isCoachReadOnlyView()) persistState();
    }
    const progTab = document.getElementById('tab-progress');
    if (progTab && !progTab.classList.contains('hidden') && typeof renderProgressTab === 'function') {
      renderProgressTab();
    }
  }

  applyTheme(getStoredTheme(), false);

  function getExerciseFallbackDef(exId) {
    return (state && state.settings && state.settings.exercises && state.settings.exercises[exId])
      || (state && state.settings && state.settings.archivedExercises && state.settings.archivedExercises[exId])
      || DEFAULT_EXERCISES[exId]
      || MACHINE_LIBRARY_BY_ID[exId]
      || null;
  }

  function shouldDefaultIncludeAB() {
    if (offlineLocalMode || managedUser) return false;
    return Boolean(authSession && authSession.isOwner);
  }

  function getAvailableSessionTypes() {
    const customIds = (state.customTemplates || []).map((t) => t.id);
    return state.includeDefaultAB ? ['A', 'B', ...customIds] : customIds;
  }

  function getSuggestedNextType() {
    const types = getAvailableSessionTypes();
    if (types.length === 0) return null;
    if (!state.sessions || state.sessions.length === 0) return types[0];
    const lastType = state.sessions[0].type;
    if (state.includeDefaultAB && (lastType === 'A' || lastType === 'B')) {
      return lastType === 'A' ? 'B' : 'A';
    }
    const idx = types.indexOf(lastType);
    if (idx !== -1 && types.length > 1) {
      return types[(idx + 1) % types.length];
    }
    return types[0];
  }

  function getAllExerciseIds() {
    const exercisesObj = (state.settings && state.settings.exercises) || {};
    if (state.includeDefaultAB) {
      const customIds = Object.keys(exercisesObj).filter((id) => !DEFAULT_EXERCISE_IDS.includes(id));
      return [...DEFAULT_EXERCISE_IDS.filter((id) => exercisesObj[id]), ...customIds];
    }
    return Object.keys(exercisesObj);
  }

  function getTemplateById(type) {
    return (state.customTemplates || []).find((t) => t.id === type) || null;
  }

  function getSessionLabel(type, sessObj = null) {
    if (!type) return 'Aucune séance';
    if (type === 'A') return 'Séance A';
    if (type === 'B') return 'Séance B';
    const tpl = getTemplateById(type);
    if (tpl) return tpl.name;
    if (sessObj && sessObj.typeName) return sessObj.typeName;
    return 'Séance perso';
  }

  function getActiveExerciseIds(type) {
    if (!type) return [];
    const deleted = new Set((state && state.settings && Array.isArray(state.settings.deletedExercises)) ? state.settings.deletedExercises : []);
    if (type === 'A') return SESSION_A_IDS.filter((id) => !deleted.has(id));
    if (type === 'B') return SESSION_B_IDS.filter((id) => !deleted.has(id));
    const tpl = getTemplateById(type);
    if (tpl && Array.isArray(tpl.items)) {
      return tpl.items.map((it) => it.exId);
    }
    return [];
  }

  function getExerciseConfigForSession(type, exId) {
    const base = state.settings.exercises[exId] || DEFAULT_EXERCISES[exId] || MACHINE_LIBRARY_BY_ID[exId] || {
      id: exId, name: exId, shortName: exId, group: 'Autre', sets: 3, minReps: 6, maxReps: 10, unilateral: false
    };
    const tpl = getTemplateById(type);
    if (tpl && Array.isArray(tpl.items)) {
      const item = tpl.items.find((it) => it.exId === exId);
      if (item) {
        return {
          ...base,
          sets: item.sets || base.sets,
          minReps: item.minReps || base.minReps,
          maxReps: item.maxReps || base.maxReps
        };
      }
    }
    return base;
  }

  function createEmptySet() {
    return { weight: '', reps: '', repsL: '', repsR: '', rir: '1', done: false };
  }

  function isDraftEmpty(d) {
    if (!d || typeof d !== 'object') return true;
    if (d.notes && String(d.notes).trim() !== '') return false;
    const exMap = d.exercises || {};
    for (const exId of Object.keys(exMap)) {
      const arr = exMap[exId];
      if (!Array.isArray(arr)) continue;
      for (const s of arr) {
        if (!s) continue;
        if (s.done === true) return false;
        if (String(s.weight || '').trim() !== '') return false;
        if (String(s.reps || '').trim() !== '') return false;
        if (String(s.repsL || '').trim() !== '') return false;
        if (String(s.repsR || '').trim() !== '') return false;
      }
    }
    return true;
  }

  function refreshDraftDateIfNeeded(d) {
    if (!d || typeof d !== 'object') return false;
    const today = getTodayISO();
    if (!d.date) {
      d.date = today;
      return true;
    }
    if (!d.dateManuallySet && isDraftEmpty(d) && d.date !== today) {
      d.date = today;
      return true;
    }
    return false;
  }

  function buildEmptyDraft(type, exercisesCfg, customTemplates = []) {
    if (!type) return { date: getTodayISO(), dateManuallySet: false, notes: '', exercises: {} };
    let ids = [];
    let tpl = null;
    if (type === 'A') ids = SESSION_A_IDS.filter((id) => exercisesCfg[id]);
    else if (type === 'B') ids = SESSION_B_IDS.filter((id) => exercisesCfg[id]);
    else {
      tpl = customTemplates.find((t) => t.id === type);
      ids = tpl && Array.isArray(tpl.items) ? tpl.items.map((it) => it.exId) : [];
    }
    const exercises = {};
    ids.forEach((id) => {
      const tplItem = tpl && tpl.items ? tpl.items.find((it) => it.exId === id) : null;
      const count = (tplItem && tplItem.sets) || (exercisesCfg[id] && exercisesCfg[id].sets) || (MACHINE_LIBRARY_BY_ID[id] && MACHINE_LIBRARY_BY_ID[id].sets) || 3;
      exercises[id] = Array.from({ length: count }, () => createEmptySet());
    });
    return { date: getTodayISO(), dateManuallySet: false, notes: '', exercises };
  }

  function sortSessions(list) {
    return list.sort((a, b) => {
      if (b.date !== a.date) return (b.date || '').localeCompare(a.date || '');
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function getEffectiveReps(setObj, isUnilateral) {
    if (isUnilateral) {
      const l = parseFloat(setObj.repsL) || 0;
      const r = parseFloat(setObj.repsR) || 0;
      if (l > 0 && r > 0) return Math.min(l, r);
      return Math.max(l, r);
    }
    return parseFloat(setObj.reps) || 0;
  }

  function computeE1RM(weight, reps) {
    const w = parseFloat(weight) || 0;
    const r = parseFloat(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    if (r === 1) return Math.round(w * 10) / 10;
    return Math.round(w * (1 + r / 30) * 10) / 10;
  }

  function getGroupBadgeClass(group) {
    switch (group) {
      case 'Pecs': return 'badge-emerald';
      case 'Dos': return 'badge-blue';
      case 'Épaules': return 'badge-amber';
      case 'Abdos': return 'badge-purple';
      case 'Jambes': return 'badge-rose';
      default: return 'badge-neutral';
    }
  }

  // =======================================================================
  // 3. NORMALISATION, LOCALSTORAGE & SYNCHRONISATION FIREBASE
  // =======================================================================
  function normalizeState(parsed, defaultIncludeAB = false) {
    if (!parsed || typeof parsed !== 'object') {
      const includeDefaultAB = Boolean(defaultIncludeAB);
      const defaultSettings = {
        showTimer: true,
        autoStartTimer: false,
        autoStartSeconds: 120,
        theme: getStoredTheme(),
        deletedExercises: [],
        archivedExercises: {},
        exercises: includeDefaultAB ? JSON.parse(JSON.stringify(DEFAULT_EXERCISES)) : {}
      };
      return {
        updatedAt: 0,
        includeDefaultAB,
        activeType: includeDefaultAB ? 'A' : null,
        settings: defaultSettings,
        machineSettings: {},
        customTemplates: [],
        sessions: [],
        drafts: includeDefaultAB ? {
          A: buildEmptyDraft('A', defaultSettings.exercises, []),
          B: buildEmptyDraft('B', defaultSettings.exercises, [])
        } : {}
      };
    }

    const customTemplates = Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [];
    const sessions = sortSessions(Array.isArray(parsed.sessions) ? parsed.sessions : []);
    const hasABSessions = sessions.some((s) => s && (s.type === 'A' || s.type === 'B'));
    const includeDefaultAB = (typeof parsed.includeDefaultAB === 'boolean')
      ? parsed.includeDefaultAB
      : (hasABSessions ? true : Boolean(defaultIncludeAB));

    const deletedExercises = Array.isArray(parsed.settings && parsed.settings.deletedExercises)
      ? [...new Set(parsed.settings.deletedExercises.filter((x) => typeof x === 'string'))]
      : [];
    const deletedSet = new Set(deletedExercises);
    const archivedExercises = (parsed.settings && parsed.settings.archivedExercises && typeof parsed.settings.archivedExercises === 'object')
      ? { ...parsed.settings.archivedExercises }
      : {};

    const mergedExercises = {};
    if (includeDefaultAB) {
      Object.keys(DEFAULT_EXERCISES).forEach((id) => {
        if (!deletedSet.has(id)) {
          mergedExercises[id] = JSON.parse(JSON.stringify(DEFAULT_EXERCISES[id]));
        }
      });
    }
    if (parsed.settings && parsed.settings.exercises) {
      const usedDefaultIds = new Set();
      if (!includeDefaultAB) {
        customTemplates.forEach((tpl) => {
          (tpl.items || []).forEach((it) => { if (it && it.exId) usedDefaultIds.add(it.exId); });
        });
        sessions.forEach((s) => {
          Object.keys(s.exercises || {}).forEach((id) => usedDefaultIds.add(id));
        });
      }

      Object.keys(parsed.settings.exercises).forEach((id) => {
        if (DEFAULT_EXERCISES[id]) {
          if ((includeDefaultAB && !deletedSet.has(id)) || (!includeDefaultAB && usedDefaultIds.has(id) && !deletedSet.has(id))) {
            mergedExercises[id] = {
              ...JSON.parse(JSON.stringify(DEFAULT_EXERCISES[id])),
              ...parsed.settings.exercises[id],
              canToggleUnilateral: DEFAULT_EXERCISES[id].canToggleUnilateral
            };
          }
        } else if (!['laterals', 'panatta', 'lowrow'].includes(id)) {
          const libDef = MACHINE_LIBRARY_BY_ID[id] || null;
          mergedExercises[id] = {
            id,
            brand: parsed.settings.exercises[id].brand || (libDef ? libDef.brand : ''),
            name: parsed.settings.exercises[id].name || (libDef ? libDef.name : id),
            shortName: parsed.settings.exercises[id].shortName || parsed.settings.exercises[id].name || (libDef ? libDef.shortName : id),
            group: parsed.settings.exercises[id].group || (libDef ? libDef.group : 'Autre'),
            sets: parsed.settings.exercises[id].sets || (libDef ? libDef.sets : 3),
            minReps: parsed.settings.exercises[id].minReps || (libDef ? libDef.minReps : 6),
            maxReps: parsed.settings.exercises[id].maxReps || (libDef ? libDef.maxReps : 10),
            unilateral: Boolean(parsed.settings.exercises[id].unilateral),
            canToggleUnilateral: true,
            indirect: parsed.settings.exercises[id].indirect || (libDef ? libDef.indirect : null),
            anatomy: parsed.settings.exercises[id].anatomy || (libDef ? libDef.anatomy : null),
            isCustom: libDef ? false : true
          };
        }
      });
      if (includeDefaultAB) {
        if (parsed.settings.exercises.laterals && !parsed.settings.exercises.lat_raises) {
          mergedExercises.lat_raises = { ...mergedExercises.lat_raises, ...parsed.settings.exercises.laterals, id: 'lat_raises' };
        }
        if (parsed.settings.exercises.panatta && !parsed.settings.exercises.panatta_lat) {
          mergedExercises.panatta_lat = { ...mergedExercises.panatta_lat, ...parsed.settings.exercises.panatta, id: 'panatta_lat' };
        }
        if (parsed.settings.exercises.lowrow && !parsed.settings.exercises.low_row) {
          mergedExercises.low_row = { ...mergedExercises.low_row, ...parsed.settings.exercises.lowrow, id: 'low_row' };
        }
      }
    }

    const savedTheme = (parsed.settings && (parsed.settings.theme === 'light' || parsed.settings.theme === 'dark'))
      ? parsed.settings.theme
      : getStoredTheme();
    const settings = {
      showTimer: !(parsed.settings && parsed.settings.showTimer === false),
      autoStartTimer: Boolean(parsed.settings && parsed.settings.autoStartTimer),
      autoStartSeconds: (parsed.settings && parsed.settings.autoStartSeconds) || 120,
      theme: savedTheme,
      deletedExercises,
      archivedExercises,
      exercises: mergedExercises
    };

    const machineSettings = (parsed.machineSettings && typeof parsed.machineSettings === 'object')
      ? { ...parsed.machineSettings }
      : {};
    if (includeDefaultAB) {
      if (machineSettings.laterals && !machineSettings.lat_raises) machineSettings.lat_raises = machineSettings.laterals;
      if (machineSettings.panatta && !machineSettings.panatta_lat) machineSettings.panatta_lat = machineSettings.panatta;
      if (machineSettings.lowrow && !machineSettings.low_row) machineSettings.low_row = machineSettings.lowrow;
    }

    const validTypes = includeDefaultAB
      ? ['A', 'B', ...customTemplates.map((t) => t.id)]
      : customTemplates.map((t) => t.id);

    const drafts = {};
    validTypes.forEach((t) => {
      drafts[t] = buildEmptyDraft(t, settings.exercises, customTemplates);
      if (parsed.drafts && parsed.drafts[t] && parsed.drafts[t].exercises) {
        drafts[t].date = parsed.drafts[t].date || getTodayISO();
        drafts[t].dateManuallySet = Boolean(parsed.drafts[t].dateManuallySet);
        drafts[t].notes = parsed.drafts[t].notes || '';
        Object.keys(drafts[t].exercises).forEach((exId) => {
          if (Array.isArray(parsed.drafts[t].exercises[exId]) && parsed.drafts[t].exercises[exId].length > 0) {
            drafts[t].exercises[exId] = parsed.drafts[t].exercises[exId];
          }
        });
        refreshDraftDateIfNeeded(drafts[t]);
      }
    });

    let suggested = validTypes.length > 0 ? validTypes[0] : null;
    if (includeDefaultAB && sessions.length > 0 && (sessions[0].type === 'A' || sessions[0].type === 'B')) {
      suggested = sessions[0].type === 'A' ? 'B' : 'A';
    } else if (sessions.length > 0 && validTypes.length > 1) {
      const idx = validTypes.indexOf(sessions[0].type);
      if (idx !== -1) suggested = validTypes[(idx + 1) % validTypes.length];
    }

    const activeType = (parsed.activeType && validTypes.includes(parsed.activeType)) ? parsed.activeType : suggested;

    return {
      updatedAt: Number(parsed.updatedAt) || 0,
      includeDefaultAB,
      activeType,
      settings,
      machineSettings,
      customTemplates,
      sessions,
      drafts
    };
  }

  // =======================================================================
  // 3B. AUTHENTIFICATION FIREBASE REST & STOCKAGE ISOLÉ PAR COMPTE
  // =======================================================================
  function getFirebaseApiKey() {
    if (DEFAULT_FIREBASE_API_KEY && DEFAULT_FIREBASE_API_KEY.trim()) {
      return DEFAULT_FIREBASE_API_KEY.trim();
    }
    try {
      const raw = localStorage.getItem(FIREBASE_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.apiKey) return String(parsed.apiKey).trim();
      }
    } catch (e) {}
    return '';
  }

  function saveFirebaseApiKey(key) {
    localStorage.setItem(FIREBASE_CFG_KEY, JSON.stringify({ apiKey: String(key || '').trim() }));
  }

  function loadAuthSession() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveAuthSession(sess) {
    authSession = sess;
    try {
      if (sess) localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
  }

  function normalizeLoginIdentifier(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    if (s.includes('@')) return s.replace(/\s+/g, '');
    const clean = s.replace(/[^a-z0-9._-]/g, '');
    return clean ? `${clean}@${SYNTHETIC_EMAIL_DOMAIN}` : '';
  }

  function formatDisplayIdentifier(email) {
    if (!email) return '';
    const suffix = '@' + SYNTHETIC_EMAIL_DOMAIN;
    return email.toLowerCase().endsWith(suffix)
      ? email.slice(0, -suffix.length)
      : email.toLowerCase();
  }

  function isRealEmail(email) {
    return Boolean(email) && !email.toLowerCase().endsWith('@' + SYNTHETIC_EMAIL_DOMAIN);
  }

  // Retourne un identifiant public sûr (jamais d'adresse e-mail réelle)
  function getPublicHandle(rawLoginOrEmail) {
    const s = String(rawLoginOrEmail || '').trim().toLowerCase();
    if (!s) return '';
    const disp = formatDisplayIdentifier(s);
    if (!disp || disp.includes('@')) return '';
    return disp;
  }

  function getPublicDisplayName(userLike, fallback = 'Membre') {
    if (!userLike) return fallback;
    const dn = String(userLike.displayName || userLike.otherName || userLike.coachName || userLike.studentName || '').trim();
    if (dn && !dn.includes('@')) return dn;
    const h = getPublicHandle(userLike.login || userLike.otherLogin || userLike.coachLogin || userLike.studentLogin || '');
    return h || fallback;
  }

  function validateIdentifierInput(raw) {
    const trimmed = String(raw || '').trim().toLowerCase();
    if (!trimmed) return { valid: false, reason: 'Entre un identifiant ou un e-mail.' };
    if (/\s/.test(trimmed)) return { valid: false, reason: 'Pas d\'espaces dans l\'identifiant.' };
    if (trimmed.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { valid: false, reason: 'Format d\'e-mail invalide.' };
      }
      const email = trimmed;
      const displayLogin = formatDisplayIdentifier(email);
      return { valid: true, isEmail: true, email, displayLogin, publicHandle: '', key: '' };
    }
    if (trimmed.length < 3 || trimmed.length > 24) {
      return { valid: false, reason: 'L\'identifiant doit faire entre 3 et 24 caractères.' };
    }
    if (!/^[a-z0-9._-]+$/.test(trimmed)) {
      return { valid: false, reason: 'Utilise uniquement lettres, chiffres, points, tirets ou _.' };
    }
    const email = `${trimmed}@${SYNTHETIC_EMAIL_DOMAIN}`;
    return { valid: true, isEmail: false, email, displayLogin: trimmed, publicHandle: trimmed, key: toUsernameKey(trimmed) };
  }

  function toUsernameKey(rawLoginOrEmail) {
    const handle = getPublicHandle(rawLoginOrEmail);
    if (!handle) return '';
    return handle
      .replace(/\./g, '_dot_')
      .replace(/[^a-z0-9_-]/g, '');
  }

  // Clé normalisée pour la recherche exacte d'un coach par nom ou pseudo (jamais d'e-mail, aucun annuaire)
  function toCoachLookupKey(raw) {
    const cleaned = String(raw || '').trim().replace(/^@+/, '');
    if (!cleaned || cleaned.includes('@')) return '';
    const norm = cleaned
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\./g, '_dot_')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 50);
    return norm.length >= 2 ? norm : '';
  }

  function getCoachLookupKeys(displayName, pubHandle) {
    const keys = new Set();
    const kName = toCoachLookupKey(displayName);
    const kHandle = toCoachLookupKey(pubHandle);
    if (kName) keys.add(kName);
    if (kHandle) keys.add(kHandle);
    return Array.from(keys);
  }

  function writeCoachLookupEntries(uid, displayName, pubHandle) {
    if (!uid) return Promise.resolve();
    const safeHandle = getPublicHandle(pubHandle);
    const safeName = getPublicDisplayName({ displayName, login: safeHandle }, 'Coach');
    const keys = getCoachLookupKeys(safeName, safeHandle);
    const entry = { uid, displayName: safeName, login: safeHandle, updatedAt: Date.now() };
    return Promise.all(keys.map((k) =>
      rtdbFetch(`/coach_lookup/${encodeURIComponent(k)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      }).catch(() => {})
    ));
  }

  function deleteCoachLookupEntries(displayName, pubHandle) {
    const safeHandle = getPublicHandle(pubHandle);
    const safeName = getPublicDisplayName({ displayName, login: safeHandle }, '');
    const keys = getCoachLookupKeys(safeName, safeHandle);
    return Promise.all(keys.map((k) =>
      rtdbFetch(`/coach_lookup/${encodeURIComponent(k)}.json`, { method: 'DELETE' }).catch(() => {})
    ));
  }

  async function checkIdentifierAvailability(raw) {
    const v = validateIdentifierInput(raw);
    if (!v.valid) return { ...v, available: false };
    // Ne jamais interroger /usernames pour un vrai e-mail (unicité gérée en privé par Firebase Auth)
    if (v.isEmail || !v.key) {
      return { ...v, available: true };
    }
    try {
      const res = await fetch(`${FIREBASE_DB_ROOT}/usernames/${encodeURIComponent(v.key)}.json`, { cache: 'no-store' });
      if (res.ok) {
        const existing = await res.json();
        if (existing && existing.uid) {
          return { ...v, available: false, reason: `L'identifiant « ${v.displayLogin} » est déjà pris.` };
        }
      }
      return { ...v, available: true };
    } catch (e) {
      return { ...v, available: true, unchecked: true };
    }
  }

  async function ensureUserDirectoryAndUsername(sessObj) {
    if (!sessObj || !sessObj.uid || offlineLocalMode) return;
    const pubHandle = getPublicHandle(sessObj.email);
    const pubName = getPublicDisplayName({ displayName: sessObj.displayName, login: pubHandle }, 'Membre');
    const unameKey = pubHandle ? toUsernameKey(pubHandle) : '';
    const now = Date.now();
    if (unameKey && pubHandle) {
      rtdbFetch(`/usernames/${encodeURIComponent(unameKey)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: sessObj.uid, login: pubHandle, createdAt: now })
      }).catch(() => {});
    }
    const effRole = normalizeUserRole(sessObj.role, sessObj.isOwner);
    const effIsCoach = Boolean(effRole === 'coach' || sessObj.isCoach);
    const pubCard = {
      uid: sessObj.uid,
      displayName: pubName,
      login: pubHandle,
      role: effRole,
      isCoach: effIsCoach,
      active: true,
      updatedAt: now
    };
    rtdbFetch(`/public_users/${encodeURIComponent(sessObj.uid)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pubCard)
    }).catch(() => {});
    if (effIsCoach) {
      rtdbFetch(`/public_coaches/${encodeURIComponent(sessObj.uid)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pubCard)
      }).catch(() => {});
      writeCoachLookupEntries(sessObj.uid, pubName, pubHandle);
    }
  }

  function translateFirebaseAuthError(code) {
    const c = String(code || '').split(' ')[0];
    const map = {
      'INVALID_LOGIN_CREDENTIALS': 'Identifiant ou mot de passe incorrect.',
      'INVALID_PASSWORD': 'Identifiant ou mot de passe incorrect.',
      'EMAIL_NOT_FOUND': 'Identifiant ou mot de passe incorrect.',
      'USER_DISABLED': 'Ce compte a été désactivé.',
      'TOO_MANY_ATTEMPTS_TRY_LATER': 'Trop de tentatives. Réessaie dans quelques minutes.',
      'EMAIL_EXISTS': 'Cet identifiant ou e-mail existe déjà dans Firebase Auth (s\'il avait été retiré, supprime-le dans la console Firebase → Authentication → Users, ou choisis un autre identifiant).',
      'INVALID_EMAIL': 'Format d\'identifiant ou d\'e-mail invalide.',
      'WEAK_PASSWORD': 'Le mot de passe doit contenir au moins 6 caractères.',
      'OPERATION_NOT_ALLOWED': 'Active la méthode « E-mail/Mot de passe » dans Firebase Authentication.',
      'API_KEY_INVALID': 'Clé API Firebase invalide. Vérifie-la dans Paramètres du projet.',
      'INVALID_API_KEY': 'Clé API Firebase invalide. Vérifie-la dans Paramètres du projet.',
      'TOKEN_EXPIRED': 'Session expirée. Reconnecte-toi.',
      'INVALID_ID_TOKEN': 'Session expirée. Reconnecte-toi.'
    };
    return map[c] || `Erreur d'authentification (${code || 'inconnue'}).`;
  }

  async function firebaseAuthRequest(endpoint, body) {
    const apiKey = getFirebaseApiKey();
    if (!apiKey) throw new Error('Clé API Firebase manquante.');
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) {
      const code = data && data.error && data.error.message;
      throw new Error(translateFirebaseAuthError(code));
    }
    return data;
  }

  async function ensureFreshIdToken() {
    if (!authSession) return null;
    if (authSession.idToken && authSession.expiresAt && Date.now() < authSession.expiresAt - 60000) {
      return authSession.idToken;
    }
    if (!authSession.refreshToken) return authSession.idToken || null;
    const apiKey = getFirebaseApiKey();
    if (!apiKey) return authSession.idToken || null;
    try {
      const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(authSession.refreshToken)}`
      });
      if (!res.ok) throw new Error('refresh_failed');
      const data = await res.json();
      saveAuthSession({
        ...authSession,
        idToken: data.id_token,
        refreshToken: data.refresh_token || authSession.refreshToken,
        expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000
      });
      return authSession.idToken;
    } catch (e) {
      return null;
    }
  }

  async function rtdbFetch(path, options = {}, retried = false) {
    const token = await ensureFreshIdToken();
    const sep = path.includes('?') ? '&' : '?';
    const url = `${FIREBASE_DB_ROOT}${path}${token ? `${sep}auth=${encodeURIComponent(token)}` : ''}`;
    const res = await fetch(url, options);
    if (res.status === 401 && !retried && authSession && authSession.refreshToken) {
      authSession.expiresAt = 0;
      const fresh = await ensureFreshIdToken();
      if (fresh) return rtdbFetch(path, options, true);
    }
    return res;
  }

  let authSession = loadAuthSession();
  let offlineLocalMode = false;
  let managedUser = null;
  let adminUsersCache = [];
  let migrationCandidate = null;
  let migrationDismissed = false;

  function getActiveTargetUid() {
    if (offlineLocalMode) return '__local__';
    if (managedUser && managedUser.uid) return managedUser.uid;
    return authSession ? authSession.uid : null;
  }

  function getStorageKeyForUid(uid) {
    if (!uid || uid === '__local__') return STORAGE_KEY;
    return `upper_ab_state_${uid}`;
  }

  function loadAllState(uidOverride = null) {
    const uid = uidOverride || getActiveTargetUid() || '__local__';
    const defAB = shouldDefaultIncludeAB();
    try {
      const raw = localStorage.getItem(getStorageKeyForUid(uid));
      return normalizeState(raw ? JSON.parse(raw) : null, defAB);
    } catch (e) {
      return normalizeState(null, defAB);
    }
  }

  let state = normalizeState(null, false);
  let sessionSubTab = 'workout';
  let historyFilter = 'ALL';
  let progressSubTab = 'charts';
  let progressMetric = 'weight';
  let selectedBodyWeek = null;
  let selectedBodyMuscle = 'pecs';
  let confirmCallback = null;
  let cloudPushTimer = null;
  let pendingPushUid = null;
  let pendingPushSnapshot = null;

  let builderEditingId = null;
  let builderItems = [];

  function setSyncStatus(mode, text) {
    const dot = document.getElementById('sync-dot');
    const txt = document.getElementById('sync-status-text');
    if (dot) dot.className = `sync-dot ${mode}`;
    if (txt) txt.textContent = text;
  }

  function isCoachReadOnlyView() {
    return Boolean(managedUser && managedUser.readOnly);
  }

  function normalizeUserRole(rawRole, isOwner = false) {
    if (isOwner || rawRole === 'owner') return 'owner';
    if (rawRole === 'coach') return 'coach';
    if (rawRole === 'independant') return 'independant';
    return 'member';
  }

  function isCurrentUserCoach() {
    return Boolean(authSession && !offlineLocalMode && (authSession.role === 'coach' || (authSession.isOwner && authSession.isCoach)));
  }

  function normalizeCoachQuota(raw) {
    if (raw === undefined || raw === null || raw === '') return DEFAULT_COACH_MAX_PROGRESS_STUDENTS;
    const n = Number(raw);
    if (!Number.isFinite(n)) return DEFAULT_COACH_MAX_PROGRESS_STUDENTS;
    const clamped = Math.max(0, Math.min(50, Math.floor(n)));
    // Aligner sur les paliers exacts validés par les règles serveur Firebase
    let matched = 0;
    for (const opt of COACH_QUOTA_OPTIONS) {
      if (opt <= clamped) matched = opt;
    }
    return matched;
  }

  function getSlotKeysForQuota(maxSlots) {
    const cap = normalizeCoachQuota(maxSlots);
    const keys = [];
    for (let i = 1; i <= cap; i++) keys.push(`s${i}`);
    return keys;
  }

  function isStudentAllowedProgressByCoach() {
    return Boolean(
      !managedUser &&
      myCoachAffiliation &&
      myCoachAffiliation.status === 'accepted' &&
      myCoachAffiliation.allowProgress === true &&
      myCoachProgressSlotValid === true
    );
  }

  function canAccessProgress() {
    return Boolean(
      authSession &&
      !offlineLocalMode &&
      (
        authSession.isOwner ||
        authSession.role === 'coach' ||
        authSession.role === 'independant' ||
        authSession.isCoach ||
        isStudentAllowedProgressByCoach()
      )
    );
  }

  function updateModeBanner() {
    const wrap = document.getElementById('mode-banner');
    const inner = wrap ? wrap.querySelector('.mode-banner-inner') : null;
    const txt = document.getElementById('mode-banner-text');
    const btn = document.getElementById('mode-banner-btn');
    if (!wrap) return;

    if (inner) inner.classList.toggle('coach-view', isCoachReadOnlyView());

    if (isCoachReadOnlyView()) {
      txt.textContent = `Mode Coach (lecture seule) · Élève : ${managedUser.displayName || managedUser.login}`;
      btn.textContent = '← Mes élèves';
      wrap.classList.remove('hidden');
    } else if (managedUser) {
      txt.textContent = `Mode Propriétaire · Tu gères le compte de ${managedUser.displayName || managedUser.login}`;
      btn.textContent = 'Revenir à mon compte';
      wrap.classList.remove('hidden');
    } else if (offlineLocalMode) {
      txt.textContent = 'Mode local hors ligne (sans cloud ni compte)';
      btn.textContent = 'Se connecter';
      wrap.classList.remove('hidden');
    } else {
      wrap.classList.add('hidden');
    }
  }

  async function pushStateToCloud(targetUidOverride = null, snapshotOverride = null) {
    if (isCoachReadOnlyView() && (!targetUidOverride || targetUidOverride === managedUser.uid)) return;
    if (offlineLocalMode) {
      setSyncStatus('offline', 'Mode local (sans cloud)');
      return;
    }
    const uid = targetUidOverride || getActiveTargetUid();
    const payload = snapshotOverride || state;
    if (!uid || uid === '__local__' || !authSession) return;

    try {
      setSyncStatus('syncing', 'Synchronisation...');
      const res = await rtdbFetch(`/users/${encodeURIComponent(uid)}/data.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);

      const latestSess = Array.isArray(payload.sessions) && payload.sessions.length > 0 ? payload.sessions[0] : null;
      const metaPayload = {
        sessionsCount: Array.isArray(payload.sessions) ? payload.sessions.length : 0,
        templatesCount: Array.isArray(payload.customTemplates) ? payload.customTemplates.length : 0,
        lastSessionDate: latestSess ? (latestSess.date || '') : '',
        lastSessionLabel: latestSess ? getSessionLabel(latestSess.type, latestSess) : '',
        lastSyncAt: payload.updatedAt || Date.now()
      };
      rtdbFetch(`/users/${encodeURIComponent(uid)}/meta.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metaPayload)
      }).catch(() => {});

      if (uid === getActiveTargetUid()) {
        setSyncStatus('synced', managedUser ? `Sync · ${managedUser.displayName || managedUser.login}` : 'Cloud · Synchronisé');
      }
    } catch (e) {
      if (uid === getActiveTargetUid()) {
        setSyncStatus('offline', 'Hors ligne (local)');
      }
    }
  }

  async function flushPendingPush() {
    if (cloudPushTimer) {
      clearTimeout(cloudPushTimer);
      cloudPushTimer = null;
      const uid = pendingPushUid;
      const snap = pendingPushSnapshot;
      pendingPushUid = null;
      pendingPushSnapshot = null;
      if (uid && snap) await pushStateToCloud(uid, snap);
    }
  }

  async function syncFromCloud() {
    if (offlineLocalMode) {
      setSyncStatus('offline', 'Mode local (sans cloud)');
      return;
    }
    const uid = getActiveTargetUid();
    if (!uid || uid === '__local__' || !authSession) return;

    try {
      setSyncStatus('syncing', 'Synchronisation...');
      const res = await rtdbFetch(`/users/${encodeURIComponent(uid)}/data.json`, { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        setSyncStatus('offline', 'Accès refusé');
        if (!managedUser) {
          showToast('Accès suspendu ou session expirée.', true);
        }
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const cloudData = await res.json();

      if (uid !== getActiveTargetUid()) return;

      if (cloudData && typeof cloudData === 'object') {
        const cloudTime = Number(cloudData.updatedAt) || 0;
        const localTime = Number(state.updatedAt) || 0;

        if (isCoachReadOnlyView() || cloudTime > localTime || (localTime === 0 && Array.isArray(cloudData.sessions) && cloudData.sessions.length > 0)) {
          state = normalizeState(cloudData, shouldDefaultIncludeAB());
          if (!isCoachReadOnlyView()) {
            if (state.settings && (state.settings.theme === 'light' || state.settings.theme === 'dark')) {
              applyTheme(state.settings.theme, false);
            }
            try {
              localStorage.setItem(getStorageKeyForUid(uid), JSON.stringify(state));
            } catch (err) {}
          }
          renderAll();
        } else if (localTime > cloudTime) {
          await pushStateToCloud(uid, state);
          return;
        }
      } else if (!isCoachReadOnlyView() && (state.updatedAt > 0 || state.sessions.length > 0)) {
        await pushStateToCloud(uid, state);
        return;
      }

      setSyncStatus('synced', managedUser ? `Sync · ${managedUser.displayName || managedUser.login}` : 'Cloud · Synchronisé');

      if (authSession.isOwner && !managedUser && state.sessions.length === 0 && !migrationDismissed) {
        checkLegacyMigration();
      }
    } catch (e) {
      if (uid === getActiveTargetUid()) {
        setSyncStatus('offline', 'Hors ligne (local)');
      }
    }
  }

  function persistState(immediateCloud = false) {
    if (isCoachReadOnlyView()) return;
    const uid = getActiveTargetUid();
    try {
      state.sessions = sortSessions(state.sessions);
      state.updatedAt = Date.now();
      localStorage.setItem(getStorageKeyForUid(uid), JSON.stringify(state));
    } catch (e) {
      showToast('Erreur de sauvegarde locale', true);
    }

    if (offlineLocalMode) {
      setSyncStatus('offline', 'Mode local (sans cloud)');
      return;
    }

    const snapshot = JSON.parse(JSON.stringify(state));
    clearTimeout(cloudPushTimer);
    if (immediateCloud) {
      pendingPushUid = null;
      pendingPushSnapshot = null;
      pushStateToCloud(uid, snapshot);
    } else {
      pendingPushUid = uid;
      pendingPushSnapshot = snapshot;
      setSyncStatus('syncing', 'Envoi Cloud...');
      cloudPushTimer = setTimeout(() => {
        cloudPushTimer = null;
        pendingPushUid = null;
        pendingPushSnapshot = null;
        pushStateToCloud(uid, snapshot);
      }, 600);
    }
  }

  function currentDraft() {
    if (!state.activeType) return null;
    if (!state.drafts[state.activeType]) {
      state.drafts[state.activeType] = buildEmptyDraft(state.activeType, state.settings.exercises, state.customTemplates);
    }
    return state.drafts[state.activeType];
  }

  // =======================================================================
  // 4. TOAST & MODALE DE CONFIRMATION
  // =======================================================================
  let toastTimer = null;
  function showToast(msg, isError = false) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = isError ? 'toast error' : 'toast';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  let savedNotifTimer = null;
  function showSessionSavedNotification(sessionLabel, setsCount) {
    const el = document.getElementById('session-saved-notif');
    const sub = document.getElementById('session-saved-notif-sub');
    if (!el) return;
    const toastEl = document.getElementById('toast');
    if (toastEl) toastEl.classList.add('hidden');
    if (sub) {
      sub.textContent = `${sessionLabel} · ${setsCount} série${setsCount > 1 ? 's' : ''} enregistrée${setsCount > 1 ? 's' : ''}`;
    }
    el.classList.add('hidden');
    void el.offsetWidth;
    el.classList.remove('hidden');
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(35); } catch (e) {}
    }
    clearTimeout(savedNotifTimer);
    savedNotifTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  document.getElementById('session-saved-notif').addEventListener('click', () => {
    clearTimeout(savedNotifTimer);
    document.getElementById('session-saved-notif').classList.add('hidden');
  });

  function openConfirm(title, message, onOk) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    confirmCallback = onOk;
    document.getElementById('confirm-modal').classList.remove('hidden');
  }

  function closeConfirm() {
    confirmCallback = null;
    document.getElementById('confirm-modal').classList.add('hidden');
  }

  document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirm);
  document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    closeConfirm();
  });

  // =======================================================================
  // 5. ONGLET SÉANCE : SAISIE + CONSTRUCTEUR DE SÉANCE
  // =======================================================================
  function getLastSessionByType(type) {
    return state.sessions.find((s) => s.type === type) || null;
  }

  function getPreviousSet(type, exId, setIdx) {
    const last = getLastSessionByType(type);
    if (!last || !last.exercises || !Array.isArray(last.exercises[exId])) return null;
    return last.exercises[exId][setIdx] || null;
  }

  function hitsTopOfRange(setObj, cfg) {
    if (!setObj) return false;
    if (cfg.unilateral) {
      const l = parseFloat(setObj.repsL) || 0;
      const r = parseFloat(setObj.repsR) || 0;
      return l >= cfg.maxReps && r >= cfg.maxReps;
    }
    return (parseFloat(setObj.reps) || 0) >= cfg.maxReps;
  }

  function formatLastExerciseSummary(type, exId, cfg) {
    const label = escapeHTML(getSessionLabel(type));
    const last = getLastSessionByType(type);
    if (!last || !last.exercises || !Array.isArray(last.exercises[exId])) {
      return `Dernière (${label}) : aucune donnée`;
    }
    const parts = last.exercises[exId]
      .filter((s) => s.weight !== '' || s.reps !== '' || s.repsL !== '' || s.repsR !== '')
      .map((s) => {
        const r = cfg.unilateral
          ? `${escapeHTML(s.repsL || 0)}G/${escapeHTML(s.repsR || 0)}D`
          : `${escapeHTML(s.reps || 0)}`;
        return `<strong>${escapeHTML(s.weight || 0)}kg</strong>×${r}`;
      });
    if (parts.length === 0) return `Dernière (${label}) : aucune donnée`;
    return `Dernière (${escapeHTML(formatDateFR(last.date))}) : ${parts.join(' · ')}`;
  }

  function updateSetsCounter() {
    const d = currentDraft();
    if (!d || !state.activeType) {
      document.getElementById('sets-progress-text').textContent = '0 / 0 séries';
      return;
    }
    const ids = getActiveExerciseIds(state.activeType);
    let total = 0;
    let done = 0;
    ids.forEach((id) => {
      const arr = d.exercises[id] || [];
      total += arr.length;
      done += arr.filter((s) => s.done).length;
    });
    document.getElementById('sets-progress-text').textContent = `${done} / ${total} séries`;
  }

  function renderSessionTypeSelector() {
    const wrap = document.getElementById('session-type-selector');
    const type = state.activeType;
    let html = '';

    if (state.includeDefaultAB) {
      html += `
        <button data-sel-type="A" type="button" class="ab-btn ${type === 'A' ? 'active-a' : ''}">
          <strong>Séance A</strong>
          <span>Pecs · Tri · Ép · Abdos · Quads</span>
        </button>
        <button data-sel-type="B" type="button" class="ab-btn ${type === 'B' ? 'active-b' : ''}">
          <strong>Séance B</strong>
          <span>Dos · Bi · Ép · Ischios</span>
        </button>
      `;
    }

    (state.customTemplates || []).forEach((tpl) => {
      const sub = tpl.subtitle || `${(tpl.items || []).length} exercice(s)`;
      html += `
        <button data-sel-type="${escapeHTML(tpl.id)}" type="button" class="ab-btn ${type === tpl.id ? 'active-custom' : ''}">
          <strong>${escapeHTML(tpl.name)}</strong>
          <span>${escapeHTML(sub)}</span>
        </button>
      `;
    });

    wrap.innerHTML = html;
  }

  function renderCoachStudentTrainingsView() {
    const box = document.getElementById('session-coach-readonly');
    if (!box) return;
    const studentName = managedUser ? (managedUser.displayName || managedUser.login) : 'Élève';
    const availTypes = getAvailableSessionTypes();

    let htmlOut = `
      <div class="card">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <h2 style="margin:0; font-size:16px;">Trainings de ${escapeHTML(studentName)}</h2>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Programmes d'entraînement configurés par l'élève (lecture seule)</div>
          </div>
          <span class="badge badge-blue">${availTypes.length} programme${availTypes.length > 1 ? 's' : ''}</span>
        </div>
      </div>
    `;

    if (availTypes.length === 0) {
      htmlOut += `<div class="card" style="text-align:center; color:var(--text-dim); padding:28px;">Cet élève n'a encore créé aucun programme d'entraînement.</div>`;
      box.innerHTML = htmlOut;
      return;
    }

    availTypes.forEach((t) => {
      const tpl = getTemplateById(t);
      const lbl = getSessionLabel(t);
      const badgeCls = t === 'A' ? 'badge-emerald' : (t === 'B' ? 'badge-blue' : 'badge-purple');
      const exIds = getActiveExerciseIds(t);
      const totalSets = exIds.reduce((acc, exId) => acc + (getExerciseConfigForSession(t, exId).sets || 0), 0);

      let exRows = '';
      exIds.forEach((exId, idx) => {
        const cfg = getExerciseConfigForSession(t, exId);
        const mNote = state.machineSettings && state.machineSettings[exId]
          ? `<div style="font-size:11px; color:var(--amber-text);">Réglage : ${escapeHTML(state.machineSettings[exId])}</div>`
          : '';
        const lastStr = formatLastExerciseSummary(t, exId, cfg);
        exRows += `
          <div class="coach-ex-row">
            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
              <div style="font-size:13.5px; font-weight:700; color:var(--text-strong);">${idx + 1}. ${escapeHTML(cfg.name)}</div>
              <span class="badge badge-neutral tabular" style="flex-shrink:0;">${cfg.sets} × ${cfg.minReps}–${cfg.maxReps}</span>
            </div>
            <div class="badges-row" style="margin-top:0;">
              <span class="badge ${getGroupBadgeClass(cfg.group)}">${escapeHTML(cfg.group)}</span>
              ${cfg.brand ? `<span class="badge badge-brand">${escapeHTML(cfg.brand)}</span>` : ''}
              ${cfg.unilateral ? '<span class="badge badge-amber">Unilatéral</span>' : ''}
            </div>
            ${mNote}
            <div style="font-size:11.5px; color:var(--text-muted);" class="tabular">${lastStr}</div>
          </div>
        `;
      });

      htmlOut += `
        <div class="coach-training-card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="badge ${badgeCls}" style="padding:4px 10px; font-size:12px;">${escapeHTML(lbl)}</span>
              ${tpl && tpl.subtitle ? `<span style="font-size:12px; color:var(--text-muted);">${escapeHTML(tpl.subtitle)}</span>` : ''}
            </div>
            <span class="tabular" style="font-size:11.5px; color:var(--text-muted); font-weight:700;">${exIds.length} exo${exIds.length > 1 ? 's' : ''} · ${totalSets} séries</span>
          </div>
          <div class="stack" style="gap:7px;">
            ${exRows || '<div style="font-size:12px; color:var(--text-dim);">Aucun exercice</div>'}
          </div>
        </div>
      `;
    });

    box.innerHTML = htmlOut;
  }

  function renderSessionTab() {
    const readOnly = isCoachReadOnlyView();
    const subCard = document.getElementById('session-subtab-card');
    const coachBox = document.getElementById('session-coach-readonly');
    if (subCard) subCard.classList.toggle('hidden', readOnly);
    if (coachBox) coachBox.classList.toggle('hidden', !readOnly);

    if (readOnly) {
      document.getElementById('session-sub-workout').classList.add('hidden');
      document.getElementById('session-sub-builder').classList.add('hidden');
      renderCoachStudentTrainingsView();
      return;
    }

    document.querySelectorAll('[data-sess-sub]').forEach((b) => {
      b.classList.toggle('active', b.dataset.sessSub === sessionSubTab);
    });
    document.getElementById('session-sub-workout').classList.toggle('hidden', sessionSubTab !== 'workout');
    document.getElementById('session-sub-builder').classList.toggle('hidden', sessionSubTab !== 'builder');

    if (sessionSubTab === 'builder') {
      renderBuilderTab();
      return;
    }

    const availTypes = getAvailableSessionTypes();
    if (availTypes.length === 0) {
      state.activeType = null;
      document.getElementById('workout-empty-state').classList.remove('hidden');
      document.getElementById('workout-active-area').classList.add('hidden');
      return;
    }

    if (!state.activeType || !availTypes.includes(state.activeType)) {
      state.activeType = availTypes[0];
    }
    document.getElementById('workout-empty-state').classList.add('hidden');
    document.getElementById('workout-active-area').classList.remove('hidden');

    renderSessionTypeSelector();

    const type = state.activeType;
    const d = currentDraft();
    refreshDraftDateIfNeeded(d);
    document.getElementById('session-date').value = d.date;
    document.getElementById('session-notes').value = d.notes || '';

    const suggEl = document.getElementById('suggestion-text');
    const nextType = getSuggestedNextType();
    const nextLabel = getSessionLabel(nextType);
    const nextColor = nextType === 'A' ? 'var(--emerald)' : (nextType === 'B' ? 'var(--blue)' : 'var(--purple)');
    if (state.sessions.length > 0) {
      const last = state.sessions[0];
      const lastLbl = getSessionLabel(last.type, last);
      suggEl.innerHTML = `Dernière : <strong>${escapeHTML(lastLbl)}</strong> (${formatDateFR(last.date)}) &rarr; Suggestion : <strong style="color:${nextColor}">${escapeHTML(nextLabel)}</strong>`;
    } else {
      suggEl.innerHTML = `Première séance : commence par <strong style="color:${nextColor}">${escapeHTML(nextLabel)}</strong>.`;
    }

    updateSetsCounter();

    const container = document.getElementById('exercises-list');
    container.innerHTML = '';

    const ids = getActiveExerciseIds(type);
    ids.forEach((exId, orderIdx) => {
      const cfg = getExerciseConfigForSession(type, exId);
      if (!Array.isArray(d.exercises[exId]) || d.exercises[exId].length === 0) {
        d.exercises[exId] = Array.from({ length: cfg.sets }, () => createEmptySet());
      }
      const sets = d.exercises[exId];
      const grpClass = getGroupBadgeClass(cfg.group);
      const machineVal = escapeHTML(state.machineSettings[exId] || '');

      let setsHTML = '<div class="sets-list">';
      sets.forEach((st, idx) => {
        const prev = getPreviousSet(type, exId, idx);
        const currHits = hitsTopOfRange(st, cfg);
        const prevHits = hitsTopOfRange(prev, cfg);
        const showUp = currHits || prevHits;

        let prevStr = 'Préc. : —';
        if (prev && (prev.weight !== '' || prev.reps !== '' || prev.repsL !== '' || prev.repsR !== '')) {
          const rTxt = cfg.unilateral
            ? `${escapeHTML(prev.repsL || 0)}G/${escapeHTML(prev.repsR || 0)}D`
            : `${escapeHTML(prev.reps || 0)} reps`;
          prevStr = `Préc. : <strong>${escapeHTML(prev.weight || 0)}kg</strong> × ${rTxt} (RIR ${escapeHTML(prev.rir ?? '1')})`;
        }
        const safeExId = escapeHTML(exId);

        const repsInput = cfg.unilateral
          ? `
            <div class="unilateral-reps">
              <div class="input-col">
                <label>Reps G</label>
                <input type="number" inputmode="numeric" min="0" step="1" placeholder="G"
                  value="${escapeHTML(st.repsL)}" data-ex="${safeExId}" data-idx="${idx}" data-field="repsL" class="num-input set-field" />
              </div>
              <div class="input-col">
                <label>Reps D</label>
                <input type="number" inputmode="numeric" min="0" step="1" placeholder="D"
                  value="${escapeHTML(st.repsR)}" data-ex="${safeExId}" data-idx="${idx}" data-field="repsR" class="num-input set-field" />
              </div>
            </div>
          `
          : `
            <div class="input-col">
              <label>Reps</label>
              <input type="number" inputmode="numeric" min="0" step="1" placeholder="${escapeHTML(cfg.minReps)}-${escapeHTML(cfg.maxReps)}"
                value="${escapeHTML(st.reps)}" data-ex="${safeExId}" data-idx="${idx}" data-field="reps" class="num-input set-field" />
            </div>
          `;

        setsHTML += `
          <div class="set-box ${st.done ? 'is-done' : ''}" data-setbox="${safeExId}-${idx}">
            <div class="set-meta">
              <div>
                <span class="set-label">Série ${idx + 1}</span>
                <span class="prev-perf tabular">${prevStr}</span>
              </div>
              <span class="badge badge-emerald ${showUp ? '' : 'hidden'}" data-upbadge="${safeExId}-${idx}">↑ Monter charge</span>
            </div>

            <div class="set-inputs-grid ${cfg.unilateral ? 'unilateral' : ''}">
              <div class="input-col">
                <label>Charge (kg)</label>
                <input type="number" inputmode="decimal" min="0" step="0.25" placeholder="kg"
                  value="${escapeHTML(st.weight)}" data-ex="${safeExId}" data-idx="${idx}" data-field="weight" class="num-input set-field" />
              </div>

              ${repsInput}

              <div class="input-col">
                <label>RIR</label>
                <select data-ex="${exId}" data-idx="${idx}" data-field="rir" class="rir-select set-field">
                  <option value="0" ${st.rir === '0' ? 'selected' : ''}>0</option>
                  <option value="1" ${st.rir === '1' ? 'selected' : ''}>1</option>
                  <option value="2" ${st.rir === '2' ? 'selected' : ''}>2</option>
                  <option value="3" ${st.rir === '3' ? 'selected' : ''}>3</option>
                  <option value="4" ${st.rir === '4' ? 'selected' : ''}>4</option>
                  <option value="5" ${st.rir === '5' ? 'selected' : ''}>5</option>
                </select>
              </div>

              <button type="button" class="btn-check ${st.done ? 'checked' : ''}"
                data-act="toggle-done" data-ex="${exId}" data-idx="${idx}" aria-label="Valider la série">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </button>
            </div>
          </div>
        `;
      });
      setsHTML += '</div>';

      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="ex-header">
          <div class="ex-title-group">
            <span class="ex-num">${orderIdx + 1}</span>
            <div>
              <h3 class="ex-name">${escapeHTML(cfg.name)}</h3>
              <div class="badges-row">
                <span class="badge ${grpClass}">${escapeHTML(cfg.group)}</span>
                <span class="badge badge-neutral">${sets.length} × ${cfg.minReps}–${cfg.maxReps} reps</span>
                ${cfg.unilateral ? '<span class="badge badge-amber">Unilatéral G/D</span>' : ''}
              </div>
            </div>
          </div>
          <div class="set-count-controls">
            <button type="button" class="btn-mini" data-act="rem-set" data-ex="${exId}" title="Retirer une série">−</button>
            <button type="button" class="btn-mini" data-act="add-set" data-ex="${exId}" title="Ajouter une série">+</button>
          </div>
        </div>

        <div class="last-summary tabular">${formatLastExerciseSummary(type, exId, cfg)}</div>

        <div class="machine-settings-box">
          <div class="machine-settings-head">
            <label class="machine-settings-label" for="machine-inp-${exId}">
              <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
              </svg>
              Réglages machine
            </label>
            <span class="machine-sync-badge" data-sync-badge="${exId}">Mis à jour pour les prochaines séances</span>
          </div>
          <input id="machine-inp-${exId}" type="text" class="machine-input machine-field" data-ex="${exId}"
            value="${machineVal}" placeholder="Ex : Siège cran 4, cale 2, poulie hauteur hanches..." />
        </div>

        ${setsHTML}
      `;
      container.appendChild(card);
    });
  }

  // ---- Constructeur de séance + Bibliothèque de machines filtrable ----
  let libSelectedBrands = new Set();
  let libSelectedMuscles = new Set();
  let libSearchQuery = '';

  function getExerciseAnySource(exId) {
    return (state.settings && state.settings.exercises && state.settings.exercises[exId])
      || MACHINE_LIBRARY_BY_ID[exId]
      || DEFAULT_EXERCISES[exId]
      || null;
  }

  function getFullLibraryCatalog() {
    const items = [];
    const seen = new Set();

    // Exercices personnalisés de l'utilisateur en priorité en haut de la liste
    const userExIds = getAllExerciseIds();
    userExIds.forEach((id) => {
      if (MACHINE_LIBRARY_BY_ID[id]) return;
      const cfg = state.settings.exercises[id];
      if (!cfg) return;
      const anat = getAnatomyProfileForExercise(id, cfg);
      const ind = INDIRECT_FACTORS[id] || cfg.indirect || null;
      items.push({
        ...cfg,
        brand: cfg.brand || 'Mes exos',
        anatomy: anat,
        indirect: ind
      });
      seen.add(id);
    });

    MACHINE_LIBRARY.forEach((m) => {
      const override = state.settings && state.settings.exercises && state.settings.exercises[m.id];
      items.push({
        ...m,
        sets: (override && override.sets) || m.sets,
        minReps: (override && override.minReps) || m.minReps,
        maxReps: (override && override.maxReps) || m.maxReps,
        unilateral: override ? Boolean(override.unilateral) : Boolean(m.unilateral)
      });
      seen.add(m.id);
    });

    return items;
  }

  function getShortAnatomyLabel(mKey) {
    const meta = ANATOMY_MUSCLES[mKey];
    if (!meta) return mKey;
    return meta.name
      .replace(' (Grand droit)', '')
      .replace('Triceps — ', 'Tri. ')
      .replace('Deltoïdes ', 'Delt. ')
      .replace('Biceps brachial', 'Biceps')
      .replace('Trapèzes / Rhomboïdes', 'Trapèzes')
      .replace(' (Moyen fessier)', '');
  }

  function getDirectIndirectBreakdown(ex, setsMultiplier = 1) {
    const mult = Math.max(1, Number(setsMultiplier) || 1);
    const anat = (ex && ex.anatomy) || getAnatomyProfileForExercise(ex && ex.id, ex) || {};
    const direct = [];
    const indirect = [];

    Object.keys(anat).forEach((k) => {
      const val = Number(anat[k]) || 0;
      if (val <= 0 || !ANATOMY_MUSCLES[k]) return;
      const entry = {
        key: k,
        label: getShortAnatomyLabel(k),
        perSet: val,
        total: Math.round(val * mult * 100) / 100
      };
      if (val >= 1) direct.push(entry);
      else indirect.push(entry);
    });

    direct.sort((a, b) => b.perSet - a.perSet || a.label.localeCompare(b.label, 'fr'));
    indirect.sort((a, b) => b.perSet - a.perSet || a.label.localeCompare(b.label, 'fr'));
    return { direct, indirect, mult };
  }

  function formatVolumeSummaryLine(ex) {
    const { direct, indirect } = getDirectIndirectBreakdown(ex, 1);
    const dirTxt = direct.length > 0
      ? direct.map((d) => `+${formatSetsNum(d.perSet)} ${d.label}`).join(' · ')
      : '0';
    const indTxt = indirect.length > 0
      ? indirect.map((d) => `+${formatSetsNum(d.perSet)} ${d.label}`).join(' · ')
      : '0 (aucune)';
    return `Directes : ${dirTxt} | Indirectes : ${indTxt}`;
  }

  function renderDirectIndirectHTML(ex, setsMultiplier = 1, showSetsSuffix = false) {
    const { direct, indirect, mult } = getDirectIndirectBreakdown(ex, setsMultiplier);
    const suffix = showSetsSuffix ? ` (${mult} sér.)` : ' / sér.';

    const dirText = direct.length > 0
      ? direct.map((d) => `+${formatSetsNum(d.total)} ${escapeHTML(d.label)}`).join(' · ')
      : '0';
    const indText = indirect.length > 0
      ? indirect.map((d) => `+${formatSetsNum(d.total)} ${escapeHTML(d.label)}`).join(' · ')
      : '0 (aucune)';

    return `
      <div class="lib-vol-breakdown tabular">
        <div class="lib-vol-row">
          <span class="lib-vol-tag direct">Directes${escapeHTML(suffix)}</span>
          <span class="lib-vol-vals${direct.length === 0 ? ' dim' : ''}">${dirText}</span>
        </div>
        <div class="lib-vol-row">
          <span class="lib-vol-tag indirect${indirect.length === 0 ? ' zero' : ''}">Indirectes${escapeHTML(suffix)}</span>
          <span class="lib-vol-vals${indirect.length === 0 ? ' dim' : ''}">${indText}</span>
        </div>
      </div>
    `;
  }

  function ensureExerciseInStateSettings(exId) {
    if (Array.isArray(state.settings.deletedExercises)) {
      state.settings.deletedExercises = state.settings.deletedExercises.filter((id) => id !== exId);
    }
    if (!state.settings.exercises[exId]) {
      const lib = MACHINE_LIBRARY_BY_ID[exId] || DEFAULT_EXERCISES[exId];
      if (lib) {
        state.settings.exercises[exId] = JSON.parse(JSON.stringify(lib));
      }
    }
  }


  function renderLibraryFilters() {
    const catalog = getFullLibraryCatalog();
    const hasPersonalBrand = catalog.some((m) => m.brand === 'Mes exos');
    const brandList = hasPersonalBrand ? ['Mes exos', ...MACHINE_BRANDS] : MACHINE_BRANDS;

    const brandsEl = document.getElementById('lib-brands-filters');
    if (brandsEl) {
      brandsEl.innerHTML = '';
      brandList.forEach((brand) => {
        const checked = libSelectedBrands.has(brand);
        const lbl = document.createElement('label');
        lbl.className = `lib-chip ${checked ? 'active' : ''}`;
        lbl.innerHTML = `<input type="checkbox" data-lib-brand="${escapeHTML(brand)}" ${checked ? 'checked' : ''} /><span>${escapeHTML(brand)}</span>`;
        brandsEl.appendChild(lbl);
      });
    }

    const musclesEl = document.getElementById('lib-muscles-filters');
    if (musclesEl) {
      musclesEl.innerHTML = '';
      MUSCLE_FILTER_ORDER.forEach((mKey) => {
        const meta = ANATOMY_MUSCLES[mKey];
        if (!meta) return;
        const checked = libSelectedMuscles.has(mKey);
        const shortTxt = meta.name
          .replace(' (Grand droit)', '')
          .replace('Triceps — ', 'Tri. ')
          .replace('Deltoïdes ', 'Delt. ')
          .replace('Biceps brachial', 'Biceps')
          .replace('Trapèzes / Rhomboïdes', 'Trapèzes')
          .replace(' (Moyen fessier)', '');
        const lbl = document.createElement('label');
        lbl.className = `lib-chip muscle-chip ${checked ? 'active' : ''}`;
        lbl.innerHTML = `<input type="checkbox" data-lib-muscle="${mKey}" ${checked ? 'checked' : ''} /><span>${escapeHTML(shortTxt)}</span>`;
        musclesEl.appendChild(lbl);
      });
    }

    const bCnt = document.getElementById('lib-brands-active-count');
    if (bCnt) bCnt.textContent = libSelectedBrands.size > 0 ? `${libSelectedBrands.size} sélectionnée(s)` : 'Toutes';
    const mCnt = document.getElementById('lib-muscles-active-count');
    if (mCnt) mCnt.textContent = libSelectedMuscles.size > 0 ? `${libSelectedMuscles.size} sélectionné(s)` : 'Tous';

    const clearBtn = document.getElementById('lib-clear-filters-btn');
    if (clearBtn) {
      const hasAnyFilter = libSelectedBrands.size > 0 || libSelectedMuscles.size > 0 || Boolean(libSearchQuery);
      clearBtn.classList.toggle('hidden', !hasAnyFilter);
    }
  }

  function renderLibraryList(preserveScroll = false) {
    const listEl = document.getElementById('lib-machines-list');
    if (!listEl) return;
    const prevScroll = preserveScroll ? listEl.scrollTop : 0;

    const catalog = getFullLibraryCatalog();
    const selectedIds = new Set(builderItems.map((it) => it.exId));
    const q = libSearchQuery.trim().toLowerCase();

    const filtered = catalog.filter((m) => {
      if (libSelectedBrands.size > 0 && !libSelectedBrands.has(m.brand)) return false;

      if (libSelectedMuscles.size > 0) {
        const anat = m.anatomy || {};
        let matchMuscle = false;
        libSelectedMuscles.forEach((mk) => {
          if ((anat[mk] || 0) >= 0.75) matchMuscle = true;
        });
        if (!matchMuscle) return false;
      }

      if (q) {
        const anatNames = Object.keys(m.anatomy || {})
          .filter((k) => (m.anatomy[k] || 0) >= 0.5 && ANATOMY_MUSCLES[k])
          .map((k) => ANATOMY_MUSCLES[k].name.toLowerCase())
          .join(' ');
        const hay = `${m.name} ${m.shortName} ${m.brand} ${m.group} ${anatNames}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const resCntEl = document.getElementById('lib-results-count');
    if (resCntEl) {
      resCntEl.textContent = `${filtered.length} machine${filtered.length > 1 ? 's' : ''} affichée${filtered.length > 1 ? 's' : ''} / ${catalog.length}`;
    }
    const selCntEl = document.getElementById('lib-selected-count');
    if (selCntEl) {
      selCntEl.textContent = `${builderItems.length} sélectionnée${builderItems.length > 1 ? 's' : ''}`;
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:18px 10px; color:var(--text-dim); font-size:12.5px;">Aucune machine ne correspond à ces filtres. Décoche un filtre ou crée ton exercice personnalisé ci-dessous.</div>`;
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach((m) => {
      const isChecked = selectedIds.has(m.id);
      const volBreakdownHTML = renderDirectIndirectHTML(m, 1, false);
      const lbl = document.createElement('label');
      lbl.className = `lib-item ${isChecked ? 'checked' : ''}`;
      const canQuickDel = Boolean(m.isCustom || m.brand === 'Mes exos');
      lbl.innerHTML = `
        <input type="checkbox" data-lib-ex="${escapeHTML(m.id)}" ${isChecked ? 'checked' : ''} />
        <div class="lib-item-body">
          <div class="lib-item-title">${escapeHTML(m.name)}</div>
          <div class="lib-item-badges">
            <span class="badge badge-brand">${escapeHTML(m.brand)}</span>
            <span class="badge ${getGroupBadgeClass(m.group)}">${escapeHTML(m.group)}</span>
            ${m.unilateral ? '<span class="badge badge-amber">Unilatéral</span>' : ''}
          </div>
          ${volBreakdownHTML}
        </div>
        ${canQuickDel ? `<button type="button" class="lib-item-del" data-lib-del="${escapeHTML(m.id)}" title="Supprimer cet exercice personnalisé" aria-label="Supprimer">✕</button>` : ''}
      `;
      listEl.appendChild(lbl);
    });

    if (preserveScroll) listEl.scrollTop = prevScroll;
  }

  function renderBuilderSelectedItems() {
    document.getElementById('builder-ex-count').textContent = String(builderItems.length);
    const selCntEl = document.getElementById('lib-selected-count');
    if (selCntEl) {
      selCntEl.textContent = `${builderItems.length} sélectionnée${builderItems.length > 1 ? 's' : ''}`;
    }

    const listEl = document.getElementById('builder-items-list');
    if (builderItems.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:18px; color:var(--text-dim); font-size:12.5px; border:1px dashed var(--border); border-radius:var(--radius-md);">Aucune machine sélectionnée. Coche une ou plusieurs machines dans la bibliothèque ci-dessus pour composer ta séance.</div>`;
      return;
    }

    listEl.innerHTML = '';
    builderItems.forEach((item, idx) => {
      const cfg = getExerciseAnySource(item.exId) || { id: item.exId, name: item.exId, group: 'Autre' };
      const volBreakdownHTML = renderDirectIndirectHTML(cfg, item.sets || 1, true);
      const div = document.createElement('div');
      div.className = 'builder-ex-item';
      div.innerHTML = `
        <div class="builder-ex-head">
          <div style="min-width:0;">
            <div style="font-size:13.5px; font-weight:700; color:var(--text-strong);">${idx + 1}. ${escapeHTML(cfg.name)}</div>
            <div class="badges-row" style="margin-top:4px;">
              ${cfg.brand ? `<span class="badge badge-brand">${escapeHTML(cfg.brand)}</span>` : ''}
              <span class="badge ${getGroupBadgeClass(cfg.group)}">${escapeHTML(cfg.group)}</span>
              ${cfg.unilateral ? '<span class="badge badge-amber">Unilatéral</span>' : ''}
            </div>
            <div data-bvol="${idx}" style="margin-top:4px;">${volBreakdownHTML}</div>
          </div>
          <div class="builder-ex-actions">
            <button type="button" class="btn-mini" data-bact="up" data-bidx="${idx}" title="Monter">↑</button>
            <button type="button" class="btn-mini" data-bact="down" data-bidx="${idx}" title="Descendre">↓</button>
            <button type="button" class="btn-mini" data-bact="del" data-bidx="${idx}" style="color:var(--red-text);" title="Retirer">✕</button>
          </div>
        </div>

        <div class="setting-inputs">
          <div class="input-col">
            <label>Séries eff.</label>
            <input type="number" inputmode="numeric" min="1" max="6" value="${item.sets}"
              data-bidx="${idx}" data-bfield="sets" class="num-input builder-item-inp" style="height:38px;" />
          </div>
          <div class="input-col">
            <label>Reps min</label>
            <input type="number" inputmode="numeric" min="1" max="30" value="${item.minReps}"
              data-bidx="${idx}" data-bfield="minReps" class="num-input builder-item-inp" style="height:38px;" />
          </div>
          <div class="input-col">
            <label>Reps max</label>
            <input type="number" inputmode="numeric" min="1" max="40" value="${item.maxReps}"
              data-bidx="${idx}" data-bfield="maxReps" class="num-input builder-item-inp" style="height:38px;" />
          </div>
        </div>

        <div>
          <label class="field-label" style="font-size:10px; color:var(--amber-text);">Réglages machine (facultatif — modifiable plus tard)</label>
          <input type="text" class="machine-input builder-item-inp" data-bidx="${idx}" data-bfield="machine"
            value="${escapeHTML(item.machine || '')}" placeholder="Ex : Siège cran 4, cale 2..." />
        </div>
      `;
      listEl.appendChild(div);
    });
  }

  function renderBuilderTab() {
    const shareTopBtn = document.getElementById('builder-open-share-btn');
    if (shareTopBtn) shareTopBtn.classList.toggle('hidden', offlineLocalMode || !authSession);
    document.getElementById('builder-form-title').textContent = builderEditingId
      ? 'Modifier la séance personnalisée'
      : 'Nouvelle séance personnalisée';
    document.getElementById('builder-reset-btn').classList.toggle('hidden', !builderEditingId);

    const searchInp = document.getElementById('lib-search-input');
    if (searchInp && searchInp.value !== libSearchQuery) {
      searchInp.value = libSearchQuery;
    }

    renderLibraryFilters();
    renderLibraryList(false);
    renderBuilderSelectedItems();

    const tplListEl = document.getElementById('builder-templates-list');
    if (!state.customTemplates || state.customTemplates.length === 0) {
      tplListEl.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:12px;">Aucune séance personnalisée pour l'instant.</div>`;
    } else {
      tplListEl.innerHTML = '';
      state.customTemplates.forEach((tpl) => {
        const totalSets = (tpl.items || []).reduce((acc, it) => acc + (parseInt(it.sets, 10) || 0), 0);
        const row = document.createElement('div');
        row.className = 'builder-tpl-row';
        row.innerHTML = `
          <div>
            <div style="font-size:14px; font-weight:800; color:var(--text-strong);">${escapeHTML(tpl.name)}</div>
            <div style="font-size:11.5px; color:var(--text-muted);">${(tpl.items || []).length} exos · ${totalSets} séries effectives${tpl.subtitle ? ' · ' + escapeHTML(tpl.subtitle) : ''}</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${!offlineLocalMode && authSession ? `<button type="button" class="btn-secondary" data-tpl-act="share" data-tpl-id="${escapeHTML(tpl.id)}" style="padding:7px 10px; font-size:12px; color:var(--purple-text); border-color:var(--purple-border);">Partager</button>` : ''}
            <button type="button" class="btn-secondary" data-tpl-act="edit" data-tpl-id="${escapeHTML(tpl.id)}" style="padding:7px 11px; font-size:12px;">Modifier</button>
            <button type="button" class="btn-danger" data-tpl-act="delete" data-tpl-id="${escapeHTML(tpl.id)}" style="padding:7px 11px; font-size:12px;">Supprimer</button>
          </div>
        `;
        tplListEl.appendChild(row);
      });
    }
  }

  function resetBuilderForm() {
    builderEditingId = null;
    builderItems = [];
    document.getElementById('builder-name').value = '';
    document.getElementById('builder-subtitle').value = '';
    renderBuilderTab();
  }

  document.querySelectorAll('[data-sess-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sessionSubTab = btn.dataset.sessSub;
      renderSessionTab();
    });
  });

  document.getElementById('go-create-first-session-btn').addEventListener('click', () => {
    sessionSubTab = 'builder';
    renderSessionTab();
  });

  document.getElementById('session-type-selector').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sel-type]');
    if (!btn) return;
    const nextType = btn.dataset.selType;
    if (state.activeType === nextType) return;
    state.activeType = nextType;
    persistState();
    renderSessionTab();
  });

  // Listeners Bibliothèque : recherche, marques, muscles, coche machine
  document.getElementById('lib-search-input').addEventListener('input', (e) => {
    libSearchQuery = e.target.value;
    renderLibraryFilters();
    renderLibraryList(false);
  });

  document.getElementById('lib-brands-filters').addEventListener('change', (e) => {
    const brand = e.target.dataset.libBrand;
    if (!brand) return;
    if (e.target.checked) libSelectedBrands.add(brand);
    else libSelectedBrands.delete(brand);
    renderLibraryFilters();
    renderLibraryList(false);
  });

  document.getElementById('lib-muscles-filters').addEventListener('change', (e) => {
    const mKey = e.target.dataset.libMuscle;
    if (!mKey) return;
    if (e.target.checked) libSelectedMuscles.add(mKey);
    else libSelectedMuscles.delete(mKey);
    renderLibraryFilters();
    renderLibraryList(false);
  });

  document.getElementById('lib-clear-filters-btn').addEventListener('click', () => {
    libSelectedBrands.clear();
    libSelectedMuscles.clear();
    libSearchQuery = '';
    const inp = document.getElementById('lib-search-input');
    if (inp) inp.value = '';
    renderLibraryFilters();
    renderLibraryList(false);
  });

  document.getElementById('lib-machines-list').addEventListener('click', (e) => {
    const delBtn = e.target.closest('button[data-lib-del]');
    if (!delBtn) return;
    e.preventDefault();
    e.stopPropagation();
    confirmDeleteExercise(delBtn.dataset.libDel);
  });

  document.getElementById('lib-machines-list').addEventListener('change', (e) => {
    const exId = e.target.dataset.libEx;
    if (!exId) return;
    const card = e.target.closest('.lib-item');
    if (e.target.checked) {
      if (!builderItems.some((it) => it.exId === exId)) {
        const cfg = getExerciseAnySource(exId);
        if (cfg) {
          builderItems.push({
            exId,
            sets: cfg.sets || 3,
            minReps: cfg.minReps || 6,
            maxReps: cfg.maxReps || 10,
            machine: state.machineSettings[exId] || ''
          });
        }
      }
      if (card) card.classList.add('checked');
    } else {
      builderItems = builderItems.filter((it) => it.exId !== exId);
      if (card) card.classList.remove('checked');
    }
    renderBuilderSelectedItems();
  });

  // ---- Gestion des volumes indirects multiples dans "Créer un exercice" ----
  let newExIndirectRows = []; // [{ muscle: 'tri_lat', coeff: 0.5 }, ...]

  function getNewExMuscleOptionsHTML(selectedKey) {
    return MUSCLE_FILTER_ORDER.map((mKey) => {
      const meta = ANATOMY_MUSCLES[mKey];
      if (!meta) return '';
      return `<option value="${mKey}" ${mKey === selectedKey ? 'selected' : ''}>${escapeHTML(meta.name)}</option>`;
    }).join('');
  }

  function computeNewExVolumes() {
    const primaryKey = document.getElementById('new-ex-muscle').value || 'pecs';
    let primaryCoeff = parseFloat(document.getElementById('new-ex-primary-coeff').value);
    if (isNaN(primaryCoeff) || primaryCoeff <= 0) primaryCoeff = 1;
    primaryCoeff = Math.round(primaryCoeff * 100) / 100;

    const primaryGroup = (ANATOMY_MUSCLES[primaryKey] && ANATOMY_MUSCLES[primaryKey].group) || 'Autre';
    const anatomy = { [primaryKey]: primaryCoeff };
    const indirectGroups = {};

    newExIndirectRows.forEach((row) => {
      if (!row || !row.muscle || !ANATOMY_MUSCLES[row.muscle]) return;
      let c = parseFloat(row.coeff);
      if (isNaN(c) || c <= 0) return;
      c = Math.round(c * 100) / 100;
      anatomy[row.muscle] = Math.max(anatomy[row.muscle] || 0, c);

      const secGroup = ANATOMY_MUSCLES[row.muscle].group;
      if (secGroup && secGroup !== primaryGroup) {
        indirectGroups[secGroup] = Math.max(indirectGroups[secGroup] || 0, c);
      }
    });

    const indirect = Object.keys(indirectGroups).length > 0 ? indirectGroups : null;
    return { primaryKey, primaryGroup, anatomy, indirect };
  }

  function renderNewExIndirectUI() {
    const listEl = document.getElementById('new-ex-ind-list');
    const easterEl = document.getElementById('new-ex-ind-easter');
    const prevEl = document.getElementById('new-ex-vol-preview');
    if (!listEl) return;

    if (newExIndirectRows.length === 0) {
      listEl.innerHTML = `<div style="font-size:11.5px; color:var(--text-dim);">Aucun volume indirect ajouté (clique sur « + Ajouter un volume indirect » pour en ajouter un ou plusieurs avec ton propre coefficient).</div>`;
    } else {
      listEl.innerHTML = '';
      newExIndirectRows.forEach((row, idx) => {
        const div = document.createElement('div');
        div.className = 'ind-row';
        div.innerHTML = `
          <select class="select-input new-ex-ind-muscle" data-iidx="${idx}">
            ${getNewExMuscleOptionsHTML(row.muscle)}
          </select>
          <input type="number" inputmode="decimal" min="0.05" max="1" step="0.05"
            value="${row.coeff}" data-iidx="${idx}" class="num-input new-ex-ind-coeff"
            placeholder="0.5" title="Coefficient (ex: 0.25, 0.5, 0.75)" />
          <button type="button" class="btn-mini new-ex-ind-del" data-iidx="${idx}" style="color:var(--red-text);" title="Retirer">✕</button>
        `;
        listEl.appendChild(div);
      });
    }

    if (easterEl) {
      easterEl.classList.toggle('hidden', newExIndirectRows.length < 5);
    }

    if (prevEl) {
      const calc = computeNewExVolumes();
      const line = formatVolumeSummaryLine({ id: '_preview', anatomy: calc.anatomy, indirect: calc.indirect });
      prevEl.textContent = `Aperçu Progrès : ${line}`;
    }
  }

  document.getElementById('new-ex-add-ind-btn').addEventListener('click', () => {
    const primaryKey = document.getElementById('new-ex-muscle').value;
    const used = new Set([primaryKey, ...newExIndirectRows.map((r) => r.muscle)]);
    const nextMuscle = MUSCLE_FILTER_ORDER.find((m) => !used.has(m)) || 'tri_lat';
    newExIndirectRows.push({ muscle: nextMuscle, coeff: 0.5 });
    renderNewExIndirectUI();
  });

  document.getElementById('new-ex-muscle').addEventListener('change', renderNewExIndirectUI);
  document.getElementById('new-ex-primary-coeff').addEventListener('input', renderNewExIndirectUI);

  document.getElementById('new-ex-ind-list').addEventListener('change', (e) => {
    if (!e.target.classList.contains('new-ex-ind-muscle')) return;
    const idx = parseInt(e.target.dataset.iidx, 10);
    if (newExIndirectRows[idx]) {
      newExIndirectRows[idx].muscle = e.target.value;
      renderNewExIndirectUI();
    }
  });

  document.getElementById('new-ex-ind-list').addEventListener('input', (e) => {
    if (!e.target.classList.contains('new-ex-ind-coeff')) return;
    const idx = parseInt(e.target.dataset.iidx, 10);
    if (newExIndirectRows[idx]) {
      newExIndirectRows[idx].coeff = e.target.value;
      const prevEl = document.getElementById('new-ex-vol-preview');
      if (prevEl) {
        const calc = computeNewExVolumes();
        prevEl.textContent = `Aperçu Progrès : ${formatVolumeSummaryLine({ id: '_preview', anatomy: calc.anatomy, indirect: calc.indirect })}`;
      }
    }
  });

  document.getElementById('new-ex-ind-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button.new-ex-ind-del');
    if (!btn) return;
    const idx = parseInt(btn.dataset.iidx, 10);
    newExIndirectRows.splice(idx, 1);
    renderNewExIndirectUI();
  });

  renderNewExIndirectUI();

  document.getElementById('builder-create-ex-btn').addEventListener('click', () => {
    const nameInp = document.getElementById('new-ex-name');
    const name = nameInp.value.trim();
    if (!name) {
      showToast('Indique le nom du nouvel exercice', true);
      return;
    }
    const unilateral = document.getElementById('new-ex-unilat').checked;
    const { primaryGroup, anatomy, indirect } = computeNewExVolumes();

    const newId = `custom_${Date.now()}`;
    state.settings.exercises[newId] = {
      id: newId,
      brand: 'Mes exos',
      name,
      shortName: name,
      group: primaryGroup,
      sets: 3,
      minReps: 6,
      maxReps: 10,
      unilateral,
      canToggleUnilateral: true,
      indirect,
      anatomy,
      isCustom: true
    };

    builderItems.push({
      exId: newId,
      sets: 3,
      minReps: 6,
      maxReps: 10,
      machine: ''
    });

    nameInp.value = '';
    document.getElementById('new-ex-primary-coeff').value = '1';
    newExIndirectRows = [];
    document.getElementById('new-ex-unilat').checked = false;
    renderNewExIndirectUI();
    persistState();
    renderBuilderTab();
    showToast(`Exercice « ${name} » ajouté`);
  });

  document.getElementById('builder-items-list').addEventListener('input', (e) => {
    if (!e.target.classList.contains('builder-item-inp')) return;
    const idx = parseInt(e.target.dataset.bidx, 10);
    const field = e.target.dataset.bfield;
    if (!builderItems[idx]) return;
    if (field === 'machine') {
      builderItems[idx].machine = e.target.value;
    } else {
      builderItems[idx][field] = parseInt(e.target.value, 10) || 1;
      if (field === 'sets') {
        const volBox = document.querySelector(`[data-bvol="${idx}"]`);
        if (volBox) {
          const cfg = getExerciseAnySource(builderItems[idx].exId) || { id: builderItems[idx].exId };
          volBox.innerHTML = renderDirectIndirectHTML(cfg, Math.max(1, Math.min(6, builderItems[idx].sets)), true);
        }
      }
    }
  });

  document.getElementById('builder-items-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-bact]');
    if (!btn) return;
    const act = btn.dataset.bact;
    const idx = parseInt(btn.dataset.bidx, 10);
    if (act === 'del') {
      builderItems.splice(idx, 1);
      renderLibraryList(true);
      renderBuilderSelectedItems();
      return;
    } else if (act === 'up' && idx > 0) {
      [builderItems[idx - 1], builderItems[idx]] = [builderItems[idx], builderItems[idx - 1]];
    } else if (act === 'down' && idx < builderItems.length - 1) {
      [builderItems[idx + 1], builderItems[idx]] = [builderItems[idx], builderItems[idx + 1]];
    }
    renderBuilderSelectedItems();
  });

  document.getElementById('builder-reset-btn').addEventListener('click', resetBuilderForm);

  document.getElementById('builder-save-tpl-btn').addEventListener('click', () => {
    const name = document.getElementById('builder-name').value.trim();
    const subtitle = document.getElementById('builder-subtitle').value.trim();

    if (!name) {
      showToast('Donne un nom à ta séance', true);
      return;
    }
    if (builderItems.length === 0) {
      showToast('Coche au moins une machine dans la bibliothèque', true);
      return;
    }

    const cleanItems = builderItems.map((it) => {
      ensureExerciseInStateSettings(it.exId);
      if (it.machine && it.machine.trim()) {
        state.machineSettings[it.exId] = it.machine.trim();
      }
      return {
        exId: it.exId,
        sets: Math.max(1, Math.min(6, parseInt(it.sets, 10) || 3)),
        minReps: Math.max(1, parseInt(it.minReps, 10) || 6),
        maxReps: Math.max(1, parseInt(it.maxReps, 10) || 10)
      };
    });

    const wasEditing = Boolean(builderEditingId);
    let savedId = builderEditingId;
    if (builderEditingId) {
      const idx = state.customTemplates.findIndex((t) => t.id === builderEditingId);
      if (idx !== -1) {
        state.customTemplates[idx] = { id: builderEditingId, name, subtitle, items: cleanItems };
      }
    } else {
      savedId = `tpl_${Date.now()}`;
      state.customTemplates.push({ id: savedId, name, subtitle, items: cleanItems });
    }

    state.drafts[savedId] = buildEmptyDraft(savedId, state.settings.exercises, state.customTemplates);
    state.activeType = savedId;
    sessionSubTab = 'workout';
    resetBuilderForm();
    persistState(true);
    renderAll();
    showToast(`Séance « ${name} » enregistrée !`);
    logUserActivity('template', `A ${wasEditing ? 'modifié' : 'créé'} le programme « ${name} » (${cleanItems.length} exo${cleanItems.length > 1 ? 's' : ''})`, false);
  });

  document.getElementById('builder-templates-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tpl-act]');
    if (!btn) return;
    const act = btn.dataset.tplAct;
    const id = btn.dataset.tplId;
    const tpl = getTemplateById(id);
    if (!tpl) return;

    if (act === 'share') {
      openShareTrainingModal({ templateType: tpl.id });
      return;
    }
    if (act === 'edit') {
      builderEditingId = tpl.id;
      document.getElementById('builder-name').value = tpl.name || '';
      document.getElementById('builder-subtitle').value = tpl.subtitle || '';
      builderItems = (tpl.items || []).map((it) => ({
        exId: it.exId,
        sets: it.sets || 3,
        minReps: it.minReps || 6,
        maxReps: it.maxReps || 10,
        machine: state.machineSettings[it.exId] || ''
      }));
      renderBuilderTab();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (act === 'delete') {
      openConfirm(`Supprimer « ${tpl.name} » ?`, 'Le modèle sera retiré du sélecteur. Tes séances déjà enregistrées dans l\'historique sont conservées.', () => {
        state.customTemplates = state.customTemplates.filter((t) => t.id !== id);
        delete state.drafts[id];
        if (state.activeType === id) {
          const rem = getAvailableSessionTypes();
          state.activeType = rem.length > 0 ? rem[0] : null;
        }
        if (builderEditingId === id) resetBuilderForm();
        persistState(true);
        renderAll();
        showToast('Séance supprimée');
      });
    }
  });

  const syncBadgeTimers = {};

  document.getElementById('exercises-list').addEventListener('input', (e) => {
    if (e.target.classList.contains('machine-field')) {
      const exId = e.target.dataset.ex;
      state.machineSettings[exId] = e.target.value;
      persistState();

      const badge = document.querySelector(`[data-sync-badge="${exId}"]`);
      if (badge) {
        badge.classList.add('visible');
        clearTimeout(syncBadgeTimers[exId]);
        syncBadgeTimers[exId] = setTimeout(() => badge.classList.remove('visible'), 2000);
      }
      return;
    }

    if (!e.target.classList.contains('set-field')) return;
    const exId = e.target.dataset.ex;
    const idx = parseInt(e.target.dataset.idx, 10);
    const field = e.target.dataset.field;
    const d = currentDraft();
    d.exercises[exId][idx][field] = e.target.value;
    persistState();

    const cfg = getExerciseConfigForSession(state.activeType, exId);
    const st = d.exercises[exId][idx];
    const prev = getPreviousSet(state.activeType, exId, idx);
    const badge = document.querySelector(`[data-upbadge="${exId}-${idx}"]`);
    if (badge) {
      badge.classList.toggle('hidden', !(hitsTopOfRange(st, cfg) || hitsTopOfRange(prev, cfg)));
    }
  });

  document.getElementById('exercises-list').addEventListener('change', (e) => {
    if (!e.target.classList.contains('set-field')) return;
    const exId = e.target.dataset.ex;
    const idx = parseInt(e.target.dataset.idx, 10);
    const field = e.target.dataset.field;
    currentDraft().exercises[exId][idx][field] = e.target.value;
    persistState();
  });

  document.getElementById('exercises-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const exId = btn.dataset.ex;
    const d = currentDraft();

    if (act === 'add-set') {
      if (d.exercises[exId].length >= 6) {
        showToast('Maximum 6 séries par exercice', true);
        return;
      }
      d.exercises[exId].push(createEmptySet());
      persistState();
      renderSessionTab();
    } else if (act === 'rem-set') {
      if (d.exercises[exId].length <= 1) {
        showToast('Minimum 1 série par exercice', true);
        return;
      }
      d.exercises[exId].pop();
      persistState();
      renderSessionTab();
    } else if (act === 'toggle-done') {
      const idx = parseInt(btn.dataset.idx, 10);
      const st = d.exercises[exId][idx];
      st.done = !st.done;
      btn.classList.toggle('checked', st.done);
      const box = document.querySelector(`[data-setbox="${exId}-${idx}"]`);
      if (box) box.classList.toggle('is-done', st.done);
      updateSetsCounter();
      persistState();

      if (st.done && state.settings.showTimer !== false && state.settings.autoStartTimer) {
        stopTimer();
        timerTotal = state.settings.autoStartSeconds || 120;
        timerLeft = timerTotal;
        document.getElementById('timer-drawer').classList.remove('hidden');
        startTimer();
      }
    }
  });

  document.getElementById('session-date').addEventListener('change', (e) => {
    const d = currentDraft();
    if (!d) return;
    const chosen = e.target.value || getTodayISO();
    d.date = chosen;
    d.dateManuallySet = chosen !== getTodayISO();
    persistState();
  });

  document.getElementById('session-notes').addEventListener('input', (e) => {
    const d = currentDraft();
    if (!d) return;
    d.notes = e.target.value;
    persistState();
  });

  document.getElementById('prefill-btn').addEventListener('click', () => {
    const type = state.activeType;
    if (!type) return;
    const last = getLastSessionByType(type);
    if (!last) {
      showToast(`Aucune « ${getSessionLabel(type)} » précédente trouvée`, true);
      return;
    }
    const d = currentDraft();
    if (!d) return;
    const ids = getActiveExerciseIds(type);
    let filled = 0;
    ids.forEach((id) => {
      const prevSets = (last.exercises && last.exercises[id]) || [];
      const currSets = d.exercises[id] || [];
      currSets.forEach((st, idx) => {
        if (prevSets[idx]) {
          if (prevSets[idx].weight !== '') { st.weight = prevSets[idx].weight; filled++; }
          if (prevSets[idx].reps !== '') st.reps = prevSets[idx].reps;
          if (prevSets[idx].repsL !== '') st.repsL = prevSets[idx].repsL;
          if (prevSets[idx].repsR !== '') st.repsR = prevSets[idx].repsR;
          if (prevSets[idx].rir !== undefined) st.rir = prevSets[idx].rir;
        }
      });
    });
    persistState();
    renderSessionTab();
    showToast(filled > 0 ? `Pré-rempli depuis le ${formatDateFR(last.date)}` : 'Aucune donnée à pré-remplir');
  });

  document.getElementById('clear-draft-btn').addEventListener('click', () => {
    if (!state.activeType) return;
    openConfirm('Vider le brouillon ?', `Toutes les cases saisies pour ${getSessionLabel(state.activeType)} seront effacées.`, () => {
      state.drafts[state.activeType] = buildEmptyDraft(state.activeType, state.settings.exercises, state.customTemplates);
      persistState(true);
      renderSessionTab();
      showToast('Brouillon vidé');
    });
  });

  document.getElementById('save-session-btn').addEventListener('click', () => {
    const type = state.activeType;
    const d = currentDraft();
    if (!type || !d) {
      showToast('Crée d\'abord une séance', true);
      return;
    }
    const label = getSessionLabel(type);
    const ids = getActiveExerciseIds(type);

    let filledSets = 0;
    const cleanExercises = {};
    const machineSnapshot = {};

    ids.forEach((id) => {
      const sets = d.exercises[id] || [];
      cleanExercises[id] = JSON.parse(JSON.stringify(sets));
      if (state.machineSettings[id] && state.machineSettings[id].trim()) {
        machineSnapshot[id] = state.machineSettings[id].trim();
      }
      sets.forEach((s) => {
        if (s.weight !== '' || s.reps !== '' || s.repsL !== '' || s.repsR !== '') filledSets++;
      });
    });

    if (filledSets === 0) {
      showToast('Remplis au moins une série avant d\'enregistrer', true);
      return;
    }

    const record = {
      id: `sess_${Date.now()}`,
      type,
      typeName: label,
      date: d.date || getTodayISO(),
      createdAt: Date.now(),
      notes: (d.notes || '').trim(),
      machineSettings: machineSnapshot,
      exercises: cleanExercises
    };

    state.sessions.unshift(record);
    state.drafts[type] = buildEmptyDraft(type, state.settings.exercises, state.customTemplates);
    state.activeType = getSuggestedNextType();
    persistState(true);
    renderAll();
    showSessionSavedNotification(label, filledSets);
    logUserActivity('session', `A enregistré ${label} (${filledSets} série${filledSets > 1 ? 's' : ''} · ${formatDateFR(record.date)})`, true);
  });

  // =======================================================================
  // 6. CHRONOMÈTRE FLOTTANT + WEB AUDIO API
  // =======================================================================
  let timerTotal = 120;
  let timerLeft = 120;
  let timerHandle = null;
  let audioCtx = null;

  function playBeep() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      [0, 0.2, 0.4].forEach((offset) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + offset);
        gain.gain.setValueAtTime(0.18, audioCtx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + offset + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + offset);
        osc.stop(audioCtx.currentTime + offset + 0.16);
      });
    } catch (e) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, sec);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updateTimerVisibility() {
    const show = !(state && state.settings && state.settings.showTimer === false);
    const restBtn = document.getElementById('header-rest-btn');
    if (restBtn) restBtn.classList.toggle('hidden', !show);
    const optsWrap = document.getElementById('setting-timer-options-wrap');
    if (optsWrap) optsWrap.classList.toggle('hidden', !show);
    if (!show) {
      if (timerHandle) {
        clearInterval(timerHandle);
        timerHandle = null;
      }
      const drawer = document.getElementById('timer-drawer');
      if (drawer) drawer.classList.add('hidden');
      const tCard = document.getElementById('timer-card');
      if (tCard) tCard.classList.remove('done');
    }
  }

  function updateTimerUI() {
    const txt = formatMMSS(timerLeft);
    document.getElementById('timer-display').textContent = txt;
    document.getElementById('header-timer-text').textContent = timerHandle ? txt : 'Repos';
    document.getElementById('header-rest-btn').classList.toggle('running', Boolean(timerHandle));
    document.getElementById('timer-play-btn').textContent = timerHandle ? 'Pause' : 'Démarrer';
    const pct = timerTotal > 0 ? Math.max(0, Math.min(100, (timerLeft / timerTotal) * 100)) : 0;
    document.getElementById('timer-progress-bar').style.width = `${pct}%`;
    updateTimerVisibility();
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
    document.getElementById('timer-card').classList.remove('done');
    updateTimerUI();
  }

  function startTimer() {
    if (timerLeft <= 0) timerLeft = timerTotal;
    document.getElementById('timer-card').classList.remove('done');
    if (timerHandle) return;
    timerHandle = setInterval(() => {
      timerLeft--;
      updateTimerUI();
      if (timerLeft <= 0) {
        clearInterval(timerHandle);
        timerHandle = null;
        document.getElementById('timer-card').classList.add('done');
        playBeep();
        showToast('Repos terminé !');
        updateTimerUI();
      }
    }, 1000);
    updateTimerUI();
  }

  document.getElementById('header-rest-btn').addEventListener('click', () => {
    if (state && state.settings && state.settings.showTimer === false) return;
    document.getElementById('timer-drawer').classList.toggle('hidden');
  });
  document.getElementById('timer-close-btn').addEventListener('click', () => {
    document.getElementById('timer-drawer').classList.add('hidden');
  });
  document.getElementById('timer-play-btn').addEventListener('click', () => {
    if (timerHandle) stopTimer();
    else startTimer();
  });
  document.getElementById('timer-reset-btn').addEventListener('click', () => {
    stopTimer();
    timerLeft = timerTotal;
    updateTimerUI();
  });
  document.getElementById('timer-minus15-btn').addEventListener('click', () => {
    timerLeft = Math.max(0, timerLeft - 15);
    updateTimerUI();
  });
  document.getElementById('timer-plus15-btn').addEventListener('click', () => {
    timerLeft += 15;
    if (timerLeft > timerTotal) timerTotal = timerLeft;
    updateTimerUI();
  });
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer();
      timerTotal = parseInt(btn.dataset.sec, 10);
      timerLeft = timerTotal;
      startTimer();
    });
  });

  // =======================================================================
  // 7. ONGLET HISTORIQUE
  // =======================================================================
  function renderHistoryTab() {
    const pillsWrap = document.getElementById('history-filter-pills');
    const hasA = state.includeDefaultAB || state.sessions.some((s) => s.type === 'A');
    const hasB = state.includeDefaultAB || state.sessions.some((s) => s.type === 'B');
    const hasCustom = state.sessions.some((s) => s.type !== 'A' && s.type !== 'B') || (state.customTemplates || []).length > 0;

    let pillsHTML = `<button data-filter="ALL" class="pill-btn ${historyFilter === 'ALL' ? 'active' : ''}">Toutes</button>`;
    if (hasA) pillsHTML += `<button data-filter="A" class="pill-btn ${historyFilter === 'A' ? 'active' : ''}">Séance A</button>`;
    if (hasB) pillsHTML += `<button data-filter="B" class="pill-btn ${historyFilter === 'B' ? 'active' : ''}">Séance B</button>`;
    if (state.includeDefaultAB) {
      if (hasCustom) pillsHTML += `<button data-filter="CUSTOM" class="pill-btn ${historyFilter === 'CUSTOM' ? 'active' : ''}">Perso</button>`;
    } else {
      const seenTypes = new Set();
      (state.customTemplates || []).forEach((tpl) => {
        seenTypes.add(tpl.id);
        pillsHTML += `<button data-filter="${escapeHTML(tpl.id)}" class="pill-btn ${historyFilter === tpl.id ? 'active' : ''}">${escapeHTML(tpl.name)}</button>`;
      });
      state.sessions.forEach((s) => {
        if (s.type !== 'A' && s.type !== 'B' && !seenTypes.has(s.type)) {
          seenTypes.add(s.type);
          pillsHTML += `<button data-filter="${escapeHTML(s.type)}" class="pill-btn ${historyFilter === s.type ? 'active' : ''}">${escapeHTML(getSessionLabel(s.type, s))}</button>`;
        }
      });
    }
    pillsWrap.innerHTML = pillsHTML;

    const listEl = document.getElementById('history-list');
    const filtered = state.sessions.filter((s) => {
      if (historyFilter === 'ALL') return true;
      if (historyFilter === 'CUSTOM') return s.type !== 'A' && s.type !== 'B';
      return s.type === historyFilter;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="card" style="text-align:center; color:var(--text-dim); padding:32px;">Aucune séance enregistrée.</div>`;
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach((sess) => {
      const ids = getActiveExerciseIds(sess.type);
      const sessionExIds = [...new Set([...ids, ...Object.keys(sess.exercises || {})])];
      let totalSets = 0;
      let bodyHTML = '<div class="history-body">';

      sessionExIds.forEach((exId) => {
        const sets = sess.exercises && sess.exercises[exId];
        if (!Array.isArray(sets) || sets.length === 0) return;
        const cfg = getExerciseFallbackDef(exId) || { shortName: exId, unilateral: false };
        totalSets += sets.length;

        const mNote = sess.machineSettings && sess.machineSettings[exId]
          ? `<div class="hist-machine-note">Réglage : ${escapeHTML(sess.machineSettings[exId])}</div>`
          : '';

        const chips = sets.map((st, i) => {
          const rTxt = cfg.unilateral
            ? `${escapeHTML(st.repsL || 0)}G/${escapeHTML(st.repsR || 0)}D`
            : `${escapeHTML(st.reps || 0)} reps`;
          return `<span class="hist-set-chip tabular">S${i + 1}: <strong>${escapeHTML(st.weight || 0)}kg</strong> × ${rTxt} <span style="color:var(--text-dim)">(RIR ${escapeHTML(st.rir ?? '1')})</span></span>`;
        }).join('');

        bodyHTML += `
          <div class="hist-ex-block">
            <div class="hist-ex-name">${escapeHTML(cfg.shortName)}</div>
            ${mNote}
            <div>${chips}</div>
          </div>
        `;
      });

      if (sess.notes) {
        bodyHTML += `<div style="font-size:12.5px; color:var(--text-muted); background:var(--bg-input); padding:10px; border-radius:10px; margin:8px 0 12px; font-style:italic;">"${escapeHTML(sess.notes)}"</div>`;
      }

      if (!isCoachReadOnlyView()) {
        bodyHTML += `
          <div class="actions-row" style="justify-content:flex-end; margin-top:10px;">
            <button type="button" class="btn-danger" data-hdel="${escapeHTML(sess.id)}" style="padding:7px 12px; font-size:12px;">Supprimer</button>
          </div>`;
      }
      bodyHTML += `</div>`;

      const badgeCls = sess.type === 'A' ? 'badge-emerald' : (sess.type === 'B' ? 'badge-blue' : 'badge-purple');
      const lbl = getSessionLabel(sess.type, sess);

      const card = document.createElement('div');
      card.className = 'history-card';
      card.innerHTML = `
        <details>
          <summary>
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="badge ${badgeCls}" style="padding:4px 10px; font-size:12px;">${escapeHTML(lbl)}</span>
              <div>
                <div class="tabular" style="font-weight:700; font-size:14px;">${formatDateFR(sess.date)}</div>
                <div style="font-size:11.5px; color:var(--text-muted);">${totalSets} séries enregistrées</div>
              </div>
            </div>
            <span style="color:var(--text-dim); font-size:12px;">▼</span>
          </summary>
          ${bodyHTML}
        </details>
      `;
      listEl.appendChild(card);
    });
  }

  document.getElementById('history-filter-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    historyFilter = btn.dataset.filter;
    renderHistoryTab();
  });

  document.getElementById('history-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-hdel]');
    if (!btn) return;
    const id = btn.dataset.hdel;
    openConfirm('Supprimer cette séance ?', 'Cette action est définitive.', () => {
      state.sessions = state.sessions.filter((s) => s.id !== id);
      persistState(true);
      renderAll();
      showToast('Séance supprimée');
    });
  });

  // =======================================================================
  // 8. ONGLET PROGRESSION (COURBES + VOLUME HEBDO + CORPS ANATOMIQUE)
  // =======================================================================
  function populateProgressSelect() {
    const sel = document.getElementById('progress-ex-select');
    const allIds = getAllExerciseIds();
    const prev = sel.value;
    sel.innerHTML = '';
    if (allIds.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Crée une séance pour voir tes exercices';
      sel.appendChild(opt);
      sel.value = '';
      return;
    }
    allIds.forEach((id) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = state.settings.exercises[id].name;
      sel.appendChild(opt);
    });
    sel.value = allIds.includes(prev) ? prev : allIds[0];
  }

  function renderWeeklyVolumeSubTab() {
    const container = document.getElementById('progress-sub-weekly');
    if (state.sessions.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center; color:var(--text-dim); padding:32px;">Aucune séance enregistrée pour calculer le volume hebdomadaire.</div>`;
      return;
    }

    const weeksMap = new Map();

    state.sessions.forEach((sess) => {
      const monday = getMondayISO(sess.date);
      if (!monday) return;

      if (!weeksMap.has(monday)) {
        weeksMap.set(monday, { monday, sessionsCount: 0, totalSets: 0, groups: {} });
      }

      const wk = weeksMap.get(monday);
      wk.sessionsCount += 1;

      Object.keys(sess.exercises || {}).forEach((exId) => {
        const sets = sess.exercises[exId];
        if (!Array.isArray(sets)) return;

        const cfg = getExerciseFallbackDef(exId);
        const group = (cfg && cfg.group) ? cfg.group : 'Autre';

        const validSets = sets.filter((st) =>
          st && (st.weight !== '' || st.reps !== '' || st.repsL !== '' || st.repsR !== '' || st.done)
        ).length;

        if (validSets > 0) {
          if (!wk.groups[group]) wk.groups[group] = { direct: 0, indirect: 0 };
          wk.groups[group].direct += validSets;
          wk.totalSets += validSets;

          const secMap = INDIRECT_FACTORS[exId] || (cfg && cfg.indirect) || (MACHINE_LIBRARY_BY_ID[exId] && MACHINE_LIBRARY_BY_ID[exId].indirect);
          if (secMap) {
            Object.keys(secMap).forEach((secGroup) => {
              const factor = secMap[secGroup];
              if (!wk.groups[secGroup]) wk.groups[secGroup] = { direct: 0, indirect: 0 };
              wk.groups[secGroup].indirect += validSets * factor;
            });
          }
        }
      });
    });

    const sortedWeeks = Array.from(weeksMap.values()).sort((a, b) => b.monday.localeCompare(a.monday));
    if (sortedWeeks.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center; color:var(--text-dim); padding:32px;">Aucune donnée hebdomadaire disponible.</div>`;
      return;
    }

    container.innerHTML = '';

    const legendCard = document.createElement('div');
    legendCard.className = 'card';
    legendCard.innerHTML = `
      <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-bottom:8px;">Barème adapté par groupe musculaire</div>
      <div class="vol-legend-bar">
        <span class="vol-legend-chip vol-insuffisant">Insuffisant</span>
        <span class="vol-legend-chip vol-pas-assez">Pas assez</span>
        <span class="vol-legend-chip vol-bien">Bien</span>
        <span class="vol-legend-chip vol-parfait">Parfait</span>
        <span class="vol-legend-chip vol-trop-gros">Trop de volume</span>
      </div>
      <div class="vol-legend-note">
        Ton volume total hebdomadaire est la somme de tes séries directes et indirectes.
      </div>
    `;
    container.appendChild(legendCard);

    sortedWeeks.forEach((wk) => {
      const extraGroups = Object.keys(wk.groups).filter((g) => !GROUP_ORDER.includes(g));
      const orderedGroups = [...GROUP_ORDER, ...extraGroups].filter((g) => {
        const entry = wk.groups[g];
        return entry && (entry.direct + entry.indirect) > 0;
      });

      const pillsHTML = orderedGroups.map((grp) => {
        const entry = wk.groups[grp];
        const totalEff = Math.round((entry.direct + entry.indirect) * 100) / 100;
        const lvl = getVolumeLevel(totalEff, grp);
        const breakdownHTML = entry.indirect > 0
          ? `<div class="week-group-breakdown tabular">${formatSetsNum(entry.direct)} dir. + ${formatSetsNum(entry.indirect)} ind.</div>`
          : '';

        return `
          <div class="week-group-pill ${lvl.cls}">
            <div class="week-group-top">
              <span class="week-group-name">${escapeHTML(grp)}</span>
              <span class="week-group-count tabular">${formatSetsNum(totalEff)}</span>
            </div>
            <div class="week-group-status">
              <span>${lvl.label}</span>
              <span class="week-group-target tabular">cible ${lvl.target}</span>
            </div>
            ${breakdownHTML}
          </div>
        `;
      }).join('');

      const card = document.createElement('div');
      card.className = 'week-card';
      card.innerHTML = `
        <div class="week-card-head">
          <div>
            <div class="week-title tabular">${formatWeekRange(wk.monday)}</div>
            <div class="week-meta tabular">${wk.sessionsCount} séance${wk.sessionsCount > 1 ? 's' : ''}</div>
          </div>
          <span class="badge badge-neutral tabular" style="padding:5px 10px; font-size:12px;">${wk.totalSets} séries réelles</span>
        </div>
        <div class="week-groups-grid">
          ${pillsHTML || '<div style="font-size:12px; color:var(--text-dim);">Aucune série validée</div>'}
        </div>
      `;
      container.appendChild(card);
    });
  }

  // ---- Sous-onglet 3C : Corps anatomique (modélisé sur ton schéma Dos / Face, sans mains) ----
  function computeAnatomyForWeek(mondayISO) {
    const totals = {};
    Object.keys(ANATOMY_MUSCLES).forEach((k) => {
      totals[k] = { direct: 0, indirect: 0 };
    });

    state.sessions.forEach((sess) => {
      if (getMondayISO(sess.date) !== mondayISO) return;
      Object.keys(sess.exercises || {}).forEach((exId) => {
        const sets = sess.exercises[exId];
        if (!Array.isArray(sets)) return;
        const validSets = sets.filter((st) =>
          st && (st.weight !== '' || st.reps !== '' || st.repsL !== '' || st.repsR !== '' || st.done)
        ).length;
        if (validSets <= 0) return;

        const cfg = getExerciseFallbackDef(exId);
        const profile = getAnatomyProfileForExercise(exId, cfg);
        Object.keys(profile).forEach((mKey) => {
          if (!totals[mKey]) return;
          const factor = profile[mKey];
          if (factor >= 1) totals[mKey].direct += validSets * factor;
          else totals[mKey].indirect += validSets * factor;
        });
      });
    });

    return totals;
  }

  function renderBodyHeatmapSubTab() {
    const container = document.getElementById('progress-sub-body');

    const weekSet = new Set();
    state.sessions.forEach((s) => {
      const m = getMondayISO(s.date);
      if (m) weekSet.add(m);
    });
    const weeks = Array.from(weekSet).sort((a, b) => b.localeCompare(a));
    if (weeks.length === 0) weeks.push(getMondayISO(getTodayISO()));

    if (!selectedBodyWeek || !weeks.includes(selectedBodyWeek)) {
      selectedBodyWeek = weeks[0];
    }

    const totals = computeAnatomyForWeek(selectedBodyWeek);

    const mAttr = (key) => {
      const t = totals[key] || { direct: 0, indirect: 0 };
      const lvl = getAnatomyLevel(t.direct + t.indirect, key);
      const selCls = selectedBodyMuscle === key ? ' selected' : '';
      return `class="muscle-zone${selCls}" data-muscle="${key}" fill="${lvl.fill}" stroke="${lvl.stroke}" stroke-width="0.9" stroke-linejoin="round"`;
    };

    // Vue DOS (sans mains)
    const backSVG = `
      <svg viewBox="0 0 220 440" class="body-svg" role="img" aria-label="Vue postérieure">
        <defs>
          <linearGradient id="skinGradB" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>

        <!-- Tête et cou -->
        <path d="M110,16 C97,16 90,26 91,41 C92,51 96,57 99,60 L98,74 L122,74 L121,60 C124,57 128,51 129,41 C130,26 123,16 110,16 Z" fill="url(#skinGradB)"/>
        <!-- Avant-bras (sans mains) -->
        <path d="M50,164 L64,167 L54,210 L42,208 Z" fill="url(#skinGradB)"/>
        <path d="M170,164 L156,167 L166,210 L178,208 Z" fill="url(#skinGradB)"/>
        <!-- Bas de jambes / talons / pieds -->
        <path d="M84,358 L98,358 L97,408 L80,419 C75,422 77,426 84,426 L101,426 L103,408 L102,358 Z" fill="url(#skinGradB)"/>
        <path d="M136,358 L122,358 L123,408 L140,419 C145,422 143,426 136,426 L119,426 L117,408 L118,358 Z" fill="url(#skinGradB)"/>
        <!-- Bande tendineuse colonne vertébrale -->
        <path d="M105,68 L115,68 L114,212 L106,212 Z" fill="#cbd5e1"/>

        <!-- Trapèzes & Rhomboïdes -->
        <path d="M98,64 L106,70 L106,136 L88,118 L69,92 L78,78 Z" ${mAttr('traps')}/>
        <path d="M122,64 L114,70 L114,136 L132,118 L151,92 L142,78 Z" ${mAttr('traps')}/>

        <!-- Deltoïdes latéraux -->
        <path d="M62,80 C50,86 45,98 48,114 L57,112 C56,100 59,90 67,83 Z" ${mAttr('delt_lat')}/>
        <path d="M158,80 C170,86 175,98 172,114 L163,112 C164,100 161,90 153,83 Z" ${mAttr('delt_lat')}/>

        <!-- Deltoïdes postérieurs -->
        <path d="M67,83 C59,90 56,100 57,112 L71,111 L74,90 Z" ${mAttr('delt_post')}/>
        <path d="M153,83 C161,90 164,100 163,112 L149,111 L146,90 Z" ${mAttr('delt_post')}/>

        <!-- Grand dorsal -->
        <path d="M71,112 L88,120 L105,138 L105,176 L82,174 C72,150 67,132 71,112 Z" ${mAttr('lats')}/>
        <path d="M149,112 L132,120 L115,138 L115,176 L138,174 C148,150 153,132 149,112 Z" ${mAttr('lats')}/>

        <!-- TRICEPS : 3 CHEFS (Latéral externe, Long interne, Médial bas) -->
        <path d="M48,115 L58,114 L56,148 L47,146 Z" ${mAttr('tri_lat')}/>
        <path d="M58,114 L69,113 L66,148 L56,148 Z" ${mAttr('tri_long')}/>
        <path d="M47,146 L66,148 L64,167 L50,164 Z" ${mAttr('tri_med')}/>
        <path d="M172,115 L162,114 L164,148 L173,146 Z" ${mAttr('tri_lat')}/>
        <path d="M162,114 L151,113 L154,148 L164,148 Z" ${mAttr('tri_long')}/>
        <path d="M173,146 L154,148 L156,167 L170,164 Z" ${mAttr('tri_med')}/>

        <!-- Avant-bras (partie haute musculaire) -->
        <path d="M50,164 L64,167 L58,196 L44,193 Z" ${mAttr('forearms')}/>
        <path d="M170,164 L156,167 L162,196 L176,193 Z" ${mAttr('forearms')}/>

        <!-- Lombaires -->
        <path d="M84,175 L106,177 L106,204 L83,200 Z" ${mAttr('lower_back')}/>
        <path d="M136,175 L114,177 L114,204 L137,200 Z" ${mAttr('lower_back')}/>

        <!-- Abducteurs (Moyen fessier, côté externe haut des hanches) -->
        <path d="M83,195 L98,202 L86,207 C81,211 78,219 78,229 L72,226 C70,213 74,200 83,195 Z" ${mAttr('abductors')}/>
        <path d="M137,195 L122,202 L134,207 C139,211 142,219 142,229 L148,226 C150,213 146,200 137,195 Z" ${mAttr('abductors')}/>

        <!-- Fessiers (Grand fessier) -->
        <path d="M86,206 L108,206 L108,244 C91,248 78,239 78,224 C78,215 81,209 86,206 Z" ${mAttr('glutes')}/>
        <path d="M134,206 L112,206 L112,244 C129,248 142,239 142,224 C142,215 139,209 134,206 Z" ${mAttr('glutes')}/>

        <!-- Ischio-jambiers -->
        <path d="M75,236 C86,248 102,248 106,246 L104,306 L86,314 L77,298 C72,276 72,254 75,236 Z" ${mAttr('hamstrings')}/>
        <path d="M145,236 C134,248 118,248 114,246 L116,306 L134,314 L143,298 C148,276 148,254 145,236 Z" ${mAttr('hamstrings')}/>

        <!-- Mollets -->
        <path d="M79,308 L88,318 L103,312 C106,332 104,352 98,364 L91,356 L84,364 C77,348 76,328 79,308 Z" ${mAttr('calves')}/>
        <path d="M141,308 L132,318 L117,312 C114,332 116,352 122,364 L129,356 L136,364 C143,348 144,328 141,308 Z" ${mAttr('calves')}/>
      </svg>
    `;

    // Vue FACE (sans mains)
    const frontSVG = `
      <svg viewBox="0 0 220 440" class="body-svg" role="img" aria-label="Vue antérieure">
        <defs>
          <linearGradient id="skinGradF" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>

        <!-- Tête et cou -->
        <path d="M110,16 C97,16 90,26 91,41 C92,51 96,57 99,60 L98,74 L122,74 L121,60 C124,57 128,51 129,41 C130,26 123,16 110,16 Z" fill="url(#skinGradF)"/>
        <!-- Avant-bras (sans mains) -->
        <path d="M50,164 L64,167 L54,210 L42,208 Z" fill="url(#skinGradF)"/>
        <path d="M170,164 L156,167 L166,210 L178,208 Z" fill="url(#skinGradF)"/>
        <!-- Tibias / genoux / pieds -->
        <path d="M80,302 L102,302 L101,408 L103,426 L84,426 C77,426 75,422 80,419 L91,408 L84,358 Z" fill="url(#skinGradF)"/>
        <path d="M140,302 L118,302 L119,408 L117,426 L136,426 C143,426 145,422 140,419 L129,408 L136,358 Z" fill="url(#skinGradF)"/>

        <!-- Trapèzes (vue de face) -->
        <path d="M98,66 L74,78 L80,84 L98,80 Z" ${mAttr('traps')}/>
        <path d="M122,66 L146,78 L140,84 L122,80 Z" ${mAttr('traps')}/>

        <!-- Deltoïdes latéraux -->
        <path d="M62,80 C50,86 45,98 48,114 L57,112 C56,100 59,90 67,83 Z" ${mAttr('delt_lat')}/>
        <path d="M158,80 C170,86 175,98 172,114 L163,112 C164,100 161,90 153,83 Z" ${mAttr('delt_lat')}/>

        <!-- Deltoïdes antérieurs -->
        <path d="M67,83 C59,90 56,100 57,112 L72,111 L75,84 Z" ${mAttr('delt_ant')}/>
        <path d="M153,83 C161,90 164,100 163,112 L148,111 L145,84 Z" ${mAttr('delt_ant')}/>

        <!-- Pectoraux -->
        <path d="M75,84 L108,86 L108,124 C90,127 74,122 72,110 Z" ${mAttr('pecs')}/>
        <path d="M145,84 L112,86 L112,124 C130,127 146,122 148,110 Z" ${mAttr('pecs')}/>

        <!-- Biceps -->
        <path d="M49,115 L69,113 L65,164 L49,161 C46,144 46,130 49,115 Z" ${mAttr('biceps')}/>
        <path d="M171,115 L151,113 L155,164 L171,161 C174,144 174,130 171,115 Z" ${mAttr('biceps')}/>

        <!-- Avant-bras -->
        <path d="M49,162 L65,165 L58,196 L44,193 Z" ${mAttr('forearms')}/>
        <path d="M171,162 L155,165 L162,196 L176,193 Z" ${mAttr('forearms')}/>

        <!-- Abdominaux (6-pack + bas abdos) -->
        <rect x="94" y="128" width="14" height="16" rx="3" ${mAttr('abs')}/>
        <rect x="112" y="128" width="14" height="16" rx="3" ${mAttr('abs')}/>
        <rect x="94" y="147" width="14" height="16" rx="3" ${mAttr('abs')}/>
        <rect x="112" y="147" width="14" height="16" rx="3" ${mAttr('abs')}/>
        <path d="M94,166 L108,166 L108,202 L97,192 Z" ${mAttr('abs')}/>
        <path d="M126,166 L112,166 L112,202 L123,192 Z" ${mAttr('abs')}/>

        <!-- Obliques -->
        <path d="M76,124 L92,128 L92,192 L80,186 C74,164 74,144 76,124 Z" ${mAttr('obliques')}/>
        <path d="M144,124 L128,128 L128,192 L140,186 C146,164 146,144 144,124 Z" ${mAttr('obliques')}/>

        <!-- Adducteurs -->
        <path d="M97,204 L109,212 L106,276 L95,264 Z" ${mAttr('adductors')}/>
        <path d="M123,204 L111,212 L114,276 L125,264 Z" ${mAttr('adductors')}/>

        <!-- Abducteurs (TFL / Moyen fessier, côté externe des hanches) -->
        <path d="M79,187 L86,198 L77,236 L71,233 C68,215 71,197 79,187 Z" ${mAttr('abductors')}/>
        <path d="M141,187 L134,198 L143,236 L149,233 C152,215 149,197 141,187 Z" ${mAttr('abductors')}/>

        <!-- Quadriceps -->
        <path d="M84,200 L96,205 L103,296 L94,306 L87,294 L80,308 C73,280 73,254 77,235 Z" ${mAttr('quads')}/>
        <path d="M136,200 L124,205 L117,296 L126,306 L133,294 L140,308 C147,280 147,254 143,235 Z" ${mAttr('quads')}/>

        <!-- Mollets (galbe visible de face) -->
        <path d="M78,318 C75,334 77,352 83,366 L87,354 L84,318 Z" ${mAttr('calves')}/>
        <path d="M142,318 C145,334 143,352 137,366 L133,354 L136,318 Z" ${mAttr('calves')}/>
      </svg>
    `;

    const selMeta = ANATOMY_MUSCLES[selectedBodyMuscle] || ANATOMY_MUSCLES.pecs;
    const selTot = totals[selectedBodyMuscle] || { direct: 0, indirect: 0 };
    const selEff = Math.round((selTot.direct + selTot.indirect) * 100) / 100;
    const selLvl = getAnatomyLevel(selEff, selectedBodyMuscle);

    const weekOptions = weeks.map((w) =>
      `<option value="${w}" ${w === selectedBodyWeek ? 'selected' : ''}>${formatWeekRange(w)}</option>`
    ).join('');

    container.innerHTML = `
      <div class="card stack">
        <div>
          <label for="body-week-select" class="field-label">Semaine analysée</label>
          <select id="body-week-select" class="select-input">${weekOptions}</select>
        </div>

        <div class="vol-legend-bar">
          <span class="vol-legend-chip vol-zero">0</span>
          <span class="vol-legend-chip vol-insuffisant">Insuffisant</span>
          <span class="vol-legend-chip vol-pas-assez">Pas assez</span>
          <span class="vol-legend-chip vol-bien">Bien</span>
          <span class="vol-legend-chip vol-parfait">Parfait</span>
          <span class="vol-legend-chip vol-trop-gros">Trop de volume</span>
        </div>

        <div class="body-views-grid">
          <div class="body-view-box">
            <div class="body-view-title">Dos</div>
            ${backSVG}
          </div>
          <div class="body-view-box">
            <div class="body-view-title">Face</div>
            ${frontSVG}
          </div>
        </div>

        <div class="body-detail-box ${selLvl.cls}">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <strong style="font-size:15px; color:var(--text-strong);">${escapeHTML(selMeta.name)}</strong>
            <span class="tabular" style="font-size:18px; font-weight:800;">${formatSetsNum(selEff)} sér.</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:4px; font-size:12px;">
            <span style="font-weight:700; text-transform:uppercase;">${selLvl.label}</span>
            <span class="tabular" style="opacity:0.85;">Cible : ${selLvl.target} sér.</span>
          </div>
          <div class="tabular" style="font-size:11.5px; color:inherit; opacity:0.85; margin-top:4px;">
            Détail : ${formatSetsNum(selTot.direct)} directes + ${formatSetsNum(selTot.indirect)} indirectes
          </div>
        </div>

        <div style="font-size:11.5px; color:var(--text-muted); text-align:center;">
          Touche n'importe quel muscle sur le corps pour voir son détail.
        </div>
      </div>
    `;

    document.getElementById('body-week-select').addEventListener('change', (e) => {
      selectedBodyWeek = e.target.value;
      renderBodyHeatmapSubTab();
    });

    container.querySelectorAll('.muscle-zone').forEach((el) => {
      el.addEventListener('click', () => {
        selectedBodyMuscle = el.dataset.muscle;
        renderBodyHeatmapSubTab();
      });
    });
  }

  function renderProgressTab() {
    document.querySelectorAll('[data-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === progressSubTab);
    });

    const allowed = canAccessProgress();
    const lockView = document.getElementById('progress-locked-view');
    if (lockView) lockView.classList.toggle('hidden', allowed);

    if (!allowed) {
      document.getElementById('progress-sub-charts').classList.add('hidden');
      document.getElementById('progress-sub-weekly').classList.add('hidden');
      document.getElementById('progress-sub-body').classList.add('hidden');
      document.getElementById('progress-sub-weekly').innerHTML = '';
      document.getElementById('progress-sub-body').innerHTML = '';
      const svgWrap = document.getElementById('svg-chart-container');
      if (svgWrap) svgWrap.innerHTML = '';
      const subBadge = document.getElementById('progress-lock-subbadge');
      if (subBadge) {
        const subLabels = {
          charts: 'Courbes',
          weekly: 'Volume / semaine',
          body: 'Corps anatomique'
        };
        subBadge.textContent = subLabels[progressSubTab] || 'Progrès';
      }
      const lockTextEl = document.getElementById('progress-lock-text');
      if (lockTextEl) {
        const lockMsgs = {
          charts: 'Il faut être <strong>suivi</strong> ou <strong>Indépendant</strong> pour avoir accès aux courbes de progression.',
          weekly: 'Il faut être <strong>suivi</strong> ou <strong>Indépendant</strong> pour avoir accès au volume par semaine.',
          body: 'Il faut être <strong>suivi</strong> ou <strong>Indépendant</strong> pour avoir accès à la carte corporelle.'
        };
        lockTextEl.innerHTML = lockMsgs[progressSubTab] || 'Il faut être <strong>suivi</strong> pour avoir accès aux mesures.';
      }
      const lockHintEl = document.getElementById('progress-lock-hint');
      if (lockHintEl) {
        if (myCoachAffiliation && myCoachAffiliation.status === 'accepted') {
          const cName = getPublicDisplayName(myCoachAffiliation, 'ton coach');
          lockHintEl.innerHTML = `Tu es affilié à <strong>${escapeHTML(cName)}</strong>. Il peut activer ton accès à l'onglet Progrès depuis son Espace Coach, ou tu peux passer en formule <strong>Indépendant</strong>.`;
        } else {
          lockHintEl.textContent = 'Si tu es affilié à un coach dans tes Réglages, il peut consulter ton volume et t\'autoriser l\'accès à cet onglet.';
        }
      }
      renderProgressUpgradeOffers();
      return;
    }

    document.getElementById('progress-sub-charts').classList.toggle('hidden', progressSubTab !== 'charts');
    document.getElementById('progress-sub-weekly').classList.toggle('hidden', progressSubTab !== 'weekly');
    document.getElementById('progress-sub-body').classList.toggle('hidden', progressSubTab !== 'body');

    if (progressSubTab === 'weekly') {
      renderWeeklyVolumeSubTab();
      return;
    }
    if (progressSubTab === 'body') {
      renderBodyHeatmapSubTab();
      return;
    }

    populateProgressSelect();
    const exId = document.getElementById('progress-ex-select').value;
    const cfg = exId ? state.settings.exercises[exId] : null;
    const chrono = [...state.sessions].reverse();
    const points = [];

    if (cfg) {
      chrono.forEach((sess) => {
        const sets = sess.exercises && sess.exercises[exId];
        if (!Array.isArray(sets)) return;
        let best = 0;
        sets.forEach((st) => {
          const w = parseFloat(st.weight) || 0;
          const r = getEffectiveReps(st, cfg.unilateral);
        let val = 0;
        if (progressMetric === 'weight') val = w;
        else if (progressMetric === 'e1rm') val = computeE1RM(w, r);
        else val = Math.round(w * r * 10) / 10;
          if (val > best) best = val;
        });
        if (best > 0) points.push({ date: sess.date, type: sess.type, label: getSessionLabel(sess.type, sess), val: best });
      });
    }

    const showABLegend = state.includeDefaultAB || points.some((p) => p.type === 'A' || p.type === 'B');
    const legA = document.getElementById('legend-item-a');
    const legB = document.getElementById('legend-item-b');
    const legC = document.getElementById('legend-item-c');
    if (legA) legA.classList.toggle('hidden', !showABLegend);
    if (legB) legB.classList.toggle('hidden', !showABLegend);
    if (legC) legC.innerHTML = `<span class="legend-dot" style="background:var(--purple);"></span>${showABLegend ? 'Perso' : 'Mes séances'}`;

    const unit = progressMetric === 'volume' ? 'kg·r' : 'kg';
    const prEl = document.getElementById('stat-pr');
    const lastEl = document.getElementById('stat-last');
    const deltaEl = document.getElementById('stat-delta');

    if (points.length === 0) {
      prEl.textContent = '—';
      lastEl.textContent = '—';
      deltaEl.textContent = '—';
      deltaEl.style.color = 'var(--text-main)';
    } else {
      const maxVal = Math.max(...points.map((p) => p.val));
      const firstVal = points[0].val;
      const lastVal = points[points.length - 1].val;
      const diff = Math.round((lastVal - firstVal) * 10) / 10;
      prEl.textContent = `${maxVal} ${unit}`;
      lastEl.textContent = `${lastVal} ${unit}`;
      deltaEl.textContent = `${diff >= 0 ? '+' : ''}${diff} ${unit}`;
      deltaEl.style.color = diff > 0 ? 'var(--emerald)' : (diff < 0 ? 'var(--rose)' : 'var(--text-muted)');
    }

    renderSVGChart(points, unit);
  }

  function renderSVGChart(points, unit) {
    const wrap = document.getElementById('svg-chart-container');
    const infoEl = document.getElementById('chart-point-info');

    if (points.length === 0) {
      wrap.innerHTML = `<div style="height:200px; display:flex; align-items:center; justify-content:center; color:var(--text-dim); font-size:13px;">Aucune donnée pour cet exercice.</div>`;
      infoEl.textContent = 'Enregistre une séance pour voir ta courbe';
      return;
    }

    const W = 600, H = 235, padL = 48, padR = 20, padT = 20, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = points.map((p) => p.val);
    const minV = Math.floor(Math.min(...vals) * 0.9);
    const maxV = Math.ceil(Math.max(...vals) * 1.08) || 10;
    const spanV = Math.max(1, maxV - minV);

    const getX = (i) => (points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW);
    const getY = (v) => padT + plotH - ((v - minV) / spanV) * plotH;

    let gridSVG = '';
    for (let g = 0; g <= 4; g++) {
      const val = Math.round((minV + (spanV * g) / 4) * 10) / 10;
      const y = getY(val);
      const gridStroke = getActiveTheme() === 'light' ? '#E4E4E7' : '#1F1F23';
      gridSVG += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${gridStroke}" stroke-dasharray="3,3" />
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#71717A" font-size="11">${val}</text>
      `;
    }

    const ptsA = [], ptsB = [], ptsC = [];
    points.forEach((p, i) => {
      const c = `${getX(i).toFixed(1)},${getY(p.val).toFixed(1)}`;
      if (p.type === 'A') ptsA.push(c);
      else if (p.type === 'B') ptsB.push(c);
      else ptsC.push(c);
    });

    const lineA = ptsA.length > 1 ? `<polyline fill="none" stroke="#22C55E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${ptsA.join(' ')}" />` : '';
    const lineB = ptsB.length > 1 ? `<polyline fill="none" stroke="#60A5FA" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${ptsB.join(' ')}" />` : '';
    const lineC = ptsC.length > 1 ? `<polyline fill="none" stroke="#A78BFA" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${ptsC.join(' ')}" />` : '';

    let dotsSVG = '', labelsSVG = '';
    const stepLabel = Math.max(1, Math.ceil(points.length / 6));

    points.forEach((p, i) => {
      const x = getX(i), y = getY(p.val);
      const color = p.type === 'A' ? '#22C55E' : (p.type === 'B' ? '#60A5FA' : '#A78BFA');
      const dotStroke = getActiveTheme() === 'light' ? '#FFFFFF' : '#050506';
      dotsSVG += `<circle cx="${x}" cy="${y}" r="6" fill="${color}" stroke="${dotStroke}" stroke-width="2" style="cursor:pointer;" data-pt-idx="${i}" class="svg-pt" />`;
      if (i % stepLabel === 0 || i === points.length - 1) {
        const shortDate = p.date ? `${p.date.slice(8, 10)}/${p.date.slice(5, 7)}` : '';
        labelsSVG += `<text x="${x}" y="${H - 10}" text-anchor="middle" fill="#71717A" font-size="10.5">${shortDate}</text>`;
      }
    });

    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique de progression">${gridSVG}${lineA}${lineB}${lineC}${dotsSVG}${labelsSVG}</svg>`;

    const lastPt = points[points.length - 1];
    infoEl.textContent = `Dernier : ${formatDateFR(lastPt.date)} (${lastPt.label}) — ${lastPt.val} ${unit}`;

    wrap.querySelectorAll('.svg-pt').forEach((c) => {
      c.addEventListener('click', () => {
        const p = points[parseInt(c.dataset.ptIdx, 10)];
        infoEl.textContent = `${formatDateFR(p.date)} (${p.label}) — ${p.val} ${unit}`;
      });
    });
  }

  document.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      progressSubTab = btn.dataset.subtab;
      renderProgressTab();
    });
  });

  document.getElementById('progress-ex-select').addEventListener('change', renderProgressTab);
  document.querySelectorAll('.metric-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      progressMetric = btn.dataset.metric;
      document.querySelectorAll('.metric-btn').forEach((b) => b.classList.toggle('active', b.dataset.metric === progressMetric));
      renderProgressTab();
    });
  });

  // =======================================================================
  // 9. ONGLET RÉGLAGES & MES EXERCICES (+ SUPPRESSION & MODE SOMBRE/CLAIR)
  // =======================================================================
  let settingsExSearchQuery = '';

  function confirmDeleteExercise(exId) {
    if (isCoachReadOnlyView()) return;
    const cfg = state.settings.exercises[exId];
    if (!cfg) return;

    const usedInTemplates = (state.customTemplates || []).filter((tpl) =>
      Array.isArray(tpl.items) && tpl.items.some((it) => it.exId === exId)
    );
    const tplInfo = usedInTemplates.length > 0
      ? ` Il sera également retiré de ${usedInTemplates.length} séance(s) personnalisée(s) (${usedInTemplates.map((t) => t.name).join(', ')}).`
      : '';

    openConfirm(
      `Supprimer « ${cfg.shortName || cfg.name} » ?`,
      `Cet exercice et ses réglages machine seront supprimés de ta liste.${tplInfo} Tes anciennes séances déjà enregistrées dans l'historique sont conservées.`,
      () => {
        // Archiver les métadonnées si utilisé dans l'historique pour garder le bon nom & volume
        const usedInHistory = (state.sessions || []).some((s) => s && s.exercises && Array.isArray(s.exercises[exId]));
        if (usedInHistory) {
          if (!state.settings.archivedExercises || typeof state.settings.archivedExercises !== 'object') {
            state.settings.archivedExercises = {};
          }
          state.settings.archivedExercises[exId] = {
            id: cfg.id,
            name: cfg.name,
            shortName: cfg.shortName || cfg.name,
            group: cfg.group || 'Autre',
            unilateral: Boolean(cfg.unilateral),
            indirect: cfg.indirect || null,
            anatomy: cfg.anatomy || null
          };
        }

        delete state.settings.exercises[exId];
        if (state.machineSettings && exId in state.machineSettings) {
          delete state.machineSettings[exId];
        }
        if (DEFAULT_EXERCISES[exId]) {
          if (!Array.isArray(state.settings.deletedExercises)) state.settings.deletedExercises = [];
          if (!state.settings.deletedExercises.includes(exId)) {
            state.settings.deletedExercises.push(exId);
          }
        }

        // Retirer des séances personnalisées
        (state.customTemplates || []).forEach((tpl) => {
          if (Array.isArray(tpl.items)) {
            tpl.items = tpl.items.filter((it) => it.exId !== exId);
          }
        });

        // Retirer des brouillons
        Object.keys(state.drafts || {}).forEach((t) => {
          if (state.drafts[t] && state.drafts[t].exercises && exId in state.drafts[t].exercises) {
            delete state.drafts[t].exercises[exId];
          }
        });

        // Retirer du constructeur en cours si sélectionné
        builderItems = builderItems.filter((it) => it.exId !== exId);

        persistState(true);
        renderAll();
        showToast(`Exercice « ${cfg.shortName || cfg.name} » supprimé`);
      }
    );
  }

  function renderSettingsSubTabs() {
    const isOwnerActive = Boolean(authSession && authSession.isOwner && !offlineLocalMode);
    const isCoachActive = isCurrentUserCoach();

    if (settingsSubTab === 'mod' && !isOwnerActive) settingsSubTab = 'general';
    if (settingsSubTab === 'coach' && !isCoachActive) settingsSubTab = 'general';

    const sw = document.getElementById('settings-mod-switch');
    if (sw) sw.classList.remove('hidden');

    const visibleCount = 3 + (isCoachActive ? 1 : 0) + (isOwnerActive ? 1 : 0);
    const grid = document.getElementById('settings-subtab-grid');
    if (grid) {
      grid.classList.toggle('cols-3', visibleCount === 3);
      grid.classList.toggle('cols-4', visibleCount === 4);
      grid.classList.toggle('cols-5', visibleCount >= 5);
    }

    const coachBtn = document.getElementById('settings-coach-tab-btn');
    if (coachBtn) coachBtn.classList.toggle('hidden', !isCoachActive);
    const modTabBtn = document.getElementById('settings-mod-tab-btn');
    if (modTabBtn) modTabBtn.classList.toggle('hidden', !isOwnerActive);

    document.querySelectorAll('[data-settings-sub]').forEach((b) => {
      b.classList.toggle('active', b.dataset.settingsSub === settingsSubTab);
    });
    document.getElementById('settings-sub-general').classList.toggle('hidden', settingsSubTab !== 'general');
    const exSubEl = document.getElementById('settings-sub-exercises');
    if (exSubEl) exSubEl.classList.toggle('hidden', settingsSubTab !== 'exercises');
    const shareSubEl = document.getElementById('settings-sub-share');
    if (shareSubEl) {
      const showShare = settingsSubTab === 'share';
      shareSubEl.classList.toggle('hidden', !showShare);
      if (showShare) renderAppShareSubTab();
    }
    document.getElementById('settings-sub-coach').classList.toggle('hidden', !(isCoachActive && settingsSubTab === 'coach'));
    document.getElementById('settings-sub-mod').classList.toggle('hidden', !(isOwnerActive && settingsSubTab === 'mod'));

    const inSettings = !document.getElementById('tab-settings').classList.contains('hidden');
    const inModDesktop = Boolean(inSettings && isOwnerActive && settingsSubTab === 'mod');
    const modBtn = document.getElementById('header-mod-btn');
    if (modBtn) modBtn.classList.toggle('active', inModDesktop);
    document.body.classList.toggle('mod-desktop-active', inModDesktop);
    const sbCoachBtn = document.getElementById('admin-sidebar-coach-btn');
    if (sbCoachBtn) sbCoachBtn.classList.toggle('hidden', !isCoachActive);
  }

  // ---- PARTAGER L'APPLICATION (Générateur QR Code ISO/IEC 18004 100% local, sans API externe) ----
  const DEFAULT_APP_PUBLIC_URL = 'https://optimus-fit.github.io/';
  const QR_SPECS_M = [
    [1, 16,  10, 1, 16, 0, 0, []],
    [2, 28,  16, 1, 28, 0, 0, [6, 18]],
    [3, 44,  26, 1, 44, 0, 0, [6, 22]],
    [4, 64,  18, 2, 32, 0, 0, [6, 26]],
    [5, 86,  24, 2, 43, 0, 0, [6, 30]],
    [6, 108, 16, 4, 27, 0, 0, [6, 34]]
  ];

  function getAppShareUrl() {
    try {
      if (window.location && /^https?:$/i.test(window.location.protocol)) {
        const host = window.location.hostname || '';
        if (host && host !== 'localhost' && host !== '127.0.0.1') {
          const cleanPath = (window.location.pathname || '/').replace(/index\.html$/i, '');
          return `${window.location.origin}${cleanPath.endsWith('/') ? cleanPath : cleanPath + '/'}`;
        }
      }
    } catch (e) {}
    return DEFAULT_APP_PUBLIC_URL;
  }

  function qrUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(String(str || '')));
    }
    const s = unescape(encodeURIComponent(String(str || '')));
    const out = [];
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xFF);
    return out;
  }

  function qrGfMul(a, b) {
    let r = 0;
    let x = a;
    let y = b;
    for (let i = 0; i < 8; i++) {
      if (y & 1) r ^= x;
      const hi = x & 0x80;
      x = (x << 1) & 0xFF;
      if (hi) x ^= 0x1D;
      y >>= 1;
    }
    return r;
  }

  function qrRsRemainder(data, deg) {
    let gen = [1];
    let root = 1;
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        nxt[j] ^= gen[j];
        nxt[j + 1] ^= qrGfMul(gen[j], root);
      }
      gen = nxt;
      root = qrGfMul(root, 2);
    }
    const rem = new Array(deg).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      rem.shift();
      rem.push(0);
      for (let j = 0; j < deg; j++) {
        rem[j] ^= qrGfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  function generateQrMatrix(text) {
    const raw = qrUtf8Bytes(text);
    let spec = null;
    for (let i = 0; i < QR_SPECS_M.length; i++) {
      if (raw.length <= QR_SPECS_M[i][1] - 2) {
        spec = QR_SPECS_M[i];
        break;
      }
    }
    if (!spec) spec = QR_SPECS_M[QR_SPECS_M.length - 1];
    const [ver, totalDcw, ecLen, nb1, dc1, nb2, dc2, align] = spec;
    const size = 17 + 4 * ver;
    const safeRaw = raw.slice(0, totalDcw - 2);

    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(4, 4);
    pushBits(safeRaw.length, 8);
    for (let i = 0; i < safeRaw.length; i++) pushBits(safeRaw[i], 8);
    const capBits = totalDcw * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      dataCw.push(v);
    }
    const padBytes = [0xEC, 0x11];
    let pidx = 0;
    while (dataCw.length < totalDcw) {
      dataCw.push(padBytes[pidx & 1]);
      pidx += 1;
    }

    const blocks = [];
    const ecs = [];
    let offset = 0;
    for (let b = 0; b < nb1; b++) {
      const blk = dataCw.slice(offset, offset + dc1);
      offset += dc1;
      blocks.push(blk);
      ecs.push(qrRsRemainder(blk, ecLen));
    }
    for (let b = 0; b < nb2; b++) {
      const blk = dataCw.slice(offset, offset + dc2);
      offset += dc2;
      blocks.push(blk);
      ecs.push(qrRsRemainder(blk, ecLen));
    }

    const codewords = [];
    const maxDc = Math.max(...blocks.map((b) => b.length));
    for (let i = 0; i < maxDc; i++) {
      for (let b = 0; b < blocks.length; b++) {
        if (i < blocks[b].length) codewords.push(blocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecs.length; b++) {
        codewords.push(ecs[b][i]);
      }
    }

    const mat = Array.from({ length: size }, () => new Array(size).fill(0));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = dark ? 1 : 0;
        isFunc[r][c] = true;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r0 + dr, c0 + dc, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const ar = align[i];
        const ac = align[j];
        if ((ar <= 8 && ac <= 8) || (ar <= 8 && ac >= size - 9) || (ar >= size - 9 && ac <= 8)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    setFunc(size - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false);
      if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false);
    }

    const allBits = [];
    for (let i = 0; i < codewords.length; i++) {
      for (let b = 7; b >= 0; b--) allBits.push((codewords[i] >> b) & 1);
    }

    let bitIdx = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col -= 1;
      for (let step = 0; step < size; step++) {
        const r = up ? (size - 1 - step) : step;
        for (let dc = 0; dc >= -1; dc--) {
          const c = col + dc;
          if (!isFunc[r][c]) {
            mat[r][c] = bitIdx < allBits.length ? allBits[bitIdx] : 0;
            bitIdx += 1;
          }
        }
      }
      up = !up;
    }

    const formatBits = (mask) => {
      const data5 = mask & 7; // ECC level M = 00
      let rem = data5;
      for (let i = 0; i < 10; i++) {
        rem = (rem << 1) ^ ((rem >> 9) & 1 ? 0x537 : 0);
      }
      return ((data5 << 10) | rem) ^ 0x5412;
    };

    const maskCond = (m, r, c) => {
      if (m === 0) return (r + c) % 2 === 0;
      if (m === 1) return r % 2 === 0;
      if (m === 2) return c % 3 === 0;
      if (m === 3) return (r + c) % 3 === 0;
      if (m === 4) return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      if (m === 5) return ((r * c) % 2 + (r * c) % 3) === 0;
      if (m === 6) return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    };

    const applyMask = (m) => {
      const res = mat.map((row) => row.slice());
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskCond(m, r, c)) res[r][c] ^= 1;
        }
      }
      const fb = formatBits(m);
      for (let i = 0; i < 6; i++) res[i][8] = (fb >> i) & 1;
      res[7][8] = (fb >> 6) & 1;
      res[8][8] = (fb >> 7) & 1;
      res[8][7] = (fb >> 8) & 1;
      for (let i = 9; i < 15; i++) res[8][14 - i] = (fb >> i) & 1;
      for (let i = 0; i < 8; i++) res[8][size - 1 - i] = (fb >> i) & 1;
      for (let i = 8; i < 15; i++) res[size - 15 + i][8] = (fb >> i) & 1;
      res[size - 8][8] = 1;
      return res;
    };

    const penalty = (grid) => {
      let p = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (grid[r][c] === grid[r][c - 1]) run += 1;
          else { if (run >= 5) p += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) p += 3 + (run - 5);
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (grid[r][c] === grid[r - 1][c]) run += 1;
          else { if (run >= 5) p += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) p += 3 + (run - 5);
      }
      let dark = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          dark += grid[r][c];
          if (r < size - 1 && c < size - 1) {
            const v = grid[r][c];
            if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) p += 3;
          }
        }
      }
      const pct = Math.abs((dark * 100) / (size * size) - 50);
      p += Math.floor(pct / 5) * 10;
      return p;
    };

    let best = null;
    let bestP = Infinity;
    for (let m = 0; m < 8; m++) {
      const cand = applyMask(m);
      const sc = penalty(cand);
      if (sc < bestP) {
        bestP = sc;
        best = cand;
      }
    }
    return best;
  }

  function buildQrSvgMarkup(matrix, quiet = 4) {
    const n = matrix.length;
    const total = n + quiet * 2;
    const pathParts = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          pathParts.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR Code Optimus"><rect width="${total}" height="${total}" fill="#FFFFFF"/><path d="${pathParts.join('')}" fill="#09090B"/></svg>`;
  }

  let cachedShareQrUrl = '';
  let cachedShareQrMatrix = null;

  function renderAppShareSubTab() {
    const url = getAppShareUrl();
    const urlEl = document.getElementById('app-share-url-display');
    const qrEl = document.getElementById('app-share-qr-container');
    if (urlEl) urlEl.textContent = url;
    if (qrEl && (cachedShareQrUrl !== url || !qrEl.innerHTML)) {
      cachedShareQrUrl = url;
      cachedShareQrMatrix = generateQrMatrix(url);
      qrEl.innerHTML = buildQrSvgMarkup(cachedShareQrMatrix, 4);
    }

    const coachTipEl = document.getElementById('app-share-coach-tip');
    if (coachTipEl) {
      if (isCurrentUserCoach() && authSession) {
        const pubHandle = getPublicHandle(authSession.email);
        const pubName = getPublicDisplayName({ displayName: authSession.displayName, login: pubHandle }, 'Coach');
        coachTipEl.innerHTML = `
          <strong style="color:var(--amber-text);">Astuce Coach :</strong> une fois ton élève inscrit via ce QR code, dis-lui d'aller dans <strong>Réglages → Affiliation Coach</strong> et de saisir
          <span class="code-inline">${escapeHTML(pubName)}</span>${pubHandle && pubHandle.toLowerCase() !== pubName.toLowerCase() ? ` ou <span class="code-inline">${escapeHTML(pubHandle)}</span>` : ''}.
        `;
        coachTipEl.classList.remove('hidden');
      } else {
        coachTipEl.classList.add('hidden');
        coachTipEl.innerHTML = '';
      }
    }
  }

  function downloadShareQrPng() {
    const url = getAppShareUrl();
    const matrix = (cachedShareQrUrl === url && cachedShareQrMatrix) ? cachedShareQrMatrix : generateQrMatrix(url);
    const n = matrix.length;
    const quiet = 4;
    const totalMods = n + quiet * 2;
    const modPx = Math.floor(640 / totalMods);
    const qrSize = totalMods * modPx;
    const padX = 40;
    const topPad = 48;
    const bottomPad = 92;
    const W = qrSize + padX * 2;
    const H = qrSize + topPad + bottomPad;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#09090B';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(padX + (c + quiet) * modPx, topPad + (r + quiet) * modPx, modPx, modPx);
        }
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#09090B';
    ctx.font = '800 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('OPTIMUS', W / 2, topPad + qrSize + 36);

    ctx.fillStyle = '#52525B';
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(url, W / 2, topPad + qrSize + 68);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'optimus-qrcode.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('QR code téléchargé (PNG)');
  }

  (function bindAppShareControls() {
    const copyBtn = document.getElementById('app-share-copy-btn');
    const nativeBtn = document.getElementById('app-share-native-btn');
    const dlBtn = document.getElementById('app-share-download-qr-btn');

    const copyAppLink = async () => {
      const url = getAppShareUrl();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          showToast('Lien copié !');
          return;
        }
      } catch (e) {}
      const tmp = document.createElement('input');
      tmp.value = url;
      document.body.appendChild(tmp);
      tmp.select();
      try { document.execCommand('copy'); showToast('Lien copié !'); }
      catch (err) { showToast(url); }
      tmp.remove();
    };

    if (copyBtn) copyBtn.addEventListener('click', copyAppLink);
    if (nativeBtn) {
      nativeBtn.addEventListener('click', async () => {
        const url = getAppShareUrl();
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'Optimus — Suivi musculation',
              text: 'Rejoins-moi sur Optimus pour suivre tes séances et ta progression :',
              url
            });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyAppLink();
      });
    }
    if (dlBtn) dlBtn.addEventListener('click', downloadShareQrPng);
  })();

  // ---- RETOURS AUX DÉVELOPPEURS (Côté Utilisateur) ----
  function renderDevFeedbackBox() {
    const box = document.getElementById('dev-feedback-box');
    if (!box) return;
    const showBox = Boolean(authSession && !offlineLocalMode && !managedUser);
    box.classList.toggle('hidden', !showBox);
  }

  (function bindDevFeedbackForm() {
    const pillsWrap = document.getElementById('dev-feedback-cat-pills');
    const msgInp = document.getElementById('dev-feedback-message');
    const subjInp = document.getElementById('dev-feedback-subject');
    const charCnt = document.getElementById('dev-feedback-char-count');
    const form = document.getElementById('dev-feedback-form');
    const hubFbBtn = document.getElementById('hub-feedback-btn');

    if (hubFbBtn) {
      hubFbBtn.addEventListener('click', () => {
        settingsSubTab = 'general';
        switchTab('settings');
        setTimeout(() => {
          const box = document.getElementById('dev-feedback-box');
          if (box && !box.classList.contains('hidden')) {
            box.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (msgInp) msgInp.focus();
          } else {
            showToast('Connecte-toi à ton compte Cloud pour envoyer un retour.', true);
          }
        }, 120);
      });
    }

    if (pillsWrap) {
      pillsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-fb-cat]');
        if (!btn) return;
        selectedDevFeedbackCategory = btn.dataset.fbCat || 'bug';
        pillsWrap.querySelectorAll('button[data-fb-cat]').forEach((b) => {
          b.classList.toggle('active', b.dataset.fbCat === selectedDevFeedbackCategory);
        });
      });
    }

    if (msgInp && charCnt) {
      msgInp.addEventListener('input', () => {
        charCnt.textContent = `${msgInp.value.length} / 1200`;
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!authSession || offlineLocalMode || managedUser) {
          showToast('Connecte-toi sur ton compte Cloud pour envoyer un retour.', true);
          return;
        }
        const message = (msgInp ? msgInp.value : '').trim();
        const subject = (subjInp ? subjInp.value : '').trim().slice(0, 100);
        if (message.length < 5) {
          showToast('Écris au moins quelques mots pour décrire ton retour.', true);
          return;
        }
        const now = Date.now();
        if (now - lastDevFeedbackSentAt < 30000) {
          const wait = Math.ceil((30000 - (now - lastDevFeedbackSentAt)) / 1000);
          showToast(`Patiente ${wait} s avant d'envoyer un autre retour.`, true);
          return;
        }

        const btn = document.getElementById('dev-feedback-submit-btn');
        if (btn) { btn.disabled = true; btn.textContent = 'Envoi en cours...'; }

        try {
          const fid = `fb_${now}_${Math.random().toString(36).slice(2, 7)}`;
          const pubHandle = getPublicHandle(authSession.email);
          const pubName = getPublicDisplayName({ displayName: authSession.displayName, login: pubHandle }, 'Membre');
          const effRole = normalizeUserRole(authSession.role, authSession.isOwner);
          const cat = ['bug', 'idea', 'machine', 'other'].includes(selectedDevFeedbackCategory) ? selectedDevFeedbackCategory : 'other';
          const deviceStr = `${window.innerWidth}×${window.innerHeight} · ${getActiveTheme() === 'light' ? 'Clair' : 'Sombre'} · v20`;

          const payload = {
            id: fid,
            uid: authSession.uid,
            displayName: pubName,
            login: pubHandle,
            role: effRole,
            isCoach: Boolean(effRole === 'coach' || authSession.isCoach),
            category: cat,
            subject,
            message: message.slice(0, 1200),
            device: deviceStr,
            status: 'new',
            createdAt: now
          };

          const res = await rtdbFetch(`/dev_feedback/${encodeURIComponent(fid)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (!res.ok) {
            showToast('Impossible d\'envoyer le retour (vérifie les règles Firebase v19).', true);
            return;
          }

          lastDevFeedbackSentAt = now;
          if (subjInp) subjInp.value = '';
          if (msgInp) msgInp.value = '';
          if (charCnt) charCnt.textContent = '0 / 1200';
          const catLblMap = { bug: 'Bug', idea: 'Idée', machine: 'Machine', other: 'Autre' };
          logUserActivity('feedback', `A envoyé un retour (${catLblMap[cat] || 'Autre'})${subject ? ` : ${subject}` : ''}`, false);
          if (authSession.isOwner) {
            adminFeedbackCache.unshift(payload);
            updateOwnerNotifIndicators();
            renderAdminFeedbackList();
            renderAdminOverview();
          }
          showToast('Merci ! Ton retour a été transmis aux développeurs ✓');
        } catch (err) {
          showToast('Erreur réseau lors de l\'envoi du retour.', true);
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Envoyer aux développeurs'; }
        }
      });
    }
  })();



  function renderSettingsExercisesList() {
    const readOnly = isCoachReadOnlyView();
    const allIds = getAllExerciseIds();
    const countEl = document.getElementById('settings-ex-count');
    if (countEl) countEl.textContent = String(allIds.length);

    const q = settingsExSearchQuery.trim().toLowerCase();
    const filteredIds = allIds.filter((id) => {
      const cfg = state.settings.exercises[id];
      if (!cfg) return false;
      if (!q) return true;
      const hay = `${cfg.name || ''} ${cfg.shortName || ''} ${cfg.group || ''} ${cfg.brand || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const container = document.getElementById('settings-list');
    if (!container) return;
    container.innerHTML = '';

    if (allIds.length === 0) {
      container.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:18px 8px;">Tes exercices apparaîtront ici dès que tu auras créé ta première séance.</div>`;
      return;
    }
    if (filteredIds.length === 0) {
      container.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:18px 8px;">Aucun exercice ne correspond à « ${escapeHTML(settingsExSearchQuery)} ».</div>`;
      return;
    }

    filteredIds.forEach((id) => {
      const cfg = state.settings.exercises[id];
      const safeId = escapeHTML(id);
      const unilatToggle = cfg.canToggleUnilateral
        ? `
          <label class="checkbox-row">
            <input type="checkbox" data-set-id="${safeId}" data-set-key="unilateral" class="set-cfg-chk" ${cfg.unilateral ? 'checked' : ''} ${readOnly ? 'disabled' : ''} />
            <span>Mode unilatéral (Reps G / Reps D)</span>
          </label>
        `
        : '';

      const delBtnHTML = !readOnly
        ? `<button type="button" class="btn-del-ex" data-del-ex="${safeId}" title="Supprimer cet exercice">✕ Supprimer</button>`
        : '';

      const row = document.createElement('div');
      row.className = 'setting-row';
      row.innerHTML = `
        <div class="setting-ex-head">
          <div style="min-width:0;">
            <div style="font-size:13.5px; font-weight:700; color:var(--text-strong); line-height:1.3;">${escapeHTML(cfg.name)}</div>
            <div class="badges-row" style="margin-top:4px;">
              <span class="badge ${getGroupBadgeClass(cfg.group)}">${escapeHTML(cfg.group || 'Autre')}</span>
              ${cfg.brand ? `<span class="badge badge-brand">${escapeHTML(cfg.brand)}</span>` : ''}
              ${cfg.isCustom ? '<span class="badge badge-purple">Perso</span>' : ''}
            </div>
          </div>
          ${delBtnHTML}
        </div>
        <div class="setting-inputs">
          <div class="input-col">
            <label>Séries (1–6)</label>
            <input type="number" inputmode="numeric" min="1" max="6" value="${escapeHTML(cfg.sets)}" data-set-id="${safeId}" data-set-key="sets" class="num-input set-cfg-inp" style="height:40px;" ${readOnly ? 'disabled' : ''} />
          </div>
          <div class="input-col">
            <label>Reps min</label>
            <input type="number" inputmode="numeric" min="1" max="25" value="${escapeHTML(cfg.minReps)}" data-set-id="${safeId}" data-set-key="minReps" class="num-input set-cfg-inp" style="height:40px;" ${readOnly ? 'disabled' : ''} />
          </div>
          <div class="input-col">
            <label>Reps max</label>
            <input type="number" inputmode="numeric" min="1" max="30" value="${escapeHTML(cfg.maxReps)}" data-set-id="${safeId}" data-set-key="maxReps" class="num-input set-cfg-inp" style="height:40px;" ${readOnly ? 'disabled' : ''} />
          </div>
        </div>
        ${unilatToggle}
        <div>
          <label class="field-label" style="font-size:10px; color:var(--amber-text); margin-bottom:4px;">Réglage machine (synchronisé)</label>
          <input type="text" class="machine-input central-machine-inp" data-ex="${safeId}"
            value="${escapeHTML(state.machineSettings[id] || '')}"
            placeholder="Ex : Siège cran 4, cale 2, poulie..." ${readOnly ? 'disabled' : ''} />
        </div>
      `;
      container.appendChild(row);
    });
  }

  function renderSettingsTab() {
    renderSettingsSubTabs();
    renderAccountSettingsBox();
    renderCoachAffiliationBox();
    renderDevFeedbackBox();
    updateThemeUI(getActiveTheme());
    const readOnly = isCoachReadOnlyView();
    const saveBtn = document.getElementById('save-settings-btn');
    const resetBtn = document.getElementById('reset-settings-btn');
    if (saveBtn) saveBtn.classList.toggle('hidden', readOnly);
    if (resetBtn) resetBtn.classList.toggle('hidden', readOnly);
    const showTimerChk = document.getElementById('setting-show-timer');
    if (showTimerChk) {
      showTimerChk.checked = state.settings.showTimer !== false;
      showTimerChk.disabled = readOnly;
    }
    document.getElementById('setting-autostart-timer').checked = Boolean(state.settings.autoStartTimer);
    document.getElementById('setting-autostart-timer').disabled = readOnly;
    document.getElementById('setting-autostart-sec').value = String(state.settings.autoStartSeconds || 120);
    document.getElementById('setting-autostart-sec').disabled = readOnly;
    updateTimerVisibility();

    const exSearchInp = document.getElementById('settings-ex-search');
    if (exSearchInp && exSearchInp.value !== settingsExSearchQuery) {
      exSearchInp.value = settingsExSearchQuery;
    }
    renderSettingsExercisesList();
  }

  // Changement de thème (uniquement dans Réglages)
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.themeChoice === 'light' ? 'light' : 'dark';
      applyTheme(next, true);
      showToast(next === 'light' ? 'Mode clair activé' : 'Mode sombre activé');
    });
  });

  // Afficher / enlever le chronomètre de repos
  document.getElementById('setting-show-timer').addEventListener('change', (e) => {
    if (isCoachReadOnlyView()) return;
    state.settings.showTimer = e.target.checked;
    updateTimerVisibility();
    persistState(true);
    showToast(e.target.checked ? 'Chronomètre affiché' : 'Chronomètre masqué');
  });

  // Sauvegarde automatique du chrono de repos dans Réglages généraux
  document.getElementById('setting-autostart-timer').addEventListener('change', (e) => {
    if (isCoachReadOnlyView()) return;
    state.settings.autoStartTimer = e.target.checked;
    persistState(true);
    showToast(e.target.checked ? 'Chrono auto activé' : 'Chrono auto désactivé');
  });

  document.getElementById('setting-autostart-sec').addEventListener('change', (e) => {
    if (isCoachReadOnlyView()) return;
    state.settings.autoStartSeconds = parseInt(e.target.value, 10) || 120;
    persistState(true);
    showToast('Durée du chrono enregistrée');
  });

  // Recherche, réglages machine & suppression dans Mes exercices
  document.getElementById('settings-ex-search').addEventListener('input', (e) => {
    settingsExSearchQuery = e.target.value;
    renderSettingsExercisesList();
  });

  document.getElementById('settings-list').addEventListener('input', (e) => {
    if (e.target.classList.contains('central-machine-inp')) {
      state.machineSettings[e.target.dataset.ex] = e.target.value;
      persistState();
    }
  });

  document.getElementById('settings-list').addEventListener('click', (e) => {
    const delBtn = e.target.closest('button[data-del-ex]');
    if (!delBtn) return;
    confirmDeleteExercise(delBtn.dataset.delEx);
  });

  document.getElementById('save-settings-btn').addEventListener('click', () => {
    state.settings.showTimer = document.getElementById('setting-show-timer').checked;
    state.settings.autoStartTimer = document.getElementById('setting-autostart-timer').checked;
    state.settings.autoStartSeconds = parseInt(document.getElementById('setting-autostart-sec').value, 10) || 120;

    document.querySelectorAll('.set-cfg-inp').forEach((inp) => {
      const id = inp.dataset.setId;
      const key = inp.dataset.setKey;
      if (!state.settings.exercises[id]) return;
      let val = parseInt(inp.value, 10);
      if (isNaN(val) || val < 1) val = 1;
      if (key === 'sets' && val > 6) val = 6;
      state.settings.exercises[id][key] = val;
    });

    document.querySelectorAll('.set-cfg-chk').forEach((chk) => {
      const id = chk.dataset.setId;
      if (!state.settings.exercises[id]) return;
      state.settings.exercises[id][chk.dataset.setKey] = chk.checked;
    });

    if (state.includeDefaultAB) {
      ['A', 'B'].forEach((t) => {
        if (!state.drafts[t]) state.drafts[t] = buildEmptyDraft(t, state.settings.exercises, state.customTemplates);
        getActiveExerciseIds(t).forEach((id) => {
          const target = (state.settings.exercises[id] && state.settings.exercises[id].sets) || 3;
          const arr = state.drafts[t].exercises[id] || [];
          while (arr.length < target) arr.push(createEmptySet());
          while (arr.length > target) arr.pop();
          state.drafts[t].exercises[id] = arr;
        });
      });
    }

    persistState(true);
    renderAll();
    showToast('Exercices et objectifs enregistrés');
  });

  document.getElementById('reset-settings-btn').addEventListener('click', () => {
    openConfirm('Réinitialiser les exercices ?', 'Les objectifs par défaut seront restaurés (et les exercices A/B supprimés seront rétablis si applicables). Ton historique, tes séances perso et tes réglages machine sont conservés.', () => {
      const curTheme = getActiveTheme();
      const curArchived = (state.settings && state.settings.archivedExercises) ? { ...state.settings.archivedExercises } : {};
      if (state.includeDefaultAB) {
        const keptCustom = {};
        Object.keys(state.settings.exercises).forEach((id) => {
          if (!DEFAULT_EXERCISES[id]) keptCustom[id] = state.settings.exercises[id];
        });
        state.settings = {
          showTimer: state.settings.showTimer !== false,
          autoStartTimer: state.settings.autoStartTimer,
          autoStartSeconds: state.settings.autoStartSeconds || 120,
          theme: curTheme,
          deletedExercises: [],
          archivedExercises: curArchived,
          exercises: { ...JSON.parse(JSON.stringify(DEFAULT_EXERCISES)), ...keptCustom }
        };
        state.drafts.A = buildEmptyDraft('A', state.settings.exercises, state.customTemplates);
        state.drafts.B = buildEmptyDraft('B', state.settings.exercises, state.customTemplates);
      } else {
        const resetCustom = {};
        Object.keys(state.settings.exercises).forEach((id) => {
          resetCustom[id] = { ...state.settings.exercises[id], sets: 3, minReps: 6, maxReps: 10 };
        });
        state.settings = {
          showTimer: state.settings.showTimer !== false,
          autoStartTimer: state.settings.autoStartTimer,
          autoStartSeconds: state.settings.autoStartSeconds || 120,
          theme: curTheme,
          deletedExercises: [],
          archivedExercises: curArchived,
          exercises: resetCustom
        };
      }
      persistState(true);
      renderAll();
      showToast('Objectifs réinitialisés');
    });
  });

  // =======================================================================
  // 10. MENU D'ACCUEIL, NOTIFICATIONS, ACTIVITÉ, AUTHENTIFICATION & ADMIN
  // =======================================================================
  let settingsSubTab = 'general';
  let adminSubTab = 'overview';
  let adminNotifsCache = [];
  let adminFeedbackCache = [];
  let adminFeedbackStatus = 'idle';
  let adminFeedbackStatusFilter = 'ALL';
  let adminFeedbackCatFilter = 'ALL';
  let adminFeedbackRankFilter = 'ALL';
  let adminFeedbackSearchQuery = '';
  let knownUnreadFeedbackIds = new Set();
  let selectedDevFeedbackCategory = 'bug';
  let lastDevFeedbackSentAt = 0;
  let adminActivityCache = [];
  let adminPresenceCache = {};
  let adminPresenceStatus = 'idle';
  let adminActivityFilter = 'ALL';
  let adminActivityTypeFilter = 'ALL';
  let adminActivityRankFilter = 'ALL';
  let adminOverviewRankFilter = 'ALL';
  let adminUsersSearchQuery = '';
  let adminActivitySearchQuery = '';
  let adminUsersRoleFilter = 'ALL';
  let adminUsersStatusFilter = 'ALL';
  let adminUsersSort = 'lastSeen_desc';

  function matchesAdminRankFilter(userObj, rankVal) {
    if (!rankVal || rankVal === 'ALL') return true;
    if (!userObj) return false;
    if (rankVal === 'owner') return userObj.role === 'owner';
    if (rankVal === 'coach') return Boolean(userObj.role === 'coach' || userObj.isCoach === true);
    if (rankVal === 'independant') return userObj.role === 'independant';
    if (rankVal === 'member') return userObj.role !== 'owner' && userObj.role !== 'coach' && userObj.role !== 'independant' && userObj.isCoach !== true;
    return true;
  }

  function getAdminRankWeight(userObj) {
    if (!userObj) return 0;
    if (userObj.role === 'owner') return 4;
    if (userObj.role === 'coach' || userObj.isCoach === true) return 3;
    if (userObj.role === 'independant') return 2;
    return 1;
  }

  function buildAdminRankPillsHtml(usersList, activeVal, isCompact = false) {
    const list = Array.isArray(usersList) ? usersList : [];
    const counts = {
      ALL: list.length,
      member: list.filter((u) => matchesAdminRankFilter(u, 'member')).length,
      independant: list.filter((u) => matchesAdminRankFilter(u, 'independant')).length,
      coach: list.filter((u) => matchesAdminRankFilter(u, 'coach')).length,
      owner: list.filter((u) => matchesAdminRankFilter(u, 'owner')).length
    };
    const defs = [
      ['ALL', 'Tous'],
      ['member', 'Membres'],
      ['independant', isCompact ? 'Indép.' : 'Indépendants'],
      ['coach', 'Coachs'],
      ['owner', isCompact ? 'Proprio' : 'Propriétaire']
    ];
    return defs.map(([val, lbl]) => `
      <button type="button" class="mod-rank-pill ${activeVal === val ? 'active' : ''}" data-rank-val="${val}">
        <span>${lbl}</span>
        <span class="mod-rank-pill-count">${counts[val]}</span>
      </button>
    `).join('');
  }
  let adminLastRefreshAt = 0;
  let currentActiveTab = 'home';
  let lastPresenceWriteAt = 0;
  let userPresenceHeartbeatTimer = null;
  let ownerNotifPollTimer = null;
  let knownUnreadNotifIds = new Set();
  let sessionFreshlySeenNotifIds = new Set();
  let sessionFreshlySeenUserUids = new Set();
  let notifyConfigCache = { ntfyTopic: '', notifyWorkouts: false };

  function normalizeSearchText(str) {
    return String(str == null ? '' : str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function matchesSearchQuery(query, parts) {
    const normQ = normalizeSearchText(query);
    if (!normQ) return true;
    const tokens = normQ.split(/\s+/).filter(Boolean);
    const hay = normalizeSearchText(parts.filter(Boolean).join(' '));
    return tokens.every((tk) => hay.includes(tk));
  }

  function isViewingModMenu() {
    const settingsTab = document.getElementById('tab-settings');
    return Boolean(
      authSession &&
      authSession.isOwner &&
      !offlineLocalMode &&
      settingsTab &&
      !settingsTab.classList.contains('hidden') &&
      settingsSubTab === 'mod'
    );
  }

  function formatDateTimeFR(ts) {
    if (!ts) return 'Jamais';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}/${mm} à ${hh}:${mi}`;
  }

  function formatDateTimeFullFR(ts, withSeconds = false) {
    if (!ts) return 'Jamais';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    if (withSeconds) {
      const ss = String(d.getSeconds()).padStart(2, '0');
      return `${dd}/${mm}/${yy} à ${hh}:${mi}:${ss}`;
    }
    return `${dd}/${mm}/${yy} à ${hh}:${mi}`;
  }

  function formatLastSeenInfo(ts, nowMs = Date.now()) {
    if (!ts || !Number.isFinite(Number(ts)) || Number(ts) <= 0) {
      return { label: 'Jamais', exact: '—', dotCls: 'never', isOnline: false, isToday: false };
    }
    const t = Number(ts);
    const diff = Math.max(0, nowMs - t);
    const exact = formatDateTimeFullFR(t);
    const d = new Date(t);
    const now = new Date(nowMs);
    const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const isYesterday = d.getFullYear() === yest.getFullYear() && d.getMonth() === yest.getMonth() && d.getDate() === yest.getDate();
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');

    if (diff < 5 * 60 * 1000) {
      return { label: 'En ligne', exact, dotCls: 'online', isOnline: true, isToday: true };
    }
    if (diff < 60 * 60 * 1000) {
      const mins = Math.max(1, Math.floor(diff / 60000));
      return { label: `Il y a ${mins} min`, exact, dotCls: 'recent', isOnline: false, isToday: sameDay };
    }
    if (sameDay) {
      return { label: `Aujourd'hui à ${hh}:${mi}`, exact, dotCls: 'today', isOnline: false, isToday: true };
    }
    if (isYesterday) {
      return { label: `Hier à ${hh}:${mi}`, exact, dotCls: 'idle', isOnline: false, isToday: false };
    }
    const days = Math.floor(diff / 86400000);
    if (days < 7) {
      return { label: `Il y a ${Math.max(2, days)} j`, exact, dotCls: 'idle', isOnline: false, isToday: false };
    }
    return { label: `Il y a ${days} j`, exact, dotCls: 'old', isOnline: false, isToday: false };
  }

  async function touchUserPresence(force = false, isLogin = false, tabName = null) {
    if (offlineLocalMode || !authSession || !authSession.uid || managedUser) return;
    const now = Date.now();
    if (!force && now - lastPresenceWriteAt < 60000) return;
    lastPresenceWriteAt = now;
    const payload = {
      uid: authSession.uid,
      lastSeenAt: now,
      updatedAt: now,
      lastTab: String(tabName || currentActiveTab || 'home').slice(0, 32)
    };
    if (isLogin) payload.lastLoginAt = now;
    try {
      await rtdbFetch(`/user_presence/${encodeURIComponent(authSession.uid)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
  }

  function startPresenceHeartbeat() {
    stopPresenceHeartbeat();
    if (offlineLocalMode || !authSession || !authSession.uid) return;
    userPresenceHeartbeatTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && authSession && !offlineLocalMode && !managedUser) {
        touchUserPresence(false, false, currentActiveTab);
      }
    }, 120000);
  }

  function stopPresenceHeartbeat() {
    if (userPresenceHeartbeatTimer) {
      clearInterval(userPresenceHeartbeatTimer);
      userPresenceHeartbeatTimer = null;
    }
  }

  function enrichUsersWithPresence(usersList) {
    if (!Array.isArray(usersList)) return;
    const lastActByUid = new Map();
    (adminActivityCache || []).forEach((a) => {
      if (!a || !a.uid) return;
      const ts = Number(a.createdAt) || 0;
      if (ts > (lastActByUid.get(a.uid) || 0)) lastActByUid.set(a.uid, ts);
    });
    usersList.forEach((u) => {
      if (!u || !u.uid) return;
      const p = (adminPresenceCache && adminPresenceCache[u.uid]) || null;
      const pTs = p ? (Number(p.lastSeenAt) || 0) : 0;
      const pLoginTs = p ? (Number(p.lastLoginAt) || 0) : 0;
      const aTs = lastActByUid.get(u.uid) || 0;
      const sTs = Number(u.lastSyncAt) || 0;
      const cTs = Number(u.createdAt) || 0;

      let bestTs = 0;
      let srcLabel = '';
      if (pTs >= aTs && pTs >= sTs && pTs > 0) { bestTs = pTs; srcLabel = 'Présence'; }
      else if (aTs >= pTs && aTs >= sTs && aTs > 0) { bestTs = aTs; srcLabel = 'Activité'; }
      else if (sTs > 0) { bestTs = sTs; srcLabel = 'Synchro'; }
      else if (cTs > 0) { bestTs = cTs; srcLabel = 'Inscription'; }

      u.lastSeenAt = bestTs;
      u.lastSeenSource = srcLabel;
      u.lastLoginAt = pLoginTs || 0;
      u.lastSeenTab = (p && p.lastTab) ? String(p.lastTab) : '';
    });
  }

  async function sendExternalPush(title, body, eventType) {
    // Désactivé côté client pour la sécurité en accès public :
    // /notify_config est strictement réservé au propriétaire (pas de fuite de canal ntfy).
    return;
  }

  async function logUserActivity(type, detail, allowPush = false) {
    if (offlineLocalMode || !authSession || managedUser) return;
    const uid = authSession.uid;
    if (!uid) return;
    const now = Date.now();
    const logId = `act_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const displayName = authSession.displayName || formatDisplayIdentifier(authSession.email);
    const login = formatDisplayIdentifier(authSession.email);

    try {
      await rtdbFetch(`/activity_log/${encodeURIComponent(logId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: logId,
          type,
          uid,
          displayName,
          login,
          detail,
          createdAt: now
        })
      });
    } catch (e) {}

    if (allowPush && !authSession.isOwner) {
      sendExternalPush(
        type === 'signup' ? 'Nouveau compte Optimus' : `Séance · ${displayName}`,
        `${displayName} (${login}) : ${detail}`,
        type
      );
    }
  }

  async function createSignupNotification(sessObj) {
    const now = Date.now();
    const notifId = `notif_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const displayName = sessObj.displayName || formatDisplayIdentifier(sessObj.email);
    const login = formatDisplayIdentifier(sessObj.email);

    try {
      await rtdbFetch(`/admin_notifications/${encodeURIComponent(notifId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: notifId,
          type: 'signup',
          uid: sessObj.uid,
          displayName,
          login,
          email: sessObj.email,
          createdAt: now,
          read: false
        })
      });
    } catch (e) {}

    sendExternalPush(
      'Nouveau compte Optimus',
      `${displayName} (${login}) vient de créer son compte.`,
      'signup'
    );
  }

  async function pollOwnerNotifications(notifyNew = false) {
    if (!authSession || !authSession.isOwner || offlineLocalMode) return;
    try {
      const [res, fbRes] = await Promise.all([
        rtdbFetch('/admin_notifications.json', { cache: 'no-store' }),
        rtdbFetch('/dev_feedback.json', { cache: 'no-store' }).catch(() => ({ ok: false, status: 0 }))
      ]);
      if (!res.ok) return;
      const obj = (await res.json()) || {};
      const list = Object.values(obj).filter((n) => n && n.id);
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      if (fbRes && fbRes.ok) {
        const fbObj = (await fbRes.json()) || {};
        const fbList = Object.values(fbObj).filter((f) => f && f.id)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const newFbs = fbList.filter((f) => (f.status || 'new') === 'new');
        if (notifyNew) {
          newFbs.forEach((f) => {
            if (!knownUnreadFeedbackIds.has(f.id)) {
              showToast(`Nouveau retour dév. : ${f.displayName || f.login || 'Membre'}`);
            }
          });
        }
        knownUnreadFeedbackIds = new Set(newFbs.map((f) => f.id));
        adminFeedbackCache = fbList;
        adminFeedbackStatus = 'ok';
      }

      const unread = list.filter((n) => n.read !== true);
      if (notifyNew) {
        unread.forEach((n) => {
          if (!knownUnreadNotifIds.has(n.id)) {
            showToast(`Nouveau compte : ${n.displayName || n.login} !`);
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              try {
                new Notification('Nouveau compte Optimus', {
                  body: `${n.displayName || n.login} (${n.login || ''}) vient de s'inscrire.`
                });
              } catch (e) {}
            }
          }
        });
      }

      adminNotifsCache = list;
      if (unread.length > 0 && isViewingModMenu()) {
        unread.forEach((n) => {
          sessionFreshlySeenNotifIds.add(n.id);
          if (n.uid) sessionFreshlySeenUserUids.add(n.uid);
        });
        autoMarkNewcomersSeen(unread, []);
      } else {
        knownUnreadNotifIds = new Set(unread.map((n) => n.id));
        updateOwnerNotifIndicators();
        renderHomeTab();
      }
      if (isViewingModMenu()) {
        try {
          const pRes = await rtdbFetch('/user_presence.json', { cache: 'no-store' }).catch(() => ({ ok: false }));
          if (pRes && pRes.ok) {
            adminPresenceCache = (await pRes.json()) || {};
            adminPresenceStatus = 'ok';
            enrichUsersWithPresence(adminUsersCache);
            adminLastRefreshAt = Date.now();
            const lr = document.getElementById('admin-last-refresh-txt');
            if (lr) lr.textContent = `Actualisé à ${new Date(adminLastRefreshAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
          }
        } catch (pe) {}
        renderAdminNotifsList();
        renderAdminFeedbackList();
        renderAdminOverview();
        renderAdminUsersList();
      }
    } catch (e) {}
  }

  function startOwnerNotifPolling() {
    stopOwnerNotifPolling();
    if (!authSession || !authSession.isOwner || offlineLocalMode) return;
    pollOwnerNotifications(false);
    ownerNotifPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        pollOwnerNotifications(true);
      }
    }, 45000);
  }

  function stopOwnerNotifPolling() {
    if (ownerNotifPollTimer) {
      clearInterval(ownerNotifPollTimer);
      ownerNotifPollTimer = null;
    }
  }

  function updateOwnerNotifIndicators() {
    const isOwnerActive = Boolean(authSession && authSession.isOwner && !offlineLocalMode);
    const unread = isOwnerActive ? adminNotifsCache.filter((n) => n.read !== true) : [];
    const count = unread.length;
    const unreadFeedbackCount = isOwnerActive
      ? (adminFeedbackCache || []).filter((f) => (f.status || 'new') === 'new').length
      : 0;
    const totalModAlerts = count + unreadFeedbackCount;

    const headerModBtn = document.getElementById('header-mod-btn');
    if (headerModBtn) headerModBtn.classList.toggle('hidden', !isOwnerActive);

    const headerModDot = document.getElementById('header-mod-dot');
    if (headerModDot) headerModDot.classList.toggle('hidden', totalModAlerts === 0);

    const navDot = document.getElementById('nav-home-dot');
    if (navDot) navDot.classList.toggle('hidden', totalModAlerts === 0);

    const navSettingsDot = document.getElementById('nav-settings-dot');
    if (navSettingsDot) navSettingsDot.classList.toggle('hidden', totalModAlerts === 0);

    renderSettingsSubTabs();

    const settingsModBadge = document.getElementById('settings-mod-badge');
    if (settingsModBadge) {
      settingsModBadge.textContent = String(totalModAlerts);
      settingsModBadge.classList.toggle('hidden', totalModAlerts === 0);
    }

    const hubBadge = document.getElementById('hub-admin-notif-badge');
    if (hubBadge) {
      hubBadge.textContent = totalModAlerts === 1 ? '1 alerte' : `${totalModAlerts} alertes`;
      hubBadge.classList.toggle('hidden', totalModAlerts === 0);
    }

    const adminPill = document.getElementById('admin-unread-pill');
    if (adminPill) {
      adminPill.textContent = String(count);
      adminPill.classList.toggle('hidden', count === 0);
    }

    const sbUnreadPill = document.getElementById('admin-sidebar-unread-pill');
    if (sbUnreadPill) {
      sbUnreadPill.textContent = String(count);
      sbUnreadPill.classList.toggle('hidden', count === 0);
    }

    const sbFeedbackPill = document.getElementById('admin-sidebar-feedback-pill');
    if (sbFeedbackPill) {
      sbFeedbackPill.textContent = String(unreadFeedbackCount);
      sbFeedbackPill.classList.toggle('hidden', unreadFeedbackCount === 0);
    }

    const sbUsersPill = document.getElementById('admin-sidebar-users-pill');
    if (sbUsersPill) {
      sbUsersPill.textContent = String(adminUsersCache ? adminUsersCache.length : 0);
    }

    const banner = document.getElementById('owner-notif-banner');
    if (banner) {
      const showBanner = isOwnerActive && !managedUser && count > 0;
      banner.classList.toggle('hidden', !showBanner);
      if (showBanner) {
        document.getElementById('owner-notif-title').textContent =
          count === 1 ? 'Nouveau compte créé !' : `${count} nouveaux comptes créés !`;
        document.getElementById('owner-notif-count-pill').textContent =
          count === 1 ? '1 nouveau' : `${count} nouveaux`;
        const previewLines = unread.slice(0, 3).map((n) =>
          `• <strong>${escapeHTML(n.displayName || n.login)}</strong> (${escapeHTML(n.login || '')}) — ${formatDateTimeFR(n.createdAt)}`
        );
        if (count > 3) previewLines.push(`… et ${count - 3} autre(s)`);
        document.getElementById('owner-notif-preview').innerHTML = previewLines.join('<br/>');
      }
    }
  }

  function autoMarkNewcomersSeen(unreadNotifs = null, unseenUsers = null) {
    if (!authSession || !authSession.isOwner || offlineLocalMode) return;
    const notifsToMark = Array.isArray(unreadNotifs)
      ? unreadNotifs.filter((n) => n && n.id)
      : adminNotifsCache.filter((n) => n && n.id && n.read !== true);
    const usersToMark = Array.isArray(unseenUsers)
      ? unseenUsers.filter((u) => u && u.uid)
      : adminUsersCache.filter((u) => u && u.uid && u.seenByOwner === false);

    if (notifsToMark.length === 0 && usersToMark.length === 0) return;

    // Mémoriser temporairement pour garder le repère visuel « NOUVEAU » durant cette visite uniquement
    notifsToMark.forEach((n) => {
      n.read = true;
      sessionFreshlySeenNotifIds.add(n.id);
      if (n.uid) sessionFreshlySeenUserUids.add(n.uid);
      knownUnreadNotifIds.delete(n.id);
    });
    usersToMark.forEach((u) => {
      u.seenByOwner = true;
      sessionFreshlySeenUserUids.add(u.uid);
    });

    // Effacer immédiatement pastilles rouges et bannière d'accueil
    updateOwnerNotifIndicators();
    renderHomeTab();

    // Persister silencieusement dans Firebase en arrière-plan (aucun clic requis)
    const writes = [];
    notifsToMark.forEach((n) => {
      writes.push(rtdbFetch(`/admin_notifications/${encodeURIComponent(n.id)}/read.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: 'true'
      }).catch(() => {}));
    });
    usersToMark.forEach((u) => {
      writes.push(rtdbFetch(`/allowed_users/${encodeURIComponent(u.uid)}/seenByOwner.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: 'true'
      }).catch(() => {}));
    });
    Promise.all(writes).catch(() => {});
  }

  async function checkLegacyMigration() {
    let best = null;

    try {
      const rawLocal = localStorage.getItem(STORAGE_KEY);
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (parsed && Array.isArray(parsed.sessions) && parsed.sessions.length > 0) {
          best = { source: 'local', data: parsed, count: parsed.sessions.length, updatedAt: Number(parsed.updatedAt) || 0 };
        }
      }
    } catch (e) {}

    if (authSession && authSession.isOwner) {
      try {
        const res = await rtdbFetch('/tracker_v2.json', { cache: 'no-store' });
        if (res.ok) {
          const cloudLegacy = await res.json();
          if (cloudLegacy && Array.isArray(cloudLegacy.sessions) && cloudLegacy.sessions.length > 0) {
            const cTime = Number(cloudLegacy.updatedAt) || 0;
            if (!best || cloudLegacy.sessions.length > best.count || cTime > best.updatedAt) {
              best = { source: 'cloud', data: cloudLegacy, count: cloudLegacy.sessions.length, updatedAt: cTime };
            }
          }
        }
      } catch (e) {}
    }

    migrationCandidate = best;
    renderHomeTab();
  }

  function applyMigrationData(rawData, sourceLabel) {
    if (!rawData || typeof rawData !== 'object') {
      showToast('Aucune donnée trouvée à importer.', true);
      return;
    }
    const incoming = normalizeState(rawData, true);
    if (incoming.includeDefaultAB) state.includeDefaultAB = true;
    const byId = new Map((state.sessions || []).map((s) => [s.id, s]));
    (incoming.sessions || []).forEach((s) => {
      if (s.id && s.type && s.date) byId.set(s.id, s);
    });
    state.sessions = sortSessions(Array.from(byId.values()));
    state.machineSettings = { ...incoming.machineSettings, ...state.machineSettings };
    const tplMap = new Map((incoming.customTemplates || []).map((t) => [t.id, t]));
    (state.customTemplates || []).forEach((t) => tplMap.set(t.id, t));
    state.customTemplates = Array.from(tplMap.values());
    state.settings.exercises = { ...incoming.settings.exercises, ...state.settings.exercises };
    state.settings.autoStartTimer = state.settings.autoStartTimer || incoming.settings.autoStartTimer;
    state.settings.autoStartSeconds = state.settings.autoStartSeconds || incoming.settings.autoStartSeconds || 120;
    migrationCandidate = null;
    persistState(true);
    renderAll();
    showToast(`${incoming.sessions.length} séance(s) reprise(s) depuis ${sourceLabel} !`);
  }

  function renderHomeTab() {
    const displayName = managedUser
      ? (managedUser.displayName || managedUser.login)
      : (offlineLocalMode ? 'Mode local' : (authSession ? (authSession.displayName || formatDisplayIdentifier(authSession.email)) : 'Athlète'));

    document.getElementById('hub-greeting').textContent = `Salut ${displayName}`;

    const roleBadge = document.getElementById('hub-role-badge');
    if (isCoachReadOnlyView()) {
      roleBadge.textContent = 'Élève · Lecture seule';
      roleBadge.className = 'badge badge-blue';
    } else if (managedUser) {
      roleBadge.textContent = 'Vue membre';
      roleBadge.className = 'badge badge-amber';
    } else if (offlineLocalMode) {
      roleBadge.textContent = 'Hors ligne';
      roleBadge.className = 'badge badge-neutral';
    } else if (authSession && authSession.isOwner) {
      roleBadge.textContent = authSession.isCoach ? 'Propriétaire · Coach' : 'Propriétaire';
      roleBadge.className = 'badge badge-purple';
    } else if (authSession && authSession.role === 'coach') {
      roleBadge.textContent = 'Coach';
      roleBadge.className = 'badge badge-amber';
    } else if (authSession && authSession.role === 'independant') {
      roleBadge.textContent = 'Indépendant';
      roleBadge.className = 'badge badge-blue';
    } else {
      roleBadge.textContent = 'Membre';
      roleBadge.className = 'badge badge-emerald';
    }

    const subEl = document.getElementById('hub-subtitle');
    const primaryTile = document.getElementById('hub-primary-tile');
    const sessTitle = document.getElementById('hub-session-title');
    const nextBadge = document.getElementById('hub-next-badge');
    const sessDesc = document.getElementById('hub-session-desc');
    const availTypes = getAvailableSessionTypes();

    if (availTypes.length === 0) {
      subEl.textContent = 'Aucune séance programmée — crée ton programme pour démarrer.';
      if (primaryTile) primaryTile.dataset.goSub = 'builder';
      if (sessTitle) sessTitle.textContent = 'Créer ma première séance';
      nextBadge.textContent = 'À configurer';
      nextBadge.className = 'badge badge-purple';
      sessDesc.textContent = 'Ajoute tes propres exercices, séries et fourchettes de reps';
    } else {
      if (primaryTile) primaryTile.dataset.goSub = 'workout';
      if (sessTitle) sessTitle.textContent = 'Démarrer / reprendre la séance';
      const nextType = getSuggestedNextType();
      const nextLbl = getSessionLabel(nextType);
      const nextCls = nextType === 'A' ? 'badge-emerald' : (nextType === 'B' ? 'badge-blue' : 'badge-purple');
      if (state.sessions.length > 0) {
        const last = state.sessions[0];
        subEl.textContent = `Dernière séance : ${getSessionLabel(last.type, last)} (${formatDateFR(last.date)})`;
        nextBadge.textContent = `${nextLbl} suggérée`;
        nextBadge.className = `badge ${nextCls}`;
        sessDesc.textContent = `Reprendre ou lancer ${nextLbl}`;
      } else {
        subEl.textContent = 'Aucune séance enregistrée pour le moment.';
        nextBadge.textContent = nextLbl;
        nextBadge.className = `badge ${nextCls}`;
        sessDesc.textContent = `Lance ${nextLbl} dès maintenant`;
      }
    }

    const tplCount = (state.customTemplates || []).length;
    document.getElementById('hub-tpl-desc').textContent = tplCount > 0
      ? `${tplCount} séance(s) perso créée(s)`
      : 'Composer un programme perso';

    const sCount = state.sessions.length;
    document.getElementById('hub-history-desc').textContent = `${sCount} séance${sCount > 1 ? 's' : ''} enregistrée${sCount > 1 ? 's' : ''}`;

    const readOnly = isCoachReadOnlyView();
    const builderTile = document.getElementById('hub-builder-tile');
    if (builderTile) builderTile.classList.toggle('hidden', readOnly);
    if (readOnly) {
      if (sessTitle) sessTitle.textContent = `Voir les trainings de ${displayName}`;
      sessDesc.textContent = 'Programmes, exercices, séries cibles et réglages machine';
      nextBadge.textContent = `${availTypes.length} training${availTypes.length > 1 ? 's' : ''}`;
      nextBadge.className = 'badge badge-blue';
    }

    const progLocked = !canAccessProgress();
    const progLockEl = document.getElementById('hub-prog-lock');
    const bodyLockEl = document.getElementById('hub-body-lock');
    if (progLockEl) progLockEl.classList.toggle('hidden', !progLocked);
    if (bodyLockEl) bodyLockEl.classList.toggle('hidden', !progLocked);

    const showCoachTile = isCurrentUserCoach() && !readOnly;
    const coachTileEl = document.getElementById('hub-coach-tile');
    if (coachTileEl) coachTileEl.classList.toggle('hidden', !showCoachTile);
    if (showCoachTile) {
      const acceptedCnt = coachAffiliationsCache.filter((a) => a.status === 'accepted').length;
      const pendingCnt = coachAffiliationsCache.filter((a) => a.status === 'pending').length;
      const descEl = document.getElementById('hub-coach-desc');
      if (descEl) {
        descEl.textContent = `${acceptedCnt} élève${acceptedCnt > 1 ? 's' : ''} affilié${acceptedCnt > 1 ? 's' : ''}${pendingCnt > 0 ? ` · ${pendingCnt} demande${pendingCnt > 1 ? 's' : ''} en attente` : ''}`;
      }
    }

    const showAdmin = Boolean(authSession && authSession.isOwner && !offlineLocalMode);
    document.getElementById('hub-admin-tile').classList.toggle('hidden', !showAdmin);
    if (showAdmin && adminUsersCache.length > 0) {
      document.getElementById('hub-admin-desc').textContent = `${adminUsersCache.length} compte(s) · Alertes, activité et gestion des données`;
    }

    const logoutBtn = document.getElementById('hub-logout-btn');
    logoutBtn.textContent = offlineLocalMode ? 'Se connecter à un compte' : 'Se déconnecter';

    updateOwnerNotifIndicators();

    const migBanner = document.getElementById('migration-banner');
    const showMig = Boolean(migrationCandidate && authSession && authSession.isOwner && !managedUser && !offlineLocalMode && !migrationDismissed);
    migBanner.classList.toggle('hidden', !showMig);
    if (showMig) {
      const srcTxt = migrationCandidate.source === 'cloud' ? 'ton ancienne base Firebase (tracker_v2)' : 'la mémoire locale de ce navigateur';
      document.getElementById('migration-banner-text').textContent =
        `${migrationCandidate.count} séance(s) trouvée(s) dans ${srcTxt}. Clique ci-dessous pour tout copier sur ton compte propriétaire (l'original reste conservé par sécurité).`;
    }
  }

  function renderAccountSettingsBox() {
    const infoEl = document.getElementById('account-settings-info');
    const pwWrap = document.getElementById('account-pw-change-wrap');
    const adminBtn = document.getElementById('settings-open-admin-btn');
    const logoutBtn = document.getElementById('settings-logout-btn');
    const apiBtn = document.getElementById('settings-api-key-btn');
    if (!infoEl) return;

    if (offlineLocalMode) {
      infoEl.innerHTML = 'Mode <strong>local hors ligne</strong> : aucune synchronisation Cloud active.';
      const subBoxOff = document.getElementById('account-subscription-box');
      if (subBoxOff) { subBoxOff.classList.add('hidden'); subBoxOff.innerHTML = ''; }
      pwWrap.classList.add('hidden');
      adminBtn.classList.add('hidden');
      apiBtn.classList.toggle('hidden', Boolean(getFirebaseApiKey()));
      logoutBtn.textContent = 'Se connecter';
      return;
    }

    if (!authSession) return;
    const loginDisp = formatDisplayIdentifier(authSession.email);
    const roleTxt = authSession.isOwner
      ? (authSession.isCoach ? 'Propriétaire · Coach' : 'Propriétaire')
      : (authSession.role === 'coach' ? 'Coach' : (authSession.role === 'independant' ? 'Indépendant' : 'Membre'));
    const extra = managedUser
      ? `<br/><span style="color:${isCoachReadOnlyView() ? 'var(--blue-text)' : 'var(--amber-text)'};">${isCoachReadOnlyView() ? 'Vue Coach (lecture seule)' : 'Gestion active'} : <strong>${escapeHTML(managedUser.displayName || managedUser.login)}</strong></span>`
      : '';
    infoEl.innerHTML = `Connecté en tant que <strong>${escapeHTML(authSession.displayName || loginDisp)}</strong> (${escapeHTML(loginDisp)}) · <span style="color:var(--emerald); font-weight:700;">${roleTxt}</span>${extra}`;
    pwWrap.classList.toggle('hidden', Boolean(managedUser));
    const subBox = document.getElementById('account-subscription-box');
    if (subBox) {
      if (managedUser || authSession.isOwner) {
        subBox.classList.add('hidden');
        subBox.innerHTML = '';
      } else {
        const indepHref = buildPersonalizedStripeUrl(monetizationConfigCache.indepUrl);
        const coachHref = buildPersonalizedStripeUrl(monetizationConfigCache.coachUrl);
        const portalHref = sanitizeStripeUrl(monetizationConfigCache.portalUrl, true);
        const btns = [];
        let hasUpgradeOffer = false;
        if (authSession.role === 'member' && indepHref) {
          hasUpgradeOffer = true;
          btns.push(`<a href="${escapeHTML(indepHref)}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="flex:1; text-decoration:none; ">Indépendant · 2 sem. offertes (puis 2,99 €/mois) ↗</a>`);
        }
        if ((authSession.role === 'member' || authSession.role === 'independant') && coachHref) {
          hasUpgradeOffer = true;
          btns.push(`<a href="${escapeHTML(coachHref)}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="flex:1; text-decoration:none; ">Coach · 2 sem. offertes (puis 9,99 €/mois) ↗</a>`);
        }
        if ((authSession.role === 'independant' || authSession.role === 'coach') && portalHref) {
          btns.push(`<a href="${escapeHTML(portalHref)}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="flex:1; text-decoration:none;">Gérer mon abonnement ↗</a>`);
        }
        if (btns.length > 0) {
          subBox.classList.remove('hidden');
          const trialHint = hasUpgradeOffer
            ? `<div style="font-size:11.5px; color:var(--emerald-text); font-weight:600;">2 semaines d'essai offertes · Résiliable à tout moment</div>`
            : '';
          subBox.innerHTML = `<div class="actions-row">${btns.join('')}</div>${trialHint}`;
        } else {
          subBox.classList.add('hidden');
          subBox.innerHTML = '';
        }
      }
    }
    const coachBtn = document.getElementById('settings-open-coach-btn');
    if (coachBtn) coachBtn.classList.toggle('hidden', !isCurrentUserCoach());
    adminBtn.classList.toggle('hidden', !authSession.isOwner);
    apiBtn.classList.toggle('hidden', !authSession.isOwner);
    logoutBtn.textContent = 'Déconnexion';
  }

  function renderAdminSubTabs() {
    const valid = ['overview', 'users', 'feed', 'feedback', 'tools'];
    if (!valid.includes(adminSubTab)) adminSubTab = 'overview';
    document.querySelectorAll('[data-admin-sub]').forEach((b) => {
      b.classList.toggle('active', b.dataset.adminSub === adminSubTab);
    });
    const ovEl = document.getElementById('admin-sub-overview');
    if (ovEl) ovEl.classList.toggle('hidden', adminSubTab !== 'overview');
    document.getElementById('admin-sub-feed').classList.toggle('hidden', adminSubTab !== 'feed');
    document.getElementById('admin-sub-users').classList.toggle('hidden', adminSubTab !== 'users');
    const fbEl = document.getElementById('admin-sub-feedback');
    if (fbEl) fbEl.classList.toggle('hidden', adminSubTab !== 'feedback');
    document.getElementById('admin-sub-tools').classList.toggle('hidden', adminSubTab !== 'tools');

    const metaMap = {
      overview: ['Vue d\'ensemble', 'Statistiques globales, dernières connexions, retours et activité en direct'],
      users: ['Utilisateurs', 'Tableau complet avec dernière heure de connexion, tri, filtres et gestion des comptes'],
      feed: ['Alertes & Activité', 'Nouveaux comptes créés, notifications et journal détaillé des actions'],
      feedback: ['Retours développeurs', 'Bugs, idées d\'amélioration et demandes de machines envoyés par les membres'],
      tools: ['Créer / Outils', 'Création manuelle, anti-bots, codes d\'invitation et liens Stripe']
    };
    const [title, sub] = metaMap[adminSubTab] || metaMap.overview;
    const tEl = document.getElementById('admin-topbar-title');
    const sEl = document.getElementById('admin-topbar-sub');
    if (tEl) tEl.textContent = title;
    if (sEl) sEl.textContent = sub;
  }

  let privacySyncDoneOnce = false;
  async function syncPublicPrivacyDirectories(usersList) {
    if (!authSession || !authSession.isOwner || !Array.isArray(usersList)) return;
    const coachesMap = {};
    const coachLookupMap = {};
    const now = Date.now();
    usersList.forEach((u) => {
      if (!u || !u.uid) return;
      const isActive = u.active !== false;
      const isC = Boolean(u.role === 'coach' || u.isCoach === true);
      const pubHandle = getPublicHandle(u.login || u.email);
      const pubName = getPublicDisplayName({ displayName: u.displayName, login: pubHandle }, 'Membre');
      if (isActive && isC) {
        coachesMap[u.uid] = {
          uid: u.uid,
          displayName: pubName,
          login: pubHandle,
          role: u.role === 'owner' ? 'owner' : 'coach',
          isCoach: true,
          active: true,
          updatedAt: now
        };
        getCoachLookupKeys(pubName, pubHandle).forEach((k) => {
          coachLookupMap[k] = { uid: u.uid, displayName: pubName, login: pubHandle, updatedAt: now };
        });
      }
    });
    rtdbFetch('/public_coaches.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coachesMap)
    }).catch(() => {});
    rtdbFetch('/coach_lookup.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coachLookupMap)
    }).catch(() => {});

    if (privacySyncDoneOnce) return;
    privacySyncDoneOnce = true;

    // Nettoyer les éventuels anciens e-mails enregistrés dans /public_users et /usernames
    try {
      const [puRes, unRes] = await Promise.all([
        rtdbFetch('/public_users.json', { cache: 'no-store' }),
        rtdbFetch('/usernames.json', { cache: 'no-store' })
      ]);
      if (puRes.ok) {
        const puObj = (await puRes.json()) || {};
        await Promise.all(Object.keys(puObj).map((uid) => {
          const p = puObj[uid];
          if (p && typeof p.login === 'string' && p.login.includes('@')) {
            return rtdbFetch(`/public_users/${encodeURIComponent(uid)}.json`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                login: getPublicHandle(p.login),
                displayName: getPublicDisplayName(p, 'Membre'),
                updatedAt: now
              })
            }).catch(() => {});
          }
          return Promise.resolve();
        }));
      }
      if (unRes.ok) {
        const unObj = (await unRes.json()) || {};
        await Promise.all(Object.keys(unObj).map((k) => {
          const entry = unObj[k];
          if (k.includes('_at_') || (entry && typeof entry.login === 'string' && entry.login.includes('@'))) {
            return rtdbFetch(`/usernames/${encodeURIComponent(k)}.json`, { method: 'DELETE' }).catch(() => {});
          }
          return Promise.resolve();
        }));
      }
    } catch (e) {}
  }

  async function loadAdminDashboard() {
    if (!authSession || !authSession.isOwner) return;
    renderAdminSubTabs();

    if (adminUsersCache.length === 0) {
      const tbodyEl = document.getElementById('admin-users-tbody');
      const cardsEl = document.getElementById('admin-users-cards');
      if (tbodyEl) tbodyEl.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Chargement des comptes...</td></tr>`;
      if (cardsEl) cardsEl.innerHTML = `<div style="font-size:13px; color:var(--text-muted); padding:14px; text-align:center;">Chargement...</div>`;
    }

    try {
      const [usersRes, notifsRes, actRes, cfgRes, signupCfgRes, invitesRes, monetRes, presenceRes, feedbackRes] = await Promise.all([
        rtdbFetch('/allowed_users.json', { cache: 'no-store' }),
        rtdbFetch('/admin_notifications.json', { cache: 'no-store' }),
        rtdbFetch('/activity_log.json', { cache: 'no-store' }),
        rtdbFetch('/notify_config.json', { cache: 'no-store' }),
        rtdbFetch('/app_config/signup.json', { cache: 'no-store' }).catch(() => ({ ok: false })),
        rtdbFetch('/invite_codes.json', { cache: 'no-store' }).catch(() => ({ ok: false })),
        rtdbFetch('/app_config/monetization.json', { cache: 'no-store' }).catch(() => ({ ok: false })),
        rtdbFetch('/user_presence.json', { cache: 'no-store' }).catch(() => ({ ok: false, status: 0 })),
        rtdbFetch('/dev_feedback.json', { cache: 'no-store' }).catch(() => ({ ok: false, status: 0 }))
      ]);

      if (!usersRes.ok) throw new Error('HTTP ' + usersRes.status);

      const usersObj = (await usersRes.json()) || {};
      const list = Object.values(usersObj).filter((u) => u && u.uid);
      await Promise.all(list.map(async (u) => {
        try {
          const mr = await rtdbFetch(`/users/${encodeURIComponent(u.uid)}/meta.json`, { cache: 'no-store' });
          if (mr.ok) {
            const m = await mr.json();
            if (m && typeof m === 'object') {
              u.sessionsCount = Number(m.sessionsCount) || 0;
              u.templatesCount = Number(m.templatesCount) || 0;
              u.lastSessionDate = m.lastSessionDate || '';
              u.lastSessionLabel = m.lastSessionLabel || '';
              u.lastSyncAt = Number(m.lastSyncAt) || 0;
            }
          }
        } catch (e) {}
      }));
      list.sort((a, b) => (a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : (b.createdAt || 0) - (a.createdAt || 0)));
      adminUsersCache = list;

      // Synchroniser /public_coaches et nettoyer toute adresse e-mail héritée de /public_users & /usernames
      syncPublicPrivacyDirectories(list);

      if (notifsRes.ok) {
        const notifsObj = (await notifsRes.json()) || {};
        adminNotifsCache = Object.values(notifsObj).filter((n) => n && n.id)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        knownUnreadNotifIds = new Set(adminNotifsCache.filter((n) => n.read !== true).map((n) => n.id));
      }

      // Dès l'ouverture du menu Modérateur, marquer automatiquement les nouveaux arrivants comme vus
      const unreadOnOpen = adminNotifsCache.filter((n) => n.read !== true);
      const unseenUsersOnOpen = adminUsersCache.filter((u) => u.seenByOwner === false);
      if (unreadOnOpen.length > 0 || unseenUsersOnOpen.length > 0) {
        autoMarkNewcomersSeen(unreadOnOpen, unseenUsersOnOpen);
      }

      if (actRes.ok) {
        const actObj = (await actRes.json()) || {};
        adminActivityCache = Object.values(actObj).filter((a) => a && a.id)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          .slice(0, 80);
      }

      if (presenceRes && presenceRes.ok) {
        const pObj = await presenceRes.json();
        adminPresenceCache = (pObj && typeof pObj === 'object') ? pObj : {};
        adminPresenceStatus = 'ok';
      } else if (presenceRes && (presenceRes.status === 401 || presenceRes.status === 403)) {
        adminPresenceStatus = 'rules_missing';
      }
      const pWarn = document.getElementById('admin-presence-warn');
      if (pWarn) pWarn.classList.toggle('hidden', adminPresenceStatus !== 'rules_missing');

      if (feedbackRes && feedbackRes.ok) {
        const fbObj = (await feedbackRes.json()) || {};
        adminFeedbackCache = Object.values(fbObj).filter((f) => f && f.id)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        knownUnreadFeedbackIds = new Set(
          adminFeedbackCache.filter((f) => (f.status || 'new') === 'new').map((f) => f.id)
        );
        adminFeedbackStatus = 'ok';
      } else if (feedbackRes && (feedbackRes.status === 401 || feedbackRes.status === 403)) {
        adminFeedbackStatus = 'rules_missing';
      }
      const fbWarn = document.getElementById('admin-feedback-warn');
      if (fbWarn) fbWarn.classList.toggle('hidden', adminFeedbackStatus !== 'rules_missing');

      enrichUsersWithPresence(adminUsersCache);
      adminLastRefreshAt = Date.now();
      const lrTxt = document.getElementById('admin-last-refresh-txt');
      if (lrTxt) lrTxt.textContent = `Actualisé à ${new Date(adminLastRefreshAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;

      if (cfgRes.ok) {
        const cfg = (await cfgRes.json()) || {};
        notifyConfigCache = {
          ntfyTopic: cfg.ntfyTopic || '',
          notifyWorkouts: Boolean(cfg.notifyWorkouts)
        };
        document.getElementById('admin-ntfy-topic').value = notifyConfigCache.ntfyTopic;
        document.getElementById('admin-ntfy-workouts').checked = notifyConfigCache.notifyWorkouts;
      }

      if (signupCfgRes && signupCfgRes.ok) {
        const scfg = (await signupCfgRes.json()) || {};
        signupPolicyCache = {
          open: scfg.open !== false,
          requireInviteCode: Boolean(scfg.requireInviteCode)
        };
      }
      if (invitesRes && invitesRes.ok) {
        const invObj = (await invitesRes.json()) || {};
        adminInviteCodesCache = (invObj && typeof invObj === 'object') ? invObj : {};
      }

      renderAdminNotifsList();
      renderAdminFeedbackList();
      renderAdminActivityFilter();
      renderAdminActivityList();
      renderAdminUsersList();
      renderAdminOverview();
      if (monetRes && monetRes.ok) {
        const mcfg = (await monetRes.json()) || {};
        monetizationConfigCache = mergeMonetizationConfig(mcfg);
      }
      renderAdminSignupSecurity();
      renderAdminStripeConfig();
      updateOwnerNotifIndicators();
      renderHomeTab();
    } catch (e) {
      const cardsEl = document.getElementById('admin-users-cards');
      if (cardsEl) cardsEl.innerHTML = `<div class="auth-error">Impossible de charger les données propriétaire. Vérifie que les nouvelles règles Realtime Database sont publiées dans Firebase.</div>`;
      const ovEl = document.getElementById('admin-kpi-grid');
      if (ovEl) ovEl.innerHTML = `<div class="auth-error" style="grid-column:1 / -1;">Impossible de charger les données modérateur. Vérifie les règles Realtime Database dans Firebase.</div>`;
    }
  }

  function renderAdminNotifsList() {
    const listEl = document.getElementById('admin-notifs-list');
    if (!adminNotifsCache || adminNotifsCache.length === 0) {
      listEl.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:12px;">Aucune notification d'inscription pour le moment.</div>`;
      return;
    }

    listEl.innerHTML = '';
    adminNotifsCache.slice(0, 25).forEach((n) => {
      const isNewVisit = (n.read !== true) || sessionFreshlySeenNotifIds.has(n.id);
      const row = document.createElement('div');
      row.className = `notif-item ${isNewVisit ? 'unread' : ''}`;
      row.innerHTML = `
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:13.5px; color:var(--text-strong);">${escapeHTML(n.displayName || n.login)}</strong>
            ${isNewVisit ? '<span class="badge badge-new">NOUVEAU</span>' : ''}
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
            Identifiant : ${escapeHTML(n.login || formatDisplayIdentifier(n.email))} · Inscrit le ${formatDateTimeFR(n.createdAt)}
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-secondary" data-notif-inspect="${escapeHTML(n.uid)}" style="padding:6px 10px; font-size:12px; color:var(--emerald-text); border-color:var(--emerald-border);">Voir ses données</button>
        </div>
      `;
      listEl.appendChild(row);
    });
  }

  function renderAdminActivityFilter() {
    const sel = document.getElementById('admin-activity-filter');
    const prev = adminActivityFilter;
    sel.innerHTML = '<option value="ALL">Tous les comptes</option>';
    adminUsersCache.forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u.uid;
      opt.textContent = u.displayName || u.login || formatDisplayIdentifier(u.email);
      sel.appendChild(opt);
    });
    sel.value = (prev === 'ALL' || adminUsersCache.some((u) => u.uid === prev)) ? prev : 'ALL';
    adminActivityFilter = sel.value;
  }

  function renderAdminFeedbackList() {
    const listEl = document.getElementById('admin-feedback-list');
    const countEl = document.getElementById('admin-feedback-count');
    const newBadgeEl = document.getElementById('admin-feedback-new-badge');
    const pillsEl = document.getElementById('admin-feedback-status-pills');
    if (!listEl) return;

    const all = adminFeedbackCache || [];
    const counts = {
      ALL: all.length,
      new: all.filter((f) => (f.status || 'new') === 'new').length,
      in_progress: all.filter((f) => f.status === 'in_progress').length,
      done: all.filter((f) => f.status === 'done').length
    };

    if (newBadgeEl) {
      newBadgeEl.textContent = counts.new === 1 ? '1 non traité' : `${counts.new} non traités`;
      newBadgeEl.classList.toggle('hidden', counts.new === 0);
    }

    if (pillsEl) {
      const pillDefs = [
        ['ALL', 'Tous'],
        ['new', 'Nouveaux'],
        ['in_progress', 'En cours'],
        ['done', 'Traités']
      ];
      pillsEl.innerHTML = pillDefs.map(([val, lbl]) => `
        <button type="button" class="mod-rank-pill ${adminFeedbackStatusFilter === val ? 'active' : ''}" data-fb-status-val="${val}">
          <span>${lbl}</span>
          <span class="mod-rank-pill-count">${counts[val]}</span>
        </button>
      `).join('');
    }

    const usersByUid = new Map((adminUsersCache || []).map((u) => [u.uid, u]));
    const hasSearch = Boolean(normalizeSearchText(adminFeedbackSearchQuery));

    const filtered = all.filter((f) => {
      const st = f.status || 'new';
      if (adminFeedbackStatusFilter !== 'ALL' && st !== adminFeedbackStatusFilter) return false;
      if (adminFeedbackCatFilter !== 'ALL' && (f.category || 'other') !== adminFeedbackCatFilter) return false;
      const uObj = usersByUid.get(f.uid) || { role: f.role || 'member', isCoach: Boolean(f.isCoach) };
      if (adminFeedbackRankFilter !== 'ALL' && !matchesAdminRankFilter(uObj, adminFeedbackRankFilter)) return false;
      if (!hasSearch) return true;
      return matchesSearchQuery(adminFeedbackSearchQuery, [
        f.displayName,
        f.login,
        f.subject,
        f.message,
        f.category,
        f.device,
        uObj && uObj.displayName,
        uObj && uObj.login,
        uObj && uObj.email
      ]);
    });

    const hasFilter = hasSearch || adminFeedbackStatusFilter !== 'ALL' || adminFeedbackCatFilter !== 'ALL' || adminFeedbackRankFilter !== 'ALL';
    if (countEl) {
      countEl.textContent = hasFilter ? `${filtered.length} / ${all.length}` : String(all.length);
    }

    if (filtered.length === 0) {
      const emptyMsg = all.length === 0
        ? 'Aucun retour utilisateur reçu pour le moment.'
        : 'Aucun retour ne correspond à ces filtres.';
      listEl.innerHTML = `<div style="grid-column:1 / -1; text-align:center; padding:26px; font-size:13px; color:var(--text-dim);">${emptyMsg}</div>`;
      return;
    }

    const catMeta = {
      bug: { label: 'Bug', cls: 'badge-rose' },
      idea: { label: 'Idée', cls: 'badge-blue' },
      machine: { label: 'Machine', cls: 'badge-amber' },
      other: { label: 'Autre', cls: 'badge-purple' }
    };
    const stMeta = {
      new: { label: 'Nouveau', cls: 'badge-new', cardCls: 'is-new' },
      in_progress: { label: 'En cours', cls: 'badge-amber', cardCls: 'is-progress' },
      done: { label: 'Traité', cls: 'badge-emerald', cardCls: 'is-done' }
    };

    listEl.innerHTML = '';
    filtered.forEach((f) => {
      const st = f.status || 'new';
      const sm = stMeta[st] || stMeta.new;
      const cm = catMeta[f.category] || catMeta.other;
      const uObj = usersByUid.get(f.uid);
      const authorName = (uObj && uObj.displayName) || f.displayName || f.login || 'Membre';
      const authorLogin = (uObj && (uObj.login || formatDisplayIdentifier(uObj.email))) || f.login || '';
      const effRole = (uObj && uObj.role) || f.role || 'member';
      const roleCls = effRole === 'owner' ? 'badge-purple' : (effRole === 'coach' ? 'badge-amber' : (effRole === 'independant' ? 'badge-blue' : 'badge-neutral'));
      const roleLbl = effRole === 'owner' ? 'Propriétaire' : (effRole === 'coach' ? 'Coach' : (effRole === 'independant' ? 'Indépendant' : 'Membre'));
      const isSelf = authSession && f.uid === authSession.uid;

      const card = document.createElement('div');
      card.className = `mod-feedback-card ${sm.cardCls}`;
      card.innerHTML = `
        <div class="mod-feedback-head">
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${cm.cls}">${cm.label}</span>
            <span class="badge ${sm.cls}">${sm.label}</span>
            <span class="badge ${roleCls}">${roleLbl}</span>
          </div>
          <span class="tabular" style="font-size:12px; color:var(--text-muted);">${escapeHTML(formatDateTimeFullFR(f.createdAt))}</span>
        </div>

        ${f.subject ? `<div class="mod-feedback-subject">${escapeHTML(f.subject)}</div>` : ''}
        <div class="mod-feedback-msg">${escapeHTML(f.message || '')}</div>

        <div class="mod-feedback-meta">
          <span><strong>${escapeHTML(authorName)}</strong>${authorLogin ? ` (@${escapeHTML(authorLogin)})` : ''}</span>
          ${f.device ? `<span class="tabular" style="font-size:11px; color:var(--text-dim);">${escapeHTML(f.device)}</span>` : ''}
        </div>

        <div class="mod-feedback-actions">
          ${st !== 'in_progress' ? `<button type="button" class="btn-secondary" data-fbact="set-progress" data-fbid="${escapeHTML(f.id)}" style="color:var(--amber-text-soft); border-color:var(--amber-border);">En cours</button>` : ''}
          ${st !== 'done' ? `<button type="button" class="btn-secondary" data-fbact="set-done" data-fbid="${escapeHTML(f.id)}" style="color:var(--emerald-text); border-color:var(--emerald-border);">✓ Marquer traité</button>` : `<button type="button" class="btn-secondary" data-fbact="set-new" data-fbid="${escapeHTML(f.id)}">Rouvrir</button>`}
          ${!isSelf && f.uid ? `<button type="button" class="btn-secondary" data-fbact="reply" data-fbid="${escapeHTML(f.id)}" style="color:var(--blue-text); border-color:var(--blue-border);">Répondre</button>` : ''}
          ${f.uid ? `<button type="button" class="btn-secondary" data-fbact="inspect" data-fbid="${escapeHTML(f.id)}">Données</button>` : ''}
          <button type="button" class="btn-danger" data-fbact="delete" data-fbid="${escapeHTML(f.id)}">Suppr.</button>
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  function renderAdminOverview() {
    const kpiEl = document.getElementById('admin-kpi-grid');
    const recentUsersEl = document.getElementById('admin-overview-recent-users');
    const recentActEl = document.getElementById('admin-overview-recent-activity');
    if (!kpiEl || !recentUsersEl || !recentActEl) return;

    const nowMs = Date.now();
    const users = adminUsersCache || [];
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.active !== false).length;
    const suspendedUsers = totalUsers - activeUsers;
    const coachesCount = users.filter((u) => u.role === 'coach' || u.isCoach === true).length;
    const indepCount = users.filter((u) => u.role === 'independant').length;
    const totalSessions = users.reduce((sum, u) => sum + (Number(u.sessionsCount) || 0), 0);
    const unreadNotifs = (adminNotifsCache || []).filter((n) => n.read !== true).length;
    const totalFeedbacks = (adminFeedbackCache || []).length;
    const newFeedbacks = (adminFeedbackCache || []).filter((f) => (f.status || 'new') === 'new').length;

    let onlineCount = 0;
    let todayCount = 0;
    users.forEach((u) => {
      const info = formatLastSeenInfo(u.lastSeenAt, nowMs);
      if (info.isOnline) onlineCount += 1;
      if (info.isToday) todayCount += 1;
    });

    kpiEl.innerHTML = `
      <div class="mod-kpi-card">
        <span class="mod-kpi-label">Comptes totaux</span>
        <strong class="mod-kpi-val">${totalUsers}</strong>
        <span class="mod-kpi-sub">${activeUsers} actif${activeUsers > 1 ? 's' : ''}${suspendedUsers > 0 ? ` · ${suspendedUsers} suspendu${suspendedUsers > 1 ? 's' : ''}` : ''}</span>
      </div>
      <div class="mod-kpi-card emerald">
        <span class="mod-kpi-label">En ligne (&lt; 5 min)</span>
        <strong class="mod-kpi-val" style="color:var(--emerald-text);">${onlineCount}</strong>
        <span class="mod-kpi-sub">${adminPresenceStatus === 'ok' ? 'Suivi présence actif' : 'Basé sur activité'}</span>
      </div>
      <div class="mod-kpi-card blue">
        <span class="mod-kpi-label">Actifs aujourd'hui</span>
        <strong class="mod-kpi-val" style="color:var(--blue-text);">${todayCount}</strong>
        <span class="mod-kpi-sub">Vus depuis 00:00</span>
      </div>
      <div class="mod-kpi-card amber">
        <span class="mod-kpi-label">Coachs &amp; Indép.</span>
        <strong class="mod-kpi-val" style="color:var(--amber-text);">${coachesCount + indepCount}</strong>
        <span class="mod-kpi-sub">${coachesCount} coach${coachesCount > 1 ? 's' : ''} · ${indepCount} indép.</span>
      </div>
      <div class="mod-kpi-card purple">
        <span class="mod-kpi-label">Séances totales</span>
        <strong class="mod-kpi-val" style="color:var(--purple-text);">${totalSessions}</strong>
        <span class="mod-kpi-sub">Tous comptes confondus</span>
      </div>
      <div class="mod-kpi-card clickable ${newFeedbacks > 0 ? 'rose' : ''}" data-admin-jump="feedback" title="Ouvrir les retours développeurs">
        <span class="mod-kpi-label">Retours dév.</span>
        <strong class="mod-kpi-val" style="${newFeedbacks > 0 ? 'color:var(--rose-text);' : ''}">${newFeedbacks}</strong>
        <span class="mod-kpi-sub">${totalFeedbacks} reçu${totalFeedbacks > 1 ? 's' : ''}${unreadNotifs > 0 ? ` · ${unreadNotifs} nouv. compte${unreadNotifs > 1 ? 's' : ''}` : ''}</span>
      </div>
    `;

    // Pilules de filtre par rang dans Vue d'ensemble
    const ovRankPillsEl = document.getElementById('admin-overview-rank-pills');
    if (ovRankPillsEl) {
      ovRankPillsEl.innerHTML = buildAdminRankPillsHtml(users, adminOverviewRankFilter, true);
    }

    // 10 membres vus le plus récemment (filtrés par rang)
    const sortedBySeen = users
      .filter((u) => matchesAdminRankFilter(u, adminOverviewRankFilter))
      .sort((a, b) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0));
    if (sortedBySeen.length === 0) {
      recentUsersEl.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:16px;">Aucun compte pour ce rang.</div>`;
    } else {
      recentUsersEl.innerHTML = '';
      sortedBySeen.slice(0, 10).forEach((u) => {
        const isSelf = authSession && u.uid === authSession.uid;
        const isOwnerRow = u.role === 'owner';
        const loginDisp = u.login || formatDisplayIdentifier(u.email);
        const seen = formatLastSeenInfo(u.lastSeenAt, nowMs);
        const roleBadgeCls = isOwnerRow ? 'badge-purple' : (u.role === 'coach' ? 'badge-amber' : (u.role === 'independant' ? 'badge-blue' : 'badge-neutral'));
        const roleLbl = isOwnerRow ? 'Propriétaire' : (u.role === 'coach' ? 'Coach' : (u.role === 'independant' ? 'Indépendant' : 'Membre'));
        const hoverTitle = `${u.lastSeenSource ? `Source : ${u.lastSeenSource}` : ''}${u.lastLoginAt ? ` · Dernière connexion formelle : ${formatDateTimeFullFR(u.lastLoginAt, true)}` : ''}`;

        const row = document.createElement('div');
        row.className = 'mod-overview-user-row';
        row.innerHTML = `
          <div style="min-width:0; flex:1;">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <strong style="font-size:13.5px; color:var(--text-strong);">${escapeHTML(u.displayName || loginDisp)}${isSelf ? ' (toi)' : ''}</strong>
              <span class="badge ${roleBadgeCls}" style="font-size:10.5px;">${roleLbl}</span>
            </div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${escapeHTML(loginDisp)} · ${u.sessionsCount || 0} séance${(u.sessionsCount || 0) > 1 ? 's' : ''}</div>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="mod-presence-cell" style="min-width:132px; text-align:right; align-items:flex-end;" title="${escapeHTML(hoverTitle)}">
              <span class="mod-presence-top" style="font-size:12.5px;">
                <span class="mod-presence-dot ${seen.dotCls}"></span>
                <span>${escapeHTML(seen.label)}</span>
              </span>
              <span class="mod-presence-exact">${escapeHTML(seen.exact)}</span>
            </div>
            <button type="button" class="btn-secondary" data-aact="manage" data-auid="${escapeHTML(u.uid)}" style="padding:6px 10px; font-size:12px; color:var(--emerald-text); border-color:var(--emerald-border);">Données</button>
          </div>
        `;
        recentUsersEl.appendChild(row);
      });
    }

    // 10 dernières activités
    const iconMap = { signup: '+', session: '✓', template: '★', login: '→', coach: '◆', feedback: '!' };
    if (!adminActivityCache || adminActivityCache.length === 0) {
      recentActEl.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:16px;">Aucune activité enregistrée.</div>`;
    } else {
      recentActEl.innerHTML = '';
      adminActivityCache.slice(0, 10).forEach((a) => {
        const row = document.createElement('div');
        row.className = 'activity-item';
        row.innerHTML = `
          <div style="display:flex; align-items:flex-start; gap:10px; min-width:0;">
            <div class="activity-icon ${escapeHTML(a.type || 'login')}">${iconMap[a.type] || '•'}</div>
            <div style="min-width:0;">
              <div style="font-size:13px; font-weight:700; color:var(--text-strong);">
                ${escapeHTML(a.displayName || a.login)} <span style="font-weight:500; color:var(--text-muted);">· ${formatDateTimeFullFR(a.createdAt)}</span>
              </div>
              <div style="font-size:12.5px; color:var(--text-main); margin-top:2px; line-height:1.35;">${escapeHTML(a.detail || '')}</div>
            </div>
          </div>
          <button type="button" class="btn-secondary" data-aact="manage" data-auid="${escapeHTML(a.uid)}" style="padding:5px 9px; font-size:11.5px; flex-shrink:0;">Ouvrir</button>
        `;
        recentActEl.appendChild(row);
      });
    }
  }

  function renderAdminActivityList() {
    const listEl = document.getElementById('admin-activity-list');
    if (!listEl) return;
    const usersByUid = new Map(adminUsersCache.map((u) => [u.uid, u]));
    const hasSearch = Boolean(normalizeSearchText(adminActivitySearchQuery));
    const filtered = adminActivityCache.filter((a) => {
      if (adminActivityFilter !== 'ALL' && a.uid !== adminActivityFilter) return false;
      if (adminActivityTypeFilter !== 'ALL' && (a.type || 'login') !== adminActivityTypeFilter) return false;
      const u = usersByUid.get(a.uid);
      if (adminActivityRankFilter !== 'ALL' && !matchesAdminRankFilter(u, adminActivityRankFilter)) return false;
      if (!hasSearch) return true;
      return matchesSearchQuery(adminActivitySearchQuery, [
        a.displayName,
        a.login,
        a.uid,
        a.detail,
        u && u.displayName,
        u && u.login,
        u && u.email,
        u && formatDisplayIdentifier(u.email)
      ]);
    });

    if (filtered.length === 0) {
      const msg = hasSearch
        ? `Aucune activité trouvée pour « ${escapeHTML(adminActivitySearchQuery.trim())} ».`
        : 'Aucune activité enregistrée pour cette sélection.';
      listEl.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:16px;">${msg}</div>`;
      return;
    }

    const iconMap = { signup: '+', session: '✓', template: '★', login: '→', coach: '◆', feedback: '!' };
    listEl.innerHTML = '';
    filtered.slice(0, hasSearch ? 80 : 60).forEach((a) => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:10px; min-width:0;">
          <div class="activity-icon ${escapeHTML(a.type || 'login')}">${iconMap[a.type] || '•'}</div>
          <div style="min-width:0;">
            <div style="font-size:13.5px; font-weight:700; color:var(--text-strong);">
              ${escapeHTML(a.displayName || a.login)} <span style="font-weight:500; color:var(--text-muted);">· ${formatDateTimeFullFR(a.createdAt)}</span>
            </div>
            <div style="font-size:12.5px; color:var(--text-main); margin-top:2px; line-height:1.4;">${escapeHTML(a.detail || '')}</div>
          </div>
        </div>
        <button type="button" class="btn-secondary" data-act-inspect="${escapeHTML(a.uid)}" style="padding:6px 10px; font-size:12px; flex-shrink:0;">Ouvrir</button>
      `;
      listEl.appendChild(item);
    });
  }

  function renderAdminUsersList() {
    const countEl = document.getElementById('admin-users-count');
    const tbodyEl = document.getElementById('admin-users-tbody');
    const cardsEl = document.getElementById('admin-users-cards');
    const sbUsersPill = document.getElementById('admin-sidebar-users-pill');
    const total = adminUsersCache ? adminUsersCache.length : 0;
    if (sbUsersPill) sbUsersPill.textContent = String(total);
    if (!tbodyEl || !cardsEl) return;

    // Mettre à jour les flèches de tri sur les en-têtes du tableau
    document.querySelectorAll('[data-sort-ind]').forEach((el) => {
      const col = el.dataset.sortInd;
      if (adminUsersSort === `${col}_desc`) el.textContent = '↓';
      else if (adminUsersSort === `${col}_asc`) el.textContent = '↑';
      else el.textContent = '';
    });
    const sortSel = document.getElementById('admin-users-sort');
    if (sortSel && sortSel.value !== adminUsersSort) sortSel.value = adminUsersSort;

    if (!adminUsersCache || total === 0) {
      if (countEl) countEl.textContent = '0';
      tbodyEl.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-dim);">Aucun compte listé.</td></tr>`;
      cardsEl.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:14px;">Aucun compte listé.</div>`;
      return;
    }

    // Mettre à jour la barre de pilules par rang avec les compteurs en direct
    const rankPillsEl = document.getElementById('admin-users-rank-pills');
    if (rankPillsEl) {
      rankPillsEl.innerHTML = buildAdminRankPillsHtml(adminUsersCache, adminUsersRoleFilter, false);
    }
    const statusSel = document.getElementById('admin-users-status-filter');
    if (statusSel && statusSel.value !== adminUsersStatusFilter) statusSel.value = adminUsersStatusFilter;

    const nowMs = Date.now();
    const hasSearch = Boolean(normalizeSearchText(adminUsersSearchQuery));
    const filteredUsers = adminUsersCache.filter((u) => {
      if (!matchesAdminRankFilter(u, adminUsersRoleFilter)) return false;

      const seen = formatLastSeenInfo(u.lastSeenAt, nowMs);
      if (adminUsersStatusFilter === 'active' && u.active === false) return false;
      if (adminUsersStatusFilter === 'online' && !seen.isOnline) return false;
      if (adminUsersStatusFilter === 'today' && !seen.isToday) return false;
      if (adminUsersStatusFilter === 'suspended' && u.active !== false) return false;

      if (!hasSearch) return true;
      const roleLabel = u.role === 'owner'
        ? 'proprietaire owner moderateur'
        : (u.role === 'coach' ? 'coach' : (u.role === 'independant' ? 'independant indep' : 'membre'));
      return matchesSearchQuery(adminUsersSearchQuery, [
        u.displayName,
        u.login,
        u.email,
        formatDisplayIdentifier(u.email),
        u.uid,
        roleLabel,
        u.isCoach ? 'coach' : ''
      ]);
    });

    filteredUsers.sort((a, b) => {
      if (adminUsersSort === 'role_desc') {
        const diff = getAdminRankWeight(b) - getAdminRankWeight(a);
        return diff !== 0 ? diff : ((b.lastSeenAt || 0) - (a.lastSeenAt || 0));
      }
      if (adminUsersSort === 'role_asc') {
        const diff = getAdminRankWeight(a) - getAdminRankWeight(b);
        return diff !== 0 ? diff : ((b.lastSeenAt || 0) - (a.lastSeenAt || 0));
      }
      if (adminUsersSort === 'lastSeen_desc') return (b.lastSeenAt || 0) - (a.lastSeenAt || 0);
      if (adminUsersSort === 'lastSeen_asc') return (a.lastSeenAt || 0) - (b.lastSeenAt || 0);
      if (adminUsersSort === 'created_desc') return (b.createdAt || 0) - (a.createdAt || 0);
      if (adminUsersSort === 'created_asc') return (a.createdAt || 0) - (b.createdAt || 0);
      if (adminUsersSort === 'sessions_desc') return (b.sessionsCount || 0) - (a.sessionsCount || 0);
      if (adminUsersSort === 'sessions_asc') return (a.sessionsCount || 0) - (b.sessionsCount || 0);
      const na = String(a.displayName || a.login || '').toLowerCase();
      const nb = String(b.displayName || b.login || '').toLowerCase();
      if (adminUsersSort === 'name_desc') return nb.localeCompare(na, 'fr');
      return na.localeCompare(nb, 'fr');
    });

    const hasFilter = hasSearch || adminUsersRoleFilter !== 'ALL' || adminUsersStatusFilter !== 'ALL';
    if (countEl) {
      countEl.textContent = hasFilter ? `${filteredUsers.length} / ${total}` : String(total);
    }

    if (filteredUsers.length === 0) {
      const emptyMsg = hasSearch
        ? `Aucun compte trouvé pour « ${escapeHTML(adminUsersSearchQuery.trim())} ».`
        : 'Aucun compte ne correspond à ce filtre.';
      tbodyEl.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:26px; color:var(--text-dim);">${emptyMsg}</td></tr>`;
      cardsEl.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:16px;">${emptyMsg}</div>`;
      return;
    }

    tbodyEl.innerHTML = '';
    cardsEl.innerHTML = '';

    filteredUsers.forEach((u) => {
      const isSelf = authSession && u.uid === authSession.uid;
      const isOwnerRow = u.role === 'owner';
      const isActive = u.active !== false;
      const isNew = (u.seenByOwner === false) || sessionFreshlySeenUserUids.has(u.uid);
      const loginDisp = u.login || formatDisplayIdentifier(u.email);
      const seen = formatLastSeenInfo(u.lastSeenAt, nowMs);
      const createdFull = formatDateTimeFullFR(u.createdAt);
      const lastSessStr = u.lastSessionDate
        ? `${u.lastSessionLabel || 'Séance'} (${formatDateFR(u.lastSessionDate)})`
        : 'Aucune séance';
      const canResetPw = isRealEmail(u.email);
      const isCoachRow = Boolean(u.role === 'coach' || u.isCoach === true);
      const rowQuota = normalizeCoachQuota(u.maxProgressStudents);
      const quotaOptsHtml = isCoachRow
        ? COACH_QUOTA_OPTIONS.map((q) => `<option value="${q}" ${q === rowQuota ? 'selected' : ''}>Quota : ${q}${q === DEFAULT_COACH_MAX_PROGRESS_STUDENTS ? ' (déf.)' : ''}</option>`).join('')
        : '';

      const roleBadgeCls = isOwnerRow ? 'badge-purple' : (u.role === 'coach' ? 'badge-amber' : (u.role === 'independant' ? 'badge-blue' : 'badge-neutral'));
      const roleLbl = isOwnerRow ? 'Propriétaire' : (u.role === 'coach' ? 'Coach' : (u.role === 'independant' ? 'Indépendant' : 'Membre'));
      const presenceTooltip = [
        u.lastSeenAt ? `Exact : ${formatDateTimeFullFR(u.lastSeenAt, true)}` : '',
        u.lastSeenSource ? `Source : ${u.lastSeenSource}` : '',
        u.lastLoginAt ? `Dernière connexion formelle : ${formatDateTimeFullFR(u.lastLoginAt, true)}` : '',
        u.lastSeenTab ? `Onglet : ${u.lastSeenTab}` : ''
      ].filter(Boolean).join(' · ');

      const actionsHtml = `
        <button type="button" class="btn-secondary" data-aact="manage" data-auid="${escapeHTML(u.uid)}" style="color:var(--emerald-text); border-color:var(--emerald-border);">
          ${isSelf ? 'Mon espace' : 'Données'}
        </button>
        ${!isSelf ? `<button type="button" class="btn-secondary" data-aact="message" data-auid="${escapeHTML(u.uid)}" style="color:var(--blue-text); border-color:var(--blue-border);">Écrire</button>` : ''}
        ${canResetPw ? `<button type="button" class="btn-secondary" data-aact="reset-pw" data-auid="${escapeHTML(u.uid)}">MDP</button>` : ''}
        ${isOwnerRow ? `
          <button type="button" class="btn-secondary" data-aact="toggle-owner-coach" data-auid="${escapeHTML(u.uid)}" style="color:var(--amber-text-soft); border-color:var(--amber-border);">
            ${u.isCoach ? 'Coach : ON' : 'Activer Coach'}
          </button>
        ` : `
          <button type="button" class="btn-secondary" data-aact="toggle-independant" data-auid="${escapeHTML(u.uid)}" style="color:var(--blue-text); border-color:var(--blue-border);">
            ${u.role === 'independant' ? '− Indép.' : '+ Indép.'}
          </button>
          <button type="button" class="btn-secondary" data-aact="toggle-coach" data-auid="${escapeHTML(u.uid)}" style="color:var(--amber-text-soft); border-color:var(--amber-border);">
            ${u.role === 'coach' ? '− Coach' : '+ Coach'}
          </button>
          <button type="button" class="btn-secondary" data-aact="toggle-active" data-auid="${escapeHTML(u.uid)}">
            ${isActive ? 'Suspendre' : 'Réactiver'}
          </button>
          <button type="button" class="btn-danger" data-aact="remove" data-auid="${escapeHTML(u.uid)}">Suppr.</button>
        `}
      `;

      // 1) Ligne tableau large PC
      const tr = document.createElement('tr');
      if (isNew) tr.className = 'is-new-row';
      tr.innerHTML = `
        <td>
          <div class="mod-user-cell-name">
            <span>${escapeHTML(u.displayName || loginDisp)}${isSelf ? ' (toi)' : ''}</span>
            ${isNew ? '<span class="badge badge-new" style="font-size:10px;">NOUVEAU</span>' : ''}
          </div>
          <div class="mod-user-cell-sub" title="UID : ${escapeHTML(u.uid)}">${escapeHTML(loginDisp)}</div>
        </td>
        <td>
          <div class="mod-presence-cell" title="${escapeHTML(presenceTooltip)}">
            <span class="mod-presence-top">
              <span class="mod-presence-dot ${seen.dotCls}"></span>
              <span>${escapeHTML(seen.label)}</span>
            </span>
            <span class="mod-presence-exact">${escapeHTML(seen.exact)}</span>
            ${u.lastSeenSource ? `<span class="mod-presence-src">${escapeHTML(u.lastSeenSource)}${u.lastLoginAt && u.lastLoginAt !== u.lastSeenAt ? ` · Auth ${escapeHTML(formatDateTimeFR(u.lastLoginAt))}` : ''}</span>` : ''}
          </div>
        </td>
        <td>
          <div style="display:flex; flex-direction:column; gap:5px; align-items:flex-start;">
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              <span class="badge ${roleBadgeCls}">${roleLbl}</span>
              ${isOwnerRow && u.isCoach ? '<span class="badge badge-amber">Coach</span>' : ''}
              <span class="badge ${isActive ? 'badge-emerald' : 'badge-rose'}">${isActive ? 'Actif' : 'Suspendu'}</span>
            </div>
            ${isCoachRow ? `<select class="admin-quota-select" data-coach-quota-uid="${escapeHTML(u.uid)}" aria-label="Quota élèves Progrès">${quotaOptsHtml}</select>` : ''}
          </div>
        </td>
        <td>
          <div style="font-weight:800; color:var(--text-strong); white-space:nowrap;" class="tabular">${u.sessionsCount || 0} séance${(u.sessionsCount || 0) > 1 ? 's' : ''} · ${u.templatesCount || 0} prog.</div>
          <div class="mod-user-cell-sub" style="white-space:nowrap;">${escapeHTML(lastSessStr)}</div>
        </td>
        <td style="white-space:nowrap; font-size:12.5px; color:var(--text-muted);" class="tabular">${escapeHTML(createdFull)}</td>
        <td>
          <div class="mod-table-actions">${actionsHtml}</div>
        </td>
      `;
      tbodyEl.appendChild(tr);

      // 2) Carte compacte mobile
      const card = document.createElement('div');
      card.className = 'admin-user-card';
      card.innerHTML = `
        <div class="admin-user-head">
          <div>
            <div class="admin-user-name">${escapeHTML(u.displayName || loginDisp)}${isSelf ? ' (toi)' : ''}</div>
            <div class="admin-user-meta">${escapeHTML(loginDisp)} · Inscrit : ${escapeHTML(createdFull)}</div>
            <div class="admin-user-meta" style="color:var(--text-soft); margin-top:4px;">
              <strong>${u.sessionsCount || 0}</strong> séance(s) · Dernière : ${escapeHTML(lastSessStr)}
            </div>
          </div>
          <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
            ${isNew ? '<span class="badge badge-new">NOUVEAU</span>' : ''}
            <span class="badge ${roleBadgeCls}">${roleLbl}</span>
            ${isOwnerRow && u.isCoach ? '<span class="badge badge-amber">Coach</span>' : ''}
            <span class="badge ${isActive ? 'badge-emerald' : 'badge-rose'}">${isActive ? 'Actif' : 'Suspendu'}</span>
          </div>
        </div>
        <div class="mod-user-presence-bar" title="${escapeHTML(presenceTooltip)}">
          <span class="mod-presence-top" style="font-size:12.5px;">
            <span class="mod-presence-dot ${seen.dotCls}"></span>
            <span>Dernière connexion : ${escapeHTML(seen.label)}</span>
          </span>
          <span class="mod-presence-exact">${escapeHTML(seen.exact)}${u.lastSeenSource ? ` (${escapeHTML(u.lastSeenSource)})` : ''}</span>
        </div>
        <div class="admin-user-actions">
          ${isCoachRow ? `<select class="admin-quota-select" data-coach-quota-uid="${escapeHTML(u.uid)}" aria-label="Quota élèves Progrès">${quotaOptsHtml}</select>` : ''}
          ${actionsHtml}
        </div>
      `;
      cardsEl.appendChild(card);
    });
  }

  async function enterManagedAccount(userObj) {
    await flushPendingPush();
    if (authSession && userObj.uid === authSession.uid) {
      managedUser = null;
    } else {
      managedUser = {
        uid: userObj.uid,
        displayName: userObj.displayName || userObj.login || formatDisplayIdentifier(userObj.email),
        email: userObj.email,
        login: userObj.login || formatDisplayIdentifier(userObj.email)
      };
    }
    state = loadAllState(getActiveTargetUid());
    selectedBodyWeek = null;
    builderEditingId = null;
    builderItems = [];
    historyFilter = 'ALL';
    updateModeBanner();
    renderAll();
    switchTab('home');
    await syncFromCloud();
    showToast(managedUser ? `Consultation du compte de ${managedUser.displayName}` : 'Retour sur ton compte propriétaire');
  }

  let authMode = 'login';

  function setAuthMessage(errMsg = '', infoMsg = '') {
    const errEl = document.getElementById('auth-error');
    const infoEl = document.getElementById('auth-info');
    errEl.textContent = errMsg;
    errEl.classList.toggle('hidden', !errMsg);
    infoEl.textContent = infoMsg;
    infoEl.classList.toggle('hidden', !infoMsg);
  }

  // ---- Monétisation Stripe (Payment Links intégrés + modifiables par le Propriétaire) ----
  let monetizationConfigCache = { ...DEFAULT_STRIPE_MONETIZATION };

  function sanitizeStripeUrl(raw, allowPortal = false) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const re = allowPortal
      ? /^https:\/\/(buy|billing)\.stripe\.com\/[a-zA-Z0-9_/?=&%.-]+$/
      : /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9_/?=&%.-]+$/;
    return re.test(s) ? s : '';
  }

  function buildPersonalizedStripeUrl(baseUrl) {
    const clean = sanitizeStripeUrl(baseUrl, false);
    if (!clean) return '';
    try {
      const u = new URL(clean);
      if (authSession && authSession.uid) {
        u.searchParams.set('client_reference_id', authSession.uid);
      }
      if (authSession && authSession.email && isRealEmail(authSession.email)) {
        u.searchParams.set('prefilled_email', authSession.email);
      }
      return u.toString();
    } catch (e) {
      return clean;
    }
  }

  function mergeMonetizationConfig(cfg) {
    const safe = (cfg && typeof cfg === 'object') ? cfg : {};
    return {
      indepUrl: sanitizeStripeUrl(safe.indepUrl, false) || DEFAULT_STRIPE_MONETIZATION.indepUrl,
      coachUrl: sanitizeStripeUrl(safe.coachUrl, false) || DEFAULT_STRIPE_MONETIZATION.coachUrl,
      portalUrl: sanitizeStripeUrl(safe.portalUrl, true) || DEFAULT_STRIPE_MONETIZATION.portalUrl
    };
  }

  async function loadPublicMonetizationConfig() {
    try {
      const res = await fetch(`${FIREBASE_DB_ROOT}/app_config/monetization.json`, { cache: 'no-store' });
      if (res.ok) {
        const cfg = (await res.json()) || {};
        monetizationConfigCache = mergeMonetizationConfig(cfg);
        renderProgressUpgradeOffers();
        renderAccountSettingsBox();
      }
    } catch (e) {}
  }

  function renderAdminStripeConfig() {
    const iInp = document.getElementById('admin-stripe-indep-url');
    const cInp = document.getElementById('admin-stripe-coach-url');
    const pInp = document.getElementById('admin-stripe-portal-url');
    const badge = document.getElementById('admin-stripe-status-badge');
    if (!iInp || !cInp || !pInp || !badge) return;
    iInp.value = monetizationConfigCache.indepUrl || '';
    cInp.value = monetizationConfigCache.coachUrl || '';
    pInp.value = monetizationConfigCache.portalUrl || '';
    const activeCount = (monetizationConfigCache.indepUrl ? 1 : 0) + (monetizationConfigCache.coachUrl ? 1 : 0);
    if (activeCount === 2) {
      badge.textContent = '2 offres actives';
      badge.className = 'badge badge-emerald';
    } else if (activeCount === 1) {
      badge.textContent = '1 offre active';
      badge.className = 'badge badge-amber';
    } else {
      badge.textContent = 'Non configuré';
      badge.className = 'badge badge-neutral';
    }
  }

  function renderProgressUpgradeOffers() {
    const box = document.getElementById('progress-upgrade-offers');
    if (!box) return;
    const indepHref = buildPersonalizedStripeUrl(monetizationConfigCache.indepUrl);
    const coachHref = buildPersonalizedStripeUrl(monetizationConfigCache.coachUrl);
    if (!indepHref && !coachHref) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    box.classList.remove('hidden');
    let html = '';
    if (indepHref) {
      html += `
        <div class="pricing-card indep">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:14px; color:var(--text-strong);">Indépendant</strong>
            <span class="badge badge-emerald">2 semaines offertes</span>
          </div>
          <div class="pricing-price tabular">2,99 € <small>/ mois après essai</small></div>
          <div style="font-size:11.5px; color:var(--emerald-text); font-weight:700;">
            14 jours de test gratuits · Résiliable à tout moment
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); line-height:1.4;">
            Débloque tout l'onglet <strong>Progrès</strong> sur tes séances : courbes, volume hebdomadaire et carte corporelle.
          </div>
          <a href="${escapeHTML(indepHref)}" target="_blank" rel="noopener noreferrer" class="pricing-cta indep">
            Essayer 2 semaines offertes ↗
          </a>
        </div>
      `;
    }
    if (coachHref) {
      html += `
        <div class="pricing-card coach">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:14px; color:var(--text-strong);">Coach</strong>
            <span class="badge badge-emerald">2 semaines offertes</span>
          </div>
          <div class="pricing-price tabular">9,99 € <small>/ mois après essai</small></div>
          <div style="font-size:11.5px; color:var(--emerald-text); font-weight:700;">
            14 jours de test gratuits · Résiliable à tout moment
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); line-height:1.4;">
            Accès Progrès perso + <strong>Espace Coach</strong>, suivi illimité de tes élèves, partage de trainings et <strong>${DEFAULT_COACH_MAX_PROGRESS_STUDENTS} accès Progrès élèves inclus</strong>.
          </div>
          <a href="${escapeHTML(coachHref)}" target="_blank" rel="noopener noreferrer" class="pricing-cta coach">
            Essayer Coach 2 sem. offertes ↗
          </a>
        </div>
      `;
    }
    const selfLogin = (authSession && authSession.email) ? formatDisplayIdentifier(authSession.email) : '';
    if (selfLogin) {
      html += `
        <div style="grid-column:1 / -1; text-align:center; font-size:11.5px; color:var(--text-muted); padding-top:2px;">
          Sans engagement, résiliable à tout moment · Renseigne ton identifiant Optimus (<span class="code-inline">${escapeHTML(selfLogin)}</span>) lors de l'inscription pour une activation rapide.
        </div>
      `;
    }
    box.innerHTML = html;
  }

  // ---- Bouclier Anti-Bots & Politique d'inscription (Mission 4) ----
  let signupPolicyCache = { open: true, requireInviteCode: false };
  let adminInviteCodesCache = {};
  let signupChallengeAnswer = null;
  let signupFormOpenedAt = 0;

  function renderAuthScreen() {
    const hasKey = Boolean(getFirebaseApiKey());
    document.getElementById('auth-setup-box').classList.toggle('hidden', hasKey);
    const cfgBtn = document.getElementById('auth-config-toggle-btn');
    if (cfgBtn) cfgBtn.classList.toggle('hidden', hasKey);
    if (!hasKey) document.getElementById('setup-api-key').value = '';

    document.querySelectorAll('[data-auth-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.authMode === authMode);
    });
    document.getElementById('auth-login-form').classList.toggle('hidden', authMode !== 'login');
    document.getElementById('auth-signup-form').classList.toggle('hidden', authMode !== 'signup');
    if (authMode === 'signup') {
      signupFormOpenedAt = Date.now();
      refreshSignupChallenge();
      loadPublicSignupPolicy();
    }
  }

  function refreshSignupChallenge() {
    const useSub = Math.random() < 0.45;
    let a, b, label, ans;
    if (useSub) {
      a = Math.floor(Math.random() * 11) + 9; // 9..19
      b = Math.floor(Math.random() * 7) + 2;  // 2..8
      label = `${a} − ${b} = ?`;
      ans = a - b;
    } else {
      a = Math.floor(Math.random() * 11) + 4; // 4..14
      b = Math.floor(Math.random() * 9) + 2;  // 2..10
      label = `${a} + ${b} = ?`;
      ans = a + b;
    }
    signupChallengeAnswer = ans;
    const qEl = document.getElementById('signup-challenge-q');
    const ansEl = document.getElementById('signup-challenge-ans');
    if (qEl) qEl.textContent = label;
    if (ansEl) ansEl.value = '';
  }

  function applySignupPolicyUI() {
    const isOpen = signupPolicyCache.open !== false;
    const reqInvite = Boolean(signupPolicyCache.requireInviteCode);
    const closedEl = document.getElementById('signup-closed-notice');
    const fieldsEl = document.getElementById('signup-fields-wrap');
    const inviteWrap = document.getElementById('signup-invite-wrap');
    const inviteInp = document.getElementById('signup-invite-code');
    if (closedEl) closedEl.classList.toggle('hidden', isOpen);
    if (fieldsEl) fieldsEl.classList.toggle('hidden', !isOpen);
    if (inviteWrap) inviteWrap.classList.toggle('hidden', !reqInvite);
    if (inviteInp) inviteInp.required = reqInvite && isOpen;
  }

  async function loadPublicSignupPolicy() {
    applySignupPolicyUI();
    try {
      const res = await fetch(`${FIREBASE_DB_ROOT}/app_config/signup.json`, { cache: 'no-store' });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && typeof cfg === 'object') {
          signupPolicyCache = {
            open: cfg.open !== false,
            requireInviteCode: Boolean(cfg.requireInviteCode)
          };
          applySignupPolicyUI();
        }
      }
    } catch (e) {}
  }

  function readSignupGuard() {
    try {
      const raw = localStorage.getItem(SIGNUP_GUARD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return { failures: 0, lockedUntil: 0, createdTimestamps: [] };
  }

  function writeSignupGuard(obj) {
    try { localStorage.setItem(SIGNUP_GUARD_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  function checkSignupRateLimit() {
    const now = Date.now();
    const g = readSignupGuard();
    if (g.lockedUntil && now < g.lockedUntil) {
      const sec = Math.ceil((g.lockedUntil - now) / 1000);
      return { ok: false, reason: `Trop de tentatives. Patiente ${sec} seconde(s) avant de réessayer.` };
    }
    const recent = (Array.isArray(g.createdTimestamps) ? g.createdTimestamps : []).filter((ts) => now - ts < 3600000);
    if (recent.length >= 3) {
      return { ok: false, reason: 'Limite atteinte : maximum 3 créations de compte par heure depuis cet appareil.' };
    }
    return { ok: true };
  }

  function recordSignupFailure() {
    const g = readSignupGuard();
    g.failures = (Number(g.failures) || 0) + 1;
    if (g.failures >= 3) {
      g.lockedUntil = Date.now() + 30000;
      g.failures = 0;
    }
    writeSignupGuard(g);
  }

  function recordSignupSuccess() {
    const now = Date.now();
    const g = readSignupGuard();
    const recent = (Array.isArray(g.createdTimestamps) ? g.createdTimestamps : []).filter((ts) => now - ts < 3600000);
    recent.push(now);
    writeSignupGuard({ failures: 0, lockedUntil: 0, createdTimestamps: recent });
  }

  function normalizeInviteCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  }

  function renderAdminSignupSecurity() {
    const openChk = document.getElementById('admin-signup-open');
    const reqChk = document.getElementById('admin-signup-require-invite');
    const badge = document.getElementById('admin-signup-status-badge');
    const listEl = document.getElementById('admin-invite-codes-list');
    if (!openChk || !reqChk || !badge || !listEl) return;

    const isOpen = signupPolicyCache.open !== false;
    const reqInvite = Boolean(signupPolicyCache.requireInviteCode);
    openChk.checked = isOpen;
    reqChk.checked = reqInvite;

    if (!isOpen) {
      badge.textContent = 'Inscriptions fermées';
      badge.className = 'badge badge-rose';
    } else if (reqInvite) {
      badge.textContent = 'Code d\'invitation requis';
      badge.className = 'badge badge-amber';
    } else {
      badge.textContent = 'Inscriptions ouvertes';
      badge.className = 'badge badge-emerald';
    }

    const keys = Object.keys(adminInviteCodesCache || {}).filter((k) => {
      const v = adminInviteCodesCache[k];
      return v === true || (v && v.active === true);
    }).sort();

    if (keys.length === 0) {
      listEl.innerHTML = `<div style="font-size:12px; color:var(--text-dim); text-align:center; padding:8px;">Aucun code d'invitation créé pour l'instant.</div>`;
      return;
    }

    listEl.innerHTML = '';
    keys.forEach((code) => {
      const item = adminInviteCodesCache[code];
      const dtTxt = (item && item.createdAt) ? `Créé le ${formatDateTimeFR(item.createdAt)}` : 'Actif';
      const row = document.createElement('div');
      row.className = 'invite-code-row';
      row.innerHTML = `
        <div>
          <div class="invite-code-val">${escapeHTML(code)}</div>
          <div style="font-size:10.5px; color:var(--text-muted);">${escapeHTML(dtTxt)}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-secondary" data-inv-copy="${escapeHTML(code)}" style="padding:5px 9px; font-size:11.5px;">Copier</button>
          <button type="button" class="btn-danger" data-inv-del="${escapeHTML(code)}" style="padding:5px 9px; font-size:11.5px;">Supprimer</button>
        </div>
      `;
      listEl.appendChild(row);
    });
  }

  async function saveAdminSignupPolicy() {
    if (!authSession || !authSession.isOwner) return;
    const open = document.getElementById('admin-signup-open').checked;
    const requireInviteCode = document.getElementById('admin-signup-require-invite').checked;
    const payload = { open, requireInviteCode, updatedAt: Date.now() };
    const res = await rtdbFetch('/app_config/signup.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      signupPolicyCache = { open, requireInviteCode };
      renderAdminSignupSecurity();
      if (!open) showToast('Inscriptions publiques fermées');
      else if (requireInviteCode) showToast('Code d\'invitation activé');
      else showToast('Inscriptions ouvertes (anti-bot actif)');
    } else {
      showToast('Publie d\'abord les règles Firebase de la Mission 4', true);
      renderAdminSignupSecurity();
    }
  }

  function showAuthScreen() {
    stopOwnerNotifPolling();
    stopMessagingPolling();
    stopCoachPolling();
    stopPresenceHeartbeat();
    document.body.classList.remove('mod-desktop-active');
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('app-shell').classList.add('hidden');
    setAuthMessage();
    renderAuthScreen();
  }

  async function enterAppShell() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    settingsSubTab = 'general';
    state = loadAllState(getActiveTargetUid());
    sessionSubTab = getAvailableSessionTypes().length === 0 ? 'builder' : 'workout';
    updateModeBanner();
    updateOwnerNotifIndicators();
    renderAll();
    switchTab('home');
    if (!offlineLocalMode) {
      if (authSession) {
        await refreshMyAccountRole();
        ensureUserDirectoryAndUsername(authSession);
        touchUserPresence(true, false, 'home');
        startPresenceHeartbeat();
      }
      await syncFromCloud();
      startMessagingPolling();
      loadMyCoachAffiliation();
      loadPublicMonetizationConfig();
      if (isCurrentUserCoach()) {
        loadCoachDashboard(false);
        startCoachPolling();
      }
      if (authSession && authSession.isOwner) {
        loadAdminDashboard();
        startOwnerNotifPolling();
      }
    } else {
      setSyncStatus('offline', 'Mode local (sans cloud)');
      updateMessagingIndicators();
    }
  }

  async function logout() {
    stopOwnerNotifPolling();
    stopMessagingPolling();
    stopCoachPolling();
    stopPresenceHeartbeat();
    document.body.classList.remove('mod-desktop-active');
    await flushPendingPush();
    saveAuthSession(null);
    offlineLocalMode = false;
    managedUser = null;
    activeChatPeer = null;
    activeChatMessages = [];
    publicUsersCache = [];
    userThreadsCache = {};
    lastKnownUnreadThreads.clear();
    adminUsersCache = [];
    adminFeedbackCache = [];
    knownUnreadFeedbackIds.clear();
    myCoachAffiliation = null;
    myCoachProgressSlotValid = false;
    resetCoachAffiliationLookupState();
    coachAffiliationsCache = [];
    coachProgressSlotsCache = {};
    coachMaxProgressStudentsCache = DEFAULT_COACH_MAX_PROGRESS_STUDENTS;
    knownCoachPendingUids.clear();
    adminNotifsCache = [];
    adminActivityCache = [];
    knownUnreadNotifIds.clear();
    sessionFreshlySeenNotifIds.clear();
    sessionFreshlySeenUserUids.clear();
    adminUsersSearchQuery = '';
    adminActivitySearchQuery = '';
    const auSearch = document.getElementById('admin-users-search');
    if (auSearch) auSearch.value = '';
    const auClr = document.getElementById('admin-users-search-clear');
    if (auClr) auClr.classList.add('hidden');
    const aaSearch = document.getElementById('admin-activity-search');
    if (aaSearch) aaSearch.value = '';
    const aaClr = document.getElementById('admin-activity-search-clear');
    if (aaClr) aaClr.classList.add('hidden');
    migrationCandidate = null;
    migrationDismissed = false;
    settingsSubTab = 'general';
    state = normalizeState(null, false);
    updateOwnerNotifIndicators();
    showAuthScreen();
  }

  document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      authMode = btn.dataset.authMode;
      setAuthMessage();
      renderAuthScreen();
    });
  });

  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePw);
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  document.getElementById('setup-save-key-btn').addEventListener('click', () => {
    const key = document.getElementById('setup-api-key').value.trim();
    if (!key || !key.startsWith('AIza')) {
      setAuthMessage('Colle une clé API Web Firebase valide (commençant par AIza...).');
      return;
    }
    saveFirebaseApiKey(key);
    setAuthMessage('', 'Clé API Firebase enregistrée sur cet appareil.');
    document.getElementById('auth-setup-box').classList.add('hidden');
    const cfgBtnAfter = document.getElementById('auth-config-toggle-btn');
    if (cfgBtnAfter) cfgBtnAfter.classList.add('hidden');
  });

  document.getElementById('auth-config-toggle-btn').addEventListener('click', () => {
    const box = document.getElementById('auth-setup-box');
    document.getElementById('setup-api-key').value = getFirebaseApiKey();
    box.classList.toggle('hidden');
  });

  document.getElementById('auth-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    setAuthMessage();
    if (!getFirebaseApiKey()) {
      document.getElementById('auth-setup-box').classList.remove('hidden');
      setAuthMessage('Configure d\'abord la clé API Web Firebase ci-dessus.');
      return;
    }
    const rawId = document.getElementById('login-identifier').value;
    const email = normalizeLoginIdentifier(rawId);
    const password = document.getElementById('login-password').value;
    if (!email || !password) {
      setAuthMessage('Renseigne ton identifiant et ton mot de passe.');
      return;
    }

    const btn = document.getElementById('login-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Connexion...';
    try {
      const authData = await firebaseAuthRequest('accounts:signInWithPassword', {
        email,
        password,
        returnSecureToken: true
      });

      const tempSess = {
        uid: authData.localId,
        email: authData.email,
        displayName: authData.displayName || formatDisplayIdentifier(authData.email),
        idToken: authData.idToken,
        refreshToken: authData.refreshToken,
        expiresAt: Date.now() + (Number(authData.expiresIn) || 3600) * 1000,
        isOwner: false
      };
      saveAuthSession(tempSess);

      const ownerRes = await rtdbFetch('/owner_uid.json', { cache: 'no-store' });
      const ownerUid = ownerRes.ok ? await ownerRes.json() : null;

      if (ownerUid === tempSess.uid) {
        tempSess.isOwner = true;
        tempSess.role = 'owner';
        const ownerProfRes = await rtdbFetch(`/allowed_users/${encodeURIComponent(tempSess.uid)}.json`, { cache: 'no-store' }).catch(() => null);
        const ownerProf = ownerProfRes && ownerProfRes.ok ? await ownerProfRes.json() : null;
        tempSess.isCoach = Boolean(ownerProf && ownerProf.isCoach);
        tempSess.maxProgressStudents = normalizeCoachQuota(ownerProf && ownerProf.maxProgressStudents);
        saveAuthSession(tempSess);
        await ensureUserDirectoryAndUsername(tempSess);
      } else {
        // Vérifier si le compte a été supprimé par le modérateur
        const delRes = await rtdbFetch(`/deleted_users/${encodeURIComponent(tempSess.uid)}.json`, { cache: 'no-store' });
        const delInfo = delRes.ok ? await delRes.json() : null;
        if (delInfo) {
          await firebaseAuthRequest('accounts:delete', { idToken: tempSess.idToken }).catch(() => {});
          saveAuthSession(null);
          throw new Error('Ce compte a été supprimé par le modérateur.');
        }

        const profRes = await rtdbFetch(`/allowed_users/${encodeURIComponent(tempSess.uid)}.json`, { cache: 'no-store' });
        let profile = profRes.ok ? await profRes.json() : null;
        if (!profile) {
          const loginDisp = formatDisplayIdentifier(tempSess.email);
          const unameKey = toUsernameKey(loginDisp);
          profile = {
            uid: tempSess.uid,
            email: tempSess.email,
            login: loginDisp,
            displayName: tempSess.displayName,
            role: 'member',
            active: true,
            seenByOwner: false,
            createdAt: Date.now()
          };
          const initProf = await rtdbFetch(`/allowed_users/${encodeURIComponent(tempSess.uid)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profile)
          });
          if (!initProf.ok) {
            saveAuthSession(null);
            throw new Error('Accès refusé : ce compte a été supprimé ou n\'est plus autorisé.');
          }
          const safeHandle = getPublicHandle(tempSess.email);
          if (unameKey && safeHandle) {
            await rtdbFetch(`/usernames/${encodeURIComponent(unameKey)}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ uid: tempSess.uid, login: safeHandle, createdAt: Date.now() })
            }).catch(() => {});
          }
          await createSignupNotification(tempSess);
        }
        if (profile.active !== true) {
          saveAuthSession(null);
          throw new Error('Accès refusé : ce compte a été suspendu par le propriétaire.');
        }
        tempSess.displayName = profile.displayName || tempSess.displayName;
        tempSess.role = normalizeUserRole(profile.role, false);
        tempSess.isCoach = Boolean(tempSess.role === 'coach' || profile.isCoach);
        tempSess.maxProgressStudents = normalizeCoachQuota(profile.maxProgressStudents);
        saveAuthSession(tempSess);
        await ensureUserDirectoryAndUsername(tempSess);
      }

      offlineLocalMode = false;
      managedUser = null;
      document.getElementById('login-password').value = '';
      await enterAppShell();
      touchUserPresence(true, true, 'home');
      if (!tempSess.isOwner) {
        logUserActivity('login', 'S\'est connecté', false);
      }
    } catch (err) {
      setAuthMessage(err.message || 'Connexion impossible.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    }
  });

  // Vérification en direct de l'unicité de l'identifiant (inscription + admin)
  function bindLiveIdentifierCheck(inputId, hintId) {
    const inp = document.getElementById(inputId);
    const hint = document.getElementById(hintId);
    if (!inp || !hint) return;
    let t = null;
    inp.addEventListener('input', () => {
      clearTimeout(t);
      const val = inp.value.trim();
      if (!val) {
        hint.classList.add('hidden');
        hint.textContent = '';
        return;
      }
      const localVal = validateIdentifierInput(val);
      if (!localVal.valid) {
        hint.className = 'id-check-hint taken';
        hint.textContent = `✕ ${localVal.reason}`;
        return;
      }
      hint.className = 'id-check-hint checking';
      hint.textContent = 'Vérification de la disponibilité...';
      t = setTimeout(async () => {
        const snap = inp.value.trim();
        const res = await checkIdentifierAvailability(snap);
        if (inp.value.trim() !== snap) return;
        if (!res.valid || !res.available) {
          hint.className = 'id-check-hint taken';
          hint.textContent = `✕ ${res.reason || 'Identifiant déjà utilisé'}`;
        } else if (res.isEmail) {
          hint.className = 'id-check-hint ok';
          hint.textContent = '✓ Adresse e-mail valide (elle restera privée)';
        } else {
          hint.className = 'id-check-hint ok';
          hint.textContent = `✓ Identifiant « ${res.displayLogin} » disponible`;
        }
      }, 380);
    });
  }

  bindLiveIdentifierCheck('signup-identifier', 'signup-id-hint');
  bindLiveIdentifierCheck('admin-new-login', 'admin-id-hint');

  document.getElementById('signup-challenge-refresh').addEventListener('click', refreshSignupChallenge);

  // Inscription protégée anti-bots (Honeypot + Temps humain + Défi + Rate-limit + Garde serveur RTDB)
  document.getElementById('auth-signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    setAuthMessage();
    if (!getFirebaseApiKey()) {
      document.getElementById('auth-setup-box').classList.remove('hidden');
      setAuthMessage('Configure d\'abord la clé API Web Firebase ci-dessus.');
      return;
    }

    // 1. Politique publique (inscriptions ouvertes / fermées)
    await loadPublicSignupPolicy();
    if (signupPolicyCache.open === false) {
      setAuthMessage('Les inscriptions publiques sont actuellement fermées.');
      return;
    }

    // 2. Piège Honeypot (champ invisible rempli par un bot)
    const hpVal = (document.getElementById('signup-website') && document.getElementById('signup-website').value) || '';
    if (hpVal.trim() !== '') {
      setAuthMessage('Vérification de sécurité échouée. Réessaie.');
      refreshSignupChallenge();
      return;
    }

    // 3. Limitation de débit locale (anti-rafale)
    const rateCheck = checkSignupRateLimit();
    if (!rateCheck.ok) {
      setAuthMessage(rateCheck.reason);
      return;
    }

    // 4. Temps minimal de saisie humaine (3 secondes)
    if (!signupFormOpenedAt || (Date.now() - signupFormOpenedAt) < 3000) {
      recordSignupFailure();
      setAuthMessage('Envoi trop rapide. Prends un instant pour vérifier tes informations puis réessaie.');
      refreshSignupChallenge();
      return;
    }

    // 5. Défi mathématique anti-bot
    const ansRaw = (document.getElementById('signup-challenge-ans').value || '').trim();
    if (signupChallengeAnswer === null || ansRaw === '' || parseInt(ansRaw, 10) !== signupChallengeAnswer) {
      recordSignupFailure();
      setAuthMessage('Réponse incorrecte à la vérification anti-bot.');
      refreshSignupChallenge();
      return;
    }

    const displayName = document.getElementById('signup-name').value.trim();
    const rawIdentifier = document.getElementById('signup-identifier').value;
    const password = document.getElementById('signup-password').value;
    const inviteCode = normalizeInviteCode(document.getElementById('signup-invite-code').value);

    if (signupPolicyCache.requireInviteCode && !/^[A-Z0-9_-]{4,24}$/.test(inviteCode)) {
      recordSignupFailure();
      setAuthMessage('Entre un code d\'invitation valide (4 à 24 caractères).');
      refreshSignupChallenge();
      return;
    }

    const idCheck = await checkIdentifierAvailability(rawIdentifier);
    if (!idCheck.valid || !idCheck.available) {
      setAuthMessage(idCheck.reason || 'Cet identifiant est déjà utilisé.');
      return;
    }
    if (!displayName || password.length < 6) {
      setAuthMessage('Remplis tous les champs (mot de passe ≥ 6 caractères).');
      return;
    }

    const btn = document.getElementById('signup-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Création du compte...';
    try {
      const authData = await firebaseAuthRequest('accounts:signUp', {
        email: idCheck.email,
        password,
        returnSecureToken: true
      });

      await firebaseAuthRequest('accounts:update', {
        idToken: authData.idToken,
        displayName,
        returnSecureToken: false
      }).catch(() => {});

      const tempSess = {
        uid: authData.localId,
        email: authData.email,
        displayName,
        idToken: authData.idToken,
        refreshToken: authData.refreshToken,
        expiresAt: Date.now() + (Number(authData.expiresIn) || 3600) * 1000,
        isOwner: false
      };
      saveAuthSession(tempSess);

      const now = Date.now();
      const loginDisp = idCheck.displayLogin;

      const userRecord = {
        uid: tempSess.uid,
        email: tempSess.email,
        login: loginDisp,
        displayName,
        role: 'member',
        active: true,
        seenByOwner: false,
        createdAt: now
      };
      if (inviteCode) userRecord.inviteCode = inviteCode;

      // Validation serveur sur /allowed_users/{uid} AVANT de réserver l'identifiant
      const writeUserRes = await rtdbFetch(`/allowed_users/${encodeURIComponent(tempSess.uid)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userRecord)
      });
      if (!writeUserRes.ok) {
        await firebaseAuthRequest('accounts:delete', { idToken: tempSess.idToken }).catch(() => {});
        saveAuthSession(null);
        recordSignupFailure();
        refreshSignupChallenge();
        throw new Error(signupPolicyCache.requireInviteCode
          ? 'Code d\'invitation invalide ou inscriptions fermées.'
          : 'Inscription refusée par les règles de sécurité Firebase.');
      }

      const pubHandle = getPublicHandle(tempSess.email);
      // Réservation atomique dans /usernames/{key} uniquement pour les pseudos (jamais pour les vrais e-mails)
      if (!idCheck.isEmail && idCheck.key && pubHandle) {
        const reserveRes = await rtdbFetch(`/usernames/${encodeURIComponent(idCheck.key)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid: tempSess.uid, login: pubHandle, createdAt: now })
        });
        if (!reserveRes.ok) {
          await firebaseAuthRequest('accounts:delete', { idToken: tempSess.idToken }).catch(() => {});
          saveAuthSession(null);
          throw new Error(`L'identifiant « ${loginDisp} » vient d'être pris. Choisis-en un autre.`);
        }
      }

      recordSignupSuccess();
      document.getElementById('signup-invite-code').value = '';

      await rtdbFetch(`/public_users/${encodeURIComponent(tempSess.uid)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: tempSess.uid,
          displayName: getPublicDisplayName({ displayName, login: pubHandle }, 'Membre'),
          login: pubHandle,
          role: 'member',
          active: true,
          updatedAt: now
        })
      }).catch(() => {});

      const initState = normalizeState(null, false);
      initState.updatedAt = now;
      try {
        localStorage.setItem(getStorageKeyForUid(tempSess.uid), JSON.stringify(initState));
      } catch (e) {}
      await rtdbFetch(`/users/${encodeURIComponent(tempSess.uid)}/data.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initState)
      }).catch(() => {});

      await rtdbFetch(`/users/${encodeURIComponent(tempSess.uid)}/meta.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionsCount: 0,
          templatesCount: 0,
          lastSessionDate: '',
          lastSessionLabel: '',
          lastSyncAt: now
        })
      }).catch(() => {});

      await createSignupNotification(tempSess);
      await logUserActivity('signup', 'A créé son compte', false);

      offlineLocalMode = false;
      managedUser = null;
      document.getElementById('signup-password').value = '';
      const sh = document.getElementById('signup-id-hint');
      if (sh) sh.classList.add('hidden');
      await enterAppShell();
      touchUserPresence(true, true, 'home');
      showToast(`Bienvenue ${displayName} !`);
      openOnboardingTutorial(true);
    } catch (err) {
      setAuthMessage(err.message || 'Création impossible.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Créer mon compte';
    }
  });

  document.getElementById('auth-forgot-btn').addEventListener('click', async () => {
    const rawId = document.getElementById('login-identifier').value;
    const email = normalizeLoginIdentifier(rawId);
    if (!email || !isRealEmail(email)) {
      setAuthMessage('Entre ton vrai e-mail pour recevoir un lien de réinitialisation (les pseudos simples doivent être gérés par le propriétaire).');
      return;
    }
    try {
      await firebaseAuthRequest('accounts:sendOobCode', {
        requestType: 'PASSWORD_RESET',
        email
      });
      setAuthMessage('', `Un e-mail de réinitialisation a été envoyé à ${email}.`);
    } catch (err) {
      setAuthMessage(err.message);
    }
  });

  document.getElementById('auth-offline-btn').addEventListener('click', async () => {
    saveAuthSession(null);
    offlineLocalMode = true;
    managedUser = null;
    await enterAppShell();
  });

  document.getElementById('header-home-btn').addEventListener('click', () => switchTab('home'));

  document.getElementById('mode-banner-btn').addEventListener('click', async () => {
    if (isCoachReadOnlyView()) {
      await exitCoachStudentView();
    } else if (managedUser) {
      await enterManagedAccount({ uid: authSession.uid });
    } else if (offlineLocalMode) {
      offlineLocalMode = false;
      showAuthScreen();
    }
  });

  document.getElementById('owner-notif-open-btn').addEventListener('click', () => {
    adminSubTab = 'feed';
    switchTab('admin');
  });
  // Les nouveaux arrivants sont marqués vus automatiquement dès l'ouverture du menu Modérateur.

  document.getElementById('hub-logout-btn').addEventListener('click', logout);
  document.getElementById('settings-logout-btn').addEventListener('click', logout);
  document.getElementById('settings-open-admin-btn').addEventListener('click', () => switchTab('admin'));
  document.getElementById('settings-open-coach-btn').addEventListener('click', () => switchTab('coach'));

  document.getElementById('settings-api-key-btn').addEventListener('click', () => {
    const current = getFirebaseApiKey();
    const next = window.prompt('Clé API Web Firebase (AIza...) :', current);
    if (next === null) return;
    const cleaned = next.trim();
    if (cleaned && !cleaned.startsWith('AIza')) {
      showToast('Clé API invalide (doit commencer par AIza)', true);
      return;
    }
    saveFirebaseApiKey(cleaned);
    showToast(cleaned ? 'Clé API mise à jour' : 'Clé API effacée');
  });

  document.getElementById('settings-change-pw-btn').addEventListener('click', async () => {
    if (!authSession || offlineLocalMode) return;
    const inp = document.getElementById('settings-new-pw');
    const pw = inp.value;
    if (!pw || pw.length < 6) {
      showToast('Le mot de passe doit faire au moins 6 caractères', true);
      return;
    }
    try {
      const token = await ensureFreshIdToken();
      const data = await firebaseAuthRequest('accounts:update', {
        idToken: token,
        password: pw,
        returnSecureToken: true
      });
      saveAuthSession({
        ...authSession,
        idToken: data.idToken,
        refreshToken: data.refreshToken || authSession.refreshToken,
        expiresAt: Date.now() + (Number(data.expiresIn) || 3600) * 1000
      });
      inp.value = '';
      showToast('Mot de passe modifié !');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('migration-run-btn').addEventListener('click', () => {
    if (!migrationCandidate) return;
    const srcName = migrationCandidate.source === 'cloud' ? 'tracker_v2 (Cloud)' : 'mémoire locale';
    applyMigrationData(migrationCandidate.data, srcName);
  });

  document.getElementById('migration-dismiss-btn').addEventListener('click', () => {
    migrationDismissed = true;
    renderHomeTab();
  });

  document.addEventListener('click', (e) => {
    const goEl = e.target.closest('[data-go-tab]');
    if (!goEl) return;
    const tab = goEl.dataset.goTab;
    if (goEl.dataset.goSub) sessionSubTab = goEl.dataset.goSub;
    if (goEl.dataset.goProg) progressSubTab = goEl.dataset.goProg;
    switchTab(tab);
  });

  // Listeners Admin sub-tabs, sidebar shortcuts, filters, sort & activity
  document.querySelectorAll('[data-admin-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminSubTab = btn.dataset.adminSub;
      renderAdminSubTabs();
      if (adminSubTab === 'overview') renderAdminOverview();
      if (adminSubTab === 'users') renderAdminUsersList();
      if (adminSubTab === 'feedback') renderAdminFeedbackList();
    });
  });

  document.querySelectorAll('[data-admin-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminSubTab = btn.dataset.adminJump;
      if (adminSubTab === 'users' && adminOverviewRankFilter !== 'ALL') {
        adminUsersRoleFilter = adminOverviewRankFilter;
      }
      renderAdminSubTabs();
      if (adminSubTab === 'overview') renderAdminOverview();
      if (adminSubTab === 'users') renderAdminUsersList();
    });
  });

  document.querySelectorAll('[data-mod-go-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sessionFreshlySeenNotifIds.clear();
      sessionFreshlySeenUserUids.clear();
      settingsSubTab = btn.dataset.modGoSettings;
      renderSettingsSubTabs();
      if (settingsSubTab === 'coach' && isCurrentUserCoach()) loadCoachDashboard(false);
    });
  });

  const sbThemeBtn = document.getElementById('admin-sidebar-theme-btn');
  if (sbThemeBtn) {
    sbThemeBtn.addEventListener('click', () => {
      applyTheme(getActiveTheme() === 'light' ? 'dark' : 'light', true);
    });
  }

  document.getElementById('admin-refresh-btn').addEventListener('click', loadAdminDashboard);

  document.getElementById('admin-activity-filter').addEventListener('change', (e) => {
    adminActivityFilter = e.target.value;
    renderAdminActivityList();
  });

  const actTypeSel = document.getElementById('admin-activity-type-filter');
  if (actTypeSel) {
    actTypeSel.addEventListener('change', (e) => {
      adminActivityTypeFilter = e.target.value;
      renderAdminActivityList();
    });
  }

  const usersRankPillsEl = document.getElementById('admin-users-rank-pills');
  if (usersRankPillsEl) {
    usersRankPillsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-rank-val]');
      if (!btn) return;
      adminUsersRoleFilter = btn.dataset.rankVal || 'ALL';
      renderAdminUsersList();
    });
  }

  const ovRankPillsEl = document.getElementById('admin-overview-rank-pills');
  if (ovRankPillsEl) {
    ovRankPillsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-rank-val]');
      if (!btn) return;
      adminOverviewRankFilter = btn.dataset.rankVal || 'ALL';
      renderAdminOverview();
    });
  }

  const usersStatusSel = document.getElementById('admin-users-status-filter');
  if (usersStatusSel) {
    usersStatusSel.addEventListener('change', (e) => {
      adminUsersStatusFilter = e.target.value;
      renderAdminUsersList();
    });
  }

  const actRankSel = document.getElementById('admin-activity-rank-filter');
  if (actRankSel) {
    actRankSel.addEventListener('change', (e) => {
      adminActivityRankFilter = e.target.value;
      renderAdminActivityList();
    });
  }

  const usersSortSel = document.getElementById('admin-users-sort');
  if (usersSortSel) {
    usersSortSel.addEventListener('change', (e) => {
      adminUsersSort = e.target.value;
      renderAdminUsersList();
    });
  }

  document.querySelectorAll('[data-admin-sort-col]').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.adminSortCol;
      if (adminUsersSort === `${col}_desc`) adminUsersSort = `${col}_asc`;
      else if (adminUsersSort === `${col}_asc`) adminUsersSort = `${col}_desc`;
      else adminUsersSort = col === 'name' ? 'name_asc' : `${col}_desc`;
      renderAdminUsersList();
    });
  });

  document.getElementById('admin-activity-search').addEventListener('input', (e) => {
    adminActivitySearchQuery = e.target.value || '';
    const clr = document.getElementById('admin-activity-search-clear');
    if (clr) clr.classList.toggle('hidden', !adminActivitySearchQuery.trim());
    renderAdminActivityList();
  });

  document.getElementById('admin-activity-search-clear').addEventListener('click', () => {
    adminActivitySearchQuery = '';
    const inp = document.getElementById('admin-activity-search');
    if (inp) { inp.value = ''; inp.focus(); }
    document.getElementById('admin-activity-search-clear').classList.add('hidden');
    renderAdminActivityList();
  });

  document.getElementById('admin-users-search').addEventListener('input', (e) => {
    adminUsersSearchQuery = e.target.value || '';
    const clr = document.getElementById('admin-users-search-clear');
    if (clr) clr.classList.toggle('hidden', !adminUsersSearchQuery.trim());
    renderAdminUsersList();
  });

  document.getElementById('admin-users-search-clear').addEventListener('click', () => {
    adminUsersSearchQuery = '';
    const inp = document.getElementById('admin-users-search');
    if (inp) { inp.value = ''; inp.focus(); }
    document.getElementById('admin-users-search-clear').classList.add('hidden');
    renderAdminUsersList();
  });

  document.getElementById('admin-notifs-list').addEventListener('click', async (e) => {
    const inspBtn = e.target.closest('button[data-notif-inspect]');
    if (inspBtn) {
      const uid = inspBtn.dataset.notifInspect;
      const target = adminUsersCache.find((u) => u.uid === uid) || { uid, displayName: 'Membre' };
      await enterManagedAccount(target);
    }
  });

  document.getElementById('admin-activity-list').addEventListener('click', async (e) => {
    const inspBtn = e.target.closest('button[data-act-inspect]');
    if (!inspBtn) return;
    const uid = inspBtn.dataset.actInspect;
    const target = adminUsersCache.find((u) => u.uid === uid) || { uid, displayName: 'Membre' };
    await enterManagedAccount(target);
  });

  document.getElementById('admin-sub-overview').addEventListener('click', async (e) => {
    const jumpCard = e.target.closest('[data-admin-jump]');
    if (jumpCard && jumpCard.tagName !== 'BUTTON') {
      adminSubTab = jumpCard.dataset.adminJump;
      renderAdminSubTabs();
      if (adminSubTab === 'feedback') renderAdminFeedbackList();
      if (adminSubTab === 'users') renderAdminUsersList();
      return;
    }
    const btn = e.target.closest('button[data-aact="manage"]');
    if (!btn) return;
    const uid = btn.dataset.auid;
    const target = adminUsersCache.find((u) => u.uid === uid) || { uid, displayName: 'Membre' };
    await enterManagedAccount(target);
  });

  const fbStatusPills = document.getElementById('admin-feedback-status-pills');
  if (fbStatusPills) {
    fbStatusPills.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-fb-status-val]');
      if (!btn) return;
      adminFeedbackStatusFilter = btn.dataset.fbStatusVal || 'ALL';
      renderAdminFeedbackList();
    });
  }

  const fbCatSel = document.getElementById('admin-feedback-cat-filter');
  if (fbCatSel) {
    fbCatSel.addEventListener('change', (e) => {
      adminFeedbackCatFilter = e.target.value;
      renderAdminFeedbackList();
    });
  }

  const fbRankSel = document.getElementById('admin-feedback-rank-filter');
  if (fbRankSel) {
    fbRankSel.addEventListener('change', (e) => {
      adminFeedbackRankFilter = e.target.value;
      renderAdminFeedbackList();
    });
  }

  const fbSearchInp = document.getElementById('admin-feedback-search');
  const fbSearchClr = document.getElementById('admin-feedback-search-clear');
  if (fbSearchInp) {
    fbSearchInp.addEventListener('input', (e) => {
      adminFeedbackSearchQuery = e.target.value || '';
      if (fbSearchClr) fbSearchClr.classList.toggle('hidden', !adminFeedbackSearchQuery.trim());
      renderAdminFeedbackList();
    });
  }
  if (fbSearchClr) {
    fbSearchClr.addEventListener('click', () => {
      adminFeedbackSearchQuery = '';
      if (fbSearchInp) { fbSearchInp.value = ''; fbSearchInp.focus(); }
      fbSearchClr.classList.add('hidden');
      renderAdminFeedbackList();
    });
  }

  const fbListEl = document.getElementById('admin-feedback-list');
  if (fbListEl) {
    fbListEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-fbact]');
      if (!btn || !authSession || !authSession.isOwner) return;
      const act = btn.dataset.fbact;
      const fid = btn.dataset.fbid;
      const item = (adminFeedbackCache || []).find((f) => f.id === fid);
      if (!item) return;

      if (act === 'set-progress' || act === 'set-done' || act === 'set-new') {
        const nextStatus = act === 'set-done' ? 'done' : (act === 'set-progress' ? 'in_progress' : 'new');
        const res = await rtdbFetch(`/dev_feedback/${encodeURIComponent(fid)}/status.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextStatus)
        });
        if (res.ok) {
          item.status = nextStatus;
          knownUnreadFeedbackIds = new Set(
            adminFeedbackCache.filter((f) => (f.status || 'new') === 'new').map((f) => f.id)
          );
          updateOwnerNotifIndicators();
          renderAdminFeedbackList();
          renderAdminOverview();
          showToast(nextStatus === 'done' ? 'Retour marqué comme traité ✓' : (nextStatus === 'in_progress' ? 'Retour passé en cours' : 'Retour rouvert'));
        } else {
          showToast('Erreur de mise à jour (vérifie les règles Firebase v19)', true);
        }
      } else if (act === 'reply') {
        const uObj = adminUsersCache.find((u) => u.uid === item.uid);
        const pubHandle = getPublicHandle((uObj && (uObj.login || uObj.email)) || item.login);
        openDirectChat({
          uid: item.uid,
          displayName: getPublicDisplayName({ displayName: (uObj && uObj.displayName) || item.displayName, login: pubHandle }, 'Membre'),
          login: pubHandle,
          role: (uObj && uObj.role) || item.role || 'member'
        });
      } else if (act === 'inspect') {
        const target = adminUsersCache.find((u) => u.uid === item.uid) || { uid: item.uid, displayName: item.displayName || 'Membre' };
        await enterManagedAccount(target);
      } else if (act === 'delete') {
        openConfirm(
          'Supprimer ce retour ?',
          'Ce retour utilisateur sera définitivement supprimé de la boîte modérateur.',
          async () => {
            const res = await rtdbFetch(`/dev_feedback/${encodeURIComponent(fid)}.json`, { method: 'DELETE' });
            if (res.ok) {
              adminFeedbackCache = adminFeedbackCache.filter((f) => f.id !== fid);
              knownUnreadFeedbackIds.delete(fid);
              updateOwnerNotifIndicators();
              renderAdminFeedbackList();
              renderAdminOverview();
              showToast('Retour supprimé');
            } else {
              showToast('Erreur lors de la suppression', true);
            }
          }
        );
      }
    });
  }

  document.getElementById('admin-browser-notif-btn').addEventListener('click', async () => {
    if (typeof Notification === 'undefined') {
      showToast('Ce navigateur ne supporte pas les notifications.', true);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      showToast('Alertes navigateur activées !');
      try {
        new Notification('Optimus', { body: 'Tu seras alerté dès qu\'un nouveau compte est créé.' });
      } catch (e) {}
    } else {
      showToast('Permission refusée dans le navigateur.', true);
    }
  });

  document.getElementById('admin-ntfy-save-btn').addEventListener('click', async () => {
    if (!authSession || !authSession.isOwner) return;
    const topic = document.getElementById('admin-ntfy-topic').value.trim().replace(/[^a-zA-Z0-9._-]/g, '');
    const notifyWorkouts = document.getElementById('admin-ntfy-workouts').checked;
    const res = await rtdbFetch('/notify_config.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ntfyTopic: topic, notifyWorkouts })
    });
    if (res.ok) {
      notifyConfigCache = { ntfyTopic: topic, notifyWorkouts };
      document.getElementById('admin-ntfy-topic').value = topic;
      showToast(topic ? 'Canal ntfy enregistré !' : 'Push ntfy désactivé');
    } else {
      showToast('Erreur : publie d\'abord les nouvelles règles Firebase', true);
    }
  });

  document.getElementById('admin-ntfy-test-btn').addEventListener('click', async () => {
    const topic = document.getElementById('admin-ntfy-topic').value.trim().replace(/[^a-zA-Z0-9._-]/g, '');
    if (!topic) {
      showToast('Entre d\'abord un nom de canal ntfy', true);
      return;
    }
    try {
      const r = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
        method: 'POST',
        headers: { 'Title': 'Test Optimus' },
        body: 'Les notifications push sur ton téléphone fonctionnent !'
      });
      if (r.ok) showToast('Notification test envoyée sur ntfy !');
      else showToast('Échec de l\'envoi ntfy', true);
    } catch (e) {
      showToast('Erreur réseau ntfy', true);
    }
  });

  document.getElementById('admin-gen-pw-btn').addEventListener('click', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let out = '';
    for (let i = 0; i < 10; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('admin-new-password').value = out;
  });

  // Enregistrement des liens Stripe (Modérateur)
  document.getElementById('admin-stripe-save-btn').addEventListener('click', async () => {
    if (!authSession || !authSession.isOwner) return;
    const rawIndep = (document.getElementById('admin-stripe-indep-url').value || '').trim();
    const rawCoach = (document.getElementById('admin-stripe-coach-url').value || '').trim();
    const rawPortal = (document.getElementById('admin-stripe-portal-url').value || '').trim();

    const indepUrl = sanitizeStripeUrl(rawIndep, false);
    const coachUrl = sanitizeStripeUrl(rawCoach, false);
    const portalUrl = sanitizeStripeUrl(rawPortal, true);

    if (rawIndep && !indepUrl) {
      showToast('Lien Indépendant invalide (doit commencer par https://buy.stripe.com/)', true);
      return;
    }
    if (rawCoach && !coachUrl) {
      showToast('Lien Coach invalide (doit commencer par https://buy.stripe.com/)', true);
      return;
    }
    if (rawPortal && !portalUrl) {
      showToast('Lien Portail invalide (doit commencer par https://billing.stripe.com/)', true);
      return;
    }

    const payload = { indepUrl, coachUrl, portalUrl, updatedAt: Date.now() };
    const res = await rtdbFetch('/app_config/monetization.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      monetizationConfigCache = mergeMonetizationConfig({ indepUrl, coachUrl, portalUrl });
      renderAdminStripeConfig();
      renderProgressUpgradeOffers();
      renderAccountSettingsBox();
      showToast('Liens Stripe enregistrés !');
    } else {
      showToast('Publie d\'abord les règles Firebase v12', true);
    }
  });

  // Contrôle anti-bots & codes d'invitation (Modérateur)
  document.getElementById('admin-signup-open').addEventListener('change', saveAdminSignupPolicy);
  document.getElementById('admin-signup-require-invite').addEventListener('change', saveAdminSignupPolicy);

  document.getElementById('admin-gen-invite-btn').addEventListener('click', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'OPT-';
    for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('admin-new-invite-code').value = code;
  });

  document.getElementById('admin-add-invite-btn').addEventListener('click', async () => {
    if (!authSession || !authSession.isOwner) return;
    const inp = document.getElementById('admin-new-invite-code');
    const code = normalizeInviteCode(inp.value);
    if (!/^[A-Z0-9_-]{4,24}$/.test(code)) {
      showToast('Code invalide (4 à 24 car. : lettres, chiffres, - ou _)', true);
      return;
    }
    const entry = { active: true, createdAt: Date.now() };
    const res = await rtdbFetch(`/invite_codes/${encodeURIComponent(code)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    if (res.ok) {
      adminInviteCodesCache[code] = entry;
      inp.value = '';
      renderAdminSignupSecurity();
      showToast(`Code « ${code} » ajouté !`);
    } else {
      showToast('Erreur : publie d\'abord les règles Firebase Mission 4', true);
    }
  });

  document.getElementById('admin-invite-codes-list').addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('button[data-inv-copy]');
    if (copyBtn) {
      const code = copyBtn.dataset.invCopy;
      try {
        await navigator.clipboard.writeText(code);
        showToast(`Code « ${code} » copié !`);
      } catch (err) {
        showToast(`Code : ${code}`);
      }
      return;
    }
    const delBtn = e.target.closest('button[data-inv-del]');
    if (delBtn) {
      if (!authSession || !authSession.isOwner) return;
      const code = delBtn.dataset.invDel;
      const res = await rtdbFetch(`/invite_codes/${encodeURIComponent(code)}.json`, { method: 'DELETE' });
      if (res.ok) {
        delete adminInviteCodesCache[code];
        renderAdminSignupSecurity();
        showToast(`Code « ${code} » supprimé`);
      } else {
        showToast('Impossible de supprimer ce code', true);
      }
    }
  });

  document.getElementById('admin-create-user-btn').addEventListener('click', async () => {
    if (!authSession || !authSession.isOwner) return;
    const displayName = document.getElementById('admin-new-name').value.trim();
    const rawLogin = document.getElementById('admin-new-login').value.trim();
    const password = document.getElementById('admin-new-password').value;
    const rawRoleVal = document.getElementById('admin-new-role') ? document.getElementById('admin-new-role').value : 'member';
    const newRole = normalizeUserRole(rawRoleVal, false);
    const cloneTpl = document.getElementById('admin-clone-tpl').checked;

    const idCheck = await checkIdentifierAvailability(rawLogin);
    if (!idCheck.valid || !idCheck.available) {
      showToast(idCheck.reason || 'Cet identifiant est déjà utilisé.', true);
      return;
    }
    if (!displayName || password.length < 6) {
      showToast('Remplis le nom, l\'identifiant et un mot de passe ≥ 6 car.', true);
      return;
    }

    const btn = document.getElementById('admin-create-user-btn');
    btn.disabled = true;
    btn.textContent = 'Création...';
    try {
      const created = await firebaseAuthRequest('accounts:signUp', {
        email: idCheck.email,
        password,
        returnSecureToken: true
      });

      await firebaseAuthRequest('accounts:update', {
        idToken: created.idToken,
        displayName,
        returnSecureToken: false
      }).catch(() => {});

      const loginDisp = idCheck.displayLogin;
      const now = Date.now();
      const userRecord = {
        uid: created.localId,
        email: created.email,
        login: loginDisp,
        displayName,
        role: newRole,
        isCoach: newRole === 'coach',
        active: true,
        seenByOwner: true,
        createdAt: now
      };

      const writeUserRes = await rtdbFetch(`/allowed_users/${encodeURIComponent(created.localId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userRecord)
      });
      if (!writeUserRes.ok) throw new Error('Erreur d\'écriture dans allowed_users.');

      const pubHandle = getPublicHandle(created.email);
      const pubName = getPublicDisplayName({ displayName, login: pubHandle }, 'Membre');
      if (!idCheck.isEmail && idCheck.key && pubHandle) {
        await rtdbFetch(`/usernames/${encodeURIComponent(idCheck.key)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid: created.localId, login: pubHandle, createdAt: now })
        }).catch(() => {});
      }

      const pubCard = {
        uid: created.localId,
        displayName: pubName,
        login: pubHandle,
        role: newRole,
        isCoach: newRole === 'coach',
        active: true,
        updatedAt: now
      };
      await rtdbFetch(`/public_users/${encodeURIComponent(created.localId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pubCard)
      }).catch(() => {});
      if (newRole === 'coach') {
        await rtdbFetch(`/public_coaches/${encodeURIComponent(created.localId)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pubCard)
        }).catch(() => {});
        await writeCoachLookupEntries(created.localId, pubName, pubHandle);
      }

      const ah = document.getElementById('admin-id-hint');
      if (ah) ah.classList.add('hidden');

      const initState = normalizeState(null, false);
      initState.updatedAt = now;
      if (cloneTpl && Array.isArray(state.customTemplates) && state.customTemplates.length > 0) {
        initState.customTemplates = JSON.parse(JSON.stringify(state.customTemplates));
        initState.customTemplates.forEach((tpl) => {
          (tpl.items || []).forEach((it) => {
            if (it && it.exId && state.settings.exercises[it.exId]) {
              initState.settings.exercises[it.exId] = JSON.parse(JSON.stringify(state.settings.exercises[it.exId]));
            }
          });
          initState.drafts[tpl.id] = buildEmptyDraft(tpl.id, initState.settings.exercises, initState.customTemplates);
        });
        initState.activeType = initState.customTemplates[0].id;
      }

      await rtdbFetch(`/users/${encodeURIComponent(created.localId)}/data.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initState)
      });
      await rtdbFetch(`/users/${encodeURIComponent(created.localId)}/meta.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionsCount: 0, templatesCount: initState.customTemplates.length, lastSessionDate: '', lastSessionLabel: '', lastSyncAt: now })
      });

      const credsBox = document.getElementById('admin-created-creds');
      credsBox.innerHTML = `
        <strong style="color:var(--emerald-text);">Compte créé ! Transmets ces accès :</strong><br/>
        Nom : <strong>${escapeHTML(displayName)}</strong><br/>
        Identifiant : <span class="code-inline">${escapeHTML(loginDisp)}</span><br/>
        Mot de passe : <span class="code-inline">${escapeHTML(password)}</span>
      `;
      credsBox.classList.remove('hidden');

      document.getElementById('admin-new-name').value = '';
      document.getElementById('admin-new-login').value = '';
      document.getElementById('admin-new-password').value = '';
      document.getElementById('admin-clone-tpl').checked = false;
      const nr = document.getElementById('admin-new-role'); if (nr) nr.value = 'member';

      await loadAdminDashboard();
      showToast(`Compte de ${displayName} créé !`);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Créer le compte';
    }
  });

  document.getElementById('admin-users-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-aact]');
    if (!btn) return;
    const act = btn.dataset.aact;
    const uid = btn.dataset.auid;
    const target = adminUsersCache.find((u) => u.uid === uid);
    if (!target) return;

    if (act === 'manage') {
      await enterManagedAccount(target);
    } else if (act === 'message') {
      const pubHandle = getPublicHandle(target.login || target.email);
      openDirectChat({
        uid: target.uid,
        displayName: getPublicDisplayName({ displayName: target.displayName, login: pubHandle }, 'Membre'),
        login: pubHandle,
        role: target.role || 'member'
      });
    } else if (act === 'reset-pw') {
      try {
        await firebaseAuthRequest('accounts:sendOobCode', {
          requestType: 'PASSWORD_RESET',
          email: target.email
        });
        showToast(`Lien envoyé à ${target.email}`);
      } catch (err) {
        showToast(err.message, true);
      }
    } else if (act === 'toggle-independant') {
      const nextRole = target.role === 'independant' ? 'member' : 'independant';
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole, isCoach: false })
      });
      if (res.ok) {
        const pubHandle = getPublicHandle(target.login || target.email);
        const pubName = getPublicDisplayName({ displayName: target.displayName, login: pubHandle }, 'Membre');
        await rtdbFetch(`/public_users/${encodeURIComponent(uid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayName: pubName, login: pubHandle, role: nextRole, isCoach: false, updatedAt: Date.now() })
        }).catch(() => {});
        await rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
        if (target.role === 'coach' || target.isCoach === true) {
          await deleteCoachLookupEntries(pubName, pubHandle);
          await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
        }
        target.role = nextRole;
        target.isCoach = false;
        renderAdminUsersList();
        loadMessagingDirectory(false);
        showToast(nextRole === 'independant' ? `${pubName} est maintenant Indépendant !` : `Rang Indépendant retiré à ${pubName}`);
      } else {
        showToast('Erreur de mise à jour du rang', true);
      }
    } else if (act === 'toggle-coach') {
      const nextRole = target.role === 'coach' ? 'member' : 'coach';
      const isCoachFlag = nextRole === 'coach';
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole, isCoach: isCoachFlag })
      });
      if (res.ok) {
        const pubHandle = getPublicHandle(target.login || target.email);
        const pubName = getPublicDisplayName({ displayName: target.displayName, login: pubHandle }, 'Membre');
        await rtdbFetch(`/public_users/${encodeURIComponent(uid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayName: pubName, login: pubHandle, role: nextRole, isCoach: isCoachFlag, updatedAt: Date.now() })
        }).catch(() => {});
        if (isCoachFlag && target.active !== false) {
          await rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid, displayName: pubName, login: pubHandle, role: 'coach', isCoach: true, active: true, updatedAt: Date.now() })
          }).catch(() => {});
          await writeCoachLookupEntries(uid, pubName, pubHandle);
        } else {
          await rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
          await deleteCoachLookupEntries(pubName, pubHandle);
          await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
        }
        target.role = nextRole;
        target.isCoach = isCoachFlag;
        renderAdminUsersList();
        loadMessagingDirectory(false);
        showToast(isCoachFlag ? `${target.displayName || target.login} est maintenant Coach !` : `Rang Coach retiré à ${target.displayName || target.login}`);
      } else {
        showToast('Erreur de mise à jour du rang', true);
      }
    } else if (act === 'toggle-owner-coach') {
      const nextIsCoach = !Boolean(target.isCoach);
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}/isCoach.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextIsCoach)
      });
      if (res.ok) {
        const pubHandle = getPublicHandle(target.login || target.email);
        const pubName = getPublicDisplayName({ displayName: target.displayName, login: pubHandle }, 'Modérateur');
        await rtdbFetch(`/public_users/${encodeURIComponent(uid)}/isCoach.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextIsCoach)
        }).catch(() => {});
        if (nextIsCoach) {
          await rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid, displayName: pubName, login: pubHandle, role: 'owner', isCoach: true, active: true, updatedAt: Date.now() })
          }).catch(() => {});
          await writeCoachLookupEntries(uid, pubName, pubHandle);
        } else {
          await rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
          await deleteCoachLookupEntries(pubName, pubHandle);
          await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
        }
        target.isCoach = nextIsCoach;
        if (authSession && authSession.uid === uid) {
          saveAuthSession({ ...authSession, isCoach: nextIsCoach });
          if (nextIsCoach) {
            loadCoachDashboard();
            startCoachPolling();
          } else {
            stopCoachPolling();
          }
        }
        renderAdminUsersList();
        renderHomeTab();
        renderSettingsSubTabs();
        showToast(nextIsCoach ? 'Ton profil Coach est activé !' : 'Profil Coach désactivé');
      } else {
        showToast('Erreur de mise à jour', true);
      }
    } else if (act === 'toggle-active') {
      const nextActive = target.active === false;
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}/active.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextActive)
      });
      if (res.ok) {
        rtdbFetch(`/public_users/${encodeURIComponent(uid)}/active.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextActive)
        }).catch(() => {});
        if (!nextActive) {
          rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
          deleteCoachLookupEntries(target.displayName, target.login || target.email);
        } else if (target.role === 'coach' || target.isCoach === true) {
          const pubHandle = getPublicHandle(target.login || target.email);
          const pubName = getPublicDisplayName({ displayName: target.displayName, login: pubHandle }, 'Coach');
          rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid, displayName: pubName, login: pubHandle, role: target.role || 'coach', isCoach: true, active: true, updatedAt: Date.now() })
          }).catch(() => {});
          writeCoachLookupEntries(uid, pubName, pubHandle);
        }
        target.active = nextActive;
        renderAdminUsersList();
        showToast(nextActive ? 'Compte réactivé' : 'Compte suspendu');
      } else {
        showToast('Erreur de mise à jour', true);
      }
    } else if (act === 'remove') {
      const labelName = target.displayName || target.login || formatDisplayIdentifier(target.email);
      openConfirm(
        `Supprimer définitivement « ${labelName} » ?`,
        'Toutes ses séances, réglages, messages et son accès seront définitivement supprimés. Il ne pourra plus jamais se reconnecter à ce compte (s\'il réessaie, son accès Firebase Auth sera automatiquement purgé).',
        async () => {
          await deleteAccountAsModerator(target);
        }
      );
    }
  });

  document.getElementById('admin-users-list').addEventListener('change', async (e) => {
    const sel = e.target.closest('select[data-coach-quota-uid]');
    if (!sel || !authSession || !authSession.isOwner) return;
    const uid = sel.dataset.coachQuotaUid;
    const target = adminUsersCache.find((u) => u.uid === uid);
    if (!target) return;
    const nextQuota = normalizeCoachQuota(sel.value);
    sel.disabled = true;
    try {
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}/maxProgressStudents.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextQuota)
      });
      if (!res.ok) {
        showToast('Publie d\'abord les règles Firebase v16', true);
        renderAdminUsersList();
        return;
      }
      target.maxProgressStudents = nextQuota;

      // Si le quota est réduit, libérer proprement les slots au-dessus de la nouvelle limite
      try {
        const slotsRes = await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}.json`, { cache: 'no-store' });
        if (slotsRes.ok) {
          const slotsObj = (await slotsRes.json()) || {};
          const validKeys = new Set(getSlotKeysForQuota(nextQuota));
          const pruneTasks = [];
          Object.keys(slotsObj).forEach((sk) => {
            if (!validKeys.has(sk)) {
              const stUid = slotsObj[sk] && slotsObj[sk].studentUid;
              pruneTasks.push(rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}/${encodeURIComponent(sk)}.json`, { method: 'DELETE' }).catch(() => {}));
              if (stUid) {
                pruneTasks.push(rtdbFetch(`/coach_affiliations/${encodeURIComponent(uid)}/${encodeURIComponent(stUid)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ allowProgress: false, progressSlot: null })
                }).catch(() => {}));
                pruneTasks.push(rtdbFetch(`/student_coach/${encodeURIComponent(stUid)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ allowProgress: false, progressSlot: null })
                }).catch(() => {}));
              }
            }
          });
          if (pruneTasks.length > 0) await Promise.all(pruneTasks);
        }
      } catch (pruneErr) {}

      if (authSession.uid === uid) {
        saveAuthSession({ ...authSession, maxProgressStudents: nextQuota });
        coachMaxProgressStudentsCache = nextQuota;
        if (isCurrentUserCoach()) loadCoachDashboard(false);
      }
      renderAdminUsersList();
      renderAdminOverview();
      showToast(`Quota Progrès mis à jour : ${nextQuota} élève${nextQuota > 1 ? 's' : ''}`);
    } finally {
      sel.disabled = false;
    }
  });

  document.getElementById('admin-migrate-cloud-btn').addEventListener('click', async () => {
    if (!authSession || !authSession.isOwner) return;
    try {
      const res = await rtdbFetch('/tracker_v2.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data || !Array.isArray(data.sessions) || data.sessions.length === 0) {
        showToast('Aucune ancienne séance trouvée dans tracker_v2', true);
        return;
      }
      applyMigrationData(data, 'tracker_v2 (Cloud)');
    } catch (err) {
      showToast('Lecture de tracker_v2 impossible (vérifie les règles Firebase)', true);
    }
  });

  document.getElementById('admin-migrate-local-btn').addEventListener('click', () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : null;
      if (!data || !Array.isArray(data.sessions) || data.sessions.length === 0) {
        showToast('Aucune donnée locale legacy trouvée', true);
        return;
      }
      applyMigrationData(data, 'la mémoire locale');
    } catch (err) {
      showToast('Données locales illisibles', true);
    }
  });


  // =======================================================================
  // 10B. SUPPRESSION COMPLÈTE DE COMPTE (MODÉRATEUR) & MESSAGERIE INTER-COMPTES
  // =======================================================================
  async function deleteAccountAsModerator(target) {
    if (!authSession || !authSession.isOwner || !target || !target.uid) return;
    const uid = target.uid;
    if (uid === authSession.uid) {
      showToast('Tu ne peux pas supprimer ton propre compte modérateur.', true);
      return;
    }

    const loginDisp = target.login || formatDisplayIdentifier(target.email);

    try {
      await rtdbFetch(`/deleted_users/${encodeURIComponent(uid)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid,
          login: loginDisp,
          displayName: target.displayName || loginDisp,
          deletedAt: Date.now()
        })
      });

      try {
        const utRes = await rtdbFetch(`/user_threads/${encodeURIComponent(uid)}.json`, { cache: 'no-store' });
        if (utRes.ok) {
          const utObj = (await utRes.json()) || {};
          await Promise.all(Object.keys(utObj).map(async (otherUid) => {
            const threadId = getThreadId(uid, otherUid);
            await rtdbFetch(`/threads/${encodeURIComponent(threadId)}.json`, { method: 'DELETE' }).catch(() => {});
            await rtdbFetch(`/user_threads/${encodeURIComponent(otherUid)}/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
          }));
        }
      } catch (e) {}

      try {
        const unRes = await rtdbFetch('/usernames.json', { cache: 'no-store' });
        if (unRes.ok) {
          const unObj = (await unRes.json()) || {};
          const keysToDel = Object.keys(unObj).filter((k) => unObj[k] && unObj[k].uid === uid);
          const directKey = toUsernameKey(loginDisp);
          if (directKey && !keysToDel.includes(directKey)) keysToDel.push(directKey);
          await Promise.all(keysToDel.map((k) =>
            rtdbFetch(`/usernames/${encodeURIComponent(k)}.json`, { method: 'DELETE' }).catch(() => {})
          ));
        }
      } catch (e) {}

      try {
        // Nettoyer l'affiliation si l'utilisateur était élève d'un coach
        const scRes = await rtdbFetch(`/student_coach/${encodeURIComponent(uid)}.json`, { cache: 'no-store' });
        if (scRes.ok) {
          const sc = await scRes.json();
          if (sc && sc.coachUid) {
            await rtdbFetch(`/coach_affiliations/${encodeURIComponent(sc.coachUid)}/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }).catch(() => {});
            if (sc.progressSlot) {
              await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(sc.coachUid)}/${encodeURIComponent(sc.progressSlot)}.json`, { method: 'DELETE' }).catch(() => {});
            }
          }
        }
        // Nettoyer les élèves si l'utilisateur était coach
        const caRes = await rtdbFetch(`/coach_affiliations/${encodeURIComponent(uid)}.json`, { cache: 'no-store' });
        if (caRes.ok) {
          const caObj = (await caRes.json()) || {};
          await Promise.all(Object.keys(caObj).map((stUid) =>
            rtdbFetch(`/student_coach/${encodeURIComponent(stUid)}.json`, { method: 'DELETE' }).catch(() => {})
          ));
        }
      } catch (e) {}

      await Promise.all([
        rtdbFetch(`/allowed_users/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/users/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/public_users/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/public_coaches/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        deleteCoachLookupEntries(target.displayName, target.login || target.email),
        rtdbFetch(`/user_threads/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/student_coach/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/coach_affiliations/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/coach_progress_slots/${encodeURIComponent(uid)}.json`, { method: 'DELETE' }),
        rtdbFetch(`/user_presence/${encodeURIComponent(uid)}.json`, { method: 'DELETE' })
      ]);
      delete adminPresenceCache[uid];

      const notifsToDel = adminNotifsCache.filter((n) => n && n.uid === uid);
      await Promise.all(notifsToDel.map((n) =>
        rtdbFetch(`/admin_notifications/${encodeURIComponent(n.id)}.json`, { method: 'DELETE' }).catch(() => {})
      ));

      try { localStorage.removeItem(getStorageKeyForUid(uid)); } catch (e) {}

      if (managedUser && managedUser.uid === uid) {
        await enterManagedAccount({ uid: authSession.uid });
      }
      if (activeChatPeer && activeChatPeer.uid === uid) {
        closeDirectChat();
      }

      await loadAdminDashboard();
      await loadMessagingDirectory();
      showToast(`Compte « ${target.displayName || loginDisp} » supprimé définitivement`);
    } catch (err) {
      showToast('Erreur lors de la suppression (vérifie les règles Firebase)', true);
    }
  }

  // ---- MESSAGERIE INTER-COMPTES ----
  let publicUsersCache = [];
  let userThreadsCache = {};
  let activeChatPeer = null;
  let activeChatMessages = [];
  let msgInboxPollTimer = null;
  let msgChatPollTimer = null;
  let lastKnownUnreadThreads = new Set();

  function getThreadId(uidA, uidB) {
    return [String(uidA), String(uidB)].sort().join('__');
  }

  function getUnreadMessageCount() {
    if (!authSession || offlineLocalMode) return 0;
    const myUid = authSession.uid;
    let unread = 0;
    Object.keys(userThreadsCache || {}).forEach((otherUid) => {
      const t = userThreadsCache[otherUid];
      if (!t || !t.lastAt) return;
      if (t.lastFromUid && t.lastFromUid !== myUid && (Number(t.lastAt) > (Number(t.lastReadAt) || 0))) {
        unread++;
      }
    });
    return unread;
  }

  function updateMessagingIndicators() {
    const unread = getUnreadMessageCount();
    const navDot = document.getElementById('nav-messages-dot');
    if (navDot) navDot.classList.toggle('hidden', unread === 0);

    const hubBadge = document.getElementById('hub-msg-unread-badge');
    if (hubBadge) {
      hubBadge.textContent = unread === 1 ? '1 non lu' : `${unread} non lus`;
      hubBadge.classList.toggle('hidden', unread === 0);
    }

    const hubDesc = document.getElementById('hub-msg-desc');
    if (hubDesc) {
      if (offlineLocalMode) {
        hubDesc.textContent = 'Connecte-toi pour envoyer des messages';
      } else if (unread > 0) {
        hubDesc.textContent = `${unread} conversation${unread > 1 ? 's' : ''} non lue${unread > 1 ? 's' : ''}`;
      } else {
        hubDesc.textContent = 'Discuter en privé avec les autres comptes';
      }
    }
  }

  async function loadMessagingDirectory(notifyNew = false) {
    if (offlineLocalMode || !authSession) {
      publicUsersCache = [];
      userThreadsCache = {};
      updateMessagingIndicators();
      renderMessagingContacts();
      return;
    }

    try {
      const myUid = authSession.uid;
      const utRes = await rtdbFetch(`/user_threads/${encodeURIComponent(myUid)}.json`, { cache: 'no-store' });

      const utObj = (utRes && utRes.ok) ? ((await utRes.json()) || {}) : {};
      const peerUids = Object.keys(utObj).filter((k) => k && k !== myUid && utObj[k] && Number(utObj[k].lastAt) > 0);

      // Charger uniquement les cartes publiques des personnes avec qui une conversation existe déjà (aucun annuaire)
      const peerCards = await Promise.all(peerUids.map(async (puid) => {
        try {
          const r = await rtdbFetch(`/public_users/${encodeURIComponent(puid)}.json`, { cache: 'no-store' });
          if (r.ok) {
            const u = await r.json();
            if (u && u.uid) {
              return {
                ...u,
                login: getPublicHandle(u.login),
                displayName: getPublicDisplayName(u, 'Membre')
              };
            }
          }
        } catch (e) {}
        return null;
      }));

      const knownMap = new Map();
      peerCards.forEach((u) => { if (u && u.uid) knownMap.set(u.uid, u); });
      publicUsersCache = Array.from(knownMap.values());

      if (utRes && utRes.ok) {
        if (notifyNew) {
          Object.keys(utObj).forEach((otherUid) => {
            const t = utObj[otherUid];
            if (!t || !t.lastAt || t.lastFromUid === myUid) return;
            const isUnread = Number(t.lastAt) > (Number(t.lastReadAt) || 0);
            const key = `${otherUid}_${t.lastAt}`;
            if (isUnread && !lastKnownUnreadThreads.has(key)) {
              const isViewingThisChat = !document.getElementById('tab-messages').classList.contains('hidden')
                && activeChatPeer && activeChatPeer.uid === otherUid;
              if (!isViewingThisChat) {
                const peer = publicUsersCache.find((u) => u.uid === otherUid);
                const senderName = getPublicDisplayName(peer || t, 'Nouveau message');
                showToast(`Message de ${senderName}`);
              }
            }
          });
        }
        userThreadsCache = utObj;
        lastKnownUnreadThreads = new Set(
          Object.keys(utObj)
            .filter((k) => utObj[k] && utObj[k].lastAt && utObj[k].lastFromUid !== myUid && Number(utObj[k].lastAt) > (Number(utObj[k].lastReadAt) || 0))
            .map((k) => `${k}_${utObj[k].lastAt}`)
        );
      }

      updateMessagingIndicators();
      if (!document.getElementById('tab-messages').classList.contains('hidden') && !activeChatPeer) {
        renderMessagingContacts();
      }
    } catch (e) {}
  }

  function startMessagingPolling() {
    stopMessagingPolling();
    if (offlineLocalMode || !authSession) return;
    loadMessagingDirectory(false);
    msgInboxPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadMessagingDirectory(true);
      }
    }, 20000);
  }

  function stopMessagingPolling() {
    if (msgInboxPollTimer) {
      clearInterval(msgInboxPollTimer);
      msgInboxPollTimer = null;
    }
    stopActiveChatPolling();
  }

  function startActiveChatPolling() {
    stopActiveChatPolling();
    if (offlineLocalMode || !authSession || !activeChatPeer) return;
    msgChatPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && !document.getElementById('tab-messages').classList.contains('hidden') && activeChatPeer) {
        loadActiveThreadMessages(false);
      }
    }, 4000);
  }

  function stopActiveChatPolling() {
    if (msgChatPollTimer) {
      clearInterval(msgChatPollTimer);
      msgChatPollTimer = null;
    }
  }

  function formatRelativeTimeFR(ts) {
    if (!ts) return '';
    const now = Date.now();
    const diffSec = Math.floor((now - ts) / 1000);
    if (diffSec < 60) return 'À l\'instant';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `Il y a ${diffMin} min`;
    const d = new Date(ts);
    const today = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    if (d.toDateString() === today.toDateString()) return `Aujourd'hui ${hh}:${mi}`;
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return `Hier ${hh}:${mi}`;
    return formatDateTimeFR(ts);
  }

  function buildContactCardButton(c, myUid) {
    const safeName = getPublicDisplayName(c, 'Membre');
    const safeHandle = getPublicHandle(c.login);
    const initial = (safeName || '?').trim().charAt(0).toUpperCase();
    const preview = c.meta && c.meta.lastText
      ? `${c.meta.lastFromUid === myUid ? 'Toi : ' : ''}${c.meta.lastText}`
      : (safeHandle ? `@${safeHandle} · Démarrer une discussion` : 'Démarrer une discussion');
    const timeStr = c.lastAt ? formatRelativeTimeFR(c.lastAt) : '';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `msg-contact-card ${c.isUnread ? 'unread' : ''}`;
    btn.dataset.chatUid = c.uid;
    btn.innerHTML = `
      <div class="msg-avatar ${c.role === 'owner' ? 'owner' : (c.role === 'coach' ? 'coach' : '')}">${escapeHTML(initial)}</div>
      <div class="msg-contact-main">
        <div class="msg-contact-top">
          <div style="display:flex; align-items:center; gap:6px; min-width:0;">
            <span class="msg-contact-name">${escapeHTML(safeName)}</span>
            ${c.role === 'owner' ? '<span class="badge badge-purple" style="padding:1px 6px; font-size:10px;">Mod</span>' : (c.role === 'coach' ? '<span class="badge badge-amber" style="padding:1px 6px; font-size:10px;">Coach</span>' : (c.role === 'independant' ? '<span class="badge badge-blue" style="padding:1px 6px; font-size:10px;">Indép.</span>' : ''))}
          </div>
          <span class="msg-contact-time tabular">${escapeHTML(timeStr)}</span>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div class="msg-contact-preview">${escapeHTML(preview)}</div>
          ${c.isUnread ? '<span class="badge badge-new" style="padding:1px 6px; font-size:10px; flex-shrink:0;">Nouveau</span>' : ''}
        </div>
      </div>
    `;
    return btn;
  }

  function resolveChatPeerByUid(uid) {
    const pub = publicUsersCache.find((u) => u.uid === uid);
    if (pub) {
      const safeHandle = getPublicHandle(pub.login);
      return {
        ...pub,
        displayName: getPublicDisplayName(pub, 'Membre'),
        login: safeHandle
      };
    }
    const t = userThreadsCache && userThreadsCache[uid];
    if (t) {
      const safeHandle = getPublicHandle(t.otherLogin);
      return {
        uid,
        displayName: getPublicDisplayName(t, 'Membre'),
        login: safeHandle,
        role: 'member'
      };
    }
    return null;
  }

  function renderMessagingContacts() {
    const recentSection = document.getElementById('msg-recent-section');
    const newChatForm = document.getElementById('msg-new-chat-form');
    const searchInp = document.getElementById('msg-search-input');
    const recentEl = document.getElementById('msg-recent-list');
    const recentCountEl = document.getElementById('msg-recent-count');
    const subEl = document.getElementById('msg-self-subtitle');
    if (!recentEl) return;

    if (offlineLocalMode || !authSession) {
      if (subEl) subEl.textContent = 'Connexion requise';
      if (newChatForm) newChatForm.classList.add('hidden');
      if (searchInp) searchInp.classList.add('hidden');
      if (recentSection) recentSection.classList.remove('hidden');
      if (recentCountEl) recentCountEl.textContent = '0';
      recentEl.innerHTML = `<div style="text-align:center; padding:24px 12px; color:var(--text-muted); font-size:13px;">Connecte-toi à ton compte Cloud pour accéder à tes messages privés.</div>`;
      return;
    }

    if (newChatForm) newChatForm.classList.remove('hidden');
    if (searchInp) searchInp.classList.remove('hidden');
    if (recentSection) recentSection.classList.remove('hidden');

    const myUid = authSession.uid;
    const myPubHandle = getPublicHandle(authSession.email);
    const myPubName = getPublicDisplayName({ displayName: authSession.displayName, login: myPubHandle }, 'Mon compte');
    if (subEl) {
      subEl.textContent = myPubHandle
        ? `Connecté en tant que ${myPubName} (@${myPubHandle})`
        : `Connecté en tant que ${myPubName} (e-mail masqué)`;
    }

    const query = (searchInp ? searchInp.value : '').trim().toLowerCase();

    // N'afficher QUE les comptes avec qui une conversation existe déjà
    const recentChats = Object.keys(userThreadsCache || {})
      .filter((otherUid) => otherUid && otherUid !== myUid && userThreadsCache[otherUid] && Number(userThreadsCache[otherUid].lastAt) > 0)
      .map((otherUid) => {
        const meta = userThreadsCache[otherUid];
        const pub = publicUsersCache.find((u) => u.uid === otherUid) || null;
        const safeHandle = getPublicHandle((pub && pub.login) || meta.otherLogin);
        const safeName = getPublicDisplayName(pub || meta, 'Membre');
        const lastAt = Number(meta.lastAt) || 0;
        const isUnread = Boolean(lastAt > (Number(meta.lastReadAt) || 0) && meta.lastFromUid !== myUid);
        return {
          uid: otherUid,
          displayName: safeName,
          login: safeHandle,
          role: (pub && pub.role) || 'member',
          meta,
          lastAt,
          isUnread
        };
      })
      .filter((u) => {
        if (!query) return true;
        return (u.displayName || '').toLowerCase().includes(query)
          || (u.login || '').toLowerCase().includes(query)
          || (u.meta && u.meta.lastText && u.meta.lastText.toLowerCase().includes(query));
      })
      .sort((a, b) => b.lastAt - a.lastAt);

    if (recentCountEl) recentCountEl.textContent = String(recentChats.length);

    recentEl.innerHTML = '';
    if (recentChats.length === 0) {
      recentEl.innerHTML = `<div class="msg-empty-recent">${query ? 'Aucune conversation ne correspond à ta recherche.' : 'Aucune conversation pour le moment. Saisis l\'identifiant exact d\'un contact ci-dessus pour démarrer une discussion.'}</div>`;
    } else {
      recentChats.forEach((c) => recentEl.appendChild(buildContactCardButton(c, myUid)));
    }
  }

  async function openDirectChat(peerObj) {
    if (offlineLocalMode || !authSession || !peerObj || !peerObj.uid) return;
    const safeHandle = getPublicHandle(peerObj.login);
    const safeName = getPublicDisplayName({ displayName: peerObj.displayName, login: safeHandle }, 'Membre');
    activeChatPeer = {
      ...peerObj,
      displayName: safeName,
      login: safeHandle
    };
    activeChatMessages = [];

    if (document.getElementById('tab-messages').classList.contains('hidden')) {
      switchTab('messages');
    }

    document.getElementById('msg-list-view').classList.add('hidden');
    document.getElementById('msg-chat-view').classList.remove('hidden');

    const initial = (safeName || '?').trim().charAt(0).toUpperCase();
    const avEl = document.getElementById('msg-peer-avatar');
    avEl.textContent = initial;
    avEl.className = `msg-avatar ${activeChatPeer.role === 'owner' ? 'owner' : (activeChatPeer.role === 'coach' ? 'coach' : '')}`;
    document.getElementById('msg-peer-name').textContent = safeName;
    const roleLabel = activeChatPeer.role === 'owner' ? 'Modérateur' : (activeChatPeer.role === 'coach' ? 'Coach' : (activeChatPeer.role === 'independant' ? 'Indépendant' : 'Membre'));
    document.getElementById('msg-peer-meta').textContent = safeHandle ? `@${safeHandle} · ${roleLabel}` : roleLabel;

    document.getElementById('msg-bubbles-list').innerHTML = `<div style="text-align:center; padding:24px; color:var(--text-muted); font-size:12.5px;">Chargement des messages...</div>`;
    await loadActiveThreadMessages(true);
    startActiveChatPolling();
  }

  function closeDirectChat() {
    stopActiveChatPolling();
    activeChatPeer = null;
    activeChatMessages = [];
    const lv = document.getElementById('msg-list-view');
    const cv = document.getElementById('msg-chat-view');
    if (lv) lv.classList.remove('hidden');
    if (cv) cv.classList.add('hidden');
    loadMessagingDirectory(false);
    renderMessagingContacts();
  }

  async function loadActiveThreadMessages(forceScroll = false) {
    if (!authSession || offlineLocalMode || !activeChatPeer) return;
    const myUid = authSession.uid;
    const peerUid = activeChatPeer.uid;
    const threadId = getThreadId(myUid, peerUid);

    try {
      const res = await rtdbFetch(`/threads/${encodeURIComponent(threadId)}/messages.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const obj = (await res.json()) || {};
      if (!activeChatPeer || activeChatPeer.uid !== peerUid) return;

      const msgs = Object.values(obj).filter((m) => m && m.id && m.text);
      msgs.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

      const prevLen = activeChatMessages.length;
      activeChatMessages = msgs;
      renderChatBubbles(forceScroll || msgs.length !== prevLen);

      const now = Date.now();
      if (userThreadsCache[peerUid]) {
        userThreadsCache[peerUid].lastReadAt = now;
      }
      rtdbFetch(`/user_threads/${encodeURIComponent(myUid)}/${encodeURIComponent(peerUid)}/lastReadAt.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(now)
      }).catch(() => {});
      updateMessagingIndicators();
    } catch (e) {
      if (forceScroll) {
        document.getElementById('msg-bubbles-list').innerHTML = `<div class="auth-error">Impossible de charger les messages. Vérifie que les nouvelles règles Firebase sont publiées.</div>`;
      }
    }
  }

  function renderChatBubbles(scrollToBottom = false) {
    const box = document.getElementById('msg-bubbles-list');
    if (!box) return;

    if (!activeChatMessages || activeChatMessages.length === 0) {
      box.innerHTML = `<div style="text-align:center; padding:32px 12px; color:var(--text-dim); font-size:12.5px;">Aucun message pour le moment.<br/>Envoie le premier message ci-dessous !</div>`;
      return;
    }

    const myUid = authSession ? authSession.uid : '';
    const canModDelete = Boolean(authSession && authSession.isOwner);
    box.innerHTML = '';

    activeChatMessages.forEach((m) => {
      const isMine = m.fromUid === myUid;
      const row = document.createElement('div');
      row.className = `msg-bubble-row ${isMine ? 'mine' : 'theirs'}`;

      if (m.kind === 'training' && m.training && Array.isArray(m.training.items)) {
        row.style.maxWidth = '94%';
        const tr = m.training;
        const totalSets = tr.items.reduce((acc, it) => acc + (parseInt(it.sets, 10) || 0), 0);
        const ownList = (!managedUser ? (state.customTemplates || []) : []);
        const alreadyTpl = ownList.find((t) => t.sharedFromMsgId === m.id);

        const exItemsHTML = tr.items.map((it, idx) => {
          const def = it.exDef || getExerciseAnySource(it.exId) || { name: it.exId, group: 'Autre' };
          const mLine = it.machine ? `<div style="font-size:10.5px; color:var(--text-muted);">Réglage : ${escapeHTML(it.machine)}</div>` : '';
          return `
            <div class="msg-training-ex-item">
              <div class="msg-training-ex-top">
                <span>${idx + 1}. ${escapeHTML(def.name || it.exId)}</span>
                <span class="tabular" style="color:var(--emerald-text); flex-shrink:0;">${escapeHTML(it.sets || 3)}×${escapeHTML(it.minReps || 6)}–${escapeHTML(it.maxReps || 10)}</span>
              </div>
              <div class="msg-training-ex-meta">${escapeHTML(def.group || 'Autre')}${def.brand ? ' · ' + escapeHTML(def.brand) : ''}${def.unilateral ? ' · Unilatéral' : ''}</div>
              ${mLine}
            </div>
          `;
        }).join('');

        let actionHTML = '';
        if (isMine) {
          actionHTML = `<div style="font-size:11px; color:var(--emerald-text); font-weight:700;">Training envoyé</div>`;
        } else if (alreadyTpl) {
          actionHTML = `
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="btn-secondary" data-open-shared-tpl="${escapeHTML(alreadyTpl.id)}" style="flex:1; padding:8px 10px; font-size:12px; color:var(--emerald-text); border-color:var(--emerald-border);">✓ Ajouté · Ouvrir la séance</button>
            </div>
          `;
        } else {
          actionHTML = `
            <button type="button" class="btn-primary" data-import-training-msg="${escapeHTML(m.id)}" style="padding:9px 12px; font-size:12.5px; border-radius:10px;">
              + Ajouter à mes séances
            </button>
          `;
        }

        row.innerHTML = `
          <div class="msg-training-card">
            <div class="msg-training-head">
              <div>
                <span class="badge badge-purple" style="font-size:10px;">Training partagé</span>
                <div class="msg-training-title">${escapeHTML(tr.name || 'Training')}</div>
                ${tr.subtitle ? `<div class="msg-training-sub">${escapeHTML(tr.subtitle)}</div>` : ''}
              </div>
              <span class="badge badge-neutral tabular" style="flex-shrink:0;">${tr.items.length} exos · ${totalSets} sér.</span>
            </div>
            ${m.note ? `<div class="msg-training-note">${escapeHTML(m.note)}</div>` : ''}
            <details class="msg-training-details" ${tr.items.length <= 6 ? 'open' : ''}>
              <summary>Voir le détail des ${tr.items.length} exercice${tr.items.length > 1 ? 's' : ''}</summary>
              <div class="msg-training-ex-list">${exItemsHTML}</div>
            </details>
            ${actionHTML}
          </div>
          <div class="msg-bubble-meta">
            <span class="tabular">${formatDateTimeFR(m.createdAt)}</span>
            ${(isMine || canModDelete) ? `<button type="button" class="msg-del-btn" data-msg-del="${escapeHTML(m.id)}" title="Supprimer le message">✕</button>` : ''}
          </div>
        `;
      } else {
        row.innerHTML = `
          <div class="msg-bubble">${escapeHTML(m.text)}</div>
          <div class="msg-bubble-meta">
            <span class="tabular">${formatDateTimeFR(m.createdAt)}</span>
            ${(isMine || canModDelete) ? `<button type="button" class="msg-del-btn" data-msg-del="${escapeHTML(m.id)}" title="Supprimer le message">✕</button>` : ''}
          </div>
        `;
      }
      box.appendChild(row);
    });

    if (scrollToBottom) {
      box.scrollTop = box.scrollHeight;
    }
  }

  async function renderMessagesTab() {
    if (activeChatPeer) {
      document.getElementById('msg-list-view').classList.add('hidden');
      document.getElementById('msg-chat-view').classList.remove('hidden');
      await loadActiveThreadMessages(true);
      startActiveChatPolling();
    } else {
      document.getElementById('msg-list-view').classList.remove('hidden');
      document.getElementById('msg-chat-view').classList.add('hidden');
      await loadMessagingDirectory(false);
      renderMessagingContacts();
    }
  }

  document.getElementById('msg-refresh-list-btn').addEventListener('click', async () => {
    await loadMessagingDirectory(false);
    renderMessagingContacts();
    showToast('Messagerie actualisée');
  });

  document.getElementById('msg-new-chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (offlineLocalMode || !authSession) return;
    const inp = document.getElementById('msg-new-handle');
    const btn = document.getElementById('msg-new-handle-btn');
    const raw = (inp.value || '').trim().replace(/^@+/, '').toLowerCase();
    if (!raw) return;
    if (raw.includes('@')) {
      showToast('Recherche par e-mail désactivée : utilise un identifiant (pseudo) exact.', true);
      return;
    }
    const key = toUsernameKey(raw);
    if (!key) {
      showToast('Identifiant invalide.', true);
      return;
    }
    btn.disabled = true;
    btn.textContent = '...';
    try {
      const uRes = await rtdbFetch(`/usernames/${encodeURIComponent(key)}.json`, { cache: 'no-store' });
      const uEntry = uRes.ok ? await uRes.json() : null;
      if (!uEntry || !uEntry.uid) {
        showToast('Aucun compte trouvé avec cet identifiant exact.', true);
        return;
      }
      if (uEntry.uid === authSession.uid) {
        showToast('C\'est ton propre identifiant !', true);
        return;
      }
      const pRes = await rtdbFetch(`/public_users/${encodeURIComponent(uEntry.uid)}.json`, { cache: 'no-store' });
      const pCard = pRes.ok ? await pRes.json() : null;
      if (!pCard || pCard.active === false) {
        showToast('Ce compte n\'est pas disponible.', true);
        return;
      }
      const peer = {
        uid: pCard.uid || uEntry.uid,
        displayName: getPublicDisplayName(pCard, getPublicHandle(uEntry.login) || 'Membre'),
        login: getPublicHandle(pCard.login || uEntry.login),
        role: pCard.role || 'member',
        isCoach: Boolean(pCard.isCoach)
      };
      if (!publicUsersCache.some((u) => u.uid === peer.uid)) {
        publicUsersCache.push(peer);
      }
      inp.value = '';
      await openDirectChat(peer);
    } catch (err) {
      showToast('Recherche impossible pour le moment.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Ouvrir';
    }
  });

  document.getElementById('msg-search-input').addEventListener('input', renderMessagingContacts);

  document.getElementById('msg-list-view').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-chat-uid]');
    if (!card) return;
    const peer = resolveChatPeerByUid(card.dataset.chatUid);
    if (peer) openDirectChat(peer);
  });

  document.getElementById('msg-back-btn').addEventListener('click', closeDirectChat);
  document.getElementById('msg-refresh-chat-btn').addEventListener('click', () => loadActiveThreadMessages(true));

  document.getElementById('msg-bubbles-list').addEventListener('click', async (e) => {
    const impBtn = e.target.closest('button[data-import-training-msg]');
    if (impBtn) {
      importSharedTrainingFromMessage(impBtn.dataset.importTrainingMsg);
      return;
    }
    const openBtn = e.target.closest('button[data-open-shared-tpl]');
    if (openBtn) {
      const tplId = openBtn.dataset.openSharedTpl;
      if (!managedUser && getTemplateById(tplId)) {
        state.activeType = tplId;
        sessionSubTab = 'workout';
        persistState();
        switchTab('session');
      }
      return;
    }
    const delBtn = e.target.closest('button[data-msg-del]');
    if (!delBtn || !activeChatPeer || !authSession) return;
    const msgId = delBtn.dataset.msgDel;
    const threadId = getThreadId(authSession.uid, activeChatPeer.uid);
    const res = await rtdbFetch(`/threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(msgId)}.json`, {
      method: 'DELETE'
    });
    if (res.ok) {
      activeChatMessages = activeChatMessages.filter((m) => m.id !== msgId);
      renderChatBubbles(false);
      showToast('Message supprimé');
    }
  });

  document.getElementById('msg-send-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!authSession || offlineLocalMode || !activeChatPeer) return;
    const inp = document.getElementById('msg-input');
    const text = inp.value.trim();
    if (!text) return;

    const btn = document.getElementById('msg-send-btn');
    btn.disabled = true;

    const myUid = authSession.uid;
    const myLogin = getPublicHandle(authSession.email);
    const myName = getPublicDisplayName({ displayName: authSession.displayName, login: myLogin }, 'Membre');
    const peerUid = activeChatPeer.uid;
    const threadId = getThreadId(myUid, peerUid);
    const now = Date.now();
    const msgId = `m_${now}_${Math.random().toString(36).slice(2, 7)}`;

    const msgObj = {
      id: msgId,
      fromUid: myUid,
      fromName: myName,
      text,
      createdAt: now
    };

    try {
      const res = await rtdbFetch(`/threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(msgId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msgObj)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);

      const preview = text.length > 90 ? text.slice(0, 90) + '…' : text;
      await Promise.all([
        rtdbFetch(`/user_threads/${encodeURIComponent(myUid)}/${encodeURIComponent(peerUid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            threadId,
            otherUid: peerUid,
            otherName: activeChatPeer.displayName || activeChatPeer.login || 'Membre',
            otherLogin: getPublicHandle(activeChatPeer.login),
            lastText: preview,
            lastFromUid: myUid,
            lastAt: now,
            lastReadAt: now
          })
        }),
        rtdbFetch(`/user_threads/${encodeURIComponent(peerUid)}/${encodeURIComponent(myUid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            threadId,
            otherUid: myUid,
            otherName: myName,
            otherLogin: myLogin,
            lastText: preview,
            lastFromUid: myUid,
            lastAt: now
          })
        })
      ]);

      inp.value = '';
      activeChatMessages.push(msgObj);
      userThreadsCache[peerUid] = {
        ...(userThreadsCache[peerUid] || {}),
        threadId,
        otherUid: peerUid,
        lastText: preview,
        lastFromUid: myUid,
        lastAt: now,
        lastReadAt: now
      };
      renderChatBubbles(true);
      updateMessagingIndicators();
    } catch (err) {
      showToast('Envoi impossible (vérifie les règles Firebase)', true);
    } finally {
      btn.disabled = false;
      inp.focus();
    }
  });


  // =======================================================================
  // 10C. RANG COACH, AFFILIATIONS ÉLÈVES & CONSULTATION LECTURE SEULE
  // =======================================================================
  let myCoachAffiliation = null; // { coachUid, coachName, coachLogin, status, requestedAt, acceptedAt }
  let coachAffiliationsCache = []; // [{ studentUid, studentName, studentLogin, status, ... }]
  let coachPollTimer = null;
  let knownCoachPendingUids = new Set();
  let myCoachProgressSlotValid = false;
  let coachProgressSlotsCache = {};
  let coachMaxProgressStudentsCache = DEFAULT_COACH_MAX_PROGRESS_STUDENTS;

  async function refreshMyAccountRole() {
    if (offlineLocalMode || !authSession || !authSession.uid) return;
    try {
      const res = await rtdbFetch(`/allowed_users/${encodeURIComponent(authSession.uid)}.json`, { cache: 'no-store' });
      if (!res.ok) return;
      const prof = await res.json();
      if (!prof || typeof prof !== 'object') return;
      const nextRole = normalizeUserRole(prof.role, authSession.isOwner);
      const nextIsCoach = Boolean(nextRole === 'coach' || prof.isCoach);
      const nextQuota = normalizeCoachQuota(prof.maxProgressStudents);
      const changed = (authSession.role !== nextRole)
        || (Boolean(authSession.isCoach) !== nextIsCoach)
        || (normalizeCoachQuota(authSession.maxProgressStudents) !== nextQuota);
      if (changed) {
        saveAuthSession({
          ...authSession,
          role: nextRole,
          isCoach: nextIsCoach,
          maxProgressStudents: nextQuota,
          displayName: prof.displayName || authSession.displayName
        });
        coachMaxProgressStudentsCache = nextQuota;
        ensureUserDirectoryAndUsername(authSession);
        if (isCurrentUserCoach()) {
          loadCoachDashboard();
          startCoachPolling();
        } else {
          stopCoachPolling();
        }
        renderHomeTab();
        renderSettingsTab();
        if (!document.getElementById('tab-progress').classList.contains('hidden')) {
          renderProgressTab();
        }
      }
    } catch (e) {}
  }

  async function loadMyCoachAffiliation() {
    if (offlineLocalMode || !authSession || !authSession.uid) {
      myCoachAffiliation = null;
      myCoachProgressSlotValid = false;
      renderCoachAffiliationBox();
      return;
    }
    const prevAllowed = isStudentAllowedProgressByCoach();
    try {
      const res = await rtdbFetch(`/student_coach/${encodeURIComponent(authSession.uid)}.json`, { cache: 'no-store' });
      if (res.ok) {
        myCoachAffiliation = await res.json();
      }
    } catch (e) {}

    // Vérifier côté serveur que le slot Progrès attribué par le coach existe et appartient bien à cet élève
    let slotOk = false;
    if (
      myCoachAffiliation &&
      myCoachAffiliation.status === 'accepted' &&
      myCoachAffiliation.allowProgress === true &&
      myCoachAffiliation.coachUid &&
      myCoachAffiliation.progressSlot
    ) {
      try {
        const sRes = await rtdbFetch(
          `/coach_progress_slots/${encodeURIComponent(myCoachAffiliation.coachUid)}/${encodeURIComponent(myCoachAffiliation.progressSlot)}.json`,
          { cache: 'no-store' }
        );
        if (sRes.ok) {
          const sData = await sRes.json();
          if (sData && sData.studentUid === authSession.uid) {
            slotOk = true;
          }
        }
      } catch (e) {}
    }
    myCoachProgressSlotValid = slotOk;

    renderCoachAffiliationBox();
    const nextAllowed = isStudentAllowedProgressByCoach();
    if (prevAllowed !== nextAllowed) {
      renderHomeTab();
      if (!document.getElementById('tab-progress').classList.contains('hidden')) {
        renderProgressTab();
      }
    }
  }

  function renderCoachAffiliationBox() {
    const box = document.getElementById('coach-affiliation-box');
    const content = document.getElementById('coach-affiliation-content');
    if (!box || !content) return;

    // Visible pour tout utilisateur connecté quand il consulte son propre compte
    const showBox = Boolean(authSession && !offlineLocalMode && !managedUser);
    box.classList.toggle('hidden', !showBox);
    if (!showBox) return;

    if (myCoachAffiliation && myCoachAffiliation.coachUid) {
      const isAccepted = myCoachAffiliation.status === 'accepted';
      const coachPub = (publicUsersCache || []).find((u) => u.uid === myCoachAffiliation.coachUid);
      const cLogin = getPublicHandle((coachPub && coachPub.login) || myCoachAffiliation.coachLogin);
      const cName = getPublicDisplayName(coachPub || myCoachAffiliation, 'Coach');

      content.innerHTML = `
        <div class="coach-affil-status ${isAccepted ? 'accepted' : 'pending'}">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div>
              <strong style="font-size:14px; color:var(--text-strong);">${escapeHTML(cName)}</strong>
              ${cLogin ? `<span style="font-size:12px; color:var(--text-muted);"> (@${escapeHTML(cLogin)})</span>` : ''}
            </div>
            <span class="badge ${isAccepted ? 'badge-emerald' : 'badge-amber'}">${isAccepted ? 'Affilié' : 'En attente'}</span>
          </div>
          <div style="font-size:12px; color:var(--text-muted); line-height:1.4;">
            ${isAccepted
              ? `Ton coach peut consulter tes trainings, tes entraînements et ton volume hebdomadaire (en lecture seule).<br/><strong style="color:${isStudentAllowedProgressByCoach() ? 'var(--emerald-text)' : 'var(--amber-text)'};">${isStudentAllowedProgressByCoach() ? '✓ Accès au menu Progrès autorisé par ton coach' : '🔒 Menu Progrès verrouillé par ton coach'}</strong>`
              : `Demande envoyée le ${formatDateTimeFR(myCoachAffiliation.requestedAt)}. En attente d'acceptation par le coach.`}
          </div>
          <div class="actions-row">
            ${isAccepted ? `<button id="affil-msg-coach-btn" type="button" class="btn-secondary" style="flex:1; color:var(--blue-text); border-color:var(--blue-border);">Écrire au coach</button>` : ''}
            <button id="affil-leave-btn" type="button" class="btn-danger" style="flex:1;">${isAccepted ? 'Me désaffilier' : 'Annuler la demande'}</button>
          </div>
        </div>
      `;
      return;
    }

    resetCoachAffiliationLookupState();
    content.innerHTML = `
      <form id="affil-request-form" style="display:grid; grid-template-columns:1fr; gap:8px;" autocomplete="off">
        <div>
          <label for="affil-coach-input" class="field-label">Nom ou identifiant exact du coach</label>
          <input id="affil-coach-input" type="text" class="text-input" placeholder="Ex : Thomas ou thomas" autocapitalize="none" autocomplete="off" required />
          <div id="affil-coach-hint" class="id-check-hint hidden"></div>
        </div>
        <div id="affil-coach-found-banner" class="coach-found-notif hidden" role="status" aria-live="polite"></div>
        <div style="font-size:11px; color:var(--text-dim);">Aucun annuaire public : les comptes coachs et les adresses e-mail restent privés.</div>
        <button id="affil-request-btn" type="submit" class="btn-secondary" style="width:100%; border-color:var(--amber-border); color:var(--amber-text-soft);">
          Demander mon affiliation à ce coach
        </button>
      </form>
    `;
  }

  let affilLookupTimer = null;
  let affilLookupSeq = 0;
  let affilMatchedCoach = null;
  let affilMatchedRaw = '';
  let affilLastNotifiedUid = '';

  function resetCoachAffiliationLookupState() {
    if (affilLookupTimer) {
      clearTimeout(affilLookupTimer);
      affilLookupTimer = null;
    }
    affilLookupSeq += 1;
    affilMatchedCoach = null;
    affilMatchedRaw = '';
    affilLastNotifiedUid = '';
  }

  function setAffilButtonMatchedState(coachObj) {
    const btn = document.getElementById('affil-request-btn');
    if (!btn) return;
    if (coachObj) {
      btn.textContent = `Demander mon affiliation à ${coachObj.displayName}`;
      btn.style.borderColor = 'var(--emerald-border)';
      btn.style.color = 'var(--emerald-text)';
    } else {
      btn.textContent = 'Demander mon affiliation à ce coach';
      btn.style.borderColor = 'var(--amber-border)';
      btn.style.color = 'var(--amber-text-soft)';
    }
  }

  function renderCoachFoundBanner(coachObj) {
    const banner = document.getElementById('affil-coach-found-banner');
    if (!banner) return;
    if (!coachObj) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    const handleTxt = coachObj.login ? ` (@${escapeHTML(coachObj.login)})` : '';
    banner.innerHTML = `
      <div class="coach-found-notif-left">
        <div class="coach-found-notif-icon" aria-hidden="true">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <div style="min-width:0;">
          <div style="font-size:12.5px; font-weight:800; color:var(--text-strong); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
            Coach trouvé : ${escapeHTML(coachObj.displayName)}
          </div>
          <div style="font-size:11px; color:var(--emerald-text); margin-top:1px;">
            Compte Coach vérifié${handleTxt}
          </div>
        </div>
      </div>
      <span class="badge badge-emerald" style="flex-shrink:0;">Coach</span>
    `;
    banner.classList.remove('hidden');
  }

  async function resolveCoachByExactNameOrHandle(rawInput) {
    const cleaned = String(rawInput || '').trim().replace(/^@+/, '');
    if (!cleaned) return { error: 'Entre le nom ou l\'identifiant exact de ton coach.' };
    if (cleaned.includes('@')) {
      return { error: 'Recherche par e-mail désactivée : utilise le nom ou le pseudo exact du coach.' };
    }

    let foundUid = '';
    let fallbackName = '';
    let fallbackLogin = '';

    // 1. Recherche exacte dans /coach_lookup/{key} (nom affiché ou pseudo d'un coach actif)
    const lookupKey = toCoachLookupKey(cleaned);
    if (lookupKey) {
      try {
        const r = await rtdbFetch(`/coach_lookup/${encodeURIComponent(lookupKey)}.json`, { cache: 'no-store' });
        if (r.ok) {
          const entry = await r.json();
          if (entry && entry.uid) {
            foundUid = entry.uid;
            fallbackName = entry.displayName || '';
            fallbackLogin = entry.login || '';
          }
        }
      } catch (e) {}
    }

    // 2. Repli exact dans /usernames/{key} (pseudo exact)
    if (!foundUid) {
      const uKey = toUsernameKey(cleaned.toLowerCase());
      if (uKey) {
        try {
          const r = await rtdbFetch(`/usernames/${encodeURIComponent(uKey)}.json`, { cache: 'no-store' });
          if (r.ok) {
            const entry = await r.json();
            if (entry && entry.uid) {
              foundUid = entry.uid;
              fallbackLogin = entry.login || '';
            }
          }
        } catch (e) {}
      }
    }

    if (!foundUid) {
      return { error: 'Aucun coach trouvé avec ce nom ou cet identifiant exact.' };
    }
    if (authSession && foundUid === authSession.uid) {
      return { error: 'Tu ne peux pas t\'affilier à ton propre compte !' };
    }

    // 3. Vérification individuelle du statut Coach actif (aucune liste chargée)
    let card = null;
    try {
      const pRes = await rtdbFetch(`/public_users/${encodeURIComponent(foundUid)}.json`, { cache: 'no-store' });
      if (pRes.ok) card = await pRes.json();
    } catch (e) {}

    if (!card || card.active === false || !(card.role === 'coach' || card.isCoach === true)) {
      return { error: 'Aucun coach trouvé avec ce nom ou cet identifiant exact.' };
    }

    const safeHandle = getPublicHandle(card.login || fallbackLogin);
    return {
      coach: {
        uid: card.uid || foundUid,
        displayName: getPublicDisplayName({ displayName: card.displayName || fallbackName, login: safeHandle }, 'Coach'),
        login: safeHandle,
        role: card.role || 'coach',
        isCoach: true
      }
    };
  }

  document.getElementById('affil-refresh-btn').addEventListener('click', async () => {
    await loadMyCoachAffiliation();
    showToast('Statut d\'affiliation actualisé');
  });

  document.getElementById('coach-affiliation-content').addEventListener('input', (e) => {
    if (!e.target || e.target.id !== 'affil-coach-input') return;
    if (!authSession || offlineLocalMode) return;

    const raw = e.target.value || '';
    const trimmed = raw.trim().replace(/^@+/, '');
    const hint = document.getElementById('affil-coach-hint');

    if (affilLookupTimer) {
      clearTimeout(affilLookupTimer);
      affilLookupTimer = null;
    }
    affilLookupSeq += 1;
    affilMatchedCoach = null;
    affilMatchedRaw = '';
    renderCoachFoundBanner(null);
    setAffilButtonMatchedState(null);

    if (trimmed.length < 2) {
      affilLastNotifiedUid = '';
      if (hint) { hint.className = 'id-check-hint hidden'; hint.textContent = ''; }
      return;
    }
    if (trimmed.includes('@')) {
      affilLastNotifiedUid = '';
      if (hint) {
        hint.className = 'id-check-hint taken';
        hint.textContent = 'Recherche par e-mail désactivée : utilise le nom ou le pseudo exact du coach.';
      }
      return;
    }

    if (hint) {
      hint.className = 'id-check-hint checking';
      hint.textContent = 'Vérification...';
    }

    const seq = affilLookupSeq;
    affilLookupTimer = setTimeout(async () => {
      affilLookupTimer = null;
      const resLookup = await resolveCoachByExactNameOrHandle(raw);
      if (seq !== affilLookupSeq) return;
      const curHint = document.getElementById('affil-coach-hint');

      if (resLookup && resLookup.coach) {
        affilMatchedCoach = resLookup.coach;
        affilMatchedRaw = raw.trim();
        if (curHint) { curHint.className = 'id-check-hint hidden'; curHint.textContent = ''; }
        renderCoachFoundBanner(resLookup.coach);
        setAffilButtonMatchedState(resLookup.coach);
        if (affilLastNotifiedUid !== resLookup.coach.uid) {
          affilLastNotifiedUid = resLookup.coach.uid;
          showToast(`Coach trouvé : ${resLookup.coach.displayName} ✓`);
        }
      } else {
        affilLastNotifiedUid = '';
        renderCoachFoundBanner(null);
        setAffilButtonMatchedState(null);
        if (curHint) {
          curHint.className = 'id-check-hint taken';
          curHint.textContent = (resLookup && resLookup.error) || 'Aucun coach trouvé avec ce nom ou cet identifiant exact.';
        }
      }
    }, 420);
  });

  document.getElementById('coach-affiliation-content').addEventListener('submit', async (e) => {
    if (!e.target || e.target.id !== 'affil-request-form') return;
    e.preventDefault();
    if (!authSession || offlineLocalMode) return;

    const inp = document.getElementById('affil-coach-input');
    const btn = document.getElementById('affil-request-btn');
    const raw = inp ? inp.value : '';
    if (!raw.trim()) {
      showToast('Entre le nom ou l\'identifiant exact de ton coach.', true);
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Recherche...';
    }
    try {
      let coachObj = (affilMatchedCoach && affilMatchedRaw === raw.trim()) ? affilMatchedCoach : null;
      if (!coachObj) {
        const resLookup = await resolveCoachByExactNameOrHandle(raw);
        if (resLookup.error || !resLookup.coach) {
          renderCoachFoundBanner(null);
          setAffilButtonMatchedState(null);
          const curHint = document.getElementById('affil-coach-hint');
          if (curHint) {
            curHint.className = 'id-check-hint taken';
            curHint.textContent = resLookup.error || 'Coach introuvable.';
          }
          showToast(resLookup.error || 'Coach introuvable.', true);
          return;
        }
        coachObj = resLookup.coach;
        renderCoachFoundBanner(coachObj);
      }
      const coachUid = coachObj.uid;
      const myUid = authSession.uid;
      const myLogin = getPublicHandle(authSession.email);
      const myName = getPublicDisplayName({ displayName: authSession.displayName, login: myLogin }, 'Membre');
      const now = Date.now();
      const payload = {
        coachUid,
        coachName: coachObj.displayName,
        coachLogin: coachObj.login,
        studentUid: myUid,
        studentName: myName,
        studentLogin: myLogin,
        status: 'pending',
        requestedAt: now
      };

      const [r1, r2] = await Promise.all([
        rtdbFetch(`/coach_affiliations/${encodeURIComponent(coachUid)}/${encodeURIComponent(myUid)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }),
        rtdbFetch(`/student_coach/${encodeURIComponent(myUid)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      ]);

      if (r1.ok && r2.ok) {
        myCoachAffiliation = payload;
        if (!publicUsersCache.some((u) => u.uid === coachUid)) {
          publicUsersCache.push(coachObj);
        }
        renderCoachAffiliationBox();
        logUserActivity('coach', `A demandé son affiliation au coach ${payload.coachName}`, false);
        resetCoachAffiliationLookupState();
        showToast(`Coach trouvé : ${payload.coachName} — demande envoyée !`);
      } else {
        showToast('Impossible d\'envoyer la demande (publie les règles Firebase v14)', true);
      }
    } catch (err) {
      showToast('Erreur réseau lors de la demande.', true);
    } finally {
      const curBtn = document.getElementById('affil-request-btn');
      if (curBtn) {
        curBtn.disabled = false;
        setAffilButtonMatchedState(affilMatchedCoach);
      }
    }
  });

  document.getElementById('coach-affiliation-content').addEventListener('click', async (e) => {
    if (!authSession || offlineLocalMode) return;
    const myUid = authSession.uid;

    if (e.target.closest('#affil-msg-coach-btn') && myCoachAffiliation && myCoachAffiliation.coachUid) {
      const coachObj = resolveChatPeerByUid(myCoachAffiliation.coachUid) || {
        uid: myCoachAffiliation.coachUid,
        displayName: myCoachAffiliation.coachName || 'Coach',
        login: myCoachAffiliation.coachLogin || '',
        role: 'coach'
      };
      openDirectChat(coachObj);
      return;
    }

    if (e.target.closest('#affil-leave-btn') && myCoachAffiliation && myCoachAffiliation.coachUid) {
      const isAcc = myCoachAffiliation.status === 'accepted';
      const cUid = myCoachAffiliation.coachUid;
      const cName = myCoachAffiliation.coachName || 'ce coach';
      const pSlot = myCoachAffiliation.progressSlot || '';
      openConfirm(
        isAcc ? `Te désaffilier de ${cName} ?` : `Annuler la demande vers ${cName} ?`,
        isAcc ? 'Ce coach n\'aura plus accès à tes entraînements ni à ton volume.' : 'Ta demande d\'affiliation en attente sera supprimée.',
        async () => {
          const delTasks = [
            rtdbFetch(`/coach_affiliations/${encodeURIComponent(cUid)}/${encodeURIComponent(myUid)}.json`, { method: 'DELETE' }).catch(() => {}),
            rtdbFetch(`/student_coach/${encodeURIComponent(myUid)}.json`, { method: 'DELETE' }).catch(() => {})
          ];
          if (pSlot) {
            delTasks.push(rtdbFetch(`/coach_progress_slots/${encodeURIComponent(cUid)}/${encodeURIComponent(pSlot)}.json`, { method: 'DELETE' }).catch(() => {}));
          }
          await Promise.all(delTasks);
          myCoachAffiliation = null;
          myCoachProgressSlotValid = false;
          renderCoachAffiliationBox();
          renderHomeTab();
          if (!document.getElementById('tab-progress').classList.contains('hidden')) renderProgressTab();
          showToast(isAcc ? 'Affiliation terminée' : 'Demande annulée');
        }
      );
    }
  });

  function updateCoachPendingIndicators() {
    const isCoach = isCurrentUserCoach();
    const pendingCnt = isCoach ? coachAffiliationsCache.filter((a) => a.status === 'pending').length : 0;

    const hubBadge = document.getElementById('hub-coach-pending-badge');
    if (hubBadge) {
      hubBadge.textContent = pendingCnt === 1 ? '1 demande' : `${pendingCnt} demandes`;
      hubBadge.classList.toggle('hidden', pendingCnt === 0);
    }

    const setCoachBadge = document.getElementById('settings-coach-badge');
    if (setCoachBadge) {
      setCoachBadge.textContent = String(pendingCnt);
      setCoachBadge.classList.toggle('hidden', pendingCnt === 0);
    }

    const pendingPill = document.getElementById('coach-pending-pill');
    if (pendingPill) {
      pendingPill.textContent = String(pendingCnt);
      pendingPill.classList.toggle('hidden', pendingCnt === 0);
    }

    // Afficher aussi la pastille sur Menu & Réglages si un coach non-owner a des demandes en attente
    if (isCoach && !(authSession && authSession.isOwner)) {
      const navHomeDot = document.getElementById('nav-home-dot');
      if (navHomeDot) navHomeDot.classList.toggle('hidden', pendingCnt === 0);
      const navSetDot = document.getElementById('nav-settings-dot');
      if (navSetDot) navSetDot.classList.toggle('hidden', pendingCnt === 0);
    }
  }

  function getCoachActiveProgressSlotForStudent(suid) {
    if (!suid || !coachProgressSlotsCache || typeof coachProgressSlotsCache !== 'object') return '';
    const validKeys = getSlotKeysForQuota(coachMaxProgressStudentsCache);
    for (const k of validKeys) {
      const entry = coachProgressSlotsCache[k];
      if (entry && entry.studentUid === suid) return k;
    }
    return '';
  }

  function getCoachProgressQuotaUsage() {
    const maxSlots = normalizeCoachQuota(coachMaxProgressStudentsCache);
    const validKeys = getSlotKeysForQuota(maxSlots);
    const acceptedUids = new Set(
      coachAffiliationsCache.filter((a) => a.status === 'accepted').map((a) => a.studentUid)
    );
    const usedByStudent = new Map();
    const freeKeys = [];
    validKeys.forEach((k) => {
      const entry = coachProgressSlotsCache && coachProgressSlotsCache[k];
      const suid = entry && entry.studentUid;
      if (suid && acceptedUids.has(suid) && !usedByStudent.has(suid)) {
        usedByStudent.set(suid, k);
      } else {
        freeKeys.push(k);
      }
    });
    return {
      used: usedByStudent.size,
      max: maxSlots,
      remaining: Math.max(0, maxSlots - usedByStudent.size),
      usedByStudent,
      freeKeys
    };
  }

  async function loadCoachDashboard(notifyNew = false) {
    if (!isCurrentUserCoach()) {
      coachAffiliationsCache = [];
      coachProgressSlotsCache = {};
      updateCoachPendingIndicators();
      return;
    }

    try {
      const myUid = authSession.uid;
      const [res, slotsRes, quotaRes] = await Promise.all([
        rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}.json`, { cache: 'no-store' }),
        rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}.json`, { cache: 'no-store' }).catch(() => ({ ok: false })),
        rtdbFetch(`/allowed_users/${encodeURIComponent(myUid)}/maxProgressStudents.json`, { cache: 'no-store' }).catch(() => ({ ok: false }))
      ]);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const obj = (await res.json()) || {};
      const list = Object.values(obj).filter((a) => a && a.studentUid);

      if (quotaRes && quotaRes.ok) {
        const qVal = await quotaRes.json();
        coachMaxProgressStudentsCache = normalizeCoachQuota(qVal);
        if (normalizeCoachQuota(authSession.maxProgressStudents) !== coachMaxProgressStudentsCache) {
          saveAuthSession({ ...authSession, maxProgressStudents: coachMaxProgressStudentsCache });
        }
      } else {
        coachMaxProgressStudentsCache = normalizeCoachQuota(authSession.maxProgressStudents);
      }

      let slotsObj = {};
      if (slotsRes && slotsRes.ok) {
        const rawSlots = await slotsRes.json();
        if (rawSlots && typeof rawSlots === 'object') slotsObj = rawSlots;
      }

      const acceptedList = list.filter((a) => a.status === 'accepted');
      const acceptedUidSet = new Set(acceptedList.map((a) => a.studentUid));
      const validKeys = getSlotKeysForQuota(coachMaxProgressStudentsCache);
      const validKeySet = new Set(validKeys);

      // 1. Nettoyer les slots orphelins (élèves partis / retirés ou hors quota)
      const cleanSlots = {};
      const assignedUids = new Set();
      const cleanupTasks = [];
      Object.keys(slotsObj).forEach((sk) => {
        const stUid = slotsObj[sk] && slotsObj[sk].studentUid;
        if (validKeySet.has(sk) && stUid && acceptedUidSet.has(stUid) && !assignedUids.has(stUid)) {
          cleanSlots[sk] = slotsObj[sk];
          assignedUids.add(stUid);
        } else {
          cleanupTasks.push(rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(sk)}.json`, { method: 'DELETE' }).catch(() => {}));
        }
      });
      if (cleanupTasks.length > 0) await Promise.all(cleanupTasks);

      // 2. Migration douce des anciens élèves v12-v15 qui avaient allowProgress=true sans slot (jusqu'à la limite du quota)
      const freeKeysForMig = validKeys.filter((k) => !cleanSlots[k]);
      for (const st of acceptedList) {
        if (st.allowProgress === true && !assignedUids.has(st.studentUid)) {
          if (freeKeysForMig.length > 0) {
            const nextKey = freeKeysForMig.shift();
            const slotPayload = { studentUid: st.studentUid, assignedAt: Date.now() };
            const sPut = await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(nextKey)}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(slotPayload)
            }).catch(() => ({ ok: false }));
            if (sPut && sPut.ok) {
              cleanSlots[nextKey] = slotPayload;
              assignedUids.add(st.studentUid);
              st.progressSlot = nextKey;
              await Promise.all([
                rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(st.studentUid)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ allowProgress: true, progressSlot: nextKey })
                }).catch(() => {}),
                rtdbFetch(`/student_coach/${encodeURIComponent(st.studentUid)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ allowProgress: true, progressSlot: nextKey })
                }).catch(() => {})
              ]);
            }
          } else {
            // Au-delà du quota : reverrouiller proprement
            st.allowProgress = false;
            st.progressSlot = '';
            await Promise.all([
              rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(st.studentUid)}.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ allowProgress: false, progressSlot: null })
              }).catch(() => {}),
              rtdbFetch(`/student_coach/${encodeURIComponent(st.studentUid)}.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ allowProgress: false, progressSlot: null })
              }).catch(() => {})
            ]);
          }
        }
      }

      coachProgressSlotsCache = cleanSlots;

      // Synchroniser l'état local allowProgress avec les slots vérifiés
      acceptedList.forEach((st) => {
        const slotKey = getCoachActiveProgressSlotForStudent(st.studentUid);
        st.allowProgress = Boolean(slotKey);
        st.progressSlot = slotKey;
      });

      const pending = list.filter((a) => a.status === 'pending');
      if (notifyNew) {
        pending.forEach((p) => {
          if (!knownCoachPendingUids.has(p.studentUid)) {
            showToast(`Demande d'affiliation : ${p.studentName || p.studentLogin}`);
          }
        });
      }
      knownCoachPendingUids = new Set(pending.map((p) => p.studentUid));

      // Enrichir chaque élève accepté avec ses statistiques (/users/{studentUid}/meta.json)
      await Promise.all(acceptedList.map(async (a) => {
        try {
          const mr = await rtdbFetch(`/users/${encodeURIComponent(a.studentUid)}/meta.json`, { cache: 'no-store' });
          if (mr.ok) {
            const m = await mr.json();
            if (m && typeof m === 'object') {
              a.sessionsCount = Number(m.sessionsCount) || 0;
              a.templatesCount = Number(m.templatesCount) || 0;
              a.lastSessionDate = m.lastSessionDate || '';
              a.lastSessionLabel = m.lastSessionLabel || '';
              a.lastSyncAt = Number(m.lastSyncAt) || 0;
            }
          }
        } catch (e) {}
      }));

      list.sort((a, b) => (b.acceptedAt || b.requestedAt || 0) - (a.acceptedAt || a.requestedAt || 0));
      coachAffiliationsCache = list;

      updateCoachPendingIndicators();
      renderCoachPendingList();
      renderCoachStudentsList();
      renderHomeTab();
    } catch (e) {
      const stList = document.getElementById('coach-students-list');
      if (stList && settingsSubTab === 'coach') {
        stList.innerHTML = `<div class="auth-error">Impossible de charger l'espace Coach. Vérifie que les nouvelles règles Firebase sont publiées.</div>`;
      }
    }
  }

  function renderCoachPendingList() {
    const listEl = document.getElementById('coach-pending-list');
    if (!listEl) return;
    const pending = coachAffiliationsCache.filter((a) => a.status === 'pending');

    if (pending.length === 0) {
      listEl.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:12px;">Aucune demande d'affiliation en attente.</div>`;
      return;
    }

    listEl.innerHTML = '';
    pending.forEach((req) => {
      const row = document.createElement('div');
      row.className = 'notif-item unread';
      row.innerHTML = `
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:13.5px; color:var(--text-strong);">${escapeHTML(getPublicDisplayName(req, 'Élève'))}</strong>
            <span class="badge badge-amber">Demande</span>
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
            ${getPublicHandle(req.studentLogin) ? `@${escapeHTML(getPublicHandle(req.studentLogin))} · ` : ''}Demandé le ${formatDateTimeFR(req.requestedAt)}
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-secondary" data-cact="accept" data-suid="${escapeHTML(req.studentUid)}" style="padding:6px 11px; font-size:12px; color:var(--emerald-text); border-color:var(--emerald-border);">Accepter</button>
          <button type="button" class="btn-danger" data-cact="reject" data-suid="${escapeHTML(req.studentUid)}" style="padding:6px 10px; font-size:12px;">Refuser</button>
        </div>
      `;
      listEl.appendChild(row);
    });
  }

  function renderCoachQuotaSummary() {
    const quota = getCoachProgressQuotaUsage();
    const isFull = quota.max === 0 || quota.used >= quota.max;
    const pct = quota.max > 0 ? Math.min(100, Math.round((quota.used / quota.max) * 100)) : 100;

    const badgeEl = document.getElementById('coach-quota-badge');
    if (badgeEl) {
      badgeEl.textContent = `Accès Progrès : ${quota.used} / ${quota.max}`;
      badgeEl.className = `badge tabular ${isFull ? 'badge-amber' : 'badge-emerald'}`;
    }
    const boxEl = document.getElementById('coach-quota-box');
    if (boxEl) boxEl.classList.toggle('full', isFull);

    const sumEl = document.getElementById('coach-quota-summary');
    if (sumEl) {
      sumEl.textContent = `${quota.used} / ${quota.max} utilisée${quota.used > 1 ? 's' : ''}`;
      sumEl.style.color = isFull ? 'var(--amber-text)' : 'var(--emerald-text)';
    }
    const fillEl = document.getElementById('coach-quota-fill');
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.classList.toggle('full', isFull);
    }
    const noteEl = document.getElementById('coach-quota-note');
    if (noteEl) {
      if (quota.max === 0) {
        noteEl.textContent = 'Suivi illimité en lecture seule. Aucune place Progrès élève n\'est activée sur ton compte.';
      } else if (isFull) {
        noteEl.textContent = `Quota atteint (${quota.used} / ${quota.max}) : désactive l'accès Progrès d'un élève pour libérer une place. Les autres élèves peuvent débloquer leur onglet avec l'offre Indépendant (2 semaines offertes, puis 2,99 €/mois, résiliable à tout moment).`;
      } else {
        noteEl.textContent = `Suivi illimité en lecture seule. Tu peux ouvrir l'onglet Progrès à ${quota.max} élève${quota.max > 1 ? 's' : ''} en simultané (${quota.remaining} place${quota.remaining > 1 ? 's' : ''} restante${quota.remaining > 1 ? 's' : ''}).`;
      }
    }
    return quota;
  }

  function renderCoachStudentsList() {
    const countEl = document.getElementById('coach-students-count');
    const listEl = document.getElementById('coach-students-list');
    if (!listEl) return;

    const quota = renderCoachQuotaSummary();
    const isQuotaFull = quota.used >= quota.max;
    const students = coachAffiliationsCache.filter((a) => a.status === 'accepted');
    if (countEl) countEl.textContent = String(students.length);

    if (students.length === 0) {
      listEl.innerHTML = `<div style="font-size:12.5px; color:var(--text-dim); text-align:center; padding:14px;">Aucun élève affilié pour le moment. Les membres peuvent demander leur affiliation depuis leurs Réglages.</div>`;
      return;
    }

    listEl.innerHTML = '';
    students.forEach((st) => {
      const hasSlot = Boolean(getCoachActiveProgressSlotForStudent(st.studentUid));
      const isAllowed = st.allowProgress === true && hasSlot;
      const lastSessStr = st.lastSessionDate
        ? `${st.lastSessionLabel || 'Séance'} (${formatDateFR(st.lastSessionDate)})`
        : 'Aucune séance enregistrée';

      let progBtnLabel = 'Progrès élève : Non';
      let progBtnStyle = 'color:var(--text-muted);';
      if (isAllowed) {
        progBtnLabel = '✓ Progrès élève : Oui';
        progBtnStyle = 'color:var(--emerald-text); border-color:var(--emerald-border);';
      } else if (isQuotaFull) {
        progBtnLabel = `Quota plein (${quota.used}/${quota.max})`;
        progBtnStyle = 'color:var(--amber-text); border-color:var(--amber-border); opacity:0.85;';
      }

      const card = document.createElement('div');
      card.className = 'admin-user-card';
      card.innerHTML = `
        <div class="admin-user-head">
          <div>
            <div class="admin-user-name">${escapeHTML(getPublicDisplayName(st, 'Élève'))}</div>
            <div class="admin-user-meta">${getPublicHandle(st.studentLogin) ? `@${escapeHTML(getPublicHandle(st.studentLogin))} · ` : ''}Affilié le ${formatDateTimeFR(st.acceptedAt)}</div>
            <div class="admin-user-meta" style="color:var(--text-soft); margin-top:4px;">
              <strong>${st.sessionsCount || 0}</strong> séance(s) · <strong>${st.templatesCount || 0}</strong> training(s) perso · Dernière : ${escapeHTML(lastSessStr)}
            </div>
          </div>
          <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
            <span class="badge badge-emerald">Élève</span>
            <span class="badge ${isAllowed ? 'badge-blue' : 'badge-neutral'}">${isAllowed ? 'Progrès : Oui' : 'Progrès : Non'}</span>
          </div>
        </div>
        <div class="admin-user-actions">
          <button type="button" class="btn-secondary" data-cact="view-trainings" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px; color:var(--emerald-text); border-color:var(--emerald-border);">Trainings</button>
          <button type="button" class="btn-secondary" data-cact="view-history" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px; color:var(--amber-text-soft); border-color:var(--amber-border);">Entraînements</button>
          <button type="button" class="btn-secondary" data-cact="view-volume" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px; color:var(--blue-text); border-color:var(--blue-border);">Volume &amp; Progrès</button>
          <button type="button" class="btn-secondary" data-cact="toggle-progress" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px; ${progBtnStyle}">
            ${progBtnLabel}
          </button>
          <button type="button" class="btn-secondary" data-cact="send-training" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px; color:var(--purple-text); border-color:var(--purple-border);">Envoyer training</button>
          <button type="button" class="btn-secondary" data-cact="message" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px;">Écrire</button>
          <button type="button" class="btn-danger" data-cact="remove" data-suid="${escapeHTML(st.studentUid)}" style="padding:7px 10px; font-size:12px;">Retirer</button>
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  async function enterCoachStudentView(studentAffil, initialTab = 'session', initialProgSub = 'weekly') {
    if (!isCurrentUserCoach() || !studentAffil || !studentAffil.studentUid) return;
    await flushPendingPush();

    managedUser = {
      uid: studentAffil.studentUid,
      displayName: studentAffil.studentName || studentAffil.studentLogin || 'Élève',
      login: studentAffil.studentLogin || '',
      readOnly: true
    };

    state = normalizeState(null, false);
    selectedBodyWeek = null;
    builderEditingId = null;
    builderItems = [];
    historyFilter = 'ALL';
    if (initialTab === 'progress') progressSubTab = initialProgSub;

    updateModeBanner();
    renderAll();
    switchTab(initialTab);
    await syncFromCloud();
    renderAll();
    if (initialTab === 'progress') renderProgressTab();
    showToast(`Suivi de ${managedUser.displayName} (lecture seule)`);
  }

  async function exitCoachStudentView() {
    managedUser = null;
    state = loadAllState(authSession ? authSession.uid : '__local__');
    selectedBodyWeek = null;
    builderEditingId = null;
    builderItems = [];
    historyFilter = 'ALL';
    updateModeBanner();
    renderAll();
    switchTab('coach');
    await syncFromCloud();
    showToast('Retour sur ton espace Coach');
  }

  function startCoachPolling() {
    stopCoachPolling();
    if (!isCurrentUserCoach()) return;
    loadCoachDashboard(false);
    coachPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadCoachDashboard(true);
      }
    }, 30000);
  }

  function stopCoachPolling() {
    if (coachPollTimer) {
      clearInterval(coachPollTimer);
      coachPollTimer = null;
    }
  }

  document.getElementById('coach-refresh-btn').addEventListener('click', () => loadCoachDashboard(false));

  document.getElementById('settings-sub-coach').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-cact]');
    if (!btn || !isCurrentUserCoach()) return;
    const act = btn.dataset.cact;
    const suid = btn.dataset.suid;
    const target = coachAffiliationsCache.find((a) => a.studentUid === suid);
    if (!target) return;

    const myUid = authSession.uid;

    if (act === 'accept') {
      const now = Date.now();
      const updated = { ...target, status: 'accepted', acceptedAt: now };
      const [r1, r2] = await Promise.all([
        rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(suid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'accepted', acceptedAt: now, allowProgress: false })
        }),
        rtdbFetch(`/student_coach/${encodeURIComponent(suid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'accepted', acceptedAt: now, allowProgress: false })
        })
      ]);
      if (r1.ok && r2.ok) {
        await loadCoachDashboard(false);
        showToast(`${target.studentName || target.studentLogin} est maintenant ton élève !`);
      } else {
        showToast('Erreur d\'acceptation (vérifie les règles Firebase)', true);
      }
    } else if (act === 'reject') {
      await Promise.all([
        rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(suid)}.json`, { method: 'DELETE' }).catch(() => {}),
        rtdbFetch(`/student_coach/${encodeURIComponent(suid)}.json`, { method: 'DELETE' }).catch(() => {})
      ]);
      await loadCoachDashboard(false);
      showToast('Demande refusée');
    } else if (act === 'view-trainings') {
      await enterCoachStudentView(target, 'session');
    } else if (act === 'view-history') {
      await enterCoachStudentView(target, 'history');
    } else if (act === 'view-volume') {
      await enterCoachStudentView(target, 'progress', 'weekly');
    } else if (act === 'toggle-progress') {
      const stName = getPublicDisplayName(target, 'Cet élève');
      const currentSlot = getCoachActiveProgressSlotForStudent(suid);
      const nextAllow = !Boolean(target.allowProgress === true && currentSlot);

      if (nextAllow) {
        const quota = getCoachProgressQuotaUsage();
        if (quota.freeKeys.length === 0) {
          showToast(`Quota atteint (${quota.used}/${quota.max}) : désactive l'accès d'un autre élève pour libérer une place.`, true);
          return;
        }
        const assignedSlot = quota.freeKeys[0];
        const slotPayload = { studentUid: suid, assignedAt: Date.now() };
        const sRes = await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(assignedSlot)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(slotPayload)
        });
        if (!sRes.ok) {
          showToast('Quota atteint côté serveur ou règles Firebase v16 non publiées.', true);
          await loadCoachDashboard(false);
          return;
        }

        const [r1, r2] = await Promise.all([
          rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(suid)}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ allowProgress: true, progressSlot: assignedSlot })
          }),
          rtdbFetch(`/student_coach/${encodeURIComponent(suid)}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ allowProgress: true, progressSlot: assignedSlot })
          })
        ]);
        if (r1.ok && r2.ok) {
          coachProgressSlotsCache[assignedSlot] = slotPayload;
          target.allowProgress = true;
          target.progressSlot = assignedSlot;
          renderCoachStudentsList();
          const updatedQ = getCoachProgressQuotaUsage();
          showToast(`Accès Progrès autorisé pour ${stName} (${updatedQ.used}/${updatedQ.max})`);
        } else {
          // Rollback du slot en cas d'échec
          await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(assignedSlot)}.json`, { method: 'DELETE' }).catch(() => {});
          showToast('Publie d\'abord les règles Firebase v16', true);
        }
      } else {
        const [r1, r2] = await Promise.all([
          rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(suid)}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ allowProgress: false, progressSlot: null })
          }),
          rtdbFetch(`/student_coach/${encodeURIComponent(suid)}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ allowProgress: false, progressSlot: null })
          })
        ]);
        if (r1.ok && r2.ok) {
          const slotToDel = currentSlot || target.progressSlot;
          if (slotToDel) {
            await rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(slotToDel)}.json`, { method: 'DELETE' }).catch(() => {});
            delete coachProgressSlotsCache[slotToDel];
          }
          target.allowProgress = false;
          target.progressSlot = '';
          renderCoachStudentsList();
          const updatedQ = getCoachProgressQuotaUsage();
          showToast(`Accès Progrès verrouillé pour ${stName} (${updatedQ.used}/${updatedQ.max})`);
        } else {
          showToast('Publie d\'abord les règles Firebase v16', true);
        }
      }
    } else if (act === 'send-training') {
      openShareTrainingModal({ recipientUid: suid });
    } else if (act === 'message') {
      const peer = resolveChatPeerByUid(suid) || {
        uid: suid,
        displayName: target.studentName || target.studentLogin || 'Élève',
        login: target.studentLogin || '',
        role: 'member'
      };
      openDirectChat(peer);
    } else if (act === 'remove') {
      openConfirm(
        `Retirer « ${target.studentName || target.studentLogin} » de tes élèves ?`,
        'Tu n\'auras plus accès à ses trainings ni à son volume.',
        async () => {
          const slotToFree = getCoachActiveProgressSlotForStudent(suid) || target.progressSlot;
          const delTasks = [
            rtdbFetch(`/coach_affiliations/${encodeURIComponent(myUid)}/${encodeURIComponent(suid)}.json`, { method: 'DELETE' }).catch(() => {}),
            rtdbFetch(`/student_coach/${encodeURIComponent(suid)}.json`, { method: 'DELETE' }).catch(() => {})
          ];
          if (slotToFree) {
            delTasks.push(rtdbFetch(`/coach_progress_slots/${encodeURIComponent(myUid)}/${encodeURIComponent(slotToFree)}.json`, { method: 'DELETE' }).catch(() => {}));
          }
          await Promise.all(delTasks);
          if (managedUser && managedUser.uid === suid) {
            await exitCoachStudentView();
          }
          await loadCoachDashboard(false);
          showToast('Élève retiré');
        }
      );
    }
  });


  // =======================================================================
  // 10D. PARTAGE & IMPORT DE TRAININGS (COACH → ÉLÈVES & TOUT LE MONDE)
  // =======================================================================
  function getOwnStateForSharing() {
    if (managedUser && authSession && authSession.uid) {
      return loadAllState(authSession.uid);
    }
    return state;
  }

  function getShareableTrainingsList(srcState) {
    const list = [];
    if (!srcState) return list;

    (srcState.customTemplates || []).forEach((tpl) => {
      if (tpl && tpl.id && Array.isArray(tpl.items) && tpl.items.length > 0) {
        list.push({
          type: tpl.id,
          name: tpl.name || 'Séance perso',
          subtitle: tpl.subtitle || '',
          itemsCount: tpl.items.length
        });
      }
    });

    if (srcState.includeDefaultAB) {
      list.push({ type: 'A', name: 'Séance A', subtitle: 'Pecs · Tri · Ép · Abdos · Quads', itemsCount: SESSION_A_IDS.length });
      list.push({ type: 'B', name: 'Séance B', subtitle: 'Dos · Bi · Ép · Ischios', itemsCount: SESSION_B_IDS.length });
    }

    return list;
  }

  function buildSharedTrainingPayload(srcState, tplType, includeMachines = false) {
    if (!srcState || !tplType) return null;
    const exMap = (srcState.settings && srcState.settings.exercises) || {};
    const machMap = srcState.machineSettings || {};

    let name = '';
    let subtitle = '';
    let rawItems = [];

    if (tplType === 'A' || tplType === 'B') {
      name = tplType === 'A' ? 'Séance A' : 'Séance B';
      subtitle = tplType === 'A' ? 'Pecs · Tri · Ép · Abdos · Quads' : 'Dos · Bi · Ép · Ischios';
      const ids = tplType === 'A' ? SESSION_A_IDS : SESSION_B_IDS;
      rawItems = ids.map((exId) => {
        const cfg = exMap[exId] || DEFAULT_EXERCISES[exId] || MACHINE_LIBRARY_BY_ID[exId];
        return {
          exId,
          sets: (cfg && cfg.sets) || 3,
          minReps: (cfg && cfg.minReps) || 6,
          maxReps: (cfg && cfg.maxReps) || 10
        };
      });
    } else {
      const tpl = (srcState.customTemplates || []).find((t) => t.id === tplType);
      if (!tpl || !Array.isArray(tpl.items) || tpl.items.length === 0) return null;
      name = tpl.name || 'Training partagé';
      subtitle = tpl.subtitle || '';
      rawItems = tpl.items;
    }

    const items = rawItems.map((it) => {
      const base = exMap[it.exId] || MACHINE_LIBRARY_BY_ID[it.exId] || DEFAULT_EXERCISES[it.exId] || {
        id: it.exId,
        name: it.exId,
        shortName: it.exId,
        group: 'Autre',
        sets: it.sets || 3,
        minReps: it.minReps || 6,
        maxReps: it.maxReps || 10,
        unilateral: false
      };
      const isStd = Boolean(MACHINE_LIBRARY_BY_ID[it.exId] || DEFAULT_EXERCISES[it.exId]);
      const anat = getAnatomyProfileForExercise(it.exId, base);
      const ind = INDIRECT_FACTORS[it.exId] || base.indirect || (MACHINE_LIBRARY_BY_ID[it.exId] && MACHINE_LIBRARY_BY_ID[it.exId].indirect) || null;
      return {
        exId: it.exId,
        sets: Math.max(1, Math.min(6, parseInt(it.sets, 10) || base.sets || 3)),
        minReps: Math.max(1, parseInt(it.minReps, 10) || base.minReps || 6),
        maxReps: Math.max(1, parseInt(it.maxReps, 10) || base.maxReps || 10),
        machine: includeMachines && machMap[it.exId] ? String(machMap[it.exId]).trim() : '',
        exDef: {
          id: it.exId,
          brand: base.brand || (isStd ? '' : 'Partagé'),
          name: base.name || it.exId,
          shortName: base.shortName || base.name || it.exId,
          group: base.group || 'Autre',
          sets: base.sets || it.sets || 3,
          minReps: base.minReps || it.minReps || 6,
          maxReps: base.maxReps || it.maxReps || 10,
          unilateral: Boolean(base.unilateral),
          indirect: ind,
          anatomy: anat,
          isCustom: !isStd
        }
      };
    });

    return {
      sourceType: tplType,
      name,
      subtitle,
      includeMachines: Boolean(includeMachines),
      items
    };
  }

  function renderShareTrainingPreview() {
    const prevEl = document.getElementById('share-training-preview');
    const selTpl = document.getElementById('share-template-select');
    const selRec = document.getElementById('share-recipient-select');
    const sendBtn = document.getElementById('share-send-btn');
    if (!prevEl || !selTpl) return;

    const ownState = getOwnStateForSharing();
    const incMach = Boolean(document.getElementById('share-include-machines') && document.getElementById('share-include-machines').checked);
    const payload = buildSharedTrainingPayload(ownState, selTpl.value, incMach);

    const canSend = Boolean(payload && payload.items.length > 0 && selRec && selRec.value);
    if (sendBtn) sendBtn.disabled = !canSend;

    if (!payload) {
      prevEl.innerHTML = `<div style="color:var(--text-dim);">Crée d'abord une séance dans « Séance → Créer une séance » pour pouvoir la partager.</div>`;
      return;
    }

    const totalSets = payload.items.reduce((acc, it) => acc + (parseInt(it.sets, 10) || 0), 0);
    const lines = payload.items.map((it, idx) =>
      `<div style="display:flex; justify-content:space-between; gap:8px;">
        <span style="color:var(--text-strong);">${idx + 1}. ${escapeHTML(it.exDef.shortName || it.exDef.name)}</span>
        <span class="tabular" style="color:var(--emerald-text); flex-shrink:0;">${it.sets}×${it.minReps}–${it.maxReps}</span>
      </div>`
    ).join('');

    prevEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; gap:8px; padding-bottom:5px; border-bottom:1px solid var(--border); font-weight:700; color:var(--purple-text);">
        <span>${escapeHTML(payload.name)}</span>
        <span class="tabular">${payload.items.length} exos · ${totalSets} séries</span>
      </div>
      ${lines}
    `;
  }

  async function openShareTrainingModal({ recipientUid = null, templateType = null } = {}) {
    if (offlineLocalMode || !authSession) {
      showToast('Connecte-toi à ton compte Cloud pour partager un training', true);
      return;
    }

    if (!publicUsersCache || publicUsersCache.length === 0) {
      await loadMessagingDirectory(false);
    }
    if (isCurrentUserCoach() && (!coachAffiliationsCache || coachAffiliationsCache.length === 0)) {
      await loadCoachDashboard(false);
    }

    const myUid = authSession.uid;
    const recSel = document.getElementById('share-recipient-select');
    const tplSel = document.getElementById('share-template-select');
    const noteInp = document.getElementById('share-note-input');
    const machChk = document.getElementById('share-include-machines');

    // Construire la liste des destinataires UNIQUEMENT parmi tes contacts connus (élèves, coach, conversations existantes)
    const studentUids = new Set(
      isCurrentUserCoach()
        ? coachAffiliationsCache.filter((a) => a.status === 'accepted').map((a) => a.studentUid)
        : []
    );

    const knownContactsMap = new Map();
    const addKnownContact = (u) => {
      if (!u || !u.uid || u.uid === myUid) return;
      if (!knownContactsMap.has(u.uid)) {
        const safeHandle = getPublicHandle(u.login);
        knownContactsMap.set(u.uid, {
          uid: u.uid,
          displayName: getPublicDisplayName(u, 'Membre'),
          login: safeHandle,
          role: u.role || 'member'
        });
      }
    };

    // 1. Élèves affiliés (si Coach)
    if (isCurrentUserCoach()) {
      coachAffiliationsCache.filter((a) => a.status === 'accepted').forEach((a) => {
        addKnownContact({ uid: a.studentUid, displayName: a.studentName, login: a.studentLogin, role: 'member' });
      });
    }
    // 2. Mon coach affilié
    if (myCoachAffiliation && myCoachAffiliation.coachUid && myCoachAffiliation.status === 'accepted') {
      addKnownContact({ uid: myCoachAffiliation.coachUid, displayName: myCoachAffiliation.coachName, login: myCoachAffiliation.coachLogin, role: 'coach' });
    }
    // 3. Conversations existantes
    Object.keys(userThreadsCache || {}).forEach((otherUid) => {
      const t = userThreadsCache[otherUid];
      if (!t || !Number(t.lastAt)) return;
      const peer = resolveChatPeerByUid(otherUid);
      if (peer) addKnownContact(peer);
    });
    // 4. Destinataire ciblé (ex: conversation en cours)
    if (recipientUid && recipientUid !== myUid) {
      const targetPeer = (activeChatPeer && activeChatPeer.uid === recipientUid) ? activeChatPeer : resolveChatPeerByUid(recipientUid);
      if (targetPeer) addKnownContact(targetPeer);
    }

    const allOthers = Array.from(knownContactsMap.values())
      .sort((a, b) => (a.displayName || '').localeCompare(b.displayName || '', 'fr'));

    const formatOptLabel = (u) => {
      const roleTag = u.role === 'owner' ? ' · Mod' : (u.role === 'coach' ? ' · Coach' : (u.role === 'independant' ? ' · Indép.' : ''));
      return u.login ? `${u.displayName} (@${u.login}${roleTag})` : `${u.displayName}${roleTag}`;
    };

    recSel.innerHTML = '';
    if (allOthers.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Démarre d\'abord une discussion dans Messages';
      recSel.appendChild(opt);
    } else if (studentUids.size > 0) {
      const myStudents = allOthers.filter((u) => studentUids.has(u.uid));
      const restUsers = allOthers.filter((u) => !studentUids.has(u.uid));

      if (myStudents.length > 0) {
        const ogS = document.createElement('optgroup');
        ogS.label = 'Mes élèves affiliés';
        myStudents.forEach((u) => {
          const opt = document.createElement('option');
          opt.value = u.uid;
          opt.textContent = formatOptLabel(u);
          ogS.appendChild(opt);
        });
        recSel.appendChild(ogS);
      }

      if (restUsers.length > 0) {
        const ogO = document.createElement('optgroup');
        ogO.label = 'Mes conversations';
        restUsers.forEach((u) => {
          const opt = document.createElement('option');
          opt.value = u.uid;
          opt.textContent = formatOptLabel(u);
          ogO.appendChild(opt);
        });
        recSel.appendChild(ogO);
      }
    } else {
      allOthers.forEach((u) => {
        const opt = document.createElement('option');
        opt.value = u.uid;
        opt.textContent = formatOptLabel(u);
        recSel.appendChild(opt);
      });
    }

    if (recipientUid && Array.from(recSel.options).some((o) => o.value === recipientUid)) {
      recSel.value = recipientUid;
    }

    const ownState = getOwnStateForSharing();
    const shareables = getShareableTrainingsList(ownState);
    tplSel.innerHTML = '';
    if (shareables.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Aucun training créé';
      tplSel.appendChild(opt);
    } else {
      shareables.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.type;
        opt.textContent = `${t.name} (${t.itemsCount} exos)`;
        tplSel.appendChild(opt);
      });
      if (templateType && shareables.some((t) => t.type === templateType)) {
        tplSel.value = templateType;
      }
    }

    if (noteInp) noteInp.value = '';
    if (machChk) machChk.checked = false;

    renderShareTrainingPreview();
    document.getElementById('share-training-modal').classList.remove('hidden');
  }

  function closeShareTrainingModal() {
    document.getElementById('share-training-modal').classList.add('hidden');
  }

  async function sendSharedTraining() {
    if (offlineLocalMode || !authSession) return;
    const peerUid = document.getElementById('share-recipient-select').value;
    const tplType = document.getElementById('share-template-select').value;
    const noteText = (document.getElementById('share-note-input').value || '').trim();
    const includeMach = document.getElementById('share-include-machines').checked;

    if (!peerUid) {
      showToast('Choisis un destinataire', true);
      return;
    }

    const ownState = getOwnStateForSharing();
    const payload = buildSharedTrainingPayload(ownState, tplType, includeMach);
    if (!payload || !payload.items || payload.items.length === 0) {
      showToast('Aucun training valide à envoyer', true);
      return;
    }

    const sendBtn = document.getElementById('share-send-btn');
    sendBtn.disabled = true;
    sendBtn.textContent = 'Envoi...';

    const myUid = authSession.uid;
    const myLogin = getPublicHandle(authSession.email);
    const myName = getPublicDisplayName({ displayName: authSession.displayName, login: myLogin }, 'Membre');
    const peerObj = resolveChatPeerByUid(peerUid) || { uid: peerUid, displayName: 'Membre', login: '' };
    const threadId = getThreadId(myUid, peerUid);
    const now = Date.now();
    const msgId = `m_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const summaryTxt = `Training partagé : ${payload.name}`;

    const msgObj = {
      id: msgId,
      kind: 'training',
      fromUid: myUid,
      fromName: myName,
      text: summaryTxt,
      note: noteText,
      training: payload,
      createdAt: now
    };

    try {
      const res = await rtdbFetch(`/threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(msgId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msgObj)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);

      const preview = summaryTxt.length > 90 ? summaryTxt.slice(0, 90) + '…' : summaryTxt;
      await Promise.all([
        rtdbFetch(`/user_threads/${encodeURIComponent(myUid)}/${encodeURIComponent(peerUid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            threadId,
            otherUid: peerUid,
            otherName: getPublicDisplayName(peerObj, 'Membre'),
            otherLogin: getPublicHandle(peerObj.login),
            lastText: preview,
            lastFromUid: myUid,
            lastAt: now,
            lastReadAt: now
          })
        }),
        rtdbFetch(`/user_threads/${encodeURIComponent(peerUid)}/${encodeURIComponent(myUid)}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            threadId,
            otherUid: myUid,
            otherName: myName,
            otherLogin: myLogin,
            lastText: preview,
            lastFromUid: myUid,
            lastAt: now
          })
        })
      ]);

      userThreadsCache[peerUid] = {
        ...(userThreadsCache[peerUid] || {}),
        threadId,
        otherUid: peerUid,
        otherName: getPublicDisplayName(peerObj, 'Membre'),
        otherLogin: getPublicHandle(peerObj.login),
        lastText: preview,
        lastFromUid: myUid,
        lastAt: now,
        lastReadAt: now
      };

      if (activeChatPeer && activeChatPeer.uid === peerUid) {
        activeChatMessages.push(msgObj);
        renderChatBubbles(true);
      }

      closeShareTrainingModal();
      updateMessagingIndicators();
      showToast(`Training « ${payload.name} » envoyé à ${peerObj.displayName || peerObj.login} !`);
      logUserActivity('template', `A partagé le training « ${payload.name} » à ${peerObj.displayName || peerObj.login}`, false);
    } catch (err) {
      showToast('Impossible d\'envoyer le training (vérifie la connexion)', true);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Envoyer le training';
    }
  }

  function importSharedTrainingFromMessage(msgId) {
    if (managedUser) {
      showToast('Reviens d\'abord sur ton propre compte pour importer ce training.', true);
      return;
    }
    const m = (activeChatMessages || []).find((x) => x && x.id === msgId);
    if (!m || !m.training || !Array.isArray(m.training.items) || m.training.items.length === 0) {
      showToast('Training introuvable', true);
      return;
    }

    const existing = (state.customTemplates || []).find((t) => t.sharedFromMsgId === m.id);
    if (existing) {
      showToast(`« ${existing.name} » est déjà dans tes séances`);
      return;
    }

    const tr = m.training;
    const cleanItems = [];

    tr.items.forEach((it) => {
      if (!it || !it.exId) return;
      const exId = String(it.exId);
      const isStd = Boolean(MACHINE_LIBRARY_BY_ID[exId] || DEFAULT_EXERCISES[exId]);

      if (isStd) {
        ensureExerciseInStateSettings(exId);
      } else {
        const def = it.exDef || {};
        if (!state.settings.exercises[exId]) {
          state.settings.exercises[exId] = {
            id: exId,
            brand: def.brand || 'Partagé',
            name: def.name || exId,
            shortName: def.shortName || def.name || exId,
            group: def.group || 'Autre',
            sets: Math.max(1, Math.min(6, parseInt(def.sets, 10) || parseInt(it.sets, 10) || 3)),
            minReps: Math.max(1, parseInt(def.minReps, 10) || parseInt(it.minReps, 10) || 6),
            maxReps: Math.max(1, parseInt(def.maxReps, 10) || parseInt(it.maxReps, 10) || 10),
            unilateral: Boolean(def.unilateral),
            canToggleUnilateral: true,
            indirect: def.indirect || null,
            anatomy: def.anatomy || null,
            isCustom: true
          };
        }
      }

      if (it.machine && String(it.machine).trim() && !state.machineSettings[exId]) {
        state.machineSettings[exId] = String(it.machine).trim();
      }

      cleanItems.push({
        exId,
        sets: Math.max(1, Math.min(6, parseInt(it.sets, 10) || 3)),
        minReps: Math.max(1, parseInt(it.minReps, 10) || 6),
        maxReps: Math.max(1, parseInt(it.maxReps, 10) || 10)
      });
    });

    if (cleanItems.length === 0) {
      showToast('Aucun exercice exploitable dans ce training', true);
      return;
    }

    const newTplId = `tpl_${Date.now()}`;
    const newTpl = {
      id: newTplId,
      name: tr.name || 'Training partagé',
      subtitle: tr.subtitle || (m.fromName ? `Partagé par ${m.fromName}` : ''),
      sharedFromMsgId: m.id,
      sharedFromName: m.fromName || '',
      items: cleanItems
    };

    state.customTemplates.push(newTpl);
    state.drafts[newTplId] = buildEmptyDraft(newTplId, state.settings.exercises, state.customTemplates);
    if (!state.activeType) state.activeType = newTplId;

    persistState(true);
    renderAll();
    renderChatBubbles(false);
    showToast(`Training « ${newTpl.name} » ajouté à tes séances !`);
    logUserActivity('template', `A importé le training partagé « ${newTpl.name} »`, false);
  }

  document.getElementById('builder-open-share-btn').addEventListener('click', () => {
    openShareTrainingModal();
  });

  document.getElementById('msg-share-training-btn').addEventListener('click', () => {
    openShareTrainingModal({ recipientUid: activeChatPeer ? activeChatPeer.uid : null });
  });

  document.getElementById('share-close-btn').addEventListener('click', closeShareTrainingModal);
  document.getElementById('share-cancel-btn').addEventListener('click', closeShareTrainingModal);
  document.getElementById('share-template-select').addEventListener('change', renderShareTrainingPreview);
  document.getElementById('share-recipient-select').addEventListener('change', renderShareTrainingPreview);
  document.getElementById('share-include-machines').addEventListener('change', renderShareTrainingPreview);
  document.getElementById('share-send-btn').addEventListener('click', sendSharedTraining);
  document.getElementById('share-training-modal').addEventListener('click', (e) => {
    if (e.target.id === 'share-training-modal') closeShareTrainingModal();
  });

  // =======================================================================
  // 11. NAVIGATION, ÉVÉNEMENTS RÉSEAU & INITIALISATION
  // =======================================================================
  function switchTab(tabName) {
    const isOwnerActive = Boolean(authSession && authSession.isOwner && !offlineLocalMode);
    const isCoachActive = isCurrentUserCoach();
    let targetTab = tabName;
    if (tabName === 'admin') {
      targetTab = 'settings';
      settingsSubTab = isOwnerActive ? 'mod' : 'general';
    } else if (tabName === 'coach') {
      targetTab = 'settings';
      settingsSubTab = isCoachActive ? 'coach' : 'general';
    }

    if (targetTab !== 'messages') {
      stopActiveChatPolling();
    }

    if (!(targetTab === 'settings' && isOwnerActive && settingsSubTab === 'mod')) {
      sessionFreshlySeenNotifIds.clear();
      sessionFreshlySeenUserUids.clear();
    }

    ['home', 'session', 'history', 'progress', 'messages', 'settings'].forEach((t) => {
      const el = document.getElementById(`tab-${t}`);
      if (el) el.classList.toggle('hidden', t !== targetTab);
    });
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === targetTab);
    });

    const modBtn = document.getElementById('header-mod-btn');
    if (modBtn) {
      modBtn.classList.toggle('active', targetTab === 'settings' && isOwnerActive && settingsSubTab === 'mod');
    }

    currentActiveTab = targetTab;
    if (!offlineLocalMode && authSession && !managedUser) {
      touchUserPresence(false, false, targetTab);
    }
    if (targetTab === 'home') renderHomeTab();
    if (targetTab === 'session') renderSessionTab();
    if (targetTab === 'history') renderHistoryTab();
    if (targetTab === 'progress') {
      renderProgressTab();
      if (authSession && !offlineLocalMode && !managedUser) loadMyCoachAffiliation();
    }
    if (targetTab === 'messages') renderMessagesTab();
    if (targetTab === 'settings') {
      renderSettingsTab();
      if (settingsSubTab === 'general' && authSession && !offlineLocalMode && !managedUser) {
        loadMyCoachAffiliation();
      }
      if (isCoachActive && settingsSubTab === 'coach') loadCoachDashboard(false);
      if (isOwnerActive && settingsSubTab === 'mod') loadAdminDashboard();
    }
  }

  document.getElementById('header-mod-btn').addEventListener('click', () => {
    if (!authSession || !authSession.isOwner || offlineLocalMode) return;
    switchTab('admin');
  });

  document.querySelectorAll('[data-settings-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (settingsSubTab === 'mod' && btn.dataset.settingsSub !== 'mod') {
        sessionFreshlySeenNotifIds.clear();
        sessionFreshlySeenUserUids.clear();
      }
      settingsSubTab = btn.dataset.settingsSub;
      renderSettingsSubTabs();
      if (settingsSubTab === 'coach' && isCurrentUserCoach()) {
        loadCoachDashboard(false);
      }
      if (settingsSubTab === 'mod' && authSession && authSession.isOwner && !offlineLocalMode) {
        loadAdminDashboard();
      }
    });
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab === 'settings') {
        settingsSubTab = 'general';
      }
      if (btn.dataset.tab === 'session' && getAvailableSessionTypes().length === 0) {
        sessionSubTab = 'builder';
      }
      switchTab(btn.dataset.tab);
    });
  });

  function renderAll() {
    updateTimerVisibility();
    renderHomeTab();
    renderSessionTab();
    renderHistoryTab();
    renderSettingsTab();
    renderAccountSettingsBox();
    if (!document.getElementById('tab-progress').classList.contains('hidden')) {
      renderProgressTab();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const activeD = currentDraft();
      if (activeD && refreshDraftDateIfNeeded(activeD)) {
        const dateInp = document.getElementById('session-date');
        if (dateInp) dateInp.value = activeD.date;
      }
    }
    if (document.visibilityState === 'visible' && authSession && !offlineLocalMode) {
      touchUserPresence(false, false, currentActiveTab);
      refreshMyAccountRole();
      syncFromCloud();
      loadMessagingDirectory(true);
      loadMyCoachAffiliation();
      if (isCurrentUserCoach()) loadCoachDashboard(true);
      if (authSession.isOwner) pollOwnerNotifications(true);
    }
  });
  window.addEventListener('online', () => {
    if (authSession && !offlineLocalMode) {
      touchUserPresence(true, false, currentActiveTab);
      refreshMyAccountRole();
      syncFromCloud();
      loadMessagingDirectory(true);
      loadMyCoachAffiliation();
      if (isCurrentUserCoach()) loadCoachDashboard(true);
      if (authSession.isOwner) pollOwnerNotifications(true);
    }
  });


  // =======================================================================
  // 11. TUTORIEL D'ACCUEIL INTERACTIF (DIAPORAMA 6 PAGES)
  // =======================================================================
  const ONBOARDING_TOTAL_SLIDES = 6;
  let onboardingIndex = 0;
  let onboardingFromSignup = false;
  let onboardingTouchStartX = null;

  function getOnboardingSeenKey(uid) {
    return `optimus_tutorial_seen_v1_${uid || 'local'}`;
  }

  function markOnboardingSeen() {
    const uid = authSession ? authSession.uid : 'local';
    try { localStorage.setItem(getOnboardingSeenKey(uid), '1'); } catch (e) {}
  }

  function getOnboardingSlideData(idx) {
    const isLight = getActiveTheme() === 'light';
    const gridStroke = isLight ? '#E4E4E7' : '#1F1F23';
    const dotStroke = isLight ? '#FFFFFF' : '#09090B';
    const indepHref = buildPersonalizedStripeUrl(monetizationConfigCache.indepUrl);
    const alreadyHasProgress = canAccessProgress();

    const slides = [
      {
        tag: '1. Créer une séance',
        html: `
          <div class="onb-slide">
            <div>
              <h3 id="onb-title-heading" class="onb-title">Construis ton programme sur-mesure</h3>
              <p class="onb-desc" style="margin-top:5px;">
                Sélectionne tes exercices dans une bibliothèque de plus de <strong>500 machines</strong> (Hammer Strength, Panatta, Technogym, Matrix…) ou crée tes propres exercices en quelques secondes.
              </p>
            </div>

            <div class="onb-demo-box">
              <div style="display:flex; flex-wrap:wrap; gap:5px;">
                <span class="badge" style="background:var(--bg-card-2); border-color:var(--text-soft); color:var(--text-strong);">Hammer Strength</span>
                <span class="badge" style="background:var(--bg-card-2); border-color:var(--text-soft); color:var(--text-strong);">Panatta</span>
                <span class="badge badge-neutral">Pectoraux</span>
                <span class="badge badge-neutral">Grand dorsal</span>
              </div>

              <div class="onb-demo-row checked">
                <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                  <span class="onb-chk">✓</span>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px; font-weight:700; color:var(--text-strong);">Horizontal Bench Press (Hammer Strength)</div>
                    <div style="font-size:11px; color:var(--text-muted);">Pecs · 2 × 5–8 reps</div>
                  </div>
                </div>
                <span class="badge badge-emerald">Coché</span>
              </div>

              <div class="onb-demo-row checked">
                <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                  <span class="onb-chk">✓</span>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px; font-weight:700; color:var(--text-strong);">Incline Press (avec cales)</div>
                    <div style="font-size:11px; color:var(--text-muted);">Pecs · 2 × 5–8 reps</div>
                  </div>
                </div>
                <span class="badge badge-emerald">Coché</span>
              </div>

              <div class="onb-demo-row">
                <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                  <span class="onb-chk empty">✓</span>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px; font-weight:600; color:var(--text-soft);">Panatta Super Lat (unilatéral)</div>
                    <div style="font-size:11px; color:var(--text-dim);">Dos · 2 × 5–8 reps · Reps G / D</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="onb-note">
              <strong>Astuce :</strong> note tes réglages machine (siège, cales, hauteur de poulie) une seule fois — ils se synchronisent automatiquement sur toutes tes prochaines séances.
            </div>
          </div>
        `
      },
      {
        tag: '2. Saisie en salle',
        html: `
          <div class="onb-slide">
            <div>
              <h3 id="onb-title-heading" class="onb-title">Note tes charges, reps et RIR en 2 secondes</h3>
              <p class="onb-desc" style="margin-top:5px;">
                Retrouve tes performances précédentes directement sous chaque série, pré-remplis ta séance en un clic et valide tes séries au fur et à mesure.
              </p>
            </div>

            <div class="onb-demo-box">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="ex-num" style="margin:0;">1</span>
                  <div>
                    <div style="font-size:13px; font-weight:700; color:var(--text-strong);">Horizontal Bench Press</div>
                    <div style="font-size:11px; color:var(--text-muted);">2 × 5–8 reps · Réglage : Siège cran 4, cales</div>
                  </div>
                </div>
              </div>

              <div style="background:rgba(34, 197, 94, 0.06); border:1px solid var(--emerald-border); border-radius:8px; padding:8px 9px; display:flex; flex-direction:column; gap:6px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:11px;">
                  <span class="tabular" style="color:var(--text-muted);"><strong style="color:var(--text-strong);">Série 1</strong> · Préc. : 85 kg × 7 (RIR 1)</span>
                  <span class="badge badge-emerald">↑ Monter charge</span>
                </div>
                <div class="onb-set-grid">
                  <div class="onb-cell"><small>Charge</small>87,5</div>
                  <div class="onb-cell"><small>Reps</small>8</div>
                  <div class="onb-cell"><small>RIR</small>1</div>
                  <div class="onb-check-sq">✓</div>
                </div>
              </div>

              <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:8px 9px; display:flex; flex-direction:column; gap:6px;">
                <div style="font-size:11px; color:var(--text-muted);" class="tabular">
                  <strong style="color:var(--text-strong);">Série 2</strong> · Préc. : 85 kg × 6 (RIR 1)
                </div>
                <div class="onb-set-grid">
                  <div class="onb-cell"><small>Charge</small>87,5</div>
                  <div class="onb-cell"><small>Reps</small>6</div>
                  <div class="onb-cell"><small>RIR</small>1</div>
                  <div class="onb-check-sq off">✓</div>
                </div>
              </div>
            </div>

            <div class="onb-note">
              Le badge <strong style="color:var(--emerald-text);">↑ Monter charge</strong> apparaît dès que tu atteins le haut de ta fourchette. Le chrono de repos peut aussi démarrer tout seul quand tu coches une série.
            </div>
          </div>
        `
      },
      {
        tag: '3. Séries directes & indirectes',
        html: `
          <div class="onb-slide">
            <div>
              <h3 id="onb-title-heading" class="onb-title">Directes et indirectes : ton vrai volume</h3>
              <p class="onb-desc" style="margin-top:5px;">
                <strong>Ton volume total hebdomadaire est la somme de tes séries directes et indirectes.</strong> Chaque mouvement polyarticulaire crédite automatiquement le muscle principal et les muscles synergistes.
              </p>
            </div>

            <div class="onb-demo-box">
              <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:10px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
                  <strong style="font-size:13px; color:var(--text-strong);">Horizontal Bench Press</strong>
                  <span class="badge badge-neutral tabular">2 séries</span>
                </div>
                <div class="lib-vol-breakdown tabular">
                  <div class="lib-vol-row">
                    <span class="lib-vol-tag direct">Directes (2 sér.)</span>
                    <span class="lib-vol-vals">+2 Pectoraux</span>
                  </div>
                  <div class="lib-vol-row">
                    <span class="lib-vol-tag indirect">Indirectes (2 sér.)</span>
                    <span class="lib-vol-vals">+1 Triceps · +1 Delt. antérieurs</span>
                  </div>
                </div>
              </div>

              <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:10px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
                  <strong style="font-size:13px; color:var(--text-strong);">Panatta Super Lat</strong>
                  <span class="badge badge-neutral tabular">2 séries</span>
                </div>
                <div class="lib-vol-breakdown tabular">
                  <div class="lib-vol-row">
                    <span class="lib-vol-tag direct">Directes (2 sér.)</span>
                    <span class="lib-vol-vals">+2 Grand dorsal</span>
                  </div>
                  <div class="lib-vol-row">
                    <span class="lib-vol-tag indirect">Indirectes (2 sér.)</span>
                    <span class="lib-vol-vals">+0,5 Biceps · +0,5 Avant-bras · +0,5 Trapèzes</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="onb-note">
              Sur tes exercices personnalisés, tu règles librement le coefficient principal et autant de volumes indirects que tu veux (0,25 · 0,5 · 0,75…).
            </div>
          </div>
        `
      },
      {
        tag: '4. Progrès · Courbes',
        html: `
          <div class="onb-slide">
            <div>
              <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:5px;">
                <span class="badge badge-emerald">Rôle Indépendant</span>
                <span class="badge badge-neutral">ou suivi Coach</span>
              </div>
              <h3 id="onb-title-heading" class="onb-title">Suis tes courbes et tes records (PR)</h3>
              <p class="onb-desc" style="margin-top:5px;">
                L'onglet <strong>Progrès</strong> trace automatiquement ton évolution sur chaque machine : <strong>charge max</strong>, <strong>e1RM estimé</strong> et <strong>meilleure série</strong>.
              </p>
            </div>

            <div class="onb-demo-box">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="font-size:12px; font-weight:700; color:var(--text-strong);">Exemple · Horizontal Bench Press</span>
                <span class="badge badge-neutral">Charge max</span>
              </div>

              <div class="stats-grid tabular">
                <div class="stat-tile" style="padding:8px 6px;">
                  <small>Record (PR)</small>
                  <strong style="font-size:14.5px;">92,5 kg</strong>
                </div>
                <div class="stat-tile" style="padding:8px 6px;">
                  <small>Dernier</small>
                  <strong style="font-size:14.5px;">92,5 kg</strong>
                </div>
                <div class="stat-tile" style="padding:8px 6px;">
                  <small>Progression</small>
                  <strong style="font-size:14.5px; color:var(--emerald);">+12,5 kg</strong>
                </div>
              </div>

              <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:8px 6px 4px;">
                <svg viewBox="0 0 460 155" style="width:100%; height:auto; display:block;" role="img" aria-label="Exemple de courbe de progression">
                  <line x1="36" y1="22" x2="444" y2="22" stroke="${gridStroke}" stroke-dasharray="3,3" />
                  <text x="30" y="26" text-anchor="end" fill="#71717A" font-size="10">95</text>
                  <line x1="36" y1="54" x2="444" y2="54" stroke="${gridStroke}" stroke-dasharray="3,3" />
                  <text x="30" y="58" text-anchor="end" fill="#71717A" font-size="10">90</text>
                  <line x1="36" y1="86" x2="444" y2="86" stroke="${gridStroke}" stroke-dasharray="3,3" />
                  <text x="30" y="90" text-anchor="end" fill="#71717A" font-size="10">85</text>
                  <line x1="36" y1="118" x2="444" y2="118" stroke="${gridStroke}" stroke-dasharray="3,3" />
                  <text x="30" y="122" text-anchor="end" fill="#71717A" font-size="10">80</text>

                  <polyline fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
                    points="52,118 115,102 178,86 241,86 304,70 367,54 430,38" />

                  <circle cx="52"  cy="118" r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="115" cy="102" r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="178" cy="86"  r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="241" cy="86"  r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="304" cy="70"  r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="367" cy="54"  r="4.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="1.8" />
                  <circle cx="430" cy="38"  r="5.5" fill="#22C55E" stroke="${dotStroke}" stroke-width="2" />

                  <text x="52"  y="142" text-anchor="middle" fill="#71717A" font-size="9.5">02/11</text>
                  <text x="178" y="142" text-anchor="middle" fill="#71717A" font-size="9.5">16/11</text>
                  <text x="304" y="142" text-anchor="middle" fill="#71717A" font-size="9.5">01/12</text>
                  <text x="430" y="142" text-anchor="middle" fill="#71717A" font-size="9.5">18/12</text>
                </svg>
              </div>
            </div>

            <div class="onb-note">
              Surcharge progressive visible en un coup d'œil : plus besoin de fouiller dans tes notes pour savoir si tu progresses vraiment.
            </div>
          </div>
        `
      },
      {
        tag: '5. Volume & Corps 20 zones',
        html: `
          <div class="onb-slide">
            <div>
              <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:5px;">
                <span class="badge badge-emerald">Rôle Indépendant</span>
                <span class="badge badge-neutral">ou suivi Coach</span>
              </div>
              <h3 id="onb-title-heading" class="onb-title">Volume hebdo &amp; carte corporelle 20 zones</h3>
              <p class="onb-desc" style="margin-top:5px;">
                Repère immédiatement les muscles dans leur zone optimale et ceux qui manquent de volume chaque semaine, avec le détail direct + indirect sur le corps interactif.
              </p>
            </div>

            <div class="onb-demo-box">
              <div class="vol-legend-bar" style="gap:4px;">
                <span class="vol-legend-chip vol-insuffisant" style="font-size:10px; padding:2px 6px;">Insuffisant</span>
                <span class="vol-legend-chip vol-pas-assez" style="font-size:10px; padding:2px 6px;">Pas assez</span>
                <span class="vol-legend-chip vol-bien" style="font-size:10px; padding:2px 6px;">Bien</span>
                <span class="vol-legend-chip vol-parfait" style="font-size:10px; padding:2px 6px;">Parfait</span>
                <span class="vol-legend-chip vol-trop-gros" style="font-size:10px; padding:2px 6px;">Trop</span>
              </div>

              <div class="onb-vol-grid">
                <div class="stack" style="gap:6px;">
                  <div class="week-group-pill vol-parfait" style="padding:7px 9px;">
                    <div class="week-group-top">
                      <span class="week-group-name" style="font-size:12px;">Pecs</span>
                      <span class="week-group-count tabular" style="font-size:14px;">12</span>
                    </div>
                    <div class="week-group-status" style="font-size:9.5px;"><span>Parfait</span><span class="week-group-target">cible 8–14</span></div>
                  </div>
                  <div class="week-group-pill vol-parfait" style="padding:7px 9px;">
                    <div class="week-group-top">
                      <span class="week-group-name" style="font-size:12px;">Dos</span>
                      <span class="week-group-count tabular" style="font-size:14px;">12</span>
                    </div>
                    <div class="week-group-status" style="font-size:9.5px;"><span>Parfait</span><span class="week-group-target">cible 10–16</span></div>
                  </div>
                  <div class="week-group-pill vol-parfait" style="padding:7px 9px;">
                    <div class="week-group-top">
                      <span class="week-group-name" style="font-size:12px;">Triceps</span>
                      <span class="week-group-count tabular" style="font-size:14px;">9</span>
                    </div>
                    <div class="week-group-status" style="font-size:9.5px;"><span>6 dir. + 3 ind.</span><span class="week-group-target">Parfait</span></div>
                  </div>
                  <div class="week-group-pill vol-bien" style="padding:7px 9px;">
                    <div class="week-group-top">
                      <span class="week-group-name" style="font-size:12px;">Épaules</span>
                      <span class="week-group-count tabular" style="font-size:14px;">6</span>
                    </div>
                    <div class="week-group-status" style="font-size:9.5px;"><span>Bien</span><span class="week-group-target">cible 9–16</span></div>
                  </div>
                </div>

                <div class="onb-mini-body">
                  <svg viewBox="35 12 150 285" style="width:100%; max-width:128px; height:auto; display:block;" role="img" aria-label="Aperçu carte anatomique">
                    <path d="M110,16 C97,16 90,26 91,41 C92,51 96,57 99,60 L98,74 L122,74 L121,60 C124,57 128,51 129,41 C130,26 123,16 110,16 Z" fill="#94a3b8"/>
                    <path d="M50,164 L64,167 L54,210 L42,208 Z" fill="#94a3b8"/>
                    <path d="M170,164 L156,167 L166,210 L178,208 Z" fill="#94a3b8"/>
                    <path d="M98,66 L74,78 L80,84 L98,80 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M122,66 L146,78 L140,84 L122,80 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M62,80 C50,86 45,98 48,114 L57,112 C56,100 59,90 67,83 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                    <path d="M158,80 C170,86 175,98 172,114 L163,112 C164,100 161,90 153,83 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                    <path d="M67,83 C59,90 56,100 57,112 L72,111 L75,84 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M153,83 C161,90 164,100 163,112 L148,111 L145,84 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M75,84 L108,86 L108,124 C90,127 74,122 72,110 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M145,84 L112,86 L112,124 C130,127 146,122 148,110 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M49,115 L69,113 L65,164 L49,161 C46,144 46,130 49,115 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M171,115 L151,113 L155,164 L171,161 C174,144 174,130 171,115 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M49,162 L65,165 L58,196 L44,193 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                    <path d="M171,162 L155,165 L162,196 L176,193 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                    <rect x="94" y="128" width="14" height="16" rx="3" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <rect x="112" y="128" width="14" height="16" rx="3" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <rect x="94" y="147" width="14" height="16" rx="3" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <rect x="112" y="147" width="14" height="16" rx="3" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M94,166 L108,166 L108,202 L97,192 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M126,166 L112,166 L112,202 L123,192 Z" fill="#10B981" stroke="#a7f3d0" stroke-width="0.9"/>
                    <path d="M76,124 L92,128 L92,192 L80,186 C74,164 74,144 76,124 Z" fill="#F97316" stroke="#fed7aa" stroke-width="0.9"/>
                    <path d="M144,124 L128,128 L128,192 L140,186 C146,164 146,144 144,124 Z" fill="#F97316" stroke="#fed7aa" stroke-width="0.9"/>
                    <path d="M84,200 L96,205 L103,286 L80,286 C73,260 73,234 77,215 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                    <path d="M136,200 L124,205 L117,286 L140,286 C147,260 147,234 143,215 Z" fill="#EAB308" stroke="#fef08a" stroke-width="0.9"/>
                  </svg>
                </div>
              </div>
            </div>

            <div class="onb-note">
              Dans l'application, touche n'importe quel muscle (Face ou Dos) pour voir ses séries directes, indirectes et sa cible hebdomadaire.
            </div>
          </div>
        `
      },
      {
        tag: '6. Rôle Indépendant',
        html: `
          <div class="onb-slide">
            <div>
              <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:5px;">
                <span class="badge badge-emerald">2 semaines gratuites</span>
                <span class="badge badge-neutral">Sans engagement</span>
              </div>
              <h3 id="onb-title-heading" class="onb-title">Ce que rajoute le rôle Indépendant</h3>
              <p class="onb-desc" style="margin-top:5px;">
                Tu peux t'entraîner gratuitement en <strong>Membre</strong>, te faire suivre par un <strong>Coach</strong>, ou passer en <strong>Indépendant</strong> pour débloquer toutes les analyses en autonomie.
              </p>
            </div>

            <div class="onb-compare-grid">
              <div class="onb-plan-card">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                  <strong style="font-size:13.5px; color:var(--text-strong);">Membre</strong>
                  <span class="badge badge-neutral">Gratuit</span>
                </div>
                <div class="tabular" style="font-size:18px; font-weight:700; color:var(--text-strong);">0 €</div>
                <ul class="onb-plan-list">
                  <li><span style="color:var(--text-muted);">✓</span><span>Bibliothèque 500+ machines &amp; séances perso</span></li>
                  <li><span style="color:var(--text-muted);">✓</span><span>Suivi charges, reps, RIR, réglages &amp; chrono</span></li>
                  <li><span style="color:var(--text-muted);">✓</span><span>Historique illimité &amp; messagerie privée</span></li>
                </ul>
              </div>

              <div class="onb-plan-card highlight">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                  <strong style="font-size:13.5px; color:var(--text-strong);">Indépendant</strong>
                  <span class="badge badge-emerald">14 jours offerts</span>
                </div>
                <div class="tabular" style="font-size:18px; font-weight:700; color:var(--text-strong);">
                  2,99 € <span style="font-size:11.5px; font-weight:500; color:var(--text-muted);">/ mois après essai</span>
                </div>
                <ul class="onb-plan-list">
                  <li><span style="color:var(--emerald-text);">✓</span><span>Tout le compte Membre inclus</span></li>
                  <li><span style="color:var(--emerald-text);">✓</span><span><strong>Courbes de progression</strong> (PR, e1RM, volume)</span></li>
                  <li><span style="color:var(--emerald-text);">✓</span><span><strong>Volume / semaine</strong> direct + indirect</span></li>
                  <li><span style="color:var(--emerald-text);">✓</span><span><strong>Carte anatomique</strong> interactive 20 zones</span></li>
                </ul>
              </div>
            </div>

            <div class="onb-note" style="border-color:var(--emerald-border); color:var(--text-soft);">
              <strong style="color:var(--emerald-text);">2 semaines gratuites :</strong> teste l'onglet Progrès complet pendant 14 jours sans payer, résiliable à tout moment en 1 clic depuis <strong>Réglages → Mon compte</strong>.
            </div>

            ${indepHref && !alreadyHasProgress ? `
              <a id="onb-indep-cta" href="${escapeHTML(indepHref)}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration:none;">
                Essayer Indépendant · 2 semaines gratuites ↗
              </a>
            ` : (alreadyHasProgress ? `
              <div style="font-size:12px; color:var(--emerald-text); text-align:center; font-weight:600;">
                ✓ L'onglet Progrès est déjà actif sur ton compte.
              </div>
            ` : '')}
          </div>
        `
      }
    ];

    return slides[Math.max(0, Math.min(slides.length - 1, idx))];
  }

  function renderOnboardingSlide() {
    const bodyEl = document.getElementById('onb-body');
    const stepEl = document.getElementById('onb-step-pill');
    const tagEl = document.getElementById('onb-head-tag');
    const prevBtn = document.getElementById('onb-prev-btn');
    const nextLbl = document.getElementById('onb-next-label');
    const nextArrow = document.getElementById('onb-next-arrow');
    const dotsEl = document.getElementById('onb-dots');
    if (!bodyEl) return;

    const slide = getOnboardingSlideData(onboardingIndex);
    if (stepEl) stepEl.textContent = `${onboardingIndex + 1} / ${ONBOARDING_TOTAL_SLIDES}`;
    if (tagEl) tagEl.textContent = slide.tag;
    bodyEl.innerHTML = slide.html;
    bodyEl.scrollTop = 0;

    if (prevBtn) prevBtn.disabled = onboardingIndex <= 0;
    const isLast = onboardingIndex >= ONBOARDING_TOTAL_SLIDES - 1;
    if (nextLbl) nextLbl.textContent = isLast ? 'Commencer' : 'Suivant';
    if (nextArrow) nextArrow.classList.toggle('hidden', isLast);

    if (dotsEl) {
      let dHtml = '';
      for (let i = 0; i < ONBOARDING_TOTAL_SLIDES; i++) {
        dHtml += `<button type="button" class="onb-dot ${i === onboardingIndex ? 'active' : ''}" data-onb-dot="${i}" aria-label="Page ${i + 1}" aria-selected="${i === onboardingIndex ? 'true' : 'false'}"></button>`;
      }
      dotsEl.innerHTML = dHtml;
    }
  }

  function openOnboardingTutorial(fromSignup = false) {
    const modal = document.getElementById('onboarding-modal');
    if (!modal) return;
    onboardingIndex = 0;
    onboardingFromSignup = Boolean(fromSignup);
    renderOnboardingSlide();
    modal.classList.remove('hidden');
  }

  function closeOnboardingTutorial(goToBuilderIfEmpty = false) {
    const modal = document.getElementById('onboarding-modal');
    if (modal) modal.classList.add('hidden');
    markOnboardingSeen();
    if (goToBuilderIfEmpty && onboardingFromSignup && getAvailableSessionTypes().length === 0) {
      sessionSubTab = 'builder';
      switchTab('session');
    }
    onboardingFromSignup = false;
  }

  (function bindOnboardingControls() {
    const modal = document.getElementById('onboarding-modal');
    const prevBtn = document.getElementById('onb-prev-btn');
    const nextBtn = document.getElementById('onb-next-btn');
    const skipBtn = document.getElementById('onb-skip-btn');
    const dotsEl = document.getElementById('onb-dots');
    const bodyEl = document.getElementById('onb-body');
    const settingsBtn = document.getElementById('settings-open-tutorial-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (onboardingIndex > 0) {
          onboardingIndex -= 1;
          renderOnboardingSlide();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (onboardingIndex < ONBOARDING_TOTAL_SLIDES - 1) {
          onboardingIndex += 1;
          renderOnboardingSlide();
        } else {
          closeOnboardingTutorial(true);
        }
      });
    }
    if (skipBtn) {
      skipBtn.addEventListener('click', () => closeOnboardingTutorial(false));
    }
    if (dotsEl) {
      dotsEl.addEventListener('click', (e) => {
        const dot = e.target.closest('button[data-onb-dot]');
        if (!dot) return;
        const targetIdx = parseInt(dot.dataset.onbDot, 10);
        if (!isNaN(targetIdx) && targetIdx >= 0 && targetIdx < ONBOARDING_TOTAL_SLIDES) {
          onboardingIndex = targetIdx;
          renderOnboardingSlide();
        }
      });
    }
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => openOnboardingTutorial(false));
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeOnboardingTutorial(false);
      });
    }
    if (bodyEl) {
      bodyEl.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) onboardingTouchStartX = e.touches[0].clientX;
      }, { passive: true });
      bodyEl.addEventListener('touchend', (e) => {
        if (onboardingTouchStartX === null || !e.changedTouches || e.changedTouches.length === 0) return;
        const dx = e.changedTouches[0].clientX - onboardingTouchStartX;
        onboardingTouchStartX = null;
        if (Math.abs(dx) < 48) return;
        if (dx < 0 && onboardingIndex < ONBOARDING_TOTAL_SLIDES - 1) {
          onboardingIndex += 1;
          renderOnboardingSlide();
        } else if (dx > 0 && onboardingIndex > 0) {
          onboardingIndex -= 1;
          renderOnboardingSlide();
        }
      }, { passive: true });
    }
    document.addEventListener('keydown', (e) => {
      if (!modal || modal.classList.contains('hidden')) return;
      if (e.key === 'ArrowRight' && onboardingIndex < ONBOARDING_TOTAL_SLIDES - 1) {
        onboardingIndex += 1;
        renderOnboardingSlide();
      } else if (e.key === 'ArrowLeft' && onboardingIndex > 0) {
        onboardingIndex -= 1;
        renderOnboardingSlide();
      } else if (e.key === 'Escape') {
        closeOnboardingTutorial(false);
      }
    });
  })();

  updateTimerUI();
  if (authSession && getFirebaseApiKey()) {
    enterAppShell();
  } else {
    showAuthScreen();
  }
})();
