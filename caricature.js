/* ==========================================================================
   CARICATURE.JS (v1.4.0) — Bespoke 2.5D Editorial Caricature Face Engine
   Hand-sculpted distinctive facial anatomy (jawlines, cheekbones, foreheads,
   hairlines, eyes/sclera/iris/lashes, sculpted noses, lips/teeth/expression
   lines, nasolabial folds, dimples, brow ridges, glasses & creator gear)
   for 24 iconic respectful fictionalized Indonesian parody archetypes.
   100% offline procedural Canvas 2D vector art — crisp at any zoom & DPR.
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Caricature = (function () {
  function shadeHex(hex, percent) {
    const clean = String(hex || "#888888").replace("#", "");
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const amt = Math.round(2.55 * percent);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  // =========================================================================
  // 24 BESPOKE CARICATURE ANATOMY SPECS (Coordinate space: ~[-10..10] x [-12..10])
  // Every preset ID has its own unmistakable silhouette & facial signature.
  // =========================================================================
  const SPECS = {
    // -------------------- KATEGORI TOKOH (9) --------------------
    preset_solo: {
      // Long slim oblong face, high forehead, receding side-part, warm crinkly eyes,
      // prominent slim nose, deep laugh lines, beaming toothy smile, slender ears
      head: { type: "oblong_slim", w: 6.5, h: 8.6, jawW: 4.1, chinY: 8.9, cheekY: 1.6, topY: -8.3 },
      ears: { show: true, x: 6.55, y: 0.4, r: 1.65, flare: 0.35 },
      hairBack: null,
      hairFront: "solo_recede_part",
      eyes: { type: "almond_warm", x: 2.35, y: -0.7, rx: 1.38, ry: 1.02, iris: "#2D211A", lidCrease: true, underBag: true, crowFeet: true },
      brows: { type: "soft_arch", y: -2.95, w: 1.55, thick: 0.92, tiltL: -0.15, tiltR: 0.15 },
      nose: { type: "slim_long", y: -0.7, len: 3.1, width: 1.25 },
      mouth: { type: "wide_teeth", y: 4.35, w: 3.05, open: 1.65, lipTint: "#B26B62" },
      details: ["forehead_2", "nasolabial_deep", "cheek_soft", "neck_slim"]
    },
    preset_wali: {
      // Softly rounded youthful face, flat side-swept dark hair, cool deadpan half-lidded eyes,
      // subtle rounded nose, small neutral horizontal mouth, smooth youthful cheeks
      head: { type: "soft_round_diamond", w: 7.9, h: 7.9, jawW: 5.5, chinY: 8.0, cheekY: 1.5, topY: -7.7 },
      ears: { show: true, x: 7.75, y: 0.4, r: 1.35, flare: 0.1 },
      hairBack: null,
      hairFront: "wali_flat_sweep",
      eyes: { type: "deadpan_calm", x: 2.55, y: -0.5, rx: 1.38, ry: 0.88, iris: "#1E1916", lidCrease: true, halfLid: 0.38 },
      brows: { type: "flat_straight", y: -2.35, w: 1.65, thick: 0.95, tiltL: 0.0, tiltR: 0.0 },
      nose: { type: "button_neat", y: -0.2, len: 2.1, width: 1.15 },
      mouth: { type: "deadpan_line", y: 3.9, w: 1.95, lipTint: "#A66A61" },
      details: ["cheek_smooth"]
    },
    preset_parlemen: {
      // Full smooth round-oval face, voluminous dark layered bob curving inward,
      // sculpted arched brows, bright almond eyes w/ lashes, poised rose-mauve smile
      head: { type: "full_oval", w: 8.35, h: 7.9, jawW: 6.4, chinY: 8.1, cheekY: 2.0, topY: -7.7 },
      ears: { show: false },
      hairBack: "parlemen_vol_bob",
      hairFront: "parlemen_side_bangs",
      eyes: { type: "almond_bright", x: 2.65, y: -0.45, rx: 1.48, ry: 1.16, iris: "#2A1F19", lashes: true, lidCrease: true },
      brows: { type: "glam_arch", y: -2.85, w: 1.75, thick: 0.95, archH: 0.72 },
      nose: { type: "straight_refined", y: -0.4, len: 2.35, width: 1.2 },
      mouth: { type: "poised_lip", y: 3.95, w: 2.4, lipTint: "#B54D5A", gloss: true },
      details: ["double_chin_soft", "makeup_blush", "nasolabial_soft"]
    },
    preset_jenderal: {
      // Broad sturdy trapezoidal-square face, FULL puffy cheeks & strong jowls/double-chin,
      // thick swept-back dark hair w/ silver temples, thick straight brows, warm squinty grin
      head: { type: "broad_trapezoid", w: 8.75, h: 8.05, jawW: 7.4, chinY: 8.15, cheekY: 2.1, topY: -7.9 },
      ears: { show: true, x: 8.45, y: 0.55, r: 1.5, flare: 0.12 },
      hairBack: null,
      hairFront: "jenderal_slick_silver",
      eyes: { type: "warm_squint", x: 2.7, y: -0.8, rx: 1.42, ry: 0.92, iris: "#261E19", lidCrease: true, underBag: true, crowFeet: true },
      brows: { type: "bushy_strong", y: -2.75, w: 1.85, thick: 1.48, tiltL: -0.1, tiltR: 0.1 },
      nose: { type: "sturdy_broad", y: -0.6, len: 2.55, width: 1.85 },
      mouth: { type: "gentleman_grin", y: 4.05, w: 2.95, open: 1.05, lipTint: "#9E6359" },
      details: ["forehead_2", "double_chin_soft", "nasolabial_deep", "cheek_full", "neck_wide"]
    },
    preset_dosen: {
      // Refined symmetrical oval, neat side-parted wave hair, thin rectangular glasses,
      // intelligent rounded eyes, straight defined nose, charismatic toothy smile
      head: { type: "refined_oval", w: 7.35, h: 8.2, jawW: 5.0, chinY: 8.35, cheekY: 1.2, topY: -8.0 },
      ears: { show: true, x: 7.3, y: 0.35, r: 1.4, flare: 0.15 },
      hairBack: null,
      hairFront: "dosen_wave_part",
      eyes: { type: "round_intellect", x: 2.5, y: -0.55, rx: 1.38, ry: 1.18, iris: "#241B15", lidCrease: true },
      brows: { type: "neat_expressive", y: -2.75, w: 1.65, thick: 1.05, tiltL: -0.08, tiltR: 0.08 },
      nose: { type: "straight_defined", y: -0.55, len: 2.75, width: 1.38 },
      mouth: { type: "charisma_smile", y: 4.05, w: 2.75, open: 1.25, lipTint: "#A4645C" },
      details: ["nasolabial_soft", "cheek_smooth"]
    },
    preset_senior: {
      // Mature dignified broad round face, swept dark-grey bun w/ signature silver wave streak,
      // graceful slender arched brows, calm mature eyes, warm regal red-brown lipstick smile
      head: { type: "mature_broad", w: 8.65, h: 8.0, jawW: 6.9, chinY: 8.1, cheekY: 2.1, topY: -7.8 },
      ears: { show: true, x: 8.45, y: 0.65, r: 1.25, flare: 0.08, pearlStud: true },
      hairBack: "senior_silver_bun_back",
      hairFront: "senior_silver_streak",
      eyes: { type: "calm_mature", x: 2.65, y: -0.55, rx: 1.38, ry: 0.98, iris: "#2A201A", lidCrease: true, underBag: true, crowFeet: true },
      brows: { type: "slender_high_arch", y: -2.95, w: 1.7, thick: 0.78, archH: 0.62 },
      nose: { type: "button_mature", y: -0.35, len: 2.35, width: 1.5 },
      mouth: { type: "poised_lip", y: 3.95, w: 2.65, lipTint: "#A83F4B", gloss: true },
      details: ["double_chin_soft", "nasolabial_deep", "forehead_1", "makeup_blush"]
    },
    preset_menteri: {
      // Compact energetic round-oval, noticeably high domed forehead w/ tight short crop high back,
      // thick raised brows, bright lively eyes, wider nose, HUGE enthusiastic grin
      head: { type: "high_dome_oval", w: 7.5, h: 8.35, jawW: 5.5, chinY: 8.2, cheekY: 1.6, topY: -8.6 },
      ears: { show: true, x: 7.45, y: 0.6, r: 1.45, flare: 0.25 },
      hairBack: null,
      hairFront: "menteri_high_crop",
      eyes: { type: "bright_lively", x: 2.45, y: -0.25, rx: 1.48, ry: 1.28, iris: "#1B1512", lidCrease: true },
      brows: { type: "thick_energetic", y: -2.55, w: 1.65, thick: 1.38, archH: 0.42 },
      nose: { type: "sturdy_broad", y: -0.1, len: 2.35, width: 1.72 },
      mouth: { type: "roar_grin", y: 4.15, w: 3.15, open: 1.85, lipTint: "#8E4D46" },
      details: ["forehead_2", "nasolabial_deep", "cheek_full"]
    },
    preset_bendahara: {
      // Chic authoritative oval-heart face, sleek chin-length side-swept dark bob,
      // sharp thin-metal rectangular glasses, keen intelligent eyes, poised confident smile
      head: { type: "chic_oval", w: 7.4, h: 8.15, jawW: 5.1, chinY: 8.3, cheekY: 1.3, topY: -7.9 },
      ears: { show: false },
      hairBack: "bendahara_sleek_bob",
      hairFront: "bendahara_side_sweep",
      eyes: { type: "almond_keen", x: 2.5, y: -0.5, rx: 1.42, ry: 1.04, iris: "#231915", lashes: true, lidCrease: true },
      brows: { type: "glam_arch", y: -2.85, w: 1.62, thick: 0.92, archH: 0.55 },
      nose: { type: "straight_refined", y: -0.45, len: 2.55, width: 1.15 },
      mouth: { type: "poised_lip", y: 4.05, w: 2.35, lipTint: "#A64B55", gloss: true },
      details: ["nasolabial_soft", "makeup_blush"]
    },
    preset_kang_kacamata: {
      // Friendly squared-oval face, neat trendy short swept-up crop, thick bold dark hipster glasses,
      // warm expressive eyes, charming dimpled grin & faint neat jaw stubble
      head: { type: "square_friendly", w: 7.8, h: 8.1, jawW: 6.1, chinY: 8.2, cheekY: 1.5, topY: -7.9 },
      ears: { show: true, x: 7.7, y: 0.45, r: 1.38, flare: 0.14 },
      hairBack: null,
      hairFront: "kang_modern_crop",
      eyes: { type: "bright_lively", x: 2.55, y: -0.45, rx: 1.42, ry: 1.14, iris: "#211914", lidCrease: true },
      brows: { type: "thick_energetic", y: -2.75, w: 1.7, thick: 1.26, archH: 0.3 },
      nose: { type: "straight_defined", y: -0.4, len: 2.5, width: 1.35 },
      mouth: { type: "charisma_smile", y: 4.0, w: 2.85, open: 1.3, lipTint: "#A1625A" },
      details: ["dimples", "nasolabial_soft"]
    },

    // -------------------- KATEGORI YOUTUBER (5) --------------------
    preset_podcast: {
      // Muscular square jaw, bold cleft chin, totally clean-shaven shiny bald head + brow ridge,
      // fierce razor-sharp angled thick brows, narrow intense eyes, sculpted stubble, smirk
      head: { type: "muscle_square", w: 8.15, h: 8.35, jawW: 6.95, chinY: 8.5, cheekY: 1.2, topY: -8.3 },
      ears: { show: true, x: 8.0, y: 0.4, r: 1.4, flare: 0.12 },
      hairBack: null,
      hairFront: "podcast_bald_shine",
      eyes: { type: "hooded_intense", x: 2.65, y: -0.65, rx: 1.48, ry: 0.88, iris: "#1A1614", lidCrease: true },
      brows: { type: "razor_angled", y: -2.45, w: 1.9, thick: 1.58, tiltL: 0.32, tiltR: -0.32 },
      nose: { type: "straight_sharp", y: -0.55, len: 2.8, width: 1.55 },
      mouth: { type: "smirk_asym", y: 4.15, w: 2.55, lipTint: "#99605A" },
      details: ["brow_ridge", "cleft_chin", "neck_wide"]
    },
    preset_gadget: {
      // Slim friendly youthful face, crisp straight-trimmed fringe bangs across forehead,
      // iconic thick dark rectangular glasses, warm joyful crescent smile-eyes, button nose
      head: { type: "slim_youth", w: 6.9, h: 8.0, jawW: 4.75, chinY: 8.1, cheekY: 1.5, topY: -7.8 },
      ears: { show: true, x: 6.85, y: 0.45, r: 1.32, flare: 0.14 },
      hairBack: null,
      hairFront: "gadget_flat_fringe",
      eyes: { type: "smile_crescent", x: 2.4, y: -0.4, rx: 1.35, ry: 1.0, iris: "#1B1612" },
      brows: { type: "soft_arch", y: -2.55, w: 1.45, thick: 0.92, tiltL: -0.05, tiltR: 0.05 },
      nose: { type: "button_neat", y: -0.15, len: 2.05, width: 1.1 },
      mouth: { type: "charisma_smile", y: 3.9, w: 2.55, open: 1.15, lipTint: "#AC6B62" },
      details: ["cheek_smooth"]
    },
    preset_vlog: {
      // Oval-square youthful face, tall spiky dark tufts peeking ABOVE wide geometric headband,
      // thick dark brows, bright confident eyes, wide toothy grin
      head: { type: "square_friendly", w: 7.45, h: 8.05, jawW: 5.5, chinY: 8.2, cheekY: 1.4, topY: -7.9 },
      ears: { show: true, x: 7.4, y: 0.5, r: 1.35, flare: 0.15 },
      hairBack: null,
      hairFront: "vlog_spiky_crown",
      eyes: { type: "bright_lively", x: 2.48, y: -0.25, rx: 1.45, ry: 1.18, iris: "#1F1814", lidCrease: true },
      brows: { type: "thick_energetic", y: -2.35, w: 1.68, thick: 1.3, tiltL: 0.1, tiltR: -0.1 },
      nose: { type: "button_neat", y: -0.15, len: 2.3, width: 1.3 },
      mouth: { type: "wide_teeth", y: 4.0, w: 2.85, open: 1.45, lipTint: "#A4635C" },
      details: ["cheek_smooth"]
    },
    preset_review: {
      // Sweet heart V-line face, voluminous wavy chestnut locks, delicate arched brows,
      // sparkling anime-bright eyes with lashes, petite straight nose, beaming smile
      head: { type: "heart_sweet", w: 7.35, h: 7.85, jawW: 4.25, chinY: 8.05, cheekY: 1.1, topY: -7.65 },
      ears: { show: false },
      hairBack: "review_long_waves",
      hairFront: "review_curtain_bangs",
      eyes: { type: "sparkle_big", x: 2.55, y: -0.35, rx: 1.55, ry: 1.42, iris: "#3B261B", lashes: true, lidCrease: true },
      brows: { type: "glam_arch", y: -2.85, w: 1.52, thick: 0.78, archH: 0.55 },
      nose: { type: "petite_dot", y: 0.0, len: 1.85, width: 0.95 },
      mouth: { type: "open_sweet_smile", y: 3.7, w: 2.55, open: 1.45, lipTint: "#CC666E", gloss: true },
      details: ["dimples", "makeup_blush"]
    },
    preset_misteri: {
      // Moody storyteller: lean oval face, messy shoulder-length dark waves tucked behind ears,
      // raised curious brows, expressive deep eyes, subtle goatee + intrigue smirk
      head: { type: "refined_oval", w: 7.05, h: 8.25, jawW: 4.75, chinY: 8.4, cheekY: 1.1, topY: -8.0 },
      ears: { show: true, x: 7.0, y: 0.45, r: 1.32, flare: 0.1 },
      hairBack: "misteri_shag_back",
      hairFront: "misteri_part_locks",
      eyes: { type: "almond_warm", x: 2.45, y: -0.45, rx: 1.4, ry: 1.08, iris: "#1E1713", lidCrease: true, underBag: true },
      brows: { type: "cocked_comic", y: -2.75, w: 1.55, thick: 1.02, cockRight: 0.55 },
      nose: { type: "straight_sharp", y: -0.4, len: 2.65, width: 1.28 },
      mouth: { type: "smirk_asym", y: 4.05, w: 2.35, lipTint: "#9B6059" },
      details: ["nasolabial_soft"]
    },

    // -------------------- KATEGORI GAMER & STREAMER (5) --------------------
    preset_mabar: {
      // Iconic energetic variety-game streamer vibe (Windah Basudara energy!):
      // Wide rounded-oval animated face, lifted rosy cheeks, messy-spiky textured short crop,
      // HUGE comic cocked eyebrow + sparkling wide eyes + MASSIVE roaring open-tooth laugh!
      head: { type: "animated_round", w: 8.05, h: 8.0, jawW: 5.75, chinY: 8.15, cheekY: 1.65, topY: -7.8 },
      ears: { show: false }, // covered smoothly by chunky gaming headset
      hairBack: null,
      hairFront: "mabar_messy_crop",
      eyes: { type: "bright_lively", x: 2.65, y: -0.65, rx: 1.62, ry: 1.42, iris: "#1D1512", lidCrease: true },
      brows: { type: "cocked_comic", y: -3.15, w: 1.75, thick: 1.38, cockRight: 0.85 },
      nose: { type: "round_friendly", y: -0.25, len: 2.3, width: 1.55 },
      mouth: { type: "roar_grin", y: 3.95, w: 3.55, open: 2.35, lipTint: "#9B4E4B" },
      details: ["nasolabial_deep", "cheek_full", "makeup_blush"]
    },
    preset_proplayer: {
      // Youthful esports pro: slim sharp oval, clean K-pop/esports angled side-swept fringe fade,
      // calm narrowed sharp eyes, composed straight brows, confident slight smirk
      head: { type: "slim_youth", w: 6.95, h: 8.05, jawW: 4.5, chinY: 8.2, cheekY: 1.3, topY: -7.8 },
      ears: { show: false },
      hairBack: null,
      hairFront: "pro_esports_fringe",
      eyes: { type: "hooded_intense", x: 2.42, y: -0.35, rx: 1.45, ry: 0.94, iris: "#1B1614", lidCrease: true },
      brows: { type: "flat_straight", y: -2.4, w: 1.58, thick: 1.0, tiltL: 0.14, tiltR: -0.14 },
      nose: { type: "straight_sharp", y: -0.3, len: 2.45, width: 1.1 },
      mouth: { type: "smirk_asym", y: 4.0, w: 2.15, lipTint: "#AD6F68" },
      details: ["cheek_smooth"]
    },
    preset_cozygame: {
      // Cozy simulation streamer: soft heart face, chestnut chin bob tucked under cute headset,
      // oversized round retro glasses, sweet crescent smiling eyes, cozy gentle smile
      head: { type: "heart_sweet", w: 7.45, h: 7.7, jawW: 4.5, chinY: 7.9, cheekY: 1.2, topY: -7.5 },
      ears: { show: false },
      hairBack: "cozy_bob_back",
      hairFront: "cozy_soft_bangs",
      eyes: { type: "smile_crescent", x: 2.55, y: -0.25, rx: 1.38, ry: 1.05, iris: "#36241B", lashes: true },
      brows: { type: "glam_arch", y: -2.75, w: 1.48, thick: 0.78, archH: 0.45 },
      nose: { type: "petite_dot", y: 0.05, len: 1.75, width: 0.95 },
      mouth: { type: "open_sweet_smile", y: 3.65, w: 2.35, open: 1.15, lipTint: "#C96A70", gloss: true },
      details: ["makeup_blush"]
    },
    preset_santai: {
      // Warm cheerful variety gamer vibe (MiawAug energy!):
      // Friendly fuller oval, bouncy dark wavy-curly messy hair parted off-center,
      // warm raised thick brows, crinkly laughing eyes, huge warm dimpled grin
      head: { type: "full_oval", w: 7.75, h: 8.15, jawW: 5.7, chinY: 8.2, cheekY: 1.5, topY: -7.9 },
      ears: { show: false },
      hairBack: null,
      hairFront: "santai_bouncy_wave",
      eyes: { type: "warm_squint", x: 2.55, y: -0.5, rx: 1.48, ry: 1.18, iris: "#221813", lidCrease: true, crowFeet: true },
      brows: { type: "thick_energetic", y: -2.95, w: 1.7, thick: 1.32, archH: 0.5 },
      nose: { type: "round_friendly", y: -0.2, len: 2.35, width: 1.48 },
      mouth: { type: "wide_teeth", y: 3.9, w: 3.2, open: 1.85, lipTint: "#A45B56" },
      details: ["dimples", "nasolabial_soft", "cheek_full"]
    },
    preset_kombo: {
      // Edgy chaotic streamer vibe: angular V-oval face, messy two-tone dark+silver-blonde
      // streaked hair, mischievous tilted brows, sly half-smirk, thin goatee & clear round frames
      head: { type: "angular_v", w: 7.25, h: 8.25, jawW: 4.55, chinY: 8.45, cheekY: 1.1, topY: -7.9 },
      ears: { show: false },
      hairBack: null,
      hairFront: "kombo_twotone_messy",
      eyes: { type: "almond_keen", x: 2.5, y: -0.4, rx: 1.45, ry: 1.05, iris: "#1A1512", lidCrease: true },
      brows: { type: "razor_angled", y: -2.6, w: 1.72, thick: 1.25, tiltL: 0.25, tiltR: -0.18 },
      nose: { type: "straight_sharp", y: -0.35, len: 2.55, width: 1.2 },
      mouth: { type: "smirk_asym", y: 4.05, w: 2.75, open: 0.85, lipTint: "#9E605B" },
      details: ["brow_ridge"]
    },

    // -------------------- KATEGORI ARTIS & ENTERTAINER (5) --------------------
    preset_sultan: {
      // Charming host/entrepreneur (Raffi vibe): smooth sculpted oval, HUGE tall quiff/pompadour,
      // cheerful raised brows, radiant bright eyes, HUGE beaming white smile + twin dimples
      head: { type: "refined_oval", w: 7.45, h: 8.1, jawW: 5.15, chinY: 8.25, cheekY: 1.3, topY: -7.9 },
      ears: { show: true, x: 7.4, y: 0.45, r: 1.4, flare: 0.16 },
      hairBack: null,
      hairFront: "sultan_tall_quiff",
      eyes: { type: "bright_lively", x: 2.5, y: -0.45, rx: 1.48, ry: 1.2, iris: "#221914", lidCrease: true, crowFeet: true },
      brows: { type: "thick_energetic", y: -2.9, w: 1.65, thick: 1.18, archH: 0.5 },
      nose: { type: "straight_defined", y: -0.4, len: 2.55, width: 1.35 },
      mouth: { type: "roar_grin", y: 3.95, w: 3.35, open: 1.8, lipTint: "#A45E58" },
      details: ["dimples", "nasolabial_soft"]
    },
    preset_diva: {
      // Glamorous pop diva/presenter: sleek heart-oval, winged eyeliner, voluminous wavy glam bob,
      // sculpted glam brows, luminous rose-red poised smile
      head: { type: "heart_sweet", w: 7.35, h: 8.0, jawW: 4.35, chinY: 8.2, cheekY: 1.15, topY: -7.7 },
      ears: { show: false },
      hairBack: "diva_glam_waves",
      hairFront: "diva_swept_bangs",
      eyes: { type: "almond_bright", x: 2.55, y: -0.4, rx: 1.52, ry: 1.22, iris: "#2E2018", lashes: true, wingLiner: true, lidCrease: true },
      brows: { type: "glam_arch", y: -2.9, w: 1.68, thick: 0.85, archH: 0.68 },
      nose: { type: "straight_refined", y: -0.4, len: 2.3, width: 1.05 },
      mouth: { type: "poised_lip", y: 3.9, w: 2.55, lipTint: "#C4455A", gloss: true },
      details: ["makeup_blush"]
    },
    preset_komedian: {
      // Classic jolly Indonesian comedian: broad round-square face, bouncy wild curls,
      // high bushy comic brows, wide joyful eyes, fuller nose, thick neat mustache + giant grin
      head: { type: "broad_trapezoid", w: 8.45, h: 7.85, jawW: 6.9, chinY: 8.0, cheekY: 1.9, topY: -7.6 },
      ears: { show: true, x: 8.35, y: 0.5, r: 1.6, flare: 0.28 },
      hairBack: null,
      hairFront: "komedian_wild_curls",
      eyes: { type: "bright_lively", x: 2.7, y: -0.75, rx: 1.58, ry: 1.45, iris: "#231A14", lidCrease: true, crowFeet: true },
      brows: { type: "bushy_strong", y: -3.35, w: 1.82, thick: 1.52, archH: 0.72 },
      nose: { type: "sturdy_broad", y: -0.35, len: 2.45, width: 1.92 },
      mouth: { type: "roar_grin", y: 4.15, w: 3.35, open: 2.0, lipTint: "#9E534F" },
      details: ["forehead_2", "nasolabial_deep", "cheek_full", "makeup_blush"]
    },
    preset_hijab: {
      // Modern glowing hijab creator/artist: soft round-oval, crisp draped teal satin hijab
      // framing cheeks neatly with gold brooch pin, sparkling lashes & sweet radiant smile
      head: { type: "full_oval", w: 7.4, h: 7.9, jawW: 5.2, chinY: 8.05, cheekY: 1.5, topY: -7.6 },
      ears: { show: false },
      hairBack: "hijab_drape_back",
      hairFront: "hijab_drape_front",
      eyes: { type: "sparkle_big", x: 2.48, y: -0.35, rx: 1.48, ry: 1.32, iris: "#2F2119", lashes: true, lidCrease: true },
      brows: { type: "soft_arch", y: -2.7, w: 1.5, thick: 0.85, archH: 0.35 },
      nose: { type: "petite_dot", y: 0.0, len: 1.85, width: 1.0 },
      mouth: { type: "open_sweet_smile", y: 3.7, w: 2.45, open: 1.25, lipTint: "#C96A6E", gloss: true },
      details: ["makeup_blush"]
    },
    preset_musisi: {
      // Cool indie/rock vocalist: lean angular oval-heart, shoulder-swept dark wavy locks,
      // laid-back soulful eyes, subtle stubble, cool calm slight half-smile & tiny ear stud
      head: { type: "angular_v", w: 6.95, h: 8.35, jawW: 4.45, chinY: 8.5, cheekY: 1.0, topY: -8.0 },
      ears: { show: true, x: 6.9, y: 0.55, r: 1.3, flare: 0.1, silverStud: true },
      hairBack: "musisi_long_swept_back",
      hairFront: "musisi_cool_sweep",
      eyes: { type: "deadpan_calm", x: 2.42, y: -0.45, rx: 1.42, ry: 0.96, iris: "#201815", lidCrease: true, halfLid: 0.28, underBag: true },
      brows: { type: "flat_straight", y: -2.55, w: 1.62, thick: 1.05, tiltL: 0.06, tiltR: -0.06 },
      nose: { type: "straight_sharp", y: -0.45, len: 2.7, width: 1.22 },
      mouth: { type: "smirk_asym", y: 4.15, w: 2.25, lipTint: "#9E635D" },
      details: ["nasolabial_soft"]
    }
  };

  // =========================================================================
  // BESPOKE HEAD SHAPE PATH TRACER
  // =========================================================================
  function traceSculptedHead(c, h, k) {
    const w = h.w * k;
    const jw = h.jawW * k;
    const cy = h.cheekY * k;
    const chin = h.chinY * k;
    const top = h.topY * k;
    const t = h.type;

    c.beginPath();
    if (t === "muscle_square") {
      // Strong chiseled square superhero jaw with wide forehead & angular chin
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.65, chin, jw * 1.08, chin - 1.3 * k, jw * 1.04, cy + 1.2 * k);
      c.bezierCurveTo(w * 1.06, cy - 1.5 * k, w * 1.0, top * 0.72, w * 0.72, top + 0.3 * k);
      c.bezierCurveTo(w * 0.35, top - 0.5 * k, -w * 0.35, top - 0.5 * k, -w * 0.72, top + 0.3 * k);
      c.bezierCurveTo(-w * 1.0, top * 0.72, -w * 1.06, cy - 1.5 * k, -jw * 1.04, cy + 1.2 * k);
      c.bezierCurveTo(-jw * 1.08, chin - 1.3 * k, -jw * 0.65, chin, 0, chin);
    } else if (t === "broad_trapezoid") {
      // Full sturdy rounded-square cheeks & generous lower jaw
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.75, chin, jw * 1.18, chin - 1.7 * k, w * 1.05, cy + 0.6 * k);
      c.bezierCurveTo(w * 1.02, cy - 3.2 * k, w * 0.88, top + 0.4 * k, 0, top);
      c.bezierCurveTo(-w * 0.88, top + 0.4 * k, -w * 1.02, cy - 3.2 * k, -w * 1.05, cy + 0.6 * k);
      c.bezierCurveTo(-jw * 1.18, chin - 1.7 * k, -jw * 0.75, chin, 0, chin);
    } else if (t === "oblong_slim") {
      // Distinct lean tall oblong face tapering cleanly to narrow chin
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.72, chin - 0.2 * k, w * 0.98, cy + 2.8 * k, w * 1.02, cy - 0.5 * k);
      c.bezierCurveTo(w * 1.06, top * 0.65, w * 0.78, top + 0.2 * k, 0, top);
      c.bezierCurveTo(-w * 0.78, top + 0.2 * k, -w * 1.06, top * 0.65, -w * 1.02, cy - 0.5 * k);
      c.bezierCurveTo(-w * 0.98, cy + 2.8 * k, -jw * 0.72, chin - 0.2 * k, 0, chin);
    } else if (t === "high_dome_oval") {
      // Tall domed forehead narrowing smoothly to energetic rounded chin
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.85, chin - 0.3 * k, w * 1.02, cy + 1.8 * k, w * 1.0, -1.6 * k);
      c.bezierCurveTo(w * 0.98, top * 0.82, w * 0.68, top - 0.2 * k, 0, top - 0.3 * k);
      c.bezierCurveTo(-w * 0.68, top - 0.2 * k, -w * 0.98, top * 0.82, -w * 1.0, -1.6 * k);
      c.bezierCurveTo(-w * 1.02, cy + 1.8 * k, -jw * 0.85, chin - 0.3 * k, 0, chin);
    } else if (t === "heart_sweet" || t === "angular_v") {
      // Prominent cheekbones tapering sharply to sweet/angular V-chin
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.62, chin - 0.4 * k, w * 1.04, cy + 1.6 * k, w * 1.02, -1.4 * k);
      c.bezierCurveTo(w * 0.98, top * 0.75, w * 0.72, top + 0.1 * k, 0, top);
      c.bezierCurveTo(-w * 0.72, top + 0.1 * k, -w * 0.98, top * 0.75, -w * 1.02, -1.4 * k);
      c.bezierCurveTo(-w * 1.04, cy + 1.6 * k, -jw * 0.62, chin - 0.4 * k, 0, chin);
    } else {
      // Smooth sculpted oval / round / friendly square-oval
      c.moveTo(0, chin);
      c.bezierCurveTo(jw * 0.82, chin - 0.1 * k, w * 1.04, cy + 2.0 * k, w * 1.02, -0.8 * k);
      c.bezierCurveTo(w * 1.0, top * 0.72, w * 0.76, top + 0.1 * k, 0, top);
      c.bezierCurveTo(-w * 0.76, top + 0.1 * k, -w * 1.0, top * 0.72, -w * 1.02, -0.8 * k);
      c.bezierCurveTo(-w * 1.04, cy + 2.0 * k, -jw * 0.82, chin - 0.1 * k, 0, chin);
    }
    c.closePath();
  }

  // =========================================================================
  // BESPOKE BACK HAIR LAYER
  // =========================================================================
  function drawBespokeHairBack(c, backType, color, k, wf) {
    if (!backType) return;
    c.save();
    const isHijab = backType === "hijab_drape_back";
    c.fillStyle = isHijab ? "#346A6E" : color;
    c.strokeStyle = "#161E2E";
    c.lineWidth = Math.max(0.75, 0.55 * k);

    if (backType === "parlemen_vol_bob") {
      // Voluminous layered bob hugging cheeks & curving inward at chin
      c.beginPath();
      c.moveTo(-9.6 * k, -3.2 * k);
      c.bezierCurveTo(-11.4 * k, 2.0 * k, -10.8 * k, 6.8 * k, -7.2 * k, 8.8 * k);
      c.quadraticCurveTo(0, 9.6 * k, 7.2 * k, 8.8 * k);
      c.bezierCurveTo(10.8 * k, 6.8 * k, 11.4 * k, 2.0 * k, 9.6 * k, -3.2 * k);
      c.quadraticCurveTo(0, -11.2 * k, -9.6 * k, -3.2 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (backType === "senior_silver_bun_back") {
      // High classic stately bun silhouette behind crown
      c.fillStyle = shadeHex(color, -6);
      c.beginPath();
      c.ellipse(0, -9.9 * k, 4.6 * k, 3.8 * k, 0, 0, Math.PI * 2);
      c.fill(); c.stroke();
      // Soft coiled highlight inside bun
      c.strokeStyle = "rgba(232, 238, 246, 0.55)";
      c.lineWidth = Math.max(0.7, 0.7 * k);
      c.beginPath();
      c.arc(0, -10.1 * k, 2.7 * k, Math.PI * 1.1, Math.PI * 1.85);
      c.stroke();
    } else if (backType === "bendahara_sleek_bob") {
      c.beginPath();
      c.moveTo(-8.8 * k, -3.0 * k);
      c.bezierCurveTo(-9.9 * k, 2.2 * k, -9.4 * k, 7.6 * k, -6.2 * k, 9.2 * k);
      c.lineTo(6.2 * k, 9.2 * k);
      c.bezierCurveTo(9.4 * k, 7.6 * k, 9.9 * k, 2.2 * k, 8.8 * k, -3.0 * k);
      c.quadraticCurveTo(0, -10.8 * k, -8.8 * k, -3.0 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (backType === "review_long_waves" || backType === "diva_glam_waves") {
      const botY = backType === "review_long_waves" ? 13.0 : 10.6;
      c.beginPath();
      c.moveTo(-9.1 * k, -3.5 * k);
      c.bezierCurveTo(-11.4 * k, 1.8 * k, -10.2 * k, 6.2 * k, -11.4 * k, botY * k);
      c.quadraticCurveTo(-5.5 * k, (botY + 1.8) * k, 0, (botY + 0.9) * k);
      c.quadraticCurveTo(5.5 * k, (botY + 1.8) * k, 11.4 * k, botY * k);
      c.bezierCurveTo(10.2 * k, 6.2 * k, 11.4 * k, 1.8 * k, 9.1 * k, -3.5 * k);
      c.quadraticCurveTo(0, -11.2 * k, -9.1 * k, -3.5 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (backType === "cozy_bob_back") {
      c.beginPath();
      c.roundRect(-8.8 * k, -5.6 * k, 17.6 * k, 13.5 * k, 5.2 * k);
      c.fill(); c.stroke();
    } else if (backType === "misteri_shag_back" || backType === "musisi_long_swept_back") {
      c.beginPath();
      c.moveTo(-8.2 * k, -3.8 * k);
      c.bezierCurveTo(-9.8 * k, 2.0 * k, -9.2 * k, 7.2 * k, -8.5 * k, 10.5 * k);
      c.lineTo(8.5 * k, 10.5 * k);
      c.bezierCurveTo(9.2 * k, 7.2 * k, 9.8 * k, 2.0 * k, 8.2 * k, -3.8 * k);
      c.quadraticCurveTo(0, -10.8 * k, -8.2 * k, -3.8 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (backType === "hijab_drape_back") {
      // Draped satin teal hijab wrapping head & flowing gracefully around neck
      const hg = c.createLinearGradient(-9.5 * k, -8 * k, 9.5 * k, 10 * k);
      hg.addColorStop(0, "#468185");
      hg.addColorStop(1, "#245458");
      c.fillStyle = hg;
      c.beginPath();
      c.arc(0, -0.6 * k, 9.2 * k * wf, Math.PI * 0.72, Math.PI * 2.28);
      c.bezierCurveTo(10.6 * k, 6.2 * k, 9.6 * k, 9.6 * k, 6.8 * k, 11.4 * k);
      c.quadraticCurveTo(0, 12.6 * k, -6.8 * k, 11.4 * k);
      c.bezierCurveTo(-9.6 * k, 9.6 * k, -10.6 * k, 6.2 * k, -9.2 * k * wf, 0.2 * k);
      c.closePath();
      c.fill(); c.stroke();
    }
    c.restore();
  }

  // =========================================================================
  // BESPOKE FRONT HAIRLINES (Distinctive signature silhouettes!)
  // =========================================================================
  function drawBespokeHairFront(c, style, color, k, wf) {
    if (!style) return;
    c.save();
    c.fillStyle = color;
    c.strokeStyle = "#161E2E";
    c.lineWidth = Math.max(0.9, 0.62 * k);

    if (style === "solo_recede_part") {
      // Signature high receding M-hairline with tidy slender side-parted strands
      c.beginPath();
      c.moveTo(-6.9 * k, -3.5 * k);
      c.bezierCurveTo(-7.1 * k, -8.5 * k, -2.5 * k, -10.2 * k, 1.5 * k, -9.6 * k);
      c.bezierCurveTo(5.2 * k, -9.0 * k, 7.1 * k, -7.2 * k, 6.8 * k, -3.5 * k);
      c.lineTo(5.8 * k, -5.0 * k);
      c.quadraticCurveTo(3.4 * k, -7.0 * k, 0.2 * k, -5.9 * k);
      c.lineTo(-2.4 * k, -6.7 * k);
      c.quadraticCurveTo(-4.8 * k, -6.2 * k, -6.0 * k, -4.6 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Subtle part seam & fine combed strands
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = Math.max(0.55, 0.55 * k);
      c.beginPath();
      c.moveTo(-2.4 * k, -6.6 * k); c.lineTo(-1.8 * k, -9.2 * k);
      c.moveTo(0.2 * k, -6.4 * k); c.lineTo(2.4 * k, -8.5 * k);
      c.stroke();
    } else if (style === "wali_flat_sweep") {
      // Flat calm youthful straight side-part sweep falling softly over temple
      c.beginPath();
      c.moveTo(-8.2 * k, -2.2 * k);
      c.bezierCurveTo(-8.6 * k, -8.8 * k, -2.0 * k, -10.0 * k, 3.8 * k, -9.0 * k);
      c.bezierCurveTo(7.4 * k, -8.4 * k, 8.6 * k, -6.0 * k, 8.2 * k, -1.8 * k);
      c.lineTo(6.8 * k, -3.2 * k);
      c.bezierCurveTo(3.6 * k, -4.2 * k, -1.8 * k, -3.8 * k, -4.8 * k, -5.0 * k);
      c.lineTo(-7.2 * k, -2.5 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "parlemen_side_bangs") {
      // Full glamorous side-swept bob bangs framing forehead softly
      c.beginPath();
      c.moveTo(-9.0 * k, -1.5 * k);
      c.bezierCurveTo(-9.5 * k, -9.4 * k, -2.2 * k, -10.6 * k, 4.0 * k, -9.6 * k);
      c.bezierCurveTo(8.2 * k, -9.0 * k, 9.4 * k, -6.0 * k, 9.0 * k, -1.5 * k);
      c.bezierCurveTo(6.2 * k, -4.2 * k, 2.5 * k, -5.6 * k, -1.6 * k, -4.4 * k);
      c.bezierCurveTo(-4.8 * k, -3.4 * k, -7.2 * k, -4.6 * k, -9.0 * k, -1.5 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "jenderal_slick_silver") {
      // Thick executive swept-back hair with subtle silver temple sheen!
      c.beginPath();
      c.moveTo(-8.8 * k, -2.6 * k);
      c.bezierCurveTo(-9.2 * k, -8.8 * k, -4.2 * k, -10.6 * k, 0.5 * k, -10.4 * k);
      c.bezierCurveTo(5.0 * k, -10.2 * k, 9.0 * k, -8.4 * k, 8.8 * k, -2.6 * k);
      c.lineTo(7.4 * k, -5.2 * k);
      c.bezierCurveTo(4.0 * k, -7.2 * k, -4.0 * k, -7.2 * k, -7.4 * k, -5.2 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Subtle silver temple highlights & brush lines
      c.strokeStyle = "rgba(218, 224, 234, 0.52)";
      c.lineWidth = Math.max(0.75, 0.78 * k);
      c.beginPath();
      c.moveTo(-7.6 * k, -3.6 * k); c.lineTo(-6.6 * k, -6.2 * k);
      c.moveTo(7.6 * k, -3.6 * k); c.lineTo(6.6 * k, -6.2 * k);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.16)";
      for (let i = -3; i <= 3; i += 2) {
        c.beginPath();
        c.moveTo(i * k, -6.6 * k);
        c.lineTo(i * 1.15 * k, -9.8 * k);
        c.stroke();
      }
    } else if (style === "dosen_wave_part") {
      // Refined left-parted short gentleman hair w/ slight gentle front wave lift
      c.beginPath();
      c.moveTo(-7.8 * k, -2.6 * k);
      c.bezierCurveTo(-8.2 * k, -8.8 * k, -2.2 * k, -10.6 * k, 3.8 * k, -10.0 * k);
      c.bezierCurveTo(7.6 * k, -9.2 * k, 8.2 * k, -6.2 * k, 7.8 * k, -2.4 * k);
      c.lineTo(6.6 * k, -4.5 * k);
      c.bezierCurveTo(3.4 * k, -6.6 * k, -0.8 * k, -5.4 * k, -3.2 * k, -6.2 * k);
      c.lineTo(-6.8 * k, -4.0 * k);
      c.closePath();
      c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = Math.max(0.6, 0.65 * k);
      c.beginPath();
      c.moveTo(-3.2 * k, -6.2 * k); c.lineTo(-3.6 * k, -9.0 * k);
      c.stroke();
    } else if (style === "senior_silver_streak") {
      // Dignified dark-grey swept-up hair with iconic bold SILVER wave across forehead
      c.beginPath();
      c.moveTo(-8.7 * k, -1.8 * k);
      c.bezierCurveTo(-9.4 * k, -8.2 * k, -3.6 * k, -10.2 * k, 1.0 * k, -9.8 * k);
      c.bezierCurveTo(5.6 * k, -9.6 * k, 9.2 * k, -7.8 * k, 8.7 * k, -1.8 * k);
      c.quadraticCurveTo(4.0 * k, -5.6 * k, 0, -5.2 * k);
      c.quadraticCurveTo(-4.0 * k, -5.6 * k, -8.7 * k, -1.8 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Iconic thick silver wave streak on left-center crown
      c.strokeStyle = "#EAEEF5";
      c.lineWidth = Math.max(1.3, 1.45 * k);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-6.2 * k, -4.8 * k);
      c.quadraticCurveTo(-2.0 * k, -7.8 * k, 3.6 * k, -6.2 * k);
      c.stroke();
    } else if (style === "menteri_high_crop") {
      // Closely cropped tight black hair sitting HIGH back above wide domed forehead
      c.beginPath();
      c.moveTo(-7.2 * k, -5.0 * k);
      c.bezierCurveTo(-7.4 * k, -9.4 * k, -3.0 * k, -10.4 * k, 0, -10.4 * k);
      c.bezierCurveTo(3.0 * k, -10.4 * k, 7.4 * k, -9.4 * k, 7.2 * k, -5.0 * k);
      c.quadraticCurveTo(3.2 * k, -7.4 * k, 0, -7.1 * k);
      c.quadraticCurveTo(-3.2 * k, -7.4 * k, -7.2 * k, -5.0 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "bendahara_side_sweep") {
      // Sleek sharp parted professional bob sweep
      c.beginPath();
      c.moveTo(-8.4 * k, -1.8 * k);
      c.bezierCurveTo(-8.6 * k, -9.2 * k, -1.8 * k, -10.4 * k, 3.5 * k, -9.6 * k);
      c.bezierCurveTo(7.8 * k, -9.0 * k, 8.6 * k, -5.8 * k, 8.4 * k, -1.8 * k);
      c.quadraticCurveTo(4.0 * k, -5.0 * k, -2.2 * k, -6.2 * k);
      c.quadraticCurveTo(-5.8 * k, -4.2 * k, -8.4 * k, -1.8 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "kang_modern_crop") {
      // Neat hipster modern swept-up short textured hair
      c.beginPath();
      c.moveTo(-8.0 * k, -2.8 * k);
      c.bezierCurveTo(-8.2 * k, -9.0 * k, -3.5 * k, -11.0 * k, 2.0 * k, -10.6 * k);
      c.bezierCurveTo(6.8 * k, -10.2 * k, 8.4 * k, -7.8 * k, 8.0 * k, -2.8 * k);
      c.lineTo(6.8 * k, -4.8 * k);
      c.quadraticCurveTo(1.8 * k, -6.6 * k, -5.8 * k, -5.2 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "podcast_bald_shine") {
      // Completely clean-shaven muscular bald scalp w/ double specular gleam!
      c.fillStyle = "rgba(255, 255, 255, 0.36)";
      c.beginPath();
      c.ellipse(-2.8 * k, -5.2 * k, 2.9 * k, 1.35 * k, -0.35, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255, 255, 255, 0.22)";
      c.beginPath();
      c.ellipse(1.2 * k, -6.2 * k, 1.2 * k, 0.55 * k, -0.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    } else if (style === "gadget_flat_fringe") {
      // Iconic clean flat-across straight fringe sitting neatly above eyebrows
      c.beginPath();
      c.moveTo(-7.5 * k, -2.8 * k);
      c.bezierCurveTo(-8.0 * k, -9.4 * k, -2.0 * k, -10.2 * k, 0, -10.2 * k);
      c.bezierCurveTo(2.0 * k, -10.2 * k, 8.0 * k, -9.4 * k, 7.5 * k, -2.8 * k);
      c.lineTo(5.8 * k, -3.9 * k);
      c.lineTo(3.5 * k, -3.4 * k);
      c.lineTo(0.8 * k, -4.0 * k);
      c.lineTo(-1.8 * k, -3.5 * k);
      c.lineTo(-4.8 * k, -4.1 * k);
      c.lineTo(-6.2 * k, -3.2 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "vlog_spiky_crown") {
      // Spiky dark tufts bursting ABOVE headband line!
      c.beginPath();
      c.moveTo(-7.8 * k, -4.5 * k);
      c.lineTo(-7.2 * k, -9.2 * k);
      c.lineTo(-4.6 * k, -7.8 * k);
      c.lineTo(-2.6 * k, -11.6 * k);
      c.lineTo(0.2 * k, -8.2 * k);
      c.lineTo(2.4 * k, -11.8 * k);
      c.lineTo(4.8 * k, -8.2 * k);
      c.lineTo(7.0 * k, -9.8 * k);
      c.lineTo(7.8 * k, -4.5 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "review_curtain_bangs" || style === "diva_swept_bangs" || style === "cozy_soft_bangs") {
      c.beginPath();
      c.moveTo(-8.4 * k, -1.6 * k);
      c.bezierCurveTo(-8.8 * k, -9.2 * k, -1.8 * k, -10.2 * k, 0, -10.0 * k);
      c.bezierCurveTo(1.8 * k, -10.2 * k, 8.8 * k, -9.2 * k, 8.4 * k, -1.6 * k);
      c.quadraticCurveTo(4.4 * k, -4.8 * k, 0.2 * k, -6.2 * k);
      c.quadraticCurveTo(-4.4 * k, -4.8 * k, -8.4 * k, -1.6 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "misteri_part_locks" || style === "musisi_cool_sweep") {
      c.beginPath();
      c.moveTo(-7.9 * k, -1.2 * k);
      c.bezierCurveTo(-8.4 * k, -9.2 * k, -1.0 * k, -10.8 * k, 4.0 * k, -9.8 * k);
      c.bezierCurveTo(8.0 * k, -9.0 * k, 8.6 * k, -5.0 * k, 7.9 * k, -1.2 * k);
      c.lineTo(6.2 * k, -3.5 * k);
      c.quadraticCurveTo(2.4 * k, -5.6 * k, -1.6 * k, -4.4 * k);
      c.quadraticCurveTo(-4.6 * k, -3.6 * k, -6.8 * k, -1.8 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "mabar_messy_crop") {
      // Iconic energetic streamer short messy-lifted hair tufts!
      c.beginPath();
      c.moveTo(-8.2 * k, -2.5 * k);
      c.lineTo(-8.0 * k, -7.8 * k);
      c.lineTo(-5.8 * k, -10.2 * k);
      c.lineTo(-3.2 * k, -8.6 * k);
      c.lineTo(-0.8 * k, -11.2 * k);
      c.lineTo(2.2 * k, -8.8 * k);
      c.lineTo(5.0 * k, -10.6 * k);
      c.lineTo(7.4 * k, -8.0 * k);
      c.lineTo(8.2 * k, -2.5 * k);
      c.lineTo(6.0 * k, -4.6 * k);
      c.lineTo(3.2 * k, -3.8 * k);
      c.lineTo(0.2 * k, -5.0 * k);
      c.lineTo(-2.8 * k, -3.8 * k);
      c.lineTo(-5.8 * k, -4.8 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "pro_esports_fringe") {
      // Sharp angled clean esports side-sweep covering brow corner
      c.beginPath();
      c.moveTo(-7.8 * k, -2.6 * k);
      c.bezierCurveTo(-8.2 * k, -9.2 * k, -1.5 * k, -10.6 * k, 4.2 * k, -9.4 * k);
      c.bezierCurveTo(7.8 * k, -8.6 * k, 8.2 * k, -5.4 * k, 7.6 * k, -1.8 * k);
      c.lineTo(4.2 * k, -3.6 * k);
      c.lineTo(1.2 * k, -2.6 * k);
      c.lineTo(-2.0 * k, -4.4 * k);
      c.lineTo(-5.4 * k, -3.2 * k);
      c.closePath();
      c.fill(); c.stroke();
    } else if (style === "santai_bouncy_wave") {
      // Bouncy curly-wavy dark hair parted off-center (warm variety gamer silhouette!)
      c.beginPath();
      c.arc(-5.6 * k, -6.2 * k, 3.0 * k, 0, Math.PI * 2);
      c.arc(-2.6 * k, -8.2 * k, 3.4 * k, 0, Math.PI * 2);
      c.arc(0.8 * k, -8.8 * k, 3.6 * k, 0, Math.PI * 2);
      c.arc(4.2 * k, -7.8 * k, 3.3 * k, 0, Math.PI * 2);
      c.arc(6.6 * k, -5.4 * k, 2.8 * k, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = Math.max(0.7, 0.7 * k);
      c.beginPath();
      c.arc(0.8 * k, -8.8 * k, 2.2 * k, Math.PI * 1.15, Math.PI * 1.65);
      c.stroke();
      c.restore();
      return;
    } else if (style === "kombo_twotone_messy") {
      // Messy edgy dark hair w/ stylish ash-blonde streaked front bangs!
      c.beginPath();
      c.moveTo(-7.9 * k, -2.0 * k);
      c.lineTo(-7.5 * k, -8.4 * k);
      c.lineTo(-4.2 * k, -10.5 * k);
      c.lineTo(-1.0 * k, -8.6 * k);
      c.lineTo(2.4 * k, -10.8 * k);
      c.lineTo(6.2 * k, -8.8 * k);
      c.lineTo(8.0 * k, -2.4 * k);
      c.lineTo(4.8 * k, -3.4 * k);
      c.lineTo(1.8 * k, -2.2 * k);
      c.lineTo(-1.4 * k, -3.8 * k);
      c.lineTo(-4.8 * k, -2.6 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Blonde-ash front streak accent!
      c.fillStyle = "#D4C29A";
      c.beginPath();
      c.moveTo(-2.8 * k, -8.4 * k);
      c.lineTo(-0.4 * k, -8.4 * k);
      c.lineTo(-1.4 * k, -3.6 * k);
      c.lineTo(-3.6 * k, -3.2 * k);
      c.closePath();
      c.fill();
      c.fillStyle = "#C5B084";
      c.beginPath();
      c.moveTo(2.2 * k, -9.8 * k);
      c.lineTo(4.2 * k, -8.6 * k);
      c.lineTo(2.4 * k, -3.0 * k);
      c.lineTo(0.8 * k, -3.6 * k);
      c.closePath();
      c.fill();
    } else if (style === "sultan_tall_quiff") {
      // Iconic TALL voluminous swept-up quiff/pompadour!
      c.beginPath();
      c.moveTo(-7.8 * k, -2.6 * k);
      c.bezierCurveTo(-9.0 * k, -9.8 * k, -3.8 * k, -13.0 * k, 1.8 * k, -12.8 * k);
      c.bezierCurveTo(6.8 * k, -12.6 * k, 9.2 * k, -8.8 * k, 7.8 * k, -2.6 * k);
      c.lineTo(6.6 * k, -4.6 * k);
      c.bezierCurveTo(2.8 * k, -6.2 * k, -2.4 * k, -6.4 * k, -6.4 * k, -4.6 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Pompadour sheen sweep
      c.strokeStyle = "rgba(255,255,255,0.28)";
      c.lineWidth = Math.max(0.85, 0.9 * k);
      c.beginPath();
      c.moveTo(-3.6 * k, -9.8 * k);
      c.quadraticCurveTo(1.2 * k, -11.8 * k, 5.2 * k, -9.2 * k);
      c.stroke();
    } else if (style === "komedian_wild_curls") {
      // Big joyful bouncy comic curls crowning wider forehead
      for (let a = -7; a <= 7; a += 2.8) {
        c.beginPath();
        c.arc(a * k, (-5.8 - (Math.abs(a) < 4.5 ? 2.4 : 0.4)) * k, 3.2 * k, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      return;
    } else if (style === "hijab_drape_front") {
      // Smooth curved satin inner hijab wrap + delicate fold + gold brooch pin
      c.fillStyle = "#2E6266";
      c.beginPath();
      c.arc(0, -0.7 * k, 8.7 * k * wf, Math.PI * 1.02, Math.PI * 1.98);
      c.quadraticCurveTo(5.8 * k, -6.4 * k, 0, -5.8 * k);
      c.quadraticCurveTo(-5.8 * k, -6.4 * k, -8.7 * k * wf, -1.2 * k);
      c.closePath();
      c.fill(); c.stroke();
      // Satin sheen curve
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = Math.max(0.8, 0.8 * k);
      c.beginPath();
      c.arc(0, -0.7 * k, 7.6 * k, Math.PI * 1.2, Math.PI * 1.65);
      c.stroke();
      // Tiny gold pin near cheek chin fold
      c.fillStyle = "#E8C06A";
      c.strokeStyle = "#8C681F";
      c.lineWidth = Math.max(0.45, 0.4 * k);
      c.beginPath();
      c.arc(4.2 * k, 5.8 * k, 0.92 * k, 0, Math.PI * 2);
      c.fill(); c.stroke();
      c.restore();
      return;
    }

    // Specular 2.5D hair highlight arc
    c.strokeStyle = "rgba(255, 255, 255, 0.24)";
    c.lineWidth = Math.max(0.85, 0.9 * k);
    c.beginPath();
    c.arc(0, -2.5 * k, 5.2 * k, Math.PI * 1.18, Math.PI * 1.62);
    c.stroke();
    c.restore();
  }

  // =========================================================================
  // ANATOMICAL SKIN DETAILS (smile folds, laugh lines, dimples, shadows)
  // =========================================================================
  function drawSkinDetails(c, spec, app, shift, k, isPortrait) {
    const dets = spec.details || [];
    const lineCol = shadeHex(app.skin, -28);
    c.save();
    c.lineCap = "round";

    // Rosy/Warm cheek apples
    if (dets.indexOf("makeup_blush") !== -1) {
      c.fillStyle = "rgba(222, 108, 114, 0.28)";
    } else if (dets.indexOf("cheek_full") !== -1) {
      c.fillStyle = "rgba(218, 128, 112, 0.22)";
    } else {
      c.fillStyle = "rgba(215, 130, 112, 0.16)";
    }
    const chX = spec.head.w * 0.56 * k;
    c.beginPath();
    c.ellipse(-chX + shift, 1.85 * k, 1.85 * k, 1.05 * k, 0, 0, Math.PI * 2);
    c.ellipse(chX + shift, 1.85 * k, 1.85 * k, 1.05 * k, 0, 0, Math.PI * 2);
    c.fill();

    // Subtle brow ridge shadow (gives sculpted 3D depth)
    if (dets.indexOf("brow_ridge") !== -1) {
      c.fillStyle = "rgba(32, 22, 18, 0.16)";
      c.beginPath();
      c.ellipse(shift, -2.35 * k, 4.8 * k, 1.1 * k, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Double chin / sturdy jaw fold
    if (dets.indexOf("double_chin_soft") !== -1) {
      c.strokeStyle = "rgba(95, 58, 38, 0.34)";
      c.lineWidth = Math.max(0.75, 0.68 * k);
      c.beginPath();
      c.arc(shift, (spec.head.chinY - 2.35) * k, 3.3 * k, 0.22 * Math.PI, 0.78 * Math.PI);
      c.stroke();
    }

    // Forehead expression wrinkles (subtle editorial realism!)
    if (isPortrait || k >= 1.1) {
      if (dets.indexOf("forehead_2") !== -1 || dets.indexOf("forehead_1") !== -1) {
        c.strokeStyle = "rgba(95, 58, 38, 0.24)";
        c.lineWidth = Math.max(0.55, 0.5 * k);
        c.beginPath();
        c.moveTo(-2.6 * k + shift, -4.6 * k);
        c.quadraticCurveTo(shift, -4.9 * k, 2.6 * k + shift, -4.6 * k);
        if (dets.indexOf("forehead_2") !== -1) {
          c.moveTo(-2.0 * k + shift, -5.5 * k);
          c.quadraticCurveTo(shift, -5.75 * k, 2.0 * k + shift, -5.5 * k);
        }
        c.stroke();
      }
    }

    // Nasolabial folds (smile/laugh lines flanking nose to mouth corners!)
    if (dets.indexOf("nasolabial_deep") !== -1 || dets.indexOf("nasolabial_soft") !== -1) {
      c.strokeStyle = dets.indexOf("nasolabial_deep") !== -1 ? "rgba(88, 52, 34, 0.38)" : "rgba(88, 52, 34, 0.22)";
      c.lineWidth = Math.max(0.6, (dets.indexOf("nasolabial_deep") !== -1 ? 0.72 : 0.52) * k);
      const nw = (spec.nose.width + 0.85) * k;
      const my = (spec.mouth.y + 0.25) * k;
      const mw = (spec.mouth.w + 0.55) * k;
      c.beginPath();
      c.moveTo(-nw + shift, 1.3 * k);
      c.quadraticCurveTo(-mw * 1.02 + shift, 2.6 * k, -mw + shift, my);
      c.moveTo(nw + shift, 1.3 * k);
      c.quadraticCurveTo(mw * 1.02 + shift, 2.6 * k, mw + shift, my);
      c.stroke();
    }

    // Cute dimple ticks
    if (dets.indexOf("dimples") !== -1) {
      c.strokeStyle = "rgba(110, 62, 46, 0.36)";
      c.lineWidth = Math.max(0.65, 0.58 * k);
      const mw = (spec.mouth.w + 0.65) * k;
      const my = spec.mouth.y * k;
      c.beginPath();
      c.arc(-mw + shift, my - 0.1 * k, 0.65 * k, Math.PI * 0.65, Math.PI * 1.35);
      c.moveTo(mw + shift + 0.45 * k, my + 0.4 * k);
      c.arc(mw + shift, my - 0.1 * k, 0.65 * k, -Math.PI * 0.35, Math.PI * 0.35);
      c.stroke();
    }

    // Cleft chin
    if (dets.indexOf("cleft_chin") !== -1) {
      c.strokeStyle = lineCol;
      c.lineWidth = Math.max(0.7, 0.6 * k);
      c.beginPath();
      c.moveTo(shift, (spec.head.chinY - 1.7) * k);
      c.lineTo(shift, (spec.head.chinY - 0.6) * k);
      c.stroke();
    }

    c.restore();
  }

  // =========================================================================
  // EXPRESSIVE LAYERED EYES (Sclera + Iris + Dual Catchlights + Lid + Lashes)
  // =========================================================================
  function drawBespokeEyes(c, spec, shift, k, isBlinking) {
    const e = spec.eyes;
    const ex = e.x * k;
    const ey = e.y * k;
    const rx = e.rx * k;
    const ry = e.ry * k;
    c.save();

    if (isBlinking || e.type === "smile_crescent") {
      c.strokeStyle = "#182132";
      c.lineWidth = Math.max(1.2, 0.85 * k);
      c.lineCap = "round";
      c.beginPath();
      if (e.type === "smile_crescent" && !isBlinking) {
        c.arc(-ex + shift, ey + 0.55 * k, rx * 0.92, Math.PI * 1.12, Math.PI * 1.88);
        c.moveTo(ex + shift - rx * 0.82, ey + 0.12 * k);
        c.arc(ex + shift, ey + 0.55 * k, rx * 0.92, Math.PI * 1.12, Math.PI * 1.88);
      } else {
        c.moveTo(-ex - rx + shift, ey + 0.1 * k);
        c.quadraticCurveTo(-ex + shift, ey + 0.45 * k, -ex + rx + shift, ey + 0.1 * k);
        c.moveTo(ex - rx + shift, ey + 0.1 * k);
        c.quadraticCurveTo(ex + shift, ey + 0.45 * k, ex + rx + shift, ey + 0.1 * k);
      }
      c.stroke();
      c.restore();
      return;
    }

    // Draw both eyes with real sclera, iris, pupil, twin highlights & lid
    [-1, 1].forEach(function (side) {
      const cx = side * ex + shift;
      // 1. White sclera
      c.fillStyle = "#FAFBFD";
      c.strokeStyle = "#1B2230";
      c.lineWidth = Math.max(0.65, 0.52 * k);
      c.beginPath();
      if (e.type === "warm_squint") {
        c.ellipse(cx, ey, rx, ry * 0.88, 0, 0, Math.PI * 2);
      } else if (e.type === "almond_warm" || e.type === "almond_bright" || e.type === "almond_keen") {
        c.moveTo(cx - rx * 1.05, ey + 0.1 * k);
        c.quadraticCurveTo(cx, ey - ry * 1.35, cx + rx * 1.05, ey + 0.05 * k);
        c.quadraticCurveTo(cx, ey + ry * 1.15, cx - rx * 1.05, ey + 0.1 * k);
        c.closePath();
      } else {
        c.ellipse(cx, ey, rx, ry, 0, 0, Math.PI * 2);
      }
      c.fill();

      // Clip iris inside sclera so eye gaze never overflows
      c.save();
      c.clip();
      const irR = Math.min(rx, ry) * (e.type === "sparkle_big" ? 0.86 : 0.78);
      c.fillStyle = e.iris || "#241B15";
      c.beginPath();
      c.arc(cx + shift * 0.05, ey + 0.05 * k, irR, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#0F1218";
      c.beginPath();
      c.arc(cx + shift * 0.05, ey + 0.08 * k, irR * 0.52, 0, Math.PI * 2);
      c.fill();
      // Calm/deadpan half-eyelid shadow drape
      if (e.halfLid) {
        c.fillStyle = "rgba(38, 28, 24, 0.25)";
        c.fillRect(cx - rx - 1, ey - ry - 1, rx * 2 + 2, ry * (0.7 + e.halfLid));
      }
      // Twin bright catchlights
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(cx - irR * 0.34, ey - irR * 0.34, Math.max(0.32 * k, 0.5), 0, Math.PI * 2);
      c.fill();
      if (k >= 1.4) {
        c.beginPath();
        c.arc(cx + irR * 0.32, ey + irR * 0.3, Math.max(0.18 * k, 0.3), 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      // Upper lid crisp dark liner (+ subtle wing for diva/glam!)
      c.strokeStyle = "#161B26";
      c.lineWidth = Math.max(0.95, (e.lashes ? 0.92 : 0.74) * k);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(cx - rx * 1.04, ey + 0.06 * k);
      c.quadraticCurveTo(cx, ey - ry * (e.halfLid ? 0.55 : 1.15), cx + rx * 1.04, ey + 0.06 * k);
      c.stroke();

      if (e.wingLiner || e.lashes) {
        const outX = cx + side * rx * 1.04;
        c.lineWidth = Math.max(0.8, 0.65 * k);
        c.beginPath();
        c.moveTo(outX, ey - 0.05 * k);
        c.lineTo(outX + side * (e.wingLiner ? 0.95 : 0.5) * k, ey - (e.wingLiner ? 0.65 : 0.38) * k);
        c.stroke();
      }

      // Upper eyelid crease line
      if (e.lidCrease && k >= 1.15) {
        c.strokeStyle = "rgba(85, 52, 36, 0.32)";
        c.lineWidth = Math.max(0.5, 0.45 * k);
        c.beginPath();
        c.arc(cx, ey + 0.15 * k, ry * 1.25, Math.PI * 1.18, Math.PI * 1.82);
        c.stroke();
      }

      // Under-eye warm bag / laugh crease
      if (e.underBag && k >= 1.15) {
        c.strokeStyle = "rgba(92, 56, 38, 0.28)";
        c.lineWidth = Math.max(0.5, 0.45 * k);
        c.beginPath();
        c.arc(cx, ey + ry * 0.42, rx * 0.72, Math.PI * 0.18, Math.PI * 0.82);
        c.stroke();
      }

      // Crow's feet smile creases at outer eye corner
      if (e.crowFeet && k >= 1.25) {
        const ox = cx + side * (rx + 0.45 * k);
        c.strokeStyle = "rgba(92, 56, 38, 0.30)";
        c.lineWidth = Math.max(0.5, 0.42 * k);
        c.beginPath();
        c.moveTo(ox, ey - 0.1 * k); c.lineTo(ox + side * 0.8 * k, ey - 0.55 * k);
        c.moveTo(ox, ey + 0.35 * k); c.lineTo(ox + side * 0.75 * k, ey + 0.6 * k);
        c.stroke();
      }
    });

    c.restore();
  }

  // =========================================================================
  // TAPERED SCULPTED EYEBROWS (Mood-reactive!)
  // =========================================================================
  function drawBespokeBrows(c, spec, app, shift, k, moodVal) {
    const b = spec.brows;
    const ex = spec.eyes.x * k;
    const by = b.y * k;
    const bw = b.w * k;
    const th = b.thick * Math.max(0.85, k * 0.78);
    const col = app.hairStyle === "bald_clean" ? "#1C1E24" : shadeHex(app.hairColor, -14);

    c.save();
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineCap = "round";
    c.lineJoin = "round";

    [-1, 1].forEach(function (side) {
      const cx = side * ex + shift;
      let innerY = by;
      let outerY = by;
      let peakH = (b.archH || 0.25) * k;

      if (moodVal === "angry") {
        innerY = by + 0.65 * k;
        outerY = by - 0.75 * k;
        peakH = 0;
      } else if (moodVal === "sad") {
        innerY = by - 0.65 * k;
        outerY = by + 0.55 * k;
        peakH = 0.15 * k;
      } else if (b.type === "cocked_comic" && side === 1) {
        // Signature comic lifted right eyebrow!
        innerY = by - (b.cockRight || 0.65) * k;
        outerY = by - 0.1 * k;
        peakH = 0.85 * k;
      } else if (b.type === "razor_angled") {
        innerY = by + 0.52 * k;
        outerY = by - 0.52 * k;
        peakH = 0.1 * k;
      } else if (b.type === "flat_straight") {
        innerY = by + 0.08 * k;
        outerY = by - 0.08 * k;
        peakH = 0.06 * k;
      } else if (b.type === "glam_arch" || b.type === "slender_high_arch") {
        innerY = by + 0.22 * k;
        outerY = by + 0.35 * k;
      } else {
        const tilt = side === -1 ? (b.tiltL || 0) : -(b.tiltR || 0);
        innerY = by + (0.05 + tilt) * k;
        outerY = by + (0.18 - tilt) * k;
      }

      const xIn = cx - side * bw * 0.88;
      const xOut = cx + side * bw * 0.96;
      const xMid = cx + side * bw * 0.12;
      c.lineWidth = th;
      c.beginPath();
      c.moveTo(xIn, innerY);
      c.quadraticCurveTo(xMid, Math.min(innerY, outerY) - peakH, xOut, outerY);
      c.stroke();
    });

    c.restore();
  }

  // =========================================================================
  // 3D SHADED SCULPTED NOSE
  // =========================================================================
  function drawBespokeNose(c, spec, app, shift, k) {
    const n = spec.nose;
    const ny = n.y * k;
    const tipY = ny + n.len * k;
    const nw = n.width * k;
    const shadow = shadeHex(app.skin, -18);
    const hl = shadeHex(app.skin, 11);

    c.save();
    // Soft bridge highlight
    c.strokeStyle = hl;
    c.lineWidth = Math.max(0.75, 0.72 * k);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(shift, ny - 0.15 * k);
    c.lineTo(shift + 0.08 * k, tipY - 0.5 * k);
    c.stroke();

    // Nose tip shaded underside
    c.fillStyle = "rgba(112, 66, 42, 0.20)";
    c.beginPath();
    c.ellipse(shift, tipY + 0.2 * k, nw * 0.78, 0.58 * k, 0, 0, Math.PI * 2);
    c.fill();

    // Nose bridge / contour
    c.strokeStyle = shadow;
    c.lineWidth = Math.max(0.68, 0.58 * k);
    if (n.type === "slim_long" || n.type === "straight_sharp" || n.type === "straight_defined" || n.type === "straight_refined") {
      c.beginPath();
      c.moveTo(0.28 * k + shift, ny);
      c.lineTo(0.45 * k + shift, tipY - 0.35 * k);
      c.quadraticCurveTo(shift, tipY + 0.42 * k, -nw * 0.6 + shift, tipY - 0.05 * k);
      c.stroke();
    } else if (n.type === "sturdy_broad" || n.type === "round_friendly") {
      c.beginPath();
      c.arc(shift, tipY - 0.35 * k, nw * 0.62, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
      // Subtle nostril wing arcs
      c.fillStyle = "rgba(85, 48, 30, 0.38)";
      c.beginPath();
      c.arc(-nw * 0.48 + shift, tipY + 0.02 * k, 0.28 * k, 0, Math.PI * 2);
      c.arc(nw * 0.48 + shift, tipY + 0.02 * k, 0.28 * k, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.arc(shift, tipY - 0.3 * k, nw * 0.52, Math.PI * 0.2, Math.PI * 0.8);
      c.stroke();
    }
    c.restore();
  }

  // =========================================================================
  // SCULPTED EXPRESSIVE MOUTH (Lips, Teeth Row, Oral Cavity, Gloss)
  // =========================================================================
  function drawBespokeMouth(c, spec, shift, k, moodVal, talkOpen) {
    const m = spec.mouth;
    const my = m.y * k;
    const mw = m.w * k;
    const lip = m.lipTint || "#A86259";

    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";

    if (moodVal === "angry" || moodVal === "sad") {
      c.strokeStyle = "#4A2721";
      c.lineWidth = Math.max(1.0, 0.78 * k);
      c.beginPath();
      c.arc(shift, my + 1.8 * k, mw * 0.82, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
      c.restore();
      return;
    }

    if (moodVal === "talking") {
      const openH = (0.85 + (talkOpen || 0.7)) * k;
      c.fillStyle = "#6B2A2B";
      c.beginPath();
      c.ellipse(shift, my, mw * 0.68, openH, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FAFBFD";
      c.fillRect(shift - mw * 0.45, my - openH * 0.7, mw * 0.9, openH * 0.42);
      c.strokeStyle = "#3A1E1A";
      c.lineWidth = Math.max(0.8, 0.62 * k);
      c.stroke();
      c.restore();
      return;
    }

    if (m.type === "roar_grin" || m.type === "wide_teeth" || m.type === "charisma_smile" || m.type === "open_sweet_smile" || m.type === "gentleman_grin") {
      const oh = (m.open || 1.45) * k;
      // Oral cavity
      c.beginPath();
      c.moveTo(-mw + shift, my - 0.15 * k);
      c.quadraticCurveTo(shift, my + 0.15 * k, mw + shift, my - 0.15 * k);
      c.bezierCurveTo(mw * 0.85 + shift, my + oh * 1.45, -mw * 0.85 + shift, my + oh * 1.45, -mw + shift, my - 0.15 * k);
      c.closePath();
      c.fillStyle = (m.type === "roar_grin") ? "#7A2D32" : "#9E464A";
      c.fill();

      c.save();
      c.clip();
      // Upper crisp gleaming tooth row
      c.fillStyle = "#FFFFFF";
      c.fillRect(-mw * 0.95 + shift, my - 0.2 * k, mw * 1.9, oh * 0.52);
      // Warm pink tongue arc at bottom for giant laughs
      if (m.type === "roar_grin" || m.type === "wide_teeth") {
        c.fillStyle = "#DE7A7E";
        c.beginPath();
        c.ellipse(shift, my + oh * 1.15, mw * 0.58, oh * 0.46, 0, Math.PI, 0);
        c.fill();
      }
      c.restore();

      // Lip border outline
      c.strokeStyle = shadeHex(lip, -22);
      c.lineWidth = Math.max(0.8, 0.62 * k);
      c.beginPath();
      c.moveTo(-mw + shift, my - 0.15 * k);
      c.quadraticCurveTo(shift, my + 0.15 * k, mw + shift, my - 0.15 * k);
      c.bezierCurveTo(mw * 0.85 + shift, my + oh * 1.45, -mw * 0.85 + shift, my + oh * 1.45, -mw + shift, my - 0.15 * k);
      c.stroke();

      if (m.gloss) {
        c.strokeStyle = "rgba(255,255,255,0.45)";
        c.lineWidth = Math.max(0.6, 0.55 * k);
        c.beginPath();
        c.moveTo(-0.9 * k + shift, my + oh * 1.15);
        c.quadraticCurveTo(shift, my + oh * 1.32, 0.9 * k + shift, my + oh * 1.15);
        c.stroke();
      }
    } else if (m.type === "poised_lip") {
      // Sculpted cupid-bow upper & plush lower lip smile!
      c.fillStyle = lip;
      c.beginPath();
      c.moveTo(-mw + shift, my - 0.1 * k);
      c.quadraticCurveTo(-mw * 0.4 + shift, my - 0.72 * k, shift, my - 0.35 * k);
      c.quadraticCurveTo(mw * 0.4 + shift, my - 0.72 * k, mw + shift, my - 0.1 * k);
      c.quadraticCurveTo(shift, my + 1.45 * k, -mw + shift, my - 0.1 * k);
      c.closePath();
      c.fill();
      c.strokeStyle = shadeHex(lip, -26);
      c.lineWidth = Math.max(0.7, 0.55 * k);
      c.beginPath();
      c.moveTo(-mw * 0.94 + shift, my - 0.05 * k);
      c.quadraticCurveTo(shift, my + 0.55 * k, mw * 0.94 + shift, my - 0.05 * k);
      c.stroke();
      if (m.gloss) {
        c.fillStyle = "rgba(255,255,255,0.42)";
        c.beginPath();
        c.ellipse(shift, my + 0.75 * k, mw * 0.32, 0.24 * k, 0, 0, Math.PI * 2);
        c.fill();
      }
    } else if (m.type === "smirk_asym") {
      c.strokeStyle = shadeHex(lip, -26);
      c.lineWidth = Math.max(0.95, 0.75 * k);
      c.beginPath();
      c.moveTo(-mw * 0.78 + shift, my + 0.18 * k);
      c.quadraticCurveTo(mw * 0.15 + shift, my + 0.35 * k, mw * 1.0 + shift, my - 0.65 * k);
      c.stroke();
    } else if (m.type === "deadpan_line") {
      c.strokeStyle = shadeHex(lip, -24);
      c.lineWidth = Math.max(0.9, 0.72 * k);
      c.beginPath();
      c.moveTo(-mw + shift, my);
      c.lineTo(mw + shift, my);
      c.stroke();
    }
    c.restore();
  }

  // =========================================================================
  // GLASSES, FACIAL HAIR & HEAD ACCESSORIES (with specular glare)
  // =========================================================================
  function drawBespokeGlasses(c, gs, ex, ey, shift, k) {
    if (!gs || gs === "none") return;
    c.save();
    const lw = (gs === "bold_dark" ? 1.5 : (gs === "rect_thin" ? 0.7 : 0.95)) * Math.max(0.85, k * 0.72);
    c.strokeStyle = gs === "rect_thin" ? "#3D4655" : "#151B26";
    c.fillStyle = "rgba(215, 240, 248, 0.22)";
    c.lineWidth = lw;

    if (gs === "round_retro") {
      [-1, 1].forEach(function (side) {
        c.beginPath();
        c.arc(side * ex + shift, ey, 2.05 * k, 0, Math.PI * 2);
        c.fill(); c.stroke();
      });
    } else if (gs === "half_rim") {
      [-1, 1].forEach(function (side) {
        const cx = side * ex + shift;
        c.fillRect(cx - 1.9 * k, ey - 1.35 * k, 3.8 * k, 2.65 * k);
        c.beginPath();
        c.moveTo(cx - 1.95 * k, ey - 1.35 * k);
        c.lineTo(cx + 1.95 * k, ey - 1.35 * k);
        c.stroke();
      });
    } else {
      [-1, 1].forEach(function (side) {
        const cx = side * ex + shift;
        c.beginPath();
        c.roundRect(cx - 1.95 * k, ey - 1.4 * k, 3.9 * k, 2.8 * k, (gs === "bold_dark" ? 0.55 : 0.35) * k);
        c.fill(); c.stroke();
      });
    }
    // Bridge bar
    c.beginPath();
    c.moveTo(-ex + 1.92 * k + shift, ey - 0.1 * k);
    c.lineTo(ex - 1.92 * k + shift, ey - 0.1 * k);
    c.stroke();

    // Subtle crisp glass diagonal reflection
    c.strokeStyle = "rgba(255, 255, 255, 0.42)";
    c.lineWidth = Math.max(0.55, 0.5 * k);
    [-1, 1].forEach(function (side) {
      const cx = side * ex + shift;
      c.beginPath();
      c.moveTo(cx - 0.9 * k, ey - 0.9 * k);
      c.lineTo(cx - 0.1 * k, ey + 0.65 * k);
      c.stroke();
    });
    c.restore();
  }

  function drawBespokeAccessory(c, acc, presetId, spec, k, wf) {
    if (!acc || acc === "none") return;
    c.save();
    if (acc === "gaming_headset") {
      // Unique accent color per gamer archetype!
      const ledCol = presetId === "preset_santai" ? "#E8A844"
        : (presetId === "preset_kombo" ? "#E07A5F"
          : (presetId === "preset_cozygame" ? "#A5BEA9"
            : (presetId === "preset_proplayer" ? "#4ECDC4" : "#6CD3B8")));
      const hw = Math.max(spec.head.w + 0.95, 8.65) * k;

      c.strokeStyle = "#171E2A";
      c.lineWidth = Math.max(2.0, 1.55 * k);
      c.beginPath();
      c.arc(0, -1.6 * k, hw, Math.PI * 1.03, Math.PI * 1.97);
      c.stroke();

      c.strokeStyle = ledCol;
      c.lineWidth = Math.max(1.0, 0.72 * k);
      c.beginPath();
      c.arc(0, -1.85 * k, hw, Math.PI * 1.3, Math.PI * 1.7);
      c.stroke();

      // Chunky padded earcups
      [-1, 1].forEach(function (side) {
        c.fillStyle = "#1F2838";
        c.strokeStyle = "#0F141D";
        c.lineWidth = Math.max(0.8, 0.6 * k);
        c.beginPath();
        c.roundRect(side === -1 ? -hw - 0.85 * k : hw - 1.95 * k, -2.1 * k, 2.8 * k, 5.5 * k, 1.2 * k);
        c.fill(); c.stroke();
        c.fillStyle = ledCol;
        c.beginPath();
        c.roundRect(side === -1 ? -hw + 0.05 * k : hw - 0.9 * k, -0.8 * k, 0.88 * k, 2.9 * k, 0.44 * k);
        c.fill();
      });

      // Curved boom mic staying clear of smile
      c.strokeStyle = "#18202E";
      c.lineWidth = Math.max(0.85, 0.68 * k);
      c.beginPath();
      c.moveTo(-hw + 0.7 * k, 2.6 * k);
      c.quadraticCurveTo(-hw + 2.5 * k, 5.25 * k, -3.4 * k, 4.75 * k);
      c.stroke();
      c.fillStyle = "#263142";
      c.beginPath();
      c.ellipse(-3.3 * k, 4.75 * k, 0.98 * k, 0.68 * k, 0.15, 0, Math.PI * 2);
      c.fill();
    } else if (acc === "headband") {
      // Iconic black-gold creator bandana wrapped snugly around brow!
      c.fillStyle = "#1F242E";
      c.strokeStyle = "#11151C";
      c.lineWidth = Math.max(0.7, 0.55 * k);
      c.beginPath();
      c.roundRect(-7.7 * k, -5.8 * k, 15.4 * k, 2.45 * k, 0.9 * k);
      c.fill(); c.stroke();
      // Gold geometric trim stripes
      c.fillStyle = "#E4B963";
      c.fillRect(-7.4 * k, -4.9 * k, 14.8 * k, 0.42 * k);
      c.fillRect(-2.4 * k, -5.5 * k, 4.8 * k, 1.55 * k);
      c.fillStyle = "#1F242E";
      c.fillRect(-1.4 * k, -5.15 * k, 2.8 * k, 0.85 * k);
    } else if (acc === "peci") {
      c.fillStyle = "#161920";
      c.strokeStyle = "#0D0F14";
      c.lineWidth = Math.max(0.8, 0.6 * k);
      c.beginPath();
      c.moveTo(-7.8 * k * wf, -4.6 * k);
      c.lineTo(-6.9 * k * wf, -10.2 * k);
      c.quadraticCurveTo(0, -11.2 * k, 6.9 * k * wf, -10.2 * k);
      c.lineTo(7.8 * k * wf, -4.6 * k);
      c.quadraticCurveTo(0, -6.0 * k, -7.8 * k * wf, -4.6 * k);
      c.closePath();
      c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.18)";
      c.beginPath();
      c.moveTo(-5.0 * k * wf, -8.8 * k);
      c.lineTo(4.0 * k * wf, -9.0 * k);
      c.stroke();
    } else if (acc === "earbuds") {
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = "#2F6F73";
      c.lineWidth = Math.max(0.55, 0.48 * k);
      c.beginPath();
      c.roundRect(-8.3 * k * wf, -0.3 * k, 1.55 * k, 3.0 * k, 0.7 * k);
      c.roundRect(6.75 * k * wf, -0.3 * k, 1.55 * k, 3.0 * k, 0.7 * k);
      c.fill(); c.stroke();
    }
    c.restore();
  }

  // =========================================================================
  // MAIN PUBLIC API: drawBespokeHead(ctx, app, k, opts)
  // Returns true if a bespoke preset sculpt was drawn, false to fallback.
  // =========================================================================
  function hasSpec(presetId) {
    return !!(presetId && SPECS[presetId]);
  }

  function drawBespokeHead(c, app, k, opts) {
    const pid = app.presetId || app.sculptId;
    const spec = pid ? SPECS[pid] : null;
    if (!spec) return false;

    const shift = opts.eyeShift || 0;
    const moodVal = opts.moodVal || "base";
    const isPortrait = !!opts.isPortrait;
    const wf = spec.head.w / 7.5;

    // Check if user kept preset hair/face or explicitly changed hairStyle dropdown
    const basePreset = (HRD.DATA.FACE_PRESETS || []).find(function (p) { return p.id === pid; });
    const hairModified = basePreset && app.hairStyle !== basePreset.appearance.hairStyle;

    // 1. Back hair layer
    if (!hairModified) {
      drawBespokeHairBack(c, spec.hairBack, app.hairColor, k, wf);
    } else if (opts.fallbackHairBack) {
      opts.fallbackHairBack(c, app.hairStyle, app.hairColor, k, wf);
    }

    // 2. Neck (customized slim/wide thickness!)
    const isWide = (spec.details || []).indexOf("neck_wide") !== -1;
    const isSlim = (spec.details || []).indexOf("neck_slim") !== -1;
    const nw = (isWide ? 3.85 : (isSlim ? 2.55 : 3.05)) * k;
    c.fillStyle = shadeHex(app.skin, -15);
    c.fillRect(-nw, 4.8 * k, nw * 2, isPortrait ? 5.6 * k : 3.3 * k);
    // Subtle chin cast shadow onto neck
    c.fillStyle = "rgba(38, 22, 14, 0.22)";
    c.beginPath();
    c.ellipse(0, (spec.head.chinY - 0.1) * k, nw * 0.96, 1.0 * k, 0, 0, Math.PI);
    c.fill();

    // 3. Sculpted ears (with size, flare, pearl/silver studs!)
    if (spec.ears && spec.ears.show && app.accessory !== "gaming_headset") {
      [-1, 1].forEach(function (side) {
        const ex = side * (spec.ears.x + (spec.ears.flare || 0)) * k;
        const ey = spec.ears.y * k;
        const er = spec.ears.r * k;
        c.fillStyle = shadeHex(app.skin, -7);
        c.strokeStyle = "#182338";
        c.lineWidth = Math.max(0.65, 0.55 * k);
        c.beginPath();
        c.ellipse(ex, ey, er * 0.85, er * 1.15, side * 0.12, 0, Math.PI * 2);
        c.fill(); c.stroke();
        // Inner ear contour
        c.strokeStyle = "rgba(105, 62, 42, 0.38)";
        c.lineWidth = Math.max(0.5, 0.45 * k);
        c.beginPath();
        c.arc(ex - side * er * 0.15, ey, er * 0.45, Math.PI * 0.5, Math.PI * 1.5, side === -1);
        c.stroke();

        if (spec.ears.pearlStud) {
          c.fillStyle = "#FFF8EE";
          c.beginPath(); c.arc(ex, ey + er * 0.8, 0.62 * k, 0, Math.PI * 2); c.fill();
        } else if (spec.ears.silverStud) {
          c.fillStyle = "#DCE3EC";
          c.beginPath(); c.arc(ex, ey + er * 0.78, 0.42 * k, 0, Math.PI * 2); c.fill();
        }
      });
    }

    // 4. Sculpted Head Base with Key Light + Rim Shadow
    const headGrad = c.createRadialGradient(-2.6 * k, -3.0 * k, 0.9 * k, 0, 0.8 * k, (spec.head.w + 2.2) * k);
    headGrad.addColorStop(0, shadeHex(app.skin, 9));
    headGrad.addColorStop(0.68, app.skin);
    headGrad.addColorStop(1, shadeHex(app.skin, -13));
    c.fillStyle = headGrad;
    traceSculptedHead(c, spec.head, k);
    c.fill();
    c.strokeStyle = "#162034";
    c.lineWidth = isPortrait ? 1.55 : 1.28;
    c.stroke();

    // 5. Anatomical Skin Details (folds, bags, dimples, blush, ridge)
    drawSkinDetails(c, spec, app, shift, k, isPortrait);

    // 6. Facial Hair (sculpted stubble / mustache / goatee)
    const fh = app.facialHair || "none";
    if (fh === "stubble") {
      c.fillStyle = "rgba(32, 36, 44, 0.22)";
      c.beginPath();
      c.ellipse(shift, (spec.head.chinY - 2.45) * k, (spec.head.jawW * 0.88) * k, 2.55 * k, 0, 0, Math.PI);
      c.fill();
    } else if (fh === "mustache_neat") {
      const my = (spec.mouth.y - 1.15) * k;
      c.fillStyle = app.hairColor;
      c.beginPath();
      c.moveTo(-3.4 * k + shift, my + 0.3 * k);
      c.bezierCurveTo(-1.8 * k + shift, my - 1.15 * k, -0.3 * k + shift, my - 0.5 * k, shift, my - 0.1 * k);
      c.bezierCurveTo(0.3 * k + shift, my - 0.5 * k, 1.8 * k + shift, my - 1.15 * k, 3.4 * k + shift, my + 0.3 * k);
      c.quadraticCurveTo(shift, my + 0.85 * k, -3.4 * k + shift, my + 0.3 * k);
      c.closePath();
      c.fill();
    } else if (fh === "goatee") {
      c.fillStyle = app.hairColor;
      c.beginPath();
      c.ellipse(shift, (spec.head.chinY - 1.4) * k, 1.85 * k, 1.25 * k, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(-2.1 * k + shift, (spec.mouth.y - 0.9) * k);
      c.quadraticCurveTo(shift, (spec.mouth.y - 1.65) * k, 2.1 * k + shift, (spec.mouth.y - 0.9) * k);
      c.quadraticCurveTo(shift, (spec.mouth.y - 0.6) * k, -2.1 * k + shift, (spec.mouth.y - 0.9) * k);
      c.fill();
    }

    // 7. Sculpted Mouth
    drawBespokeMouth(c, spec, shift, k, moodVal, opts.talkOpen);

    // 8. 3D Sculpted Nose
    drawBespokeNose(c, spec, app, shift, k);

    // 9. Layered Expressive Eyes
    drawBespokeEyes(c, spec, shift, k, opts.isBlinking);

    // 10. Mood-Reactive Tapered Eyebrows
    drawBespokeBrows(c, spec, app, shift, k, moodVal);

    // 11. Front Hairline (or user-overridden hair handled by caller if hairModified)
    if (!hairModified) {
      drawBespokeHairFront(c, spec.hairFront, app.hairColor, k, wf);
    } else if (opts.fallbackHairFront) {
      opts.fallbackHairFront(c, app.hairStyle, app.hairColor, k, wf);
    }

    // 12. Glasses (drawn cleanly over eyes/brows!)
    const gs = app.glassesStyle || (app.glasses ? "rect_thin" : "none");
    if (gs !== "none") {
      drawBespokeGlasses(c, gs, spec.eyes.x * k, spec.eyes.y * k, shift, k);
    }

    // 13. Props & Headgear (headset, headband, peci, earbuds)
    drawBespokeAccessory(c, app.accessory, pid, spec, k, wf);

    return true;
  }

  return {
    SPECS: SPECS,
    hasSpec: hasSpec,
    drawBespokeHead: drawBespokeHead
  };
})();
