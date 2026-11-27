/* The Loft — item & theme catalog. Plain browser JS (also evaluates under JXA for tests).
   Art: flat vector, soft rounded shapes, 2–4 tones + one subtle shadow/highlight, literal hex only.
   Every svg uses viewBox 0 0 100 100. Floor items sit on a y≈95 baseline, wall items are centered,
   shelf items sit on the baseline too, fish face RIGHT and live inside roughly x 0–100 / y 25–75.
   Gradient / filter / clipPath ids are prefixed with the item id so many items can share one page. */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};

  /* ---------- tiny helpers (string building only) ---------- */
  function w(inner) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  /* soft floor shadow under an item */
  function sh(rx) {
    return '<ellipse cx="50" cy="95" rx="' + rx + '" ry="3" fill="#000" opacity=".13"/>';
  }
  /* two-dot eye: white, pupil, sparkle */
  function eye(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#2a2a32"/>' +
           '<circle cx="' + (cx + r * 0.35) + '" cy="' + (cy - r * 0.35) + '" r="' + (r * 0.35) + '" fill="#fff"/>';
  }

  var items = [];

  /* ======================================================================
     FURNITURE — slot floor (10)
     ====================================================================== */

  items.push({
    id: 'bed-daybed', name: 'Cozy Daybed', cat: 'furniture', slot: 'floor', size: 'lg', price: 140, tier: 1,
    desc: 'Low, warm and perfect for reading until 1am.',
    svg: w(sh(46) +
      '<rect x="6" y="36" width="88" height="22" rx="6" fill="#c89b6d"/>' +
      '<path d="M20 40 V56 M38 40 V56 M62 40 V56 M80 40 V56" stroke="#e0bd90" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="6" y="52" width="88" height="36" rx="6" fill="#c89b6d"/>' +
      '<rect x="6" y="74" width="88" height="14" rx="4" fill="#a97a4f"/>' +
      '<rect x="40" y="79" width="20" height="3" rx="1.5" fill="#e0bd90"/>' +
      '<rect x="10" y="87" width="8" height="7" rx="2" fill="#a97a4f"/><rect x="82" y="87" width="8" height="7" rx="2" fill="#a97a4f"/>' +
      '<rect x="9" y="56" width="82" height="20" rx="6" fill="#f4efe6"/>' +
      '<rect x="32" y="58" width="59" height="16" rx="5" fill="#9fb8a0"/>' +
      '<rect x="32" y="58" width="59" height="5" rx="2.5" fill="#b7c8b4"/>' +
      '<ellipse cx="22" cy="60" rx="11" ry="5.5" fill="#fff"/>' +
      '<ellipse cx="32" cy="63" rx="8" ry="4" fill="#e6dcf3"/>')
  });

  items.push({
    id: 'bed-cloud', name: 'Cloud Bed', cat: 'furniture', slot: 'floor', size: 'lg', price: 420, tier: 2,
    desc: 'Soft as a nap on a snow day.',
    svg: w(sh(47) +
      '<rect x="4" y="26" width="18" height="58" rx="7" fill="#e8dfcf"/>' +
      '<rect x="8" y="30" width="10" height="44" rx="4" fill="#f4efe6"/>' +
      '<rect x="12" y="82" width="7" height="12" rx="2" fill="#a97a4f"/><rect x="84" y="82" width="7" height="12" rx="2" fill="#a97a4f"/>' +
      '<rect x="4" y="68" width="92" height="16" rx="6" fill="#f4efe6"/>' +
      '<rect x="4" y="78" width="92" height="6" rx="3" fill="#e8dfcf"/>' +
      '<path d="M34 73 C32 62 42 58 48 63 C52 55 64 55 68 63 C74 57 88 59 90 68 L96 70 L96 78 L34 78 Z" fill="#c9b6e4"/>' +
      '<path d="M34 73 C32 62 42 58 48 63 C52 55 64 55 68 63 C74 57 88 59 90 68 L96 70 L96 71.5 L34 74 Z" fill="#e6dcf3" opacity=".75"/>' +
      '<ellipse cx="25" cy="65" rx="12" ry="6" fill="#fff"/>' +
      '<ellipse cx="25" cy="64" rx="9" ry="3.5" fill="#e6dcf3" opacity=".6"/>')
  });

  items.push({
    id: 'desk-wood', name: 'Wood Desk', cat: 'furniture', slot: 'floor', size: 'lg', price: 120, tier: 1,
    desc: 'Homework happens here. Allegedly.',
    svg: w(sh(44) +
      '<rect x="6" y="50" width="88" height="7" rx="3" fill="#c89b6d"/>' +
      '<rect x="6" y="55" width="88" height="2.5" fill="#a97a4f" opacity=".6"/>' +
      '<rect x="12" y="57" width="6" height="37" rx="2" fill="#a97a4f"/><rect x="82" y="57" width="6" height="37" rx="2" fill="#a97a4f"/>' +
      '<rect x="12" y="72" width="76" height="4" rx="2" fill="#a97a4f"/>' +
      '<rect x="32" y="40" width="26" height="10" rx="2" fill="#f4efe6"/>' +
      '<rect x="35" y="42.5" width="20" height="1.6" rx=".8" fill="#9fb8a0"/><rect x="35" y="46" width="14" height="1.6" rx=".8" fill="#9fb8a0"/>' +
      '<rect x="66" y="40" width="10" height="10" rx="2" fill="#d98c6a"/>' +
      '<path d="M76 42.5 h2.5 a3 3 0 0 1 0 6 h-2.5" fill="none" stroke="#d98c6a" stroke-width="2"/>' +
      '<rect x="17" y="24" width="3" height="26" fill="#3a3a44"/>' +
      '<path d="M8 28 H30 L26 18 H12 Z" fill="#d98c6a"/><path d="M8 28 H30 L29 30 H9 Z" fill="#ffe6a3"/>')
  });

  items.push({
    id: 'desk-laptop', name: 'Study Desk', cat: 'furniture', slot: 'floor', size: 'lg', price: 340, tier: 2,
    desc: 'White desk, glowing laptop, zero excuses.',
    svg: w('<defs><linearGradient id="desk-laptop-scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7df9ff"/><stop offset="1" stop-color="#b388ff"/></linearGradient></defs>' +
      sh(46) +
      '<rect x="4" y="52" width="92" height="7" rx="3" fill="#f4efe6"/>' +
      '<rect x="4" y="57" width="92" height="2.5" fill="#e8dfcf"/>' +
      '<rect x="10" y="59" width="5" height="35" rx="2" fill="#e8dfcf"/>' +
      '<rect x="62" y="59" width="30" height="35" rx="3" fill="#e8dfcf"/>' +
      '<rect x="65" y="63" width="24" height="13" rx="2" fill="#f4efe6"/><rect x="65" y="79" width="24" height="12" rx="2" fill="#f4efe6"/>' +
      '<rect x="73" y="69" width="8" height="2" rx="1" fill="#c89b6d"/><rect x="73" y="84.5" width="8" height="2" rx="1" fill="#c89b6d"/>' +
      '<rect x="22" y="48" width="38" height="4.5" rx="1.8" fill="#55555f"/>' +
      '<rect x="25" y="26" width="32" height="23" rx="2.5" fill="#3a3a44"/>' +
      '<rect x="27.5" y="28.5" width="27" height="18" rx="1.5" fill="url(#desk-laptop-scr)"/>' +
      '<rect x="78" y="43" width="9" height="9" rx="2" fill="#d98c6a"/>' +
      '<circle cx="82.5" cy="38" r="6" fill="#9fb8a0"/><circle cx="78" cy="41" r="4" fill="#7e9c80"/>')
  });

  items.push({
    id: 'chair-gaming', name: 'Gaming Chair', cat: 'furniture', slot: 'floor', size: 'md', price: 620, tier: 3,
    desc: 'Spins 360°. Tested extensively.',
    svg: w(sh(36) +
      '<rect x="28" y="12" width="44" height="52" rx="12" fill="#474752"/>' +
      '<rect x="33" y="18" width="34" height="40" rx="9" fill="#2a2a32"/>' +
      '<path d="M40 24 V52 M60 24 V52" stroke="#ff7ad9" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="43" y="19" width="14" height="6" rx="3" fill="#ff7ad9" opacity=".8"/>' +
      '<rect x="16" y="52" width="9" height="12" rx="3" fill="#55555f"/><rect x="75" y="52" width="9" height="12" rx="3" fill="#55555f"/>' +
      '<rect x="22" y="60" width="56" height="14" rx="6" fill="#474752"/>' +
      '<rect x="26" y="62" width="48" height="4" rx="2" fill="#ff7ad9" opacity=".5"/>' +
      '<rect x="47" y="74" width="6" height="10" fill="#55555f"/>' +
      '<path d="M50 84 L18 92 M50 84 L82 92 M50 84 L36 94 M50 84 L64 94" stroke="#55555f" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="18" cy="92" r="3" fill="#2a2a32"/><circle cx="82" cy="92" r="3" fill="#2a2a32"/><circle cx="36" cy="94" r="3" fill="#2a2a32"/><circle cx="64" cy="94" r="3" fill="#2a2a32"/>')
  });

  items.push({
    id: 'beanbag', name: 'Beanbag', cat: 'furniture', slot: 'floor', size: 'md', price: 90, tier: 1,
    desc: 'Sit down. Sink. Become one with the bag.',
    svg: w(sh(40) +
      '<path d="M14 88 C8 70 20 48 50 46 C80 48 92 70 86 88 C80 96 20 96 14 88 Z" fill="#d98c6a"/>' +
      '<path d="M26 64 C32 52 68 52 74 64 C68 72 32 72 26 64 Z" fill="#f0b89d" opacity=".6"/>' +
      '<path d="M14 88 C30 83 70 83 86 88 C80 96 20 96 14 88 Z" fill="#b86a49"/>')
  });

  items.push({
    id: 'sofa-loveseat', name: 'Sage Loveseat', cat: 'furniture', slot: 'floor', size: 'lg', price: 580, tier: 3,
    desc: 'Two seats, one blanket, infinite snacks.',
    svg: w(sh(47) +
      '<rect x="8" y="40" width="84" height="34" rx="10" fill="#9fb8a0"/>' +
      '<rect x="18" y="64" width="32" height="16" rx="5" fill="#b7c8b4"/><rect x="50" y="64" width="32" height="16" rx="5" fill="#b7c8b4"/>' +
      '<rect x="4" y="56" width="14" height="30" rx="6" fill="#7e9c80"/><rect x="82" y="56" width="14" height="30" rx="6" fill="#7e9c80"/>' +
      '<rect x="8" y="78" width="84" height="8" rx="3" fill="#7e9c80"/>' +
      '<rect x="14" y="86" width="5" height="8" rx="1.5" fill="#a97a4f"/><rect x="81" y="86" width="5" height="8" rx="1.5" fill="#a97a4f"/>' +
      '<rect x="20" y="48" width="18" height="18" rx="4" fill="#c9b6e4" transform="rotate(-8 29 57)"/>' +
      '<rect x="62" y="48" width="18" height="18" rx="4" fill="#f0b89d" transform="rotate(6 71 57)"/>')
  });

  items.push({
    id: 'bookshelf', name: 'Tall Bookshelf', cat: 'furniture', slot: 'floor', size: 'lg', price: 260, tier: 2,
    desc: 'Half books, half tiny treasures.',
    svg: w(sh(34) +
      '<rect x="22" y="6" width="56" height="88" rx="4" fill="#c89b6d"/>' +
      '<rect x="26" y="10" width="48" height="80" fill="#a97a4f"/>' +
      '<rect x="26" y="30" width="48" height="4" fill="#c89b6d"/><rect x="26" y="54" width="48" height="4" fill="#c89b6d"/><rect x="26" y="78" width="48" height="4" fill="#c89b6d"/>' +
      '<rect x="28" y="14" width="6" height="16" fill="#d98c6a"/><rect x="35" y="12" width="5" height="18" fill="#9fb8a0"/><rect x="41" y="16" width="7" height="14" fill="#c9b6e4"/><rect x="49" y="13" width="5" height="17" fill="#f4efe6"/>' +
      '<rect x="60" y="25" width="10" height="5" rx="1.5" fill="#d98c6a"/><circle cx="65" cy="20" r="5.5" fill="#9fb8a0"/><circle cx="62" cy="23" r="3.5" fill="#7e9c80"/>' +
      '<rect x="28" y="42" width="20" height="12" rx="2" fill="#f0b89d"/><rect x="31" y="46" width="14" height="2" rx="1" fill="#d98c6a"/>' +
      '<rect x="52" y="38" width="5" height="16" fill="#3a3a44"/><rect x="58" y="40" width="6" height="14" fill="#9fb8a0"/><rect x="65" y="37" width="5" height="17" fill="#c9b6e4" transform="rotate(-10 67 54)"/>' +
      '<rect x="28" y="62" width="6" height="16" fill="#9fb8a0"/><rect x="35" y="64" width="5" height="14" fill="#f4efe6"/><rect x="41" y="60" width="6" height="18" fill="#d98c6a"/><rect x="48" y="63" width="5" height="15" fill="#3a3a44"/>' +
      '<rect x="58" y="68" width="12" height="10" rx="2" fill="#f4efe6"/><circle cx="64" cy="73" r="2.5" fill="#ff7ad9"/>')
  });

  items.push({
    id: 'nightstand', name: 'Nightstand', cat: 'furniture', slot: 'floor', size: 'md', price: 80, tier: 1,
    desc: 'Lamp, book, and a drawer of secrets.',
    svg: w(sh(30) +
      '<rect x="24" y="52" width="52" height="40" rx="4" fill="#c89b6d"/>' +
      '<rect x="28" y="57" width="44" height="14" rx="2" fill="#e0bd90"/><rect x="28" y="74" width="44" height="14" rx="2" fill="#e0bd90"/>' +
      '<circle cx="50" cy="64" r="2" fill="#a97a4f"/><circle cx="50" cy="81" r="2" fill="#a97a4f"/>' +
      '<rect x="27" y="92" width="6" height="3" fill="#a97a4f"/><rect x="67" y="92" width="6" height="3" fill="#a97a4f"/>' +
      '<rect x="58" y="47" width="14" height="5" rx="1" fill="#9fb8a0"/>' +
      '<ellipse cx="42" cy="52" rx="6" ry="2" fill="#a97a4f"/><rect x="40" y="36" width="4" height="16" fill="#a97a4f"/>' +
      '<path d="M28 38 L56 38 L51 22 L33 22 Z" fill="#f0b89d"/><path d="M28 38 L56 38 L55 40 L29 40 Z" fill="#ffe6a3"/>')
  });

  items.push({
    id: 'vanity', name: 'Glow Vanity', cat: 'furniture', slot: 'floor', size: 'lg', price: 1400, tier: 4,
    desc: 'Hollywood bulbs. Main character energy.',
    svg: w('<defs><linearGradient id="vanity-mir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf6f8"/><stop offset="1" stop-color="#b9dde6"/></linearGradient></defs>' +
      sh(46) +
      '<circle cx="50" cy="30" r="22" fill="#f4efe6"/><circle cx="50" cy="30" r="18" fill="url(#vanity-mir)"/>' +
      '<path d="M38 22 L45 15" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>' +
      '<g fill="#ffe6a3"><circle cx="30.9" cy="19" r="2.2"/><circle cx="39" cy="11" r="2.2"/><circle cx="50" cy="8" r="2.2"/><circle cx="61" cy="11" r="2.2"/><circle cx="69.1" cy="19" r="2.2"/><circle cx="28" cy="30" r="2.2"/><circle cx="72" cy="30" r="2.2"/><circle cx="30.9" cy="41" r="2.2"/><circle cx="69.1" cy="41" r="2.2"/></g>' +
      '<rect x="8" y="58" width="84" height="6" rx="3" fill="#f4efe6"/>' +
      '<rect x="12" y="64" width="22" height="28" rx="3" fill="#e8dfcf"/><rect x="66" y="64" width="22" height="28" rx="3" fill="#e8dfcf"/>' +
      '<rect x="15" y="68" width="16" height="9" rx="2" fill="#f4efe6"/><rect x="15" y="80" width="16" height="9" rx="2" fill="#f4efe6"/><rect x="69" y="68" width="16" height="9" rx="2" fill="#f4efe6"/><rect x="69" y="80" width="16" height="9" rx="2" fill="#f4efe6"/>' +
      '<g fill="#c89b6d"><circle cx="23" cy="72.5" r="1.3"/><circle cx="23" cy="84.5" r="1.3"/><circle cx="77" cy="72.5" r="1.3"/><circle cx="77" cy="84.5" r="1.3"/></g>' +
      '<rect x="40" y="50" width="3" height="8" rx="1" fill="#ff7ad9"/><rect x="54" y="49" width="7" height="9" rx="2" fill="#c9b6e4"/><rect x="56" y="46" width="3" height="4" fill="#a98fcf"/>' +
      '<rect x="38" y="68" width="24" height="8" rx="4" fill="#c9b6e4"/><rect x="42" y="76" width="4" height="16" fill="#e8dfcf"/><rect x="54" y="76" width="4" height="16" fill="#e8dfcf"/>')
  });

  /* ======================================================================
     DECOR — slot wall (8)
     ====================================================================== */

  items.push({
    id: 'poster-abstract', name: 'Shapes Poster', cat: 'decor', slot: 'wall', size: 'md', price: 60, tier: 1,
    desc: 'Arches, moons, dots. Very gallery.',
    svg: w('<rect x="24" y="13" width="56" height="76" rx="3" fill="#000" opacity=".15"/>' +
      '<rect x="22" y="10" width="56" height="76" rx="3" fill="#f4efe6"/>' +
      '<path d="M32 70 V52 A14 14 0 0 1 60 52 V70 Z" fill="#d98c6a"/>' +
      '<circle cx="62" cy="34" r="10" fill="#9fb8a0"/>' +
      '<path d="M30 40 A10 10 0 0 1 50 40 Z" fill="#c9b6e4"/>' +
      '<circle cx="66" cy="62" r="3" fill="#3a3a44"/>' +
      '<rect x="30" y="76" width="40" height="2.5" rx="1.2" fill="#3a3a44" opacity=".5"/>')
  });

  items.push({
    id: 'poster-mountains', name: 'Peaks Poster', cat: 'decor', slot: 'wall', size: 'md', price: 70, tier: 1,
    desc: 'Sunset over mountains you will visit someday.',
    svg: w('<defs><linearGradient id="poster-mountains-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b6e4"/><stop offset="1" stop-color="#f0b89d"/></linearGradient></defs>' +
      '<rect x="22" y="11" width="60" height="80" rx="3" fill="#000" opacity=".15"/>' +
      '<rect x="20" y="8" width="60" height="80" rx="3" fill="#f4efe6"/>' +
      '<rect x="24" y="12" width="52" height="62" fill="url(#poster-mountains-sky)"/>' +
      '<circle cx="58" cy="38" r="8" fill="#ffe6a3"/>' +
      '<path d="M24 74 L38 48 L48 62 L60 42 L76 70 L76 74 Z" fill="#7e9c80"/>' +
      '<path d="M24 74 L34 60 L46 74 Z" fill="#5f7a62"/><path d="M52 74 L62 62 L72 74 Z" fill="#5f7a62"/>' +
      '<rect x="34" y="80" width="32" height="2.5" rx="1.2" fill="#3a3a44" opacity=".4"/>')
  });

  items.push({
    id: 'poster-cat', name: 'Cat Poster', cat: 'decor', slot: 'wall', size: 'md', price: 75, tier: 1,
    desc: 'It judges your math. Lovingly.',
    svg: w('<rect x="24" y="15" width="56" height="76" rx="3" fill="#000" opacity=".15"/>' +
      '<rect x="22" y="12" width="56" height="76" rx="3" fill="#9fb8a0"/>' +
      '<path d="M34 48 L35 28 L47 38 Z" fill="#3a3a44"/><path d="M66 48 L65 28 L53 38 Z" fill="#3a3a44"/>' +
      '<path d="M37 44 L38 33 L44 38 Z" fill="#f0b89d"/><path d="M63 44 L62 33 L56 38 Z" fill="#f0b89d"/>' +
      '<circle cx="50" cy="52" r="18" fill="#3a3a44"/>' +
      '<ellipse cx="43" cy="50" rx="3" ry="4" fill="#ffe6a3"/><ellipse cx="57" cy="50" rx="3" ry="4" fill="#ffe6a3"/>' +
      '<ellipse cx="43" cy="50" rx="1.2" ry="3" fill="#2a2a32"/><ellipse cx="57" cy="50" rx="1.2" ry="3" fill="#2a2a32"/>' +
      '<path d="M48 58 L52 58 L50 60.5 Z" fill="#ff7ad9"/>' +
      '<path d="M30 56 H40 M30 60 H40 M60 56 H70 M60 60 H70" stroke="#f4efe6" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>' +
      '<rect x="36" y="78" width="28" height="2.5" rx="1.2" fill="#f4efe6" opacity=".7"/>')
  });

  items.push({
    id: 'neon-bolt', name: 'Neon Bolt', cat: 'decor', slot: 'wall', size: 'md', price: 540, tier: 3,
    desc: 'Zap. Instant main-character lighting.',
    svg: w('<defs><filter id="neon-bolt-g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>' +
      '<rect x="20" y="4" width="60" height="92" rx="8" fill="#3a3a44" opacity=".18"/>' +
      '<path d="M56 10 L30 54 L48 54 L40 90 L72 42 L54 42 Z" fill="none" stroke="#7df9ff" stroke-width="7" stroke-linejoin="round" opacity=".55" filter="url(#neon-bolt-g)"/>' +
      '<path d="M56 10 L30 54 L48 54 L40 90 L72 42 L54 42 Z" fill="none" stroke="#7df9ff" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M56 10 L30 54 L48 54 L40 90 L72 42 L54 42 Z" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity=".9"/>' +
      '<path d="M40 90 Q44 96 52 94" stroke="#55555f" stroke-width="1.2" fill="none" stroke-linecap="round"/>')
  });

  items.push({
    id: 'mirror-round', name: 'Round Mirror', cat: 'decor', slot: 'wall', size: 'md', price: 210, tier: 2,
    desc: 'Mirror, mirror, who did their homework?',
    svg: w('<defs><linearGradient id="mirror-round-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf6f8"/><stop offset="1" stop-color="#b9dde6"/></linearGradient></defs>' +
      '<circle cx="51" cy="52" r="40" fill="#000" opacity=".15"/>' +
      '<circle cx="50" cy="50" r="40" fill="#c89b6d"/>' +
      '<path d="M50 90 A40 40 0 0 0 90 50" stroke="#a97a4f" stroke-width="3" fill="none" opacity=".7"/>' +
      '<circle cx="50" cy="50" r="33" fill="url(#mirror-round-g)"/>' +
      '<path d="M30 42 Q40 25 58 22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M26 54 Q28 40 36 32" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>')
  });

  items.push({
    id: 'clock-wall', name: 'Wall Clock', cat: 'decor', slot: 'wall', size: 'sm', price: 95, tier: 1,
    desc: 'Tick tock. Time to do one more problem.',
    svg: w('<circle cx="51" cy="52" r="40" fill="#000" opacity=".15"/>' +
      '<circle cx="50" cy="50" r="40" fill="#7e9c80"/><circle cx="50" cy="50" r="34" fill="#f4efe6"/>' +
      '<path d="M50 20 v5 M50 75 v5 M20 50 h5 M75 50 h5" stroke="#3a3a44" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g fill="#3a3a44" opacity=".5"><circle cx="65" cy="24" r="1.3"/><circle cx="76" cy="35" r="1.3"/><circle cx="76" cy="65" r="1.3"/><circle cx="65" cy="76" r="1.3"/><circle cx="35" cy="76" r="1.3"/><circle cx="24" cy="65" r="1.3"/><circle cx="24" cy="35" r="1.3"/><circle cx="35" cy="24" r="1.3"/></g>' +
      '<path d="M50 50 L50 30" stroke="#3a3a44" stroke-width="3" stroke-linecap="round"/><path d="M50 50 L64 58" stroke="#3a3a44" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M50 50 L38 36" stroke="#d98c6a" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="50" r="3" fill="#d98c6a"/>')
  });

  items.push({
    id: 'photo-collage', name: 'Photo Wall', cat: 'decor', slot: 'wall', size: 'md', price: 230, tier: 2,
    desc: 'Polaroids of the good days.',
    svg: w('<path d="M6 16 Q50 32 94 16" stroke="#a97a4f" stroke-width="1.5" fill="none"/>' +
      '<g transform="rotate(-6 23 31)"><rect x="14" y="20" width="18" height="23" rx="1.5" fill="#fff"/><rect x="16" y="22" width="14" height="14" fill="#9fb8a0"/><circle cx="23" cy="29" r="3.5" fill="#f0b89d"/></g>' +
      '<rect x="21" y="17" width="4" height="6" rx="1" fill="#c89b6d"/>' +
      '<g transform="rotate(4 50 35)"><rect x="41" y="24" width="18" height="23" rx="1.5" fill="#fff"/><rect x="43" y="26" width="14" height="14" fill="#c9b6e4"/><path d="M43 40 L48 32 L52 37 L55 34 L57 40 Z" fill="#a98fcf"/></g>' +
      '<rect x="48" y="21" width="4" height="6" rx="1" fill="#c89b6d"/>' +
      '<g transform="rotate(-3 77 31)"><rect x="68" y="20" width="18" height="23" rx="1.5" fill="#fff"/><rect x="70" y="22" width="14" height="14" fill="#f0b89d"/><circle cx="77" cy="30" r="3" fill="#ffe6a3"/><rect x="70" y="32" width="14" height="4" fill="#d98c6a"/></g>' +
      '<rect x="75" y="17" width="4" height="6" rx="1" fill="#c89b6d"/>' +
      '<g transform="rotate(5 35 65)"><rect x="26" y="54" width="18" height="23" rx="1.5" fill="#fff"/><rect x="28" y="56" width="14" height="14" fill="#7fb4c9"/><path d="M28 66 q3 -2 7 0 q3 -2 7 0 V70 H28 Z" fill="#dff3f6"/></g>' +
      '<circle cx="35" cy="54" r="1.8" fill="#ff7ad9"/>' +
      '<g transform="rotate(-5 63 69)"><rect x="54" y="58" width="18" height="23" rx="1.5" fill="#fff"/><rect x="56" y="60" width="14" height="14" fill="#9fb8a0"/><path d="M63 71 l-4 -4 a2.3 2.3 0 0 1 4 -2 a2.3 2.3 0 0 1 4 2 Z" fill="#ff7ad9"/></g>' +
      '<circle cx="63" cy="58" r="1.8" fill="#7df9ff"/>')
  });

  items.push({
    id: 'shelf-floating', name: 'Floating Shelf', cat: 'decor', slot: 'wall', size: 'md', price: 200, tier: 2,
    desc: 'A little ledge for little green friends.',
    svg: w('<rect x="10" y="60" width="80" height="7" rx="2" fill="#c89b6d"/><rect x="10" y="65" width="80" height="2" fill="#a97a4f" opacity=".6"/>' +
      '<rect x="12" y="67" width="76" height="3" rx="1" fill="#000" opacity=".12"/>' +
      '<rect x="18" y="50" width="12" height="10" rx="2" fill="#f4efe6"/><circle cx="24" cy="45" r="7" fill="#9fb8a0"/><circle cx="20" cy="48" r="4" fill="#7e9c80"/>' +
      '<rect x="40" y="48" width="14" height="12" rx="3" fill="#d98c6a"/><ellipse cx="47" cy="46" rx="9" ry="4" fill="#7e9c80"/>' +
      '<path d="M44 50 q-6 10 -2 20" stroke="#9fb8a0" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="41" cy="60" r="2.2" fill="#9fb8a0"/><circle cx="43" cy="70" r="2.2" fill="#9fb8a0"/>' +
      '<rect x="66" y="52" width="12" height="8" rx="2" fill="#c9b6e4"/><rect x="69" y="38" width="6" height="15" rx="3" fill="#7e9c80"/><rect x="74" y="43" width="4" height="7" rx="2" fill="#7e9c80"/><circle cx="72" cy="38" r="1.6" fill="#ff7ad9"/>' +
      '<rect x="58" y="56" width="6" height="4" rx="1" fill="#f0b89d"/>')
  });

  /* ======================================================================
     DECOR — slot floor (4)
     ====================================================================== */

  items.push({
    id: 'rug-round', name: 'Round Rug', cat: 'decor', slot: 'floor', size: 'md', price: 70, tier: 1,
    desc: 'Lilac circle. Barefoot approved.',
    svg: w('<ellipse cx="50" cy="86" rx="46" ry="10" fill="#a98fcf"/><ellipse cx="50" cy="86" rx="38" ry="8" fill="#c9b6e4"/><ellipse cx="50" cy="86" rx="24" ry="5" fill="#e6dcf3"/><ellipse cx="50" cy="86" rx="10" ry="2.2" fill="#a98fcf"/>')
  });

  items.push({
    id: 'rug-long', name: 'Striped Runner', cat: 'decor', slot: 'floor', size: 'lg', price: 220, tier: 2,
    desc: 'Stripes so the floor feels dressed.',
    svg: w('<path d="M10 78 L90 78 L96 94 L4 94 Z" fill="#f4efe6"/>' +
      '<path d="M8.5 82 L91.5 82 L92.6 85 L7.4 85 Z" fill="#9fb8a0"/>' +
      '<path d="M6.3 88 L93.7 88 L94.8 91 L5.2 91 Z" fill="#d98c6a"/>' +
      '<path d="M4 94 l-3 0 M5 91 l-3 0 M6.3 88 l-3 0 M96 94 l3 0 M95 91 l3 0 M93.7 88 l3 0" stroke="#e8dfcf" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M4 94 L96 94 L96 95.5 L4 95.5 Z" fill="#000" opacity=".1"/>')
  });

  items.push({
    id: 'lamp-floor', name: 'Arc Lamp', cat: 'decor', slot: 'floor', size: 'md', price: 240, tier: 2,
    desc: 'Tall, curvy, and warm as toast.',
    svg: w('<circle cx="74" cy="46" r="22" fill="#ffe6a3" opacity=".2"/>' +
      '<ellipse cx="30" cy="93" rx="14" ry="3.5" fill="#3a3a44"/>' +
      '<path d="M30 92 V40 Q30 10 60 12 Q74 13 74 26" stroke="#c89b6d" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M64 24 L84 24 L85 28 L63 28 Z" fill="#7e9c80"/>' +
      '<path d="M58 44 L90 44 L84 26 L64 26 Z" fill="#9fb8a0"/>' +
      '<path d="M58 44 L90 44 L88 48 L60 48 Z" fill="#ffe6a3" opacity=".95"/>')
  });

  items.push({
    id: 'cushion-stack', name: 'Cushion Stack', cat: 'decor', slot: 'floor', size: 'md', price: 110, tier: 1,
    desc: 'Three cushions. Zero chairs needed.',
    svg: w(sh(36) +
      '<rect x="16" y="78" width="68" height="14" rx="7" fill="#d98c6a"/><rect x="16" y="78" width="68" height="4" rx="2" fill="#f0b89d" opacity=".55"/>' +
      '<rect x="19" y="64" width="62" height="14" rx="7" fill="#9fb8a0"/><rect x="19" y="64" width="62" height="4" rx="2" fill="#b7c8b4" opacity=".8"/>' +
      '<rect x="22" y="50" width="56" height="14" rx="7" fill="#c9b6e4"/><rect x="22" y="50" width="56" height="4" rx="2" fill="#e6dcf3" opacity=".8"/>' +
      '<circle cx="50" cy="57.5" r="1.8" fill="#a98fcf"/><circle cx="50" cy="71.5" r="1.8" fill="#7e9c80"/><circle cx="50" cy="85.5" r="1.8" fill="#b86a49"/>')
  });

  /* ======================================================================
     PLANTS (6)
     ====================================================================== */

  items.push({
    id: 'plant-monstera', name: 'Monstera', cat: 'plant', slot: 'floor', size: 'md', price: 210, tier: 2,
    desc: 'Big leaves, big holes, big personality.',
    svg: w(sh(28) +
      '<path d="M32 70 H68 L64 94 H36 Z" fill="#d98c6a"/><rect x="30" y="66" width="40" height="7" rx="2" fill="#b86a49"/>' +
      '<path d="M50 68 Q48 50 36 36 M50 68 Q54 48 66 32 M50 68 V44" stroke="#7e9c80" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path fill-rule="evenodd" d="M38 38 C22 38 14 24 20 14 C26 6 42 8 46 20 C50 30 44 38 38 38 Z M30 20 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 Z M35 28 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z" fill="#7e9c80"/>' +
      '<path fill-rule="evenodd" d="M62 34 C78 34 86 20 80 10 C74 2 58 4 54 16 C50 26 56 34 62 34 Z M68 16 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 Z M62 24 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z" fill="#7e9c80"/>' +
      '<path fill-rule="evenodd" d="M50 46 C40 44 38 32 44 26 C50 22 58 26 58 34 C58 42 54 46 50 46 Z M47 34 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z" fill="#9fb8a0"/>')
  });

  items.push({
    id: 'plant-snake', name: 'Snake Plant', cat: 'plant', slot: 'floor', size: 'md', price: 120, tier: 1,
    desc: 'Impossible to kill. Probably.',
    svg: w(sh(24) +
      '<path d="M36 70 C30 60 28 48 34 40 C38 52 38 62 36 70 Z" fill="#7e9c80"/><path d="M64 70 C70 62 72 50 66 42 C62 54 62 64 64 70 Z" fill="#7e9c80"/>' +
      '<path d="M42 70 C34 54 32 36 40 22 C46 40 46 56 42 70 Z" fill="#9fb8a0"/><path d="M58 70 C66 56 68 40 60 26 C54 44 54 58 58 70 Z" fill="#9fb8a0"/>' +
      '<path d="M50 70 C44 50 46 30 50 12 C54 30 56 50 50 70 Z" fill="#7e9c80"/>' +
      '<path d="M50 64 C48 48 48 36 50 22 M42 64 C40 52 39 42 41 32 M58 64 C60 52 61 44 59 36" stroke="#d4e3a4" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M34 72 H66 L63 94 H37 Z" fill="#f4efe6"/><rect x="32" y="68" width="36" height="7" rx="2.5" fill="#e8dfcf"/>')
  });

  items.push({
    id: 'plant-pothos', name: 'Hanging Pothos', cat: 'plant', slot: 'wall', size: 'md', price: 230, tier: 2,
    desc: 'Vines that just keep going.',
    svg: w('<circle cx="50" cy="4" r="2.5" fill="#a97a4f"/><path d="M50 4 V14" stroke="#a97a4f" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M50 14 L36 36 M50 14 L64 36 M50 14 V34" stroke="#e8dfcf" stroke-width="1.5"/>' +
      '<path d="M38 36 C28 50 30 66 24 84" stroke="#7e9c80" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M62 36 C72 48 70 66 78 80" stroke="#7e9c80" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 40 C52 56 46 68 50 92" stroke="#7e9c80" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<g fill="#9fb8a0"><circle cx="30" cy="50" r="3.5"/><circle cx="24" cy="78" r="3.5"/><circle cx="70" cy="48" r="3.5"/><circle cx="76" cy="76" r="3.5"/><circle cx="51" cy="56" r="3.5"/><circle cx="50" cy="86" r="3.5"/></g>' +
      '<g fill="#7e9c80"><circle cx="27" cy="64" r="3.5"/><circle cx="72" cy="62" r="3.5"/><circle cx="47" cy="70" r="3.5"/></g>' +
      '<path d="M34 34 H66 L62 52 H38 Z" fill="#f4efe6"/><rect x="33" y="31" width="34" height="5" rx="2" fill="#e8dfcf"/>' +
      '<ellipse cx="50" cy="32" rx="18" ry="6" fill="#7e9c80"/><ellipse cx="46" cy="30" rx="8" ry="3" fill="#9fb8a0"/>')
  });

  items.push({
    id: 'plant-succulent', name: 'Succulent', cat: 'plant', slot: 'shelf', size: 'sm', price: 60, tier: 1,
    desc: 'Chubby leaves in a lilac pot.',
    svg: w('<ellipse cx="50" cy="94" rx="22" ry="2.5" fill="#000" opacity=".1"/>' +
      '<g fill="#9fb8a0"><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(0 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(45 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(90 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(135 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(180 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(225 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(270 50 54)"/><ellipse cx="50" cy="40" rx="6" ry="14" transform="rotate(315 50 54)"/></g>' +
      '<g fill="#b7c8b4"><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(22 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(67 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(112 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(157 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(202 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(247 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(292 50 54)"/><ellipse cx="50" cy="45" rx="4.5" ry="9" transform="rotate(337 50 54)"/></g>' +
      '<circle cx="50" cy="54" r="4" fill="#cfdccd"/>' +
      '<path d="M30 68 H70 L66 94 H34 Z" fill="#c9b6e4"/><rect x="28" y="64" width="44" height="7" rx="2.5" fill="#a98fcf"/>')
  });

  items.push({
    id: 'plant-cactus-trio', name: 'Cactus Trio', cat: 'plant', slot: 'shelf', size: 'sm', price: 85, tier: 1,
    desc: 'Three spiky friends. Do not hug.',
    svg: w('<ellipse cx="50" cy="94" rx="40" ry="2.5" fill="#000" opacity=".1"/>' +
      '<circle cx="23" cy="64" r="10" fill="#7e9c80"/><path d="M23 55 v18 M15 60 q8 4 16 0 M15 68 q8 4 16 0" stroke="#cfdccd" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="23" cy="54" r="2.6" fill="#ff7ad9"/>' +
      '<path d="M12 76 H34 L31 94 H15 Z" fill="#d98c6a"/><rect x="11" y="73" width="24" height="5" rx="2" fill="#b86a49"/>' +
      '<rect x="46" y="40" width="8" height="38" rx="4" fill="#7e9c80"/><path d="M41 50 V60 H46 M59 46 V56 H54" stroke="#7e9c80" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 44 V72" stroke="#9fb8a0" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M39 76 H61 L58 94 H42 Z" fill="#f4efe6"/><rect x="38" y="73" width="24" height="5" rx="2" fill="#e8dfcf"/>' +
      '<ellipse cx="77" cy="68" rx="8" ry="10" fill="#7e9c80"/><ellipse cx="70" cy="56" rx="5" ry="7" fill="#9fb8a0" transform="rotate(-25 70 56)"/><ellipse cx="84" cy="56" rx="5" ry="6" fill="#9fb8a0" transform="rotate(25 84 56)"/>' +
      '<g fill="#cfdccd"><circle cx="75" cy="64" r=".9"/><circle cx="79" cy="70" r=".9"/><circle cx="74" cy="72" r=".9"/><circle cx="70" cy="55" r=".9"/><circle cx="84" cy="56" r=".9"/></g>' +
      '<path d="M66 76 H88 L85 94 H69 Z" fill="#9fb8a0"/><rect x="65" y="73" width="24" height="5" rx="2" fill="#7e9c80"/>')
  });

  items.push({
    id: 'plant-bonsai', name: 'Bonsai', cat: 'plant', slot: 'shelf', size: 'sm', price: 520, tier: 3,
    desc: 'A tiny tree with a long story.',
    svg: w('<ellipse cx="50" cy="94" rx="30" ry="2.5" fill="#000" opacity=".1"/>' +
      '<path d="M50 78 C50 66 38 62 40 52 C42 44 54 46 56 36" stroke="#a97a4f" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 56 C36 54 30 48 30 42 M55 40 C62 40 70 44 72 50" stroke="#a97a4f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="30" cy="38" rx="14" ry="7" fill="#7e9c80"/><ellipse cx="28" cy="36" rx="9" ry="4" fill="#9fb8a0"/>' +
      '<ellipse cx="58" cy="26" rx="18" ry="9" fill="#7e9c80"/><ellipse cx="56" cy="23" rx="12" ry="5" fill="#9fb8a0"/>' +
      '<ellipse cx="72" cy="48" rx="12" ry="6" fill="#7e9c80"/><ellipse cx="71" cy="46" rx="8" ry="3.5" fill="#9fb8a0"/>' +
      '<rect x="26" y="75" width="48" height="4" rx="2" fill="#7e9c80"/>' +
      '<path d="M22 80 H78 L74 94 H26 Z" fill="#3a3a44"/><rect x="20" y="77" width="60" height="5" rx="2" fill="#55555f"/>')
  });

  /* ======================================================================
     TECH (6) — wall 3, shelf 2, floor 1
     ====================================================================== */

  items.push({
    id: 'led-strip', name: 'LED Strip', cat: 'tech', slot: 'wall', size: 'md', price: 280, tier: 2,
    desc: 'Cyan to pink to violet. Room: upgraded.',
    svg: w('<defs><linearGradient id="led-strip-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7df9ff"/><stop offset=".5" stop-color="#ff7ad9"/><stop offset="1" stop-color="#b388ff"/></linearGradient><filter id="led-strip-b" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="4"/></filter></defs>' +
      '<rect x="4" y="45" width="92" height="10" rx="5" fill="url(#led-strip-g)" filter="url(#led-strip-b)" opacity=".8"/>' +
      '<rect x="4" y="47" width="92" height="6" rx="3" fill="url(#led-strip-g)"/>' +
      '<rect x="6" y="48" width="88" height="1.6" rx=".8" fill="#fff" opacity=".65"/>')
  });

  items.push({
    id: 'string-lights', name: 'String Lights', cat: 'tech', slot: 'wall', size: 'md', price: 150, tier: 1,
    desc: 'Tiny warm bulbs for tiny warm moods.',
    svg: w('<path d="M2 30 Q25 56 50 36 Q75 16 98 44" stroke="#55555f" stroke-width="1.5" fill="none"/>' +
      '<g fill="#ffe6a3" opacity=".28"><circle cx="13.6" cy="47" r="7"/><circle cx="25.5" cy="51.5" r="7"/><circle cx="37.6" cy="50" r="7"/><circle cx="50" cy="43" r="7"/><circle cx="62.3" cy="36" r="7"/><circle cx="74.5" cy="35" r="7"/><circle cx="86.3" cy="40" r="7"/></g>' +
      '<g fill="#55555f"><rect x="12.6" y="40" width="2" height="3.5" rx=".6"/><rect x="24.5" y="44.5" width="2" height="3.5" rx=".6"/><rect x="36.6" y="43" width="2" height="3.5" rx=".6"/><rect x="49" y="36" width="2" height="3.5" rx=".6"/><rect x="61.3" y="29" width="2" height="3.5" rx=".6"/><rect x="73.5" y="28" width="2" height="3.5" rx=".6"/><rect x="85.3" y="33" width="2" height="3.5" rx=".6"/></g>' +
      '<g fill="#ffd27a"><circle cx="13.6" cy="47" r="3.3"/><circle cx="25.5" cy="51.5" r="3.3"/><circle cx="37.6" cy="50" r="3.3"/><circle cx="50" cy="43" r="3.3"/><circle cx="62.3" cy="36" r="3.3"/><circle cx="74.5" cy="35" r="3.3"/><circle cx="86.3" cy="40" r="3.3"/></g>' +
      '<g fill="#fff" opacity=".8"><circle cx="12.6" cy="46" r="1"/><circle cx="24.5" cy="50.5" r="1"/><circle cx="36.6" cy="49" r="1"/><circle cx="49" cy="42" r="1"/><circle cx="61.3" cy="35" r="1"/><circle cx="73.5" cy="34" r="1"/><circle cx="85.3" cy="39" r="1"/></g>')
  });

  items.push({
    id: 'tv-wall', name: 'Wall Screen', cat: 'tech', slot: 'wall', size: 'lg', price: 760, tier: 3,
    desc: 'Movie nights just got a lot bigger.',
    svg: w('<defs><linearGradient id="tv-wall-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b388ff"/><stop offset="1" stop-color="#ff7ad9"/></linearGradient></defs>' +
      '<rect x="8" y="27" width="88" height="52" rx="4" fill="#000" opacity=".18"/>' +
      '<rect x="6" y="24" width="88" height="52" rx="4" fill="#2a2a32"/>' +
      '<rect x="9" y="27" width="82" height="46" rx="2" fill="url(#tv-wall-g)"/>' +
      '<circle cx="62" cy="48" r="10" fill="#ffe6a3" opacity=".95"/>' +
      '<path d="M9 73 L30 52 L44 64 L58 56 L74 70 L91 60 V73 Z" fill="#2a2a32" opacity=".6"/>' +
      '<path d="M12 31 H40" stroke="#fff" stroke-width="1.5" opacity=".35" stroke-linecap="round"/>' +
      '<circle cx="50" cy="74.6" r=".9" fill="#7df9ff"/>' +
      '<rect x="22" y="81" width="56" height="6" rx="3" fill="#3a3a44"/><rect x="30" y="83" width="40" height="2" rx="1" fill="#55555f"/>')
  });

  items.push({
    id: 'speaker', name: 'Smart Speaker', cat: 'tech', slot: 'shelf', size: 'md', price: 260, tier: 2,
    desc: 'Plays your study playlist a bit too loud.',
    svg: w('<ellipse cx="50" cy="94" rx="22" ry="2.5" fill="#000" opacity=".12"/>' +
      '<path d="M40 34 Q50 22 60 34" stroke="#c89b6d" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<rect x="30" y="32" width="40" height="61" rx="10" fill="#474752"/>' +
      '<rect x="34" y="40" width="32" height="42" rx="7" fill="#62626e"/>' +
      '<circle cx="50" cy="48" r="5" fill="#2a2a32"/><circle cx="50" cy="48" r="2" fill="#7a7a86"/>' +
      '<circle cx="50" cy="67" r="10" fill="#2a2a32"/><circle cx="50" cy="67" r="6" fill="#55555f"/><circle cx="50" cy="67" r="2" fill="#2a2a32"/>' +
      '<g fill="#9a9aa5"><circle cx="44" cy="36" r="1.4"/><circle cx="50" cy="36" r="1.4"/><circle cx="56" cy="36" r="1.4"/></g>' +
      '<rect x="36" y="86" width="28" height="3" rx="1.5" fill="#7df9ff" opacity=".4"/><rect x="38" y="86.5" width="24" height="2" rx="1" fill="#7df9ff"/>')
  });

  items.push({
    id: 'headphones-stand', name: 'Headphones', cat: 'tech', slot: 'shelf', size: 'md', price: 300, tier: 2,
    desc: 'Lilac cans, noise-cancelling your siblings.',
    svg: w('<ellipse cx="50" cy="94" rx="22" ry="2.5" fill="#000" opacity=".12"/>' +
      '<ellipse cx="50" cy="91" rx="18" ry="4" fill="#3a3a44"/><rect x="48" y="28" width="4" height="63" fill="#55555f"/><rect x="38" y="25" width="24" height="6" rx="3" fill="#55555f"/>' +
      '<path d="M30 46 C30 24 70 24 70 46" stroke="#a98fcf" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M34 46 C34 30 66 30 66 46" stroke="#c9b6e4" stroke-width="2.5" fill="none"/>' +
      '<rect x="22" y="42" width="16" height="22" rx="7" fill="#a98fcf"/><rect x="62" y="42" width="16" height="22" rx="7" fill="#a98fcf"/>' +
      '<rect x="25" y="45" width="10" height="16" rx="5" fill="#c9b6e4"/><rect x="65" y="45" width="10" height="16" rx="5" fill="#c9b6e4"/>' +
      '<circle cx="27" cy="48" r="1.5" fill="#fff" opacity=".7"/><circle cx="67" cy="48" r="1.5" fill="#fff" opacity=".7"/>')
  });

  items.push({
    id: 'turntable', name: 'Turntable', cat: 'tech', slot: 'floor', size: 'md', price: 680, tier: 3,
    desc: 'Vinyl crackle. Very vintage of you.',
    svg: w(sh(40) +
      '<rect x="14" y="56" width="72" height="30" rx="4" fill="#c89b6d"/><rect x="18" y="60" width="64" height="22" rx="2" fill="#a97a4f" opacity=".55"/>' +
      '<rect x="22" y="62" width="4" height="18" fill="#3a3a44"/><rect x="27" y="62" width="4" height="18" fill="#c9b6e4"/><rect x="32" y="62" width="4" height="18" fill="#d98c6a"/><rect x="37" y="62" width="4" height="18" fill="#3a3a44"/><rect x="42" y="62" width="4" height="18" fill="#9fb8a0"/>' +
      '<rect x="58" y="64" width="18" height="14" rx="2" fill="#f4efe6"/><circle cx="67" cy="71" r="4" fill="#ff7ad9"/><circle cx="67" cy="71" r="1.2" fill="#f4efe6"/>' +
      '<rect x="18" y="86" width="5" height="8" fill="#a97a4f"/><rect x="77" y="86" width="5" height="8" fill="#a97a4f"/>' +
      '<rect x="18" y="44" width="64" height="12" rx="3" fill="#f4efe6"/>' +
      '<ellipse cx="44" cy="46" rx="18" ry="5" fill="#2a2a32"/><ellipse cx="44" cy="46" rx="12" ry="3.2" fill="#3a3a44"/><ellipse cx="44" cy="46" rx="4" ry="1.1" fill="#d98c6a"/>' +
      '<path d="M72 42 L56 47" stroke="#55555f" stroke-width="2" stroke-linecap="round"/><circle cx="72" cy="42" r="3" fill="#55555f"/>' +
      '<circle cx="76" cy="52" r="2" fill="#3a3a44"/>')
  });

  /* ======================================================================
     PETS (4) — slot floor
     ====================================================================== */

  items.push({
    id: 'pet-cat', name: 'Sleepy Cat', cat: 'pet', slot: 'floor', size: 'md', price: 800, tier: 3,
    desc: 'Naps 20 hours a day. Goals.',
    svg: w(sh(40) +
      '<ellipse cx="50" cy="78" rx="36" ry="16" fill="#e8a96b"/>' +
      '<ellipse cx="54" cy="83" rx="22" ry="8" fill="#f3c99a"/>' +
      '<path d="M20 88 C6 90 4 76 16 72 C24 70 28 78 22 80" stroke="#e8a96b" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="22" cy="80" r="3.8" fill="#f4efe6"/>' +
      '<path d="M52 58 L54 42 L64 50 Z" fill="#e8a96b"/><path d="M80 58 L78 42 L68 50 Z" fill="#e8a96b"/>' +
      '<path d="M55 55 L56 47 L61 51 Z" fill="#f0b89d"/><path d="M77 55 L76 47 L71 51 Z" fill="#f0b89d"/>' +
      '<circle cx="66" cy="66" r="17" fill="#e8a96b"/>' +
      '<path d="M58 52 q8 -3 16 0 M60 48 q6 -2 12 0" stroke="#c98a4f" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M57 67 q3.5 3 7 0 M68 67 q3.5 3 7 0" stroke="#3a3a44" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M64 72 L68 72 L66 74.5 Z" fill="#d98c6a"/><path d="M66 74.5 q-2.5 2.5 -4 0 M66 74.5 q2.5 2.5 4 0" stroke="#3a3a44" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="56" cy="72" r="2.5" fill="#f0b89d" opacity=".7"/><circle cx="76" cy="72" r="2.5" fill="#f0b89d" opacity=".7"/>')
  });

  items.push({
    id: 'pet-dog', name: 'Puppy', cat: 'pet', slot: 'floor', size: 'md', price: 900, tier: 3,
    desc: 'Good boy. Knows zero math. Loves you anyway.',
    svg: w(sh(34) +
      '<path d="M70 86 C82 84 86 74 80 68" stroke="#e0bd90" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 92 C26 70 36 58 50 58 C64 58 74 70 70 92 Z" fill="#e0bd90"/>' +
      '<ellipse cx="50" cy="80" rx="11" ry="12" fill="#f4efe6"/>' +
      '<ellipse cx="38" cy="92" rx="7" ry="3.5" fill="#f4efe6"/><ellipse cx="62" cy="92" rx="7" ry="3.5" fill="#f4efe6"/>' +
      '<rect x="38" y="60" width="24" height="4.5" rx="2.2" fill="#d98c6a"/><circle cx="50" cy="66" r="2.2" fill="#ffe6a3"/>' +
      '<path d="M30 36 C22 40 20 58 28 60 C34 60 36 48 36 40 Z" fill="#c89b6d"/><path d="M70 36 C78 40 80 58 72 60 C66 60 64 48 64 40 Z" fill="#c89b6d"/>' +
      '<ellipse cx="50" cy="44" rx="22" ry="19" fill="#e0bd90"/>' +
      '<ellipse cx="50" cy="52" rx="11" ry="8" fill="#f4efe6"/>' +
      eye(41, 42, 4.5) + eye(59, 42, 4.5) +
      '<ellipse cx="50" cy="49" rx="3.5" ry="2.5" fill="#3a3a44"/>' +
      '<path d="M50 51.5 q-3 4 -6 1 M50 51.5 q3 4 6 1" stroke="#3a3a44" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<path d="M47.5 55 h5 v1.5 a2.5 2.5 0 0 1 -5 0 Z" fill="#ff9ad9"/>' +
      '<circle cx="34" cy="50" r="2.6" fill="#f0b89d" opacity=".7"/><circle cx="66" cy="50" r="2.6" fill="#f0b89d" opacity=".7"/>')
  });

  items.push({
    id: 'pet-bunny', name: 'Bunny', cat: 'pet', slot: 'floor', size: 'md', price: 450, tier: 2,
    desc: 'Ears up, snack radar on.',
    svg: w(sh(30) +
      '<ellipse cx="40" cy="30" rx="6" ry="18" fill="#f4efe6" transform="rotate(-10 40 30)"/><ellipse cx="60" cy="30" rx="6" ry="18" fill="#f4efe6" transform="rotate(10 60 30)"/>' +
      '<ellipse cx="40" cy="31" rx="3" ry="13" fill="#f0b89d" transform="rotate(-10 40 30)"/><ellipse cx="60" cy="31" rx="3" ry="13" fill="#f0b89d" transform="rotate(10 60 30)"/>' +
      '<ellipse cx="50" cy="78" rx="22" ry="16" fill="#f4efe6"/>' +
      '<circle cx="72" cy="82" r="5" fill="#fff"/>' +
      '<ellipse cx="38" cy="92" rx="8" ry="3" fill="#e8dfcf"/><ellipse cx="62" cy="92" rx="8" ry="3" fill="#e8dfcf"/>' +
      '<circle cx="50" cy="56" r="17" fill="#f4efe6"/>' +
      eye(43, 55, 4) + eye(57, 55, 4) +
      '<path d="M48 61 L52 61 L50 63.5 Z" fill="#f0b89d"/>' +
      '<path d="M50 63.5 V65.5 M50 65.5 q-2.5 2 -4 0 M50 65.5 q2.5 2 4 0" stroke="#3a3a44" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="39" cy="61" r="2.6" fill="#f0b89d" opacity=".7"/><circle cx="61" cy="61" r="2.6" fill="#f0b89d" opacity=".7"/>')
  });

  items.push({
    id: 'pet-hamster', name: 'Hamster Home', cat: 'pet', slot: 'floor', size: 'md', price: 400, tier: 2,
    desc: 'Tiny roommate, enormous cheeks.',
    svg: w(sh(42) +
      '<rect x="14" y="30" width="72" height="52" rx="10" fill="#dff3f6" opacity=".25"/>' +
      '<circle cx="70" cy="60" r="14" fill="#c9b6e4"/><circle cx="70" cy="60" r="10" fill="#e6dcf3"/><path d="M70 50 V70 M60 60 H80 M63 53 L77 67 M77 53 L63 67" stroke="#c9b6e4" stroke-width="1.2"/><circle cx="70" cy="60" r="2" fill="#a98fcf"/>' +
      '<rect x="14" y="76" width="72" height="5" fill="#f3e2b0"/>' +
      '<ellipse cx="38" cy="70" rx="14" ry="10" fill="#e8a96b"/><ellipse cx="38" cy="74" rx="9" ry="5" fill="#f4efe6"/>' +
      '<circle cx="37" cy="55" r="3.2" fill="#e8a96b"/><circle cx="50" cy="55" r="3.2" fill="#e8a96b"/><circle cx="37" cy="55" r="1.6" fill="#f0b89d"/><circle cx="50" cy="55" r="1.6" fill="#f0b89d"/>' +
      '<circle cx="44" cy="62" r="9" fill="#e8a96b"/>' +
      eye(41, 61, 2.3) + eye(48, 61, 2.3) +
      '<circle cx="44.5" cy="65" r="1.3" fill="#f0b89d"/>' +
      '<circle cx="38.5" cy="65" r="2.2" fill="#f0b89d" opacity=".7"/><circle cx="50.5" cy="65" r="2.2" fill="#f0b89d" opacity=".7"/>' +
      '<path d="M20 33 V80 M27 33 V80 M34 33 V80 M41 33 V80 M48 33 V80 M55 33 V80 M62 33 V80 M69 33 V80 M76 33 V80 M83 33 V80" stroke="#9a9aa5" stroke-width="1.1" opacity=".85"/>' +
      '<rect x="14" y="28" width="72" height="5" rx="2.5" fill="#9a9aa5"/>' +
      '<rect x="10" y="80" width="80" height="12" rx="4" fill="#d98c6a"/><rect x="10" y="80" width="80" height="3" rx="1.5" fill="#f0b89d" opacity=".6"/>')
  });

  /* ======================================================================
     TANKS (2) — slot floor. `water` = rect (viewBox units) where fish are drawn.
     tank-basic water rect:  x 10, y 30, w 80, h 44  (y 30..74; gravel starts at y 68)
     tank-round water rect:  x 22, y 28, w 56, h 40  (inscribed in the sphere; gravel starts at y 74)
     ====================================================================== */

  items.push({
    id: 'tank-basic', name: 'Glass Aquarium', cat: 'tank', slot: 'floor', size: 'lg', price: 400, tier: 2,
    desc: 'Add water, add fish, add calm.',
    water: { x: 10, y: 30, w: 80, h: 44 },
    svg: w(sh(47) +
      '<rect x="10" y="78" width="80" height="14" rx="3" fill="#3a3a44"/><rect x="14" y="81" width="72" height="8" rx="2" fill="#2a2a32"/>' +
      '<rect x="12" y="92" width="6" height="3" fill="#2a2a32"/><rect x="82" y="92" width="6" height="3" fill="#2a2a32"/>' +
      '<rect x="8" y="24" width="84" height="54" rx="3" fill="#dff3f6" opacity=".22"/>' +
      '<rect x="10" y="30" width="80" height="44" fill="#7fc4e8" opacity=".55"/>' +
      '<rect x="10" y="30" width="80" height="2.5" fill="#fff" opacity=".5"/>' +
      '<rect x="10" y="68" width="80" height="6" fill="#e0bd90"/>' +
      '<g fill="#c89b6d"><circle cx="20" cy="71" r="2.5"/><circle cx="50" cy="71.5" r="2"/><circle cx="80" cy="71" r="2.5"/></g><circle cx="62" cy="71.5" r="2" fill="#a97a4f"/>' +
      '<path d="M18 68 C14 60 20 54 16 46 M22 68 C24 58 18 54 24 44" stroke="#7e9c80" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M80 68 C86 60 78 52 84 44 M76 68 C74 60 78 56 74 50" stroke="#9fb8a0" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<g fill="#fff" opacity=".6"><circle cx="70" cy="52" r="1.4"/><circle cx="72" cy="44" r="1"/><circle cx="69" cy="37" r="1.2"/></g>' +
      '<path d="M14 36 V64" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>' +
      '<rect x="8" y="24" width="84" height="54" rx="3" fill="none" stroke="#3a3a44" stroke-width="2.5"/>' +
      '<rect x="6" y="21" width="88" height="7" rx="2.5" fill="#3a3a44"/><rect x="12" y="28" width="76" height="1.5" fill="#7df9ff" opacity=".85"/>')
  });

  items.push({
    id: 'tank-round', name: 'Orb Tank', cat: 'tank', slot: 'floor', size: 'lg', price: 750, tier: 3,
    desc: 'A whole tiny ocean in a bubble.',
    water: { x: 22, y: 28, w: 56, h: 40 },
    svg: w('<defs><clipPath id="tank-round-c"><circle cx="50" cy="48" r="34"/></clipPath></defs>' +
      sh(32) +
      '<path d="M30 92 L70 92 L62 82 L38 82 Z" fill="#c89b6d"/><rect x="26" y="90" width="48" height="4.5" rx="2" fill="#a97a4f"/>' +
      '<circle cx="50" cy="48" r="36" fill="#dff3f6" opacity=".25"/>' +
      '<g clip-path="url(#tank-round-c)">' +
        '<rect x="10" y="28" width="80" height="60" fill="#7fc4e8" opacity=".55"/>' +
        '<rect x="10" y="28" width="80" height="2.5" fill="#fff" opacity=".5"/>' +
        '<rect x="10" y="74" width="80" height="12" fill="#e0bd90"/>' +
        '<g fill="#c89b6d"><circle cx="36" cy="76" r="2.5"/><circle cx="58" cy="77" r="2"/></g><circle cx="48" cy="77" r="2" fill="#a97a4f"/>' +
        '<path d="M68 76 C74 66 66 60 72 50 M64 76 C62 66 68 62 64 56" stroke="#7e9c80" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '<g fill="#fff" opacity=".6"><circle cx="30" cy="56" r="1.3"/><circle cx="28" cy="48" r="1"/><circle cx="31" cy="41" r="1.1"/></g>' +
      '</g>' +
      '<circle cx="50" cy="48" r="36" fill="none" stroke="#f4efe6" stroke-width="2" opacity=".65"/>' +
      '<path d="M26 38 Q30 22 44 17" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>')
  });

  /* ======================================================================
     FISH (12) — slot tank, size sm, all facing RIGHT, inside ~x 0–100 / y 25–75
     ====================================================================== */

  items.push({
    id: 'fish-goldfish', name: 'Goldfish', cat: 'fish', slot: 'tank', size: 'sm', price: 80, tier: 1,
    desc: 'Classic. Remembers you for 3 seconds.',
    svg: w('<path d="M28 50 C16 36 10 32 4 28 C10 42 10 58 4 72 C10 68 16 64 28 50 Z" fill="#f29a3c"/>' +
      '<path d="M44 32 C50 22 62 22 68 34 Z" fill="#f29a3c"/><path d="M48 66 C50 75 58 76 62 68 Z" fill="#f29a3c"/>' +
      '<ellipse cx="54" cy="50" rx="30" ry="19" fill="#f6a93a"/>' +
      '<ellipse cx="56" cy="57" rx="22" ry="9" fill="#ffd27a" opacity=".75"/>' +
      '<path d="M38 42 q8 -5 16 0 M46 38 q6 -3 12 0" stroke="#ffd27a" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<ellipse cx="58" cy="56" rx="7" ry="3.5" fill="#f29a3c" transform="rotate(-20 58 56)"/>' +
      '<circle cx="72" cy="46" r="5" fill="#fff"/><circle cx="73.5" cy="46" r="3" fill="#2a2a32"/><circle cx="74.6" cy="45" r="1" fill="#fff"/>' +
      '<circle cx="83" cy="53" r="1.8" fill="#d9772a" opacity=".7"/>')
  });

  items.push({
    id: 'fish-clownfish', name: 'Clownfish', cat: 'fish', slot: 'tank', size: 'sm', price: 120, tier: 1,
    desc: 'Orange, striped, a little bit famous.',
    svg: w('<defs><clipPath id="fish-clownfish-c"><ellipse cx="50" cy="50" rx="34" ry="20"/></clipPath></defs>' +
      '<path d="M20 50 C12 38 8 36 4 34 C10 44 10 56 4 66 C8 64 12 62 20 50 Z" fill="#ff7a3d"/>' +
      '<path d="M4 34 C10 44 10 56 4 66" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 31 C46 21 60 21 64 31 Z" fill="#ff7a3d"/><path d="M46 69 C50 77 60 77 62 69 Z" fill="#ff7a3d"/>' +
      '<ellipse cx="50" cy="50" rx="34" ry="20" fill="#ff7a3d"/>' +
      '<g clip-path="url(#fish-clownfish-c)"><path d="M34 28 C28 42 28 58 34 72 L43 72 C37 58 37 42 43 28 Z" fill="#fff"/><path d="M58 28 C52 42 52 58 58 72 L67 72 C61 58 61 42 67 28 Z" fill="#fff"/><path d="M22 60 C40 66 60 66 78 60 L84 72 L16 72 Z" fill="#ff7a3d" opacity=".0"/></g>' +
      '<path d="M34 28 C28 42 28 58 34 72 M43 72 C37 58 37 42 43 28 M58 28 C52 42 52 58 58 72 M67 72 C61 58 61 42 67 28" stroke="#2a2a32" stroke-width="1" fill="none" opacity=".35" clip-path="url(#fish-clownfish-c)"/>' +
      '<ellipse cx="52" cy="57" rx="6" ry="3.5" fill="#f25f1f" transform="rotate(-25 52 57)"/>' +
      '<circle cx="74" cy="46" r="4.5" fill="#fff"/><circle cx="75.5" cy="46" r="2.8" fill="#2a2a32"/><circle cx="76.5" cy="45" r=".9" fill="#fff"/>')
  });

  items.push({
    id: 'fish-blue-tang', name: 'Blue Tang', cat: 'fish', slot: 'tank', size: 'sm', price: 160, tier: 1,
    desc: 'Just keeps swimming. And swimming.',
    svg: w('<defs><clipPath id="fish-blue-tang-c"><ellipse cx="50" cy="50" rx="34" ry="21"/></clipPath></defs>' +
      '<path d="M20 50 L4 36 L9 50 L4 64 Z" fill="#ffd93d"/>' +
      '<path d="M30 36 C40 22 66 22 76 36 Z" fill="#2f7ff0"/><path d="M34 64 C44 78 66 78 72 64 Z" fill="#2f7ff0"/>' +
      '<ellipse cx="50" cy="50" rx="34" ry="21" fill="#2f7ff0"/>' +
      '<path d="M28 42 C40 35 62 35 72 42 C64 50 46 56 36 62 C32 56 28 48 28 42 Z" fill="#1d1f3a" clip-path="url(#fish-blue-tang-c)"/>' +
      '<path d="M28 60 C40 66 62 66 76 56 L84 72 L16 72 Z" fill="#ffd93d" clip-path="url(#fish-blue-tang-c)"/>' +
      '<ellipse cx="54" cy="56" rx="6" ry="3" fill="#5a9cff" transform="rotate(-20 54 56)"/>' +
      '<circle cx="73" cy="45" r="4.5" fill="#fff"/><circle cx="74.5" cy="45" r="2.8" fill="#2a2a32"/><circle cx="75.5" cy="44" r=".9" fill="#fff"/>')
  });

  items.push({
    id: 'fish-neon-tetra', name: 'Neon Tetra', cat: 'fish', slot: 'tank', size: 'sm', price: 90, tier: 1,
    desc: 'Small fish, built-in LED stripe.',
    svg: w('<defs><filter id="fish-neon-tetra-b" x="-10%" y="-100%" width="120%" height="300%"><feGaussianBlur stdDeviation="2"/></filter></defs>' +
      '<path d="M18 50 L4 40 L8 50 L4 60 Z" fill="#c9d3dc" opacity=".9"/>' +
      '<path d="M46 39 C50 32 58 32 62 39 Z" fill="#c9d3dc"/><path d="M48 61 C52 68 58 68 62 61 Z" fill="#c9d3dc"/>' +
      '<ellipse cx="52" cy="50" rx="36" ry="12" fill="#c9d3dc"/>' +
      '<path d="M22 46 Q52 39 84 46 Q52 51 22 50 Z" fill="#7df9ff" filter="url(#fish-neon-tetra-b)" opacity=".9"/>' +
      '<path d="M22 46 Q52 39 84 46 Q52 51 22 50 Z" fill="#7df9ff"/>' +
      '<path d="M34 54 Q58 50 86 53 Q58 60 34 58 Z" fill="#ff4f6d"/>' +
      '<circle cx="78" cy="47" r="3.6" fill="#fff"/><circle cx="79" cy="47" r="2.3" fill="#2a2a32"/><circle cx="79.8" cy="46.2" r=".7" fill="#fff"/>')
  });

  items.push({
    id: 'fish-betta', name: 'Betta', cat: 'fish', slot: 'tank', size: 'sm', price: 320, tier: 2,
    desc: 'Fins like a ballgown. Attitude to match.',
    svg: w('<defs><linearGradient id="fish-betta-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b388ff"/><stop offset="1" stop-color="#ff7ad9"/></linearGradient></defs>' +
      '<path d="M32 50 C24 30 12 25 2 29 C9 39 7 47 2 50 C8 54 8 62 2 71 C12 75 26 70 32 50 Z" fill="url(#fish-betta-g)" opacity=".9"/>' +
      '<path d="M38 41 C40 26 56 21 72 29 C62 32 54 36 50 43 Z" fill="url(#fish-betta-g)" opacity=".85"/>' +
      '<path d="M36 58 C38 74 56 79 70 71 C60 68 54 64 50 58 Z" fill="url(#fish-betta-g)" opacity=".85"/>' +
      '<path d="M60 58 C62 68 68 73 71 66 Z" fill="#ff7ad9" opacity=".9"/>' +
      '<ellipse cx="54" cy="50" rx="24" ry="11" fill="#7a4fe0"/>' +
      '<ellipse cx="54" cy="47" rx="18" ry="5" fill="#9a74f5" opacity=".7"/>' +
      '<circle cx="72" cy="47" r="4" fill="#fff"/><circle cx="73.3" cy="47" r="2.5" fill="#2a2a32"/><circle cx="74.2" cy="46.2" r=".8" fill="#fff"/>')
  });

  items.push({
    id: 'fish-angelfish', name: 'Angelfish', cat: 'fish', slot: 'tank', size: 'sm', price: 280, tier: 2,
    desc: 'Elegant, striped, glides like a leaf.',
    svg: w('<defs><clipPath id="fish-angelfish-c"><path d="M32 50 C34 36 46 26 58 26 C72 28 80 42 80 50 C80 58 72 72 58 74 C46 74 34 64 32 50 Z"/></clipPath></defs>' +
      '<path d="M32 50 L16 38 L20 50 L16 62 Z" fill="#b8c4cc"/>' +
      '<path d="M50 29 C40 19 30 23 22 27 C34 31 42 37 54 35 Z" fill="#b8c4cc"/>' +
      '<path d="M50 71 C40 81 30 77 22 73 C34 69 42 63 54 65 Z" fill="#b8c4cc"/>' +
      '<path d="M32 50 C34 36 46 26 58 26 C72 28 80 42 80 50 C80 58 72 72 58 74 C46 74 34 64 32 50 Z" fill="#e3eaee"/>' +
      '<g clip-path="url(#fish-angelfish-c)"><path d="M44 24 L50 24 L50 76 L44 76 Z" fill="#2a2a32" opacity=".85"/><path d="M60 24 L65 24 L65 76 L60 76 Z" fill="#2a2a32" opacity=".85"/><path d="M58 26 C72 28 80 42 80 50 L58 50 Z" fill="#ffd93d" opacity=".35"/></g>' +
      '<path d="M56 62 C60 70 64 74 67 75" stroke="#b8c4cc" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="70" cy="44" r="3.8" fill="#fff"/><circle cx="71.2" cy="44" r="2.4" fill="#2a2a32"/><circle cx="72" cy="43.2" r=".8" fill="#fff"/>')
  });

  items.push({
    id: 'fish-guppy', name: 'Guppy', cat: 'fish', slot: 'tank', size: 'sm', price: 110, tier: 1,
    desc: 'Tiny body, huge party tail.',
    svg: w('<path d="M32 50 C24 34 14 30 4 32 C8 42 8 58 4 68 C14 70 24 66 32 50 Z" fill="#ff7ad9"/>' +
      '<circle cx="14" cy="44" r="2" fill="#b388ff"/><circle cx="12" cy="56" r="2.5" fill="#7df9ff"/><circle cx="20" cy="50" r="1.8" fill="#ffd93d"/><circle cx="22" cy="60" r="1.5" fill="#b388ff"/>' +
      '<path d="M44 41 C48 30 60 30 66 40 Z" fill="#ff7ad9"/><path d="M52 61 C54 69 62 69 64 61 Z" fill="#ff7ad9"/>' +
      '<ellipse cx="56" cy="51" rx="26" ry="11" fill="#3fc8c8"/>' +
      '<ellipse cx="58" cy="55" rx="18" ry="5" fill="#9ff0ea" opacity=".6"/>' +
      '<circle cx="74" cy="48" r="3.8" fill="#fff"/><circle cx="75.2" cy="48" r="2.4" fill="#2a2a32"/><circle cx="76" cy="47.2" r=".8" fill="#fff"/>')
  });

  items.push({
    id: 'fish-puffer', name: 'Pufferfish', cat: 'fish', slot: 'tank', size: 'sm', price: 350, tier: 2,
    desc: 'Round when nervous. Rounder when happy.',
    svg: w('<path d="M28 50 L15 42 L18 50 L15 58 Z" fill="#f2b84b"/>' +
      '<path d="M46 29 L50 22 L55 29 Z M44 74 L50 79 L55 72 Z" fill="#f2b84b"/>' +
      '<circle cx="50" cy="50" r="23" fill="#ffd27a"/>' +
      '<ellipse cx="50" cy="60" rx="18" ry="10" fill="#fff4d6" opacity=".85"/>' +
      '<g fill="#b86a49"><circle cx="40" cy="38" r="2.4"/><circle cx="52" cy="32" r="2"/><circle cx="61" cy="40" r="2.2"/><circle cx="34" cy="48" r="1.8"/><circle cx="46" cy="46" r="1.6"/></g>' +
      '<g fill="#b86a49"><path d="M36 30 l2.5 -5 l2.5 4 Z"/><path d="M60 30 l3 -4 l1.5 4.5 Z"/><path d="M28 42 l-4 -3 l4.5 -1 Z"/></g>' +
      '<ellipse cx="50" cy="56" rx="5.5" ry="3" fill="#f2b84b" transform="rotate(-20 50 56)"/>' +
      '<circle cx="62" cy="46" r="6" fill="#fff"/><circle cx="63.6" cy="46" r="3.6" fill="#2a2a32"/><circle cx="64.8" cy="44.6" r="1.2" fill="#fff"/>' +
      '<ellipse cx="72" cy="54" rx="2.5" ry="1.8" fill="#d98c6a"/>')
  });

  items.push({
    id: 'fish-seahorse', name: 'Seahorse', cat: 'fish', slot: 'tank', size: 'sm', price: 400, tier: 2,
    desc: 'Half horse, half question mark.',
    svg: w('<path d="M48 48 C40 46 38 56 46 58 Z" fill="#ffd27a" opacity=".95"/>' +
      '<path d="M62 36 C56 42 52 46 52 54 C52 62 60 66 56 72 C54 76 48 74 48 70" stroke="#ff9f6e" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M62 36 C56 42 52 46 52 54 C52 62 60 66 56 72" stroke="#ffd27a" stroke-width="2" fill="none" stroke-dasharray="1.2 4" stroke-linecap="round"/>' +
      '<path d="M60 26 L63 20 L66 26 Z M55 30 L56 24 L60 28 Z" fill="#ff9f6e"/>' +
      '<circle cx="64" cy="34" r="8.5" fill="#ff9f6e"/>' +
      '<path d="M71 35 H82" stroke="#ff9f6e" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="64" cy="37" rx="5" ry="3" fill="#ffd27a" opacity=".6"/>' +
      '<circle cx="66" cy="32" r="2.8" fill="#fff"/><circle cx="66.8" cy="32" r="1.8" fill="#2a2a32"/><circle cx="67.4" cy="31.4" r=".6" fill="#fff"/>' +
      '<g fill="#fff" opacity=".55"><circle cx="86" cy="30" r="1.2"/><circle cx="89" cy="26" r=".9"/></g>')
  });

  items.push({
    id: 'fish-axolotl', name: 'Axolotl', cat: 'fish', slot: 'tank', size: 'sm', price: 600, tier: 3,
    desc: 'Pink, smiley, permanently a baby.',
    svg: w('<path d="M24 50 C20 38 30 34 46 37 L46 41 C34 40 26 43 24 50 Z M24 50 C20 62 30 66 46 63 L46 59 C34 60 26 57 24 50 Z" fill="#ffd9e6"/>' +
      '<path d="M36 61 L33 68 M54 61 L51 68 M40 61 L40 68 M58 61 L58 68" stroke="#ffc2d6" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 50 C20 42 36 37 60 38 C78 38 86 44 86 50 C86 56 78 62 60 62 C36 63 20 58 20 50 Z" fill="#ffc2d6"/>' +
      '<ellipse cx="70" cy="50" rx="17" ry="12.5" fill="#ffc2d6"/>' +
      '<path d="M58 41 L50 31 M59 42 L48 36 M58 43 L46 42 M58 59 L50 69 M59 58 L48 64 M58 57 L46 58" stroke="#ff7ad9" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g fill="#ff7ad9"><circle cx="50" cy="31" r="2"/><circle cx="48" cy="36" r="2"/><circle cx="46" cy="42" r="2"/><circle cx="50" cy="69" r="2"/><circle cx="48" cy="64" r="2"/><circle cx="46" cy="58" r="2"/></g>' +
      '<circle cx="74" cy="46" r="2.6" fill="#2a2a32"/><circle cx="74.9" cy="45.2" r=".9" fill="#fff"/>' +
      '<circle cx="66" cy="53" r="2.6" fill="#ff7ad9" opacity=".5"/>' +
      '<path d="M70 54 Q76 58 82 53" stroke="#d96a9a" stroke-width="1.5" fill="none" stroke-linecap="round"/>')
  });

  items.push({
    id: 'fish-jellyfish', name: 'Jellyfish', cat: 'fish', slot: 'tank', size: 'sm', price: 520, tier: 3,
    desc: 'Glows softly. Does not do math.',
    svg: w('<defs><linearGradient id="fish-jellyfish-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6dcf3"/><stop offset="1" stop-color="#b388ff"/></linearGradient><filter id="fish-jellyfish-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>' +
      '<path d="M24 52 A26 24 0 0 1 76 52 Z" fill="#b388ff" opacity=".45" filter="url(#fish-jellyfish-b)"/>' +
      '<path d="M34 54 q-4 8 0 13 q4 5 -2 8 M42 55 q3 7 -1 12 q-3 5 2 8 M50 56 q-3 7 1 12 q3 4 -1 7 M58 55 q-3 7 1 12 q3 5 -2 8 M66 54 q4 8 0 13 q-4 5 2 8" stroke="#b388ff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M46 55 q2 9 -2 16 M54 55 q-2 9 2 16" stroke="#ff7ad9" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M24 52 A26 24 0 0 1 76 52 Z" fill="url(#fish-jellyfish-g)"/>' +
      '<path d="M24 52 Q37 48 50 52 Q63 56 76 52 Q63 58.5 50 56.5 Q37 54.5 24 52 Z" fill="#a98fcf" opacity=".85"/>' +
      '<path d="M34 41 Q40 32 50 31" stroke="#fff" stroke-width="2.5" fill="none" opacity=".75" stroke-linecap="round"/>' +
      '<circle cx="42" cy="44" r="1.3" fill="#fff" opacity=".7"/><circle cx="58" cy="42" r="1.3" fill="#fff" opacity=".7"/>')
  });

  items.push({
    id: 'fish-shark', name: 'Tiny Shark', cat: 'fish', slot: 'tank', size: 'sm', price: 550, tier: 3,
    desc: 'Baby shark. Yes, that song. Sorry.',
    svg: w('<path d="M22 50 C14 38 8 30 6 24 C14 34 18 44 22 48 Z M22 52 C14 62 8 68 8 74 C14 66 18 58 22 54 Z" fill="#6b7f99"/>' +
      '<path d="M46 33 C50 22 58 18 64 20 C60 26 60 30 62 33 Z" fill="#6b7f99"/>' +
      '<path d="M18 50 C24 36 44 30 66 32 C82 34 92 44 96 50 C92 56 82 66 66 68 C44 70 24 64 18 50 Z" fill="#7d93ad"/>' +
      '<path d="M24 56 C36 64 56 69 80 61 C88 58 93 54 96 50 C92 56 82 66 66 68 C44 70 28 64 24 56 Z" fill="#e8eef5"/>' +
      '<path d="M54 58 C50 66 44 70 40 70 C46 62 50 58 54 58 Z" fill="#6b7f99"/>' +
      '<path d="M70 42 q2 5 0 10 M74 42 q2 5 0 10" stroke="#6b7f99" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="80" cy="44" r="4.5" fill="#fff"/><circle cx="81.5" cy="44" r="2.8" fill="#2a2a32"/><circle cx="82.5" cy="43" r="1" fill="#fff"/>' +
      '<path d="M80 55 Q88 56.5 93 51" stroke="#3a3a44" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M83 55.6 l1.4 2.4 l1.4 -2.2 M87.5 55 l1.3 2.3 l1.3 -2.8" stroke="#fff" stroke-width="1.1" fill="none" stroke-linejoin="round"/>')
  });

  LOFT.items = items;

  /* ======================================================================
     THEMES — wall / floor paint. Renderer draws a soft vertical gradient wall → wallAccent.
     ====================================================================== */
  LOFT.themes = [
    { id: 'theme-cream', name: 'Cream Start', price: 0, tier: 1,
      wall: '#f4efe6', wallAccent: '#eae2d4', floor: '#c89b6d', floorAccent: '#a97a4f', trim: '#fffaf2',
      desc: 'Warm and simple. A blank page for your loft.' },
    { id: 'theme-sage', name: 'Sage Morning', price: 150, tier: 1,
      wall: '#cfdccd', wallAccent: '#b7c8b4', floor: '#c89b6d', floorAccent: '#a97a4f', trim: '#f4efe6',
      desc: 'Soft green like a quiet forest at 7am.' },
    { id: 'theme-lilac', name: 'Lilac Dusk', price: 180, tier: 1,
      wall: '#dcd0ee', wallAccent: '#c9b6e4', floor: '#e8dfcf', floorAccent: '#cfc3ad', trim: '#f8f4fc',
      desc: 'Purple-ish skies, pale wood, dreamy mood.' },
    { id: 'theme-midnight', name: 'Midnight', price: 320, tier: 2,
      wall: '#1f2540', wallAccent: '#2c3358', floor: '#a97a4f', floorAccent: '#7d5634', trim: '#3a3f5e',
      desc: 'Deep navy walls. LED lights look unreal here.' },
    { id: 'theme-terracotta', name: 'Terracotta', price: 200, tier: 1,
      wall: '#e7b89f', wallAccent: '#d98c6a', floor: '#f4efe6', floorAccent: '#e0d4bf', trim: '#fbeee4',
      desc: 'Sun-baked clay and cream. Very desert-cool.' },
    { id: 'theme-ocean', name: 'Ocean', price: 260, tier: 2,
      wall: '#bfe0ea', wallAccent: '#8fc3d4', floor: '#e8dfcf', floorAccent: '#c9bda4', trim: '#f0fafc',
      desc: 'Sea-glass blue. Pairs perfectly with a tank.' },
    { id: 'theme-blush', name: 'Blush', price: 180, tier: 1,
      wall: '#f6d6dc', wallAccent: '#eab8c3', floor: '#c89b6d', floorAccent: '#a97a4f', trim: '#fff5f7',
      desc: 'Pink, but make it soft and grown-up.' },
    { id: 'theme-galaxy', name: 'Galaxy', price: 820, tier: 3,
      wall: '#2a1b4e', wallAccent: '#6a4fb0', floor: '#2a2a32', floorAccent: '#1b1b22', trim: '#b388ff',
      desc: 'Deep purple gradient. Your room, but in space.' }
  ];

  /* convenience lookups */
  LOFT.itemById = {};
  for (var i = 0; i < items.length; i++) LOFT.itemById[items[i].id] = items[i];
  LOFT.themeById = {};
  for (var t = 0; t < LOFT.themes.length; t++) LOFT.themeById[LOFT.themes[t].id] = LOFT.themes[t];
})(typeof window !== 'undefined' ? window : this);
