// ABYSSHAUL — lightless-night fishing: game state and rules.
// Loop: aim → charge cast → read the bite → perfect-hook window → tension
// fight against a fish with a temperament (runner / jumper / diver) →
// creel-log market sale → shop / map / journal → day close. Five hunting
// grounds, 39 species, five legends, daily contracts, a daily market
// demand species at double price, and prices that move every morning.

import { ZONES, SPECIES, RARITY, BAITS, RODS, REELS, WEATHERS, CONTRACTS, FEATS } from './data.js';
import { sfx, setMuted } from './audio.js';

const DAY_START = 360;    // 06:00 in minutes
const DAY_END = 1140;     // 19:00 market close
const SAVE_KEY = 'sunhaul-lagoon-v1';

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Game {
  constructor() {
    this.now = 0;
    this.rng = Math.random;
    this.day = 1;
    this.minutes = DAY_START + 40;
    this.weather = WEATHERS[1];
    this.zone = 0;
    this.unlocked = [true, false, false, false, false];
    this.coins = 60;
    this.rod = 0; this.reel = 0; this.bait = 0;
    this.ownedRods = [true, false, false, false, false];
    this.ownedReels = [true, false, false, false, false];
    this.journal = {};
    this.feats = {};
    this.marketMult = 1;
    this.demand = 'Blue Marlin';
    this.muted = false;
    this.overlay = null;
    this.shopSel = 0; this.mapSel = 0;
    this.toast = null; this.featToast = null;
    this.keys = {};
    this.mouseX = 640;
    this.resetDay();
    this.phase = 'idle';
    this.aimX = 640;
    this.charge = 0;
    this.fish = null;
    this.tension = 0;
    this.reeling = false;
    this.biteLeft = 0;
    this.load();
  }

  resetDay() {
    this.caughtToday = 0;
    this.dayWorth = 0;
    this.streak = 0;
    this.log = [];
    this.bestToday = null;
    this.stamina = 10;
    this.contract = null;
  }

  clock() {
    const h = Math.floor(this.minutes / 60), m = Math.floor(this.minutes % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  dayFrac() { return Math.min(1, Math.max(0, (this.minutes - DAY_START) / (DAY_END - DAY_START))); }

  say(text, secs = 2.6) { this.toast = { text, until: this.now + secs }; }

  // ---------------------------------------------------------- persistence
  save() {
    if (this.staged) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        day: this.day, coins: this.coins, rod: this.rod, reel: this.reel, bait: this.bait,
        ownedRods: this.ownedRods, ownedReels: this.ownedReels,
        unlocked: this.unlocked, journal: this.journal, feats: this.feats, muted: this.muted,
      }));
    } catch { /* private mode: play on without saving */ }
  }
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      Object.assign(this, {
        day: s.day ?? 1, coins: s.coins ?? 60, rod: s.rod ?? 0, reel: s.reel ?? 0,
        bait: s.bait ?? 0, ownedRods: s.ownedRods ?? this.ownedRods,
        ownedReels: s.ownedReels ?? this.ownedReels, unlocked: s.unlocked ?? this.unlocked,
        journal: s.journal ?? {}, feats: s.feats ?? {}, muted: !!s.muted,
      });
      setMuted(this.muted);
    } catch { /* corrupted save: fresh start */ }
  }

  newDay() {
    this.day++;
    this.minutes = DAY_START + 15;
    this.weather = WEATHERS[Math.floor(this.rng() * WEATHERS.length)];
    this.marketMult = 0.85 + this.rng() * 0.5;
    this.demand = SPECIES[Math.floor(this.rng() * SPECIES.length)].name;
    this.resetDay();
    this.pickContract();
    this.phase = 'idle'; this.fish = null; this.overlay = null;
    this.say(`Day ${this.day} — ${this.weather.name}. Market ×${this.marketMult.toFixed(2)}`, 3.4);
    sfx.bell();
    this.save();
  }

  pickContract() {
    const pool = CONTRACTS.filter(ct => ct.zone < 0 || this.unlocked[ct.zone]);
    const ct = pool[Math.floor(this.rng() * pool.length)];
    this.contract = { ...ct, progress: 0, paid: false };
  }

  // ---------------------------------------------------------- species roll
  rollSpecies(depthBonus) {
    const bait = BAITS[this.bait];
    const rareBoost = Math.min(1.15, bait.rare * 0.55 + this.weather.rare * 0.5 + depthBonus * 0.45);
    const pool = SPECIES.filter(s => s.zone === this.zone);
    let total = 0;
    const weights = pool.map(sp => {
      let w = RARITY[sp.rarity].weight;
      if (sp.rarity >= 2) w *= 1 + rareBoost * (sp.rarity - 1) * 0.4;
      if (sp.rarity === 4) w *= 1 + rareBoost * 0.5;
      total += w;
      return w;
    });
    let roll = this.rng() * total;
    for (let i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[0];
  }

  rollKg(sp) {
    const [lo, hi] = sp.kg;
    // log-uniform: big specimens are rare, legends feel earned
    return lo * Math.pow(hi / lo, Math.pow(this.rng(), 1.35));
  }

  // ---------------------------------------------------------- actions
  startCharge() {
    if (this.overlay || this.phase !== 'idle') return;
    if (this.stamina <= 0) { this.say('Out of stamina — market close soon'); sfx.denied(); return; }
    const bait = BAITS[this.bait];
    if (this.coins < bait.cost) {
      this.say(`Not enough coins for ${bait.name} — switching to shrimp`);
      this.bait = 0;
      if (this.coins < BAITS[0].cost) { this.coins = BAITS[0].cost; }
    }
    this.phase = 'charge';
    this.charge = 0;
    this.chargeDir = 1;
  }

  releaseCast() {
    if (this.phase !== 'charge') return;
    const bait = BAITS[this.bait];
    this.coins -= bait.cost;
    this.stamina--;
    this.phase = 'cast';
    this.castT = 0;
    this.castFrom = { x: 430, y: 235 };
    this.castTo = { x: this.aimX, y: 392 };
    this.depthBonus = this.charge * 0.9;
    this.fish = { x: this.castFrom.x, y: this.castFrom.y };
    sfx.cast();
  }

  hook() {
    if (this.phase !== 'bite') return;
    const perfect = this.biteLeft > 0.62;
    const sp = this.rollSpecies(this.depthBonus || 0);
    const kg = this.rollKg(sp);
    const temper = ['runner', 'jumper', 'diver'][
      [...sp.name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3];
    const power = 0.55 + sp.rarity * 0.34 + Math.min(1.6, Math.log10(kg + 1) * 1.1);
    this.fish = {
      sp, kg, power,
      dist: 16 + this.charge * 26 + Math.min(18, kg * 0.35),
      stamina: perfect ? 76 : 100,
      temper, perfect,
      size: Math.min(252, 88 + Math.log10(kg + 1) * 92 + sp.rarity * 11),
      x: this.aimX, y: 430, angle: -0.4, flip: -1,
      burst: 0, burstIn: 2.2 + this.rng() * 2.4,
      leapT: 0, leapIn: 0.7,
      value: Math.max(1, Math.round(sp.price * Math.pow(kg, 0.78) * this.marketMult
        * (sp.name === this.demand ? 2 : 1) * (perfect ? 1.25 : 1))),
      newSpecies: !this.journal[sp.name],
    };
    this.phase = 'fight';
    this.tension = 34;
    this.snapTimer = 0;
    this.slackTimer = 0;
    sfx.hook();
    sfx.splash(sp.rarity >= 3);
    if (perfect) this.say('PERFECT HOOK! +25% value', 2.2);
    else if (sp.rarity >= 3) this.say(`${RARITY[sp.rarity].name.toUpperCase()} — ${sp.name}!`, 2.4);
  }

  landFish() {
    const F = this.fish;
    this.coins += F.value;
    this.caughtToday++;
    this.dayWorth += F.value;
    this.streak++;
    const entry = { sp: F.sp, kg: F.kg, value: F.value };
    this.log.unshift(entry);
    if (!this.bestToday || F.kg > this.bestToday.kg) this.bestToday = entry;
    const rec = this.journal[F.sp.name] || { count: 0, best: 0 };
    rec.count++; rec.best = Math.max(rec.best, F.kg);
    this.journal[F.sp.name] = rec;
    // contract progress
    if (this.contract && !this.contract.paid) {
      const ct = this.contract;
      const hit = ct.zone === -1 || ct.zone === F.sp.zone || (ct.zone === -2 && F.sp.rarity >= 2);
      if (hit) {
        ct.progress++;
        if (ct.progress >= ct.need) {
          ct.paid = true;
          this.coins += ct.pay;
          this.dayWorth += ct.pay;
          this.say(`Contract done — +${ct.pay} coins!`, 3);
          sfx.coin();
        }
      }
    }
    this.checkFeats(F);
    this.phase = 'caught';
    F.x = 352; F.y = 392; F.angle = -0.16; F.flip = 1;
    F.size = Math.min(138, F.size);
    sfx.caught(F.sp.rarity);
    this.save();
  }

  loseFish(reason) {
    this.streak = 0;
    this.phase = 'idle';
    this.fish = null;
    this.tension = 0;
    if (reason === 'snap') { this.say('SNAP! The line gave out…'); sfx.snap(); }
    else { this.say('It shook the hook and vanished.'); sfx.escape(); }
  }

  checkFeats(F) {
    const earn = (id) => {
      if (this.feats[id]) return;
      this.feats[id] = true;
      const feat = FEATS.find(f => f.id === id);
      this.featToast = { name: feat.name, until: this.now + 4 };
      sfx.bell();
    };
    earn('first');
    if (this.caughtToday >= 10) earn('ten');
    if (F.sp.rarity >= 2) earn('rare');
    if (F.sp.rarity >= 3) earn('epic');
    if (F.sp.rarity >= 4) earn('legend');
    if (F.kg > 50) earn('heavy');
    if (this.streak >= 5) earn('streak');
    if (this.dayWorth >= 1000) earn('rich');
    if (this.unlocked.every(Boolean)) earn('zones');
    if (Object.keys(this.journal).length >= 20) earn('journal');
  }

  // ---------------------------------------------------------- shop / map
  shopItems() {
    const items = [];
    RODS.forEach((r, i) => items.push({
      tag: 'ROD', name: r.name,
      note: `power ×${r.power} · line ×${r.line}`,
      state: i === this.rod ? 'EQUIPPED' : this.ownedRods[i] ? 'OWNED' : `${r.cost}c`,
      act: () => this.buyGear('rod', i),
    }));
    REELS.forEach((r, i) => items.push({
      tag: 'REEL', name: r.name,
      note: `speed ×${r.speed} · drag ×${r.drag}`,
      state: i === this.reel ? 'EQUIPPED' : this.ownedReels[i] ? 'OWNED' : `${r.cost}c`,
      act: () => this.buyGear('reel', i),
    }));
    const bait = BAITS[this.bait];
    items.push({
      tag: 'BAIT', name: bait.name,
      note: 'ENTER cycles bait',
      state: `${bait.cost}c/cast`,
      act: () => { this.bait = (this.bait + 1) % BAITS.length; sfx.coin(); this.save(); },
    });
    items.push({
      tag: 'REST', name: 'Market Snack + Nap',
      note: 'Restore 4 stamina, costs 1 hour',
      state: '40c',
      act: () => {
        if (this.coins < 40 || this.stamina >= 10) { sfx.denied(); return; }
        this.coins -= 40;
        this.stamina = Math.min(10, this.stamina + 4);
        this.minutes += 60;
        sfx.buy(); this.say('Fed and rested. Back to it!');
      },
    });
    return items;
  }

  buyGear(kind, i) {
    const table = kind === 'rod' ? RODS : REELS;
    const owned = kind === 'rod' ? this.ownedRods : this.ownedReels;
    if (!owned[i]) {
      if (this.coins < table[i].cost) { sfx.denied(); this.say('Not enough coins yet'); return; }
      this.coins -= table[i].cost;
      owned[i] = true;
      sfx.buy();
      this.say(`${table[i].name} — yours!`);
    } else sfx.coin();
    if (kind === 'rod') this.rod = i; else this.reel = i;
    this.save();
  }

  mapAct() {
    const i = this.mapSel;
    if (!this.unlocked[i]) {
      if (this.coins < ZONES[i].unlock) { sfx.denied(); this.say(`Need ${ZONES[i].unlock} coins to unlock ${ZONES[i].name}`); return; }
      this.coins -= ZONES[i].unlock;
      this.unlocked[i] = true;
      sfx.buy();
      this.say(`${ZONES[i].name} unlocked!`);
      if (this.unlocked.every(Boolean) && !this.feats.zones) {
        this.feats.zones = true;
        this.featToast = { name: 'All Waters', until: this.now + 4 };
      }
    }
    this.zone = i;
    this.overlay = null;
    this.phase = 'idle'; this.fish = null;
    sfx.splash();
    this.save();
  }

  // ---------------------------------------------------------- input
  press() {
    if (this.overlay === 'dayend') { this.newDay(); return; }
    if (this.overlay) return;
    if (this.phase === 'idle') this.startCharge();
    else if (this.phase === 'bite') this.hook();
    else if (this.phase === 'caught') { this.phase = 'idle'; this.fish = null; this.maybeDayEnd(); }
    else if (this.phase === 'fight') this.reeling = true;
  }
  release() {
    if (this.phase === 'charge') this.releaseCast();
    this.reeling = false;
  }
  key(code) {
    if (code === 'KeyN') {
      this.muted = !this.muted; setMuted(this.muted);
      this.say(this.muted ? 'Sound off' : 'Sound on', 1.4); this.save(); return;
    }
    if (this.overlay === 'dayend') {
      if (code === 'Enter' || code === 'Space') this.newDay();
      return;
    }
    if (this.overlay) {
      if (code === 'Escape' || code === 'KeyH' && this.overlay === 'help') this.overlay = null;
      else if (this.overlay === 'shop') {
        const n = this.shopItems().length;
        if (code === 'ArrowUp' || code === 'KeyW') this.shopSel = (this.shopSel + n - 1) % n;
        if (code === 'ArrowDown' || code === 'KeyS') this.shopSel = (this.shopSel + 1) % n;
        if (code === 'Enter') this.shopItems()[this.shopSel].act();
      } else if (this.overlay === 'map') {
        if (code === 'ArrowUp' || code === 'KeyW') this.mapSel = (this.mapSel + ZONES.length - 1) % ZONES.length;
        if (code === 'ArrowDown' || code === 'KeyS') this.mapSel = (this.mapSel + 1) % ZONES.length;
        if (code === 'Enter') this.mapAct();
      }
      return;
    }
    if (this.phase !== 'idle' && this.phase !== 'caught') {
      if (code === 'Space') this.press();
      return;
    }
    if (code === 'KeyS') { this.overlay = 'shop'; this.shopSel = 0; }
    else if (code === 'KeyM') { this.overlay = 'map'; this.mapSel = this.zone; }
    else if (code === 'KeyJ') this.overlay = 'journal';
    else if (code === 'KeyH') this.overlay = 'help';
    else if (code === 'KeyB') {
      this.bait = (this.bait + 1) % BAITS.length;
      this.say(`Bait: ${BAITS[this.bait].name} (${BAITS[this.bait].cost}c/cast)`, 1.8);
      sfx.coin(); this.save();
    }
    else if (code === 'Space') this.press();
  }

  maybeDayEnd() {
    if ((this.minutes >= DAY_END || this.stamina <= 0) && this.phase === 'idle' && !this.overlay) {
      this.overlay = 'dayend';
      sfx.bell();
    }
  }

  // ---------------------------------------------------------- update
  update(dt) {
    this.now += dt;
    if (this.staged) return;               // screenshot staging: frozen tableau
    if (!this.overlay) {
      this.minutes += dt * 1.7;            // a day runs about seven minutes
      if (this.minutes >= DAY_END && this.phase === 'idle') this.maybeDayEnd();
    }

    if (this.phase === 'idle' && !this.overlay) {
      const speed = 340 * dt;
      if (this.keys.ArrowLeft || this.keys.KeyA) this.aimX -= speed;
      if (this.keys.ArrowRight || this.keys.KeyD) this.aimX += speed;
      if (this.mouseAim) this.aimX += (this.mouseX - this.aimX) * Math.min(1, dt * 9);
      this.aimX = Math.max(420, Math.min(920, this.aimX));
    }

    if (this.phase === 'charge') {
      this.charge += this.chargeDir * dt / 1.05;
      if (this.charge >= 1) { this.charge = 1; this.chargeDir = -1; }
      if (this.charge <= 0) { this.charge = 0; this.chargeDir = 1; }
    }

    if (this.phase === 'cast') {
      this.castT += dt / 0.72;
      const p = Math.min(1, this.castT);
      this.fish.x = this.castFrom.x + (this.castTo.x - this.castFrom.x) * p;
      this.fish.y = this.castFrom.y + (this.castTo.y - this.castFrom.y) * p
        - Math.sin(p * Math.PI) * (70 + this.charge * 110);
      if (p >= 1) {
        this.phase = 'wait';
        const bait = BAITS[this.bait];
        this.biteIn = (1.1 + this.rng() * 2.7) / (bait.bite * this.weather.bite);
        this.fish = {
          x: this.castTo.x, y: 392,
          shadowSp: this.rollSpecies(this.depthBonus || 0),
        };
        sfx.splash();
      }
    }

    if (this.phase === 'wait') {
      this.biteIn -= dt;
      if (this.biteIn <= 0) {
        this.phase = 'bite';
        this.biteLeft = 1;
        sfx.bite();
      }
    }
    if (this.phase === 'bite') {
      this.biteLeft -= dt / 0.9;
      if (this.biteLeft <= 0) {
        this.phase = 'idle'; this.fish = null; this.streak = 0;
        this.say('Too slow — it spat the bait.');
        sfx.escape();
        this.maybeDayEnd();
      }
    }

    if (this.phase === 'fight' && this.fish) this.updateFight(dt);
  }

  updateFight(dt) {
    const F = this.fish;
    const rod = RODS[this.rod], reel = REELS[this.reel];
    const tired = 1 - (100 - F.stamina) / 160;      // 1 fresh → 0.375 spent

    // burst / run cycle, telegraphed by the splash and label
    F.burstIn -= dt;
    if (F.burstIn <= 0 && F.burst <= 0) {
      F.burst = (1.05 + this.rng() * 0.7) * (F.temper === 'runner' ? 1.45 : 1);
      F.burstIn = (2.6 + this.rng() * 2.8) * (F.temper === 'runner' ? 0.62 : 1);
      F.leapT = 0.0001;
      sfx.splash(F.sp.rarity >= 2);
    }
    if (F.burst > 0) F.burst -= dt;
    const bursting = F.burst > 0;

    if (this.reeling) {
      const gain = reel.speed * rod.power * (2.05 - this.tension / 78);
      F.dist -= Math.max(0.25, gain) * dt * 2.1;
      this.tension += (13 + F.power * 10 * tired + Math.max(0, F.sp.rarity - 2) * 5 * tired - reel.drag * 4.2) * dt
        + (bursting ? 27 * dt : 0);
      if (Math.random() < dt * 9) sfx.reel();
      if (this.tension > 84 && Math.random() < dt * 2.4) sfx.strain();
    } else {
      this.tension -= 24 * dt;
      F.dist += (bursting ? 3.4 : 0.55) * F.power * tired * dt * (F.temper === 'diver' ? 1.5 : 1);
    }
    if (bursting && !this.reeling) F.dist += 1.6 * dt;

    // sweet-spot pressure tires the fish; slack lets it recover
    if (this.tension > 42 && this.tension < 88) F.stamina -= dt * (7 + rod.power * 3);
    else if (this.tension <= 20) F.stamina = Math.min(100, F.stamina + dt * 3.2);
    F.stamina = Math.max(0, F.stamina);
    if (F.stamina <= 0) F.dist -= dt * 2.6;          // spent fish slides in

    this.tension = Math.max(0, Math.min(112, this.tension));
    if (this.tension >= 97) {
      this.snapTimer += dt;
      if (this.snapTimer > 0.3 / rod.line) { this.loseFish('snap'); return; }
    } else this.snapTimer = Math.max(0, this.snapTimer - dt * 2);

    if (F.dist > 78) { this.loseFish('escape'); return; }
    if (F.dist <= 1.6) { this.landFish(); return; }

    // position: distance → screen, periodic leaps break the surface
    F.leapIn -= dt;
    if (F.leapIn <= 0 && F.leapT === 0) { F.leapT = 0.0001; }
    let leapY = 0, angle = -0.12;
    if (F.leapT > 0) {
      F.leapT += dt / 0.95;
      const p = Math.min(1, F.leapT);
      leapY = Math.sin(p * Math.PI) * (120 + F.size * 0.42);
      angle = -0.85 + p * 1.55;
      if (p >= 1) {
        F.leapT = 0;
        F.leapIn = (2.4 + this.rng() * 2.6) * (F.temper === 'jumper' ? 0.45 : 1);
        sfx.splash(F.sp.rarity >= 2);
      }
    }
    F.x = Math.max(392, Math.min(905, 330 + F.dist * 10.5));
    F.y = 468 - leapY + Math.sin(this.now * 3.1) * 7;
    F.angle = angle;
    F.flip = bursting ? 1 : -1;
  }
}

// ---------------------------------------------------------- screenshot staging
// ?shot=1..4 freezes a composed tableau (real game state, real renders) so
// the dossier screenshots show the fight, the shop, the journal and a legend.
export function stageShot(G, n) {
  G.staged = true;
  G.rng = mulberry(20261213 + n);
  G.day = 3;
  G.minutes = 11 * 60 + 42;
  G.weather = WEATHERS[1];
  G.coins = 2315;
  G.rod = 2; G.reel = 2; G.bait = 2;
  G.ownedRods = [true, true, true, false, false];
  G.ownedReels = [true, true, true, false, false];
  G.unlocked = [true, true, true, true, false];
  G.stamina = 6;
  G.streak = 4;
  const byName = (name) => SPECIES.find(s => s.name === name);
  const logData = [
    ['Mahi Sunrunner', 11.8, 329], ['Yellowfin Tuna', 16.4, 296],
    ['Wahoo Bolt', 9.2, 259], ['Drop Mackerel', 1.9, 33],
    ['Rainbow Runner', 2.7, 52], ['Palm Trevally', 4.1, 78],
    ['Golden Pomfret', 2.9, 78],
  ];
  G.log = logData.map(([name, kg, value]) => ({ sp: byName(name), kg, value }));
  G.caughtToday = 17;
  G.dayWorth = 1125;
  G.bestToday = G.log[1];
  G.contract = { text: 'Drop fleet order: 3 big fish', zone: 3, need: 3, pay: 420, progress: 2, paid: false };
  G.journal = {};
  SPECIES.forEach((sp, i) => {
    if (i % 5 !== 4) G.journal[sp.name] = { count: 1 + (i % 6), best: sp.kg[0] + (sp.kg[1] - sp.kg[0]) * 0.55 };
  });
  G.now = 12.4;
  G.demand = 'Mahi Sunrunner';
  G.minutes = 18 * 60 + 12;

  if (n === 1) {
    G.zone = 3;
    G.phase = 'fight';
    G.tension = 68;
    G.reeling = true;
    const sp = byName('Blue Marlin');
    G.fish = {
      sp, kg: 86.4, power: 2.2, dist: 29, stamina: 57, size: 264,
      x: 652, y: 330, angle: -0.52, flip: -1, burst: 0, value: 7603, temper: 'jumper', perfect: true,
      newSpecies: false,
    };
  } else if (n === 2) {
    G.zone = 4;
    G.unlocked = [true, true, true, true, true];
    G.phase = 'fight';
    G.tension = 81;
    G.reeling = false;
    const sp = byName('Heart of the Cone');
    G.fish = {
      sp, kg: 214.8, power: 3.4, dist: 34, stamina: 41, size: 274,
      x: 640, y: 330, angle: -0.58, flip: -1, burst: 0.8, value: 14210,
      temper: 'runner', perfect: false, newSpecies: false,
    };
    G.contract = { text: 'Vent delicacy: 2 vent fish', zone: 4, need: 2, pay: 650, progress: 1, paid: false };
  } else if (n === 4) {
    G.zone = 3;
    G.phase = 'idle';
    G.overlay = 'shop';
    G.shopSel = 8;
    G.fish = null;
  } else {
    G.zone = 3;
    G.weather = WEATHERS[3];
    G.phase = 'caught';
    const sp = byName('Sword of Noon');
    G.fish = {
      sp, kg: 142.6, power: 3, dist: 0, stamina: 0, size: 138,
      x: 330, y: 408, angle: -0.16, flip: 1, burst: 0,
      value: 7648, newSpecies: true,
    };
    G.log.unshift({ sp, kg: 142.6, value: 7648 });
    G.caughtToday = 18;
    G.dayWorth = 8773;
    G.bestToday = G.log[0];
    G.coins = 9963;
    G.featToast = { name: 'Legend Hauler', until: G.now + 99 };
  }
  return G;
}
