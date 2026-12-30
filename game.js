/* ==========================================================================
   PULSE WARRIOR — 2D HTML5 Cyber-Arena Engine
   Organized into modular sections:
     1. Configuration & Data Definitions
     2. Math & Formatting Utilities
     3. Procedural Web Audio Engine
     4. Input Manager
     5. Particle, Shockwave & Reactive Grid Effects
     6. Entity Factories
     7. Arena Canvas Renderer
     8. Core Game Controller & State Machine
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CONFIGURATION & DATA DEFINITIONS
     ------------------------------------------------------------------------ */
  const CONFIG = {
    ARENA_W: 1280,
    ARENA_H: 720,
    ARENA_WALL: 22,
    ARENA_PAD: 44,
    MAX_DPR: 2,
    MAX_DT: 0.05,
    BEST_SCORE_KEY: 'pulse_warrior_best_v1',

    // Symmetric single-screen elevated platforms & tactical cover barriers
    ARENA_OBSTACLES: [
      { id: 'plat-tl', x: 300, y: 126, w: 152, h: 36, accent: 'blue', kind: 'platform', label: 'P-01' },
      { id: 'plat-tr', x: 828, y: 126, w: 152, h: 36, accent: 'purple', kind: 'platform', label: 'P-02' },
      { id: 'plat-bl', x: 300, y: 558, w: 152, h: 36, accent: 'purple', kind: 'platform', label: 'P-03' },
      { id: 'plat-br', x: 828, y: 558, w: 152, h: 36, accent: 'blue', kind: 'platform', label: 'P-04' },
      { id: 'bar-l', x: 138, y: 294, w: 34, h: 132, accent: 'blue', kind: 'barrier', label: 'B-L' },
      { id: 'bar-r', x: 1108, y: 294, w: 34, h: 132, accent: 'purple', kind: 'barrier', label: 'B-R' },
    ],

    COLORS: {
      bgInner: '#09112b',
      bgMid: '#07081c',
      bgOuter: '#030510',
      gridLine: 'rgba(0, 217, 255, 0.06)',
      gridMajor: 'rgba(168, 85, 247, 0.12)',
      cyan: '#00d9ff',
      cyanBright: '#e0faff',
      cyanDeep: '#0891b2',
      purple: '#a855f7',
      indigo: '#818cf8',
      amber: '#fbbf24',
      emerald: '#34d399',
      crimson: '#fb7185',
      danger: '#f43f5e',
      magenta: '#e879f9',
      orange: '#f97316',
      slate: '#64748b',
    },

    PLAYER: {
      radius: 17,
      speed: 375,
      accel: 19,
      turnAccel: 28,
      friction: 13.5,
      maxHp: 100,
      maxShield: 60,
      maxEnergy: 100,
      startEnergy: 50,
      energyRegen: 0, // Energy charges strictly by staying near dangerous enemies
      chargeRadius: 195,
      chargeRatePerEnemy: 22,
      chargeRateMax: 52,
      pulseEnergyCost: 24,
      dashEnergyCost: 18,
      fireCooldown: 0.145,
      bulletSpeed: 900,
      bulletDamage: 22,
      bulletRadius: 5,
      pulseCooldown: 3.1,
      pulseRadius: 195,
      pulseDamage: 46,
      pulseKnockback: 560,
      dashCooldown: 1.75,
      dashDuration: 0.17,
      dashSpeed: 960,
      novaChargeNeeded: 100,
      pickupRadius: 105,
      invulnAfterHit: 0.72,
    },

    COMBO: {
      window: 3.4,
      maxMultiplier: 8,
    },

    ENEMIES: {
      stalker: {
        name: 'Stalker',
        radius: 14,
        hp: 42,
        speed: 185,
        damage: 14,
        score: 100,
        color: '#fb7185',
        core: '#ffe4e6',
        knockResist: 0,
        novaCharge: 7,
        detectRange: 520,
      },
      striker: {
        name: 'Striker',
        radius: 16,
        hp: 60,
        speed: 122,
        damage: 12,
        score: 175,
        color: '#e879f9',
        core: '#fae8ff',
        knockResist: 0.15,
        novaCharge: 10,
        detectRange: 580,
        preferredRange: 300,
        fireInterval: 2.3,
        telegraphTime: 0.62,
        projectileSpeed: 400,
      },
      charger: {
        name: 'Charger',
        radius: 18,
        hp: 95,
        speed: 115,
        chargeSpeed: 540,
        damage: 22,
        score: 245,
        color: '#facc15',
        core: '#fef9c3',
        knockResist: 0.38,
        novaCharge: 13,
        detectRange: 500,
        chargeCooldown: 2.8,
        telegraphTime: 0.68,
        chargeDuration: 0.42,
        recoverDuration: 0.55,
      },
      splitter: {
        name: 'Splitter',
        radius: 20,
        hp: 80,
        speed: 112,
        damage: 18,
        score: 210,
        color: '#c084fc',
        core: '#f3e8ff',
        knockResist: 0.25,
        novaCharge: 11,
        detectRange: 490,
      },
      shardling: {
        name: 'Shardling',
        radius: 10,
        hp: 24,
        speed: 255,
        damage: 9,
        score: 65,
        color: '#d946ef',
        core: '#fdf4ff',
        knockResist: 0,
        novaCharge: 4,
        detectRange: 720,
      },
      bulwark: {
        name: 'Bulwark',
        radius: 26,
        hp: 190,
        speed: 88,
        damage: 25,
        score: 340,
        color: '#f97316',
        core: '#ffedd5',
        knockResist: 0.65,
        novaCharge: 16,
        detectRange: 470,
      },
      boss: {
        name: 'APEX SENTINEL',
        radius: 46,
        hp: 1020,
        speed: 90,
        damage: 26,
        score: 2000,
        color: '#f43f5e',
        core: '#fff1f2',
        knockResist: 0.92,
        novaCharge: 40,
        detectRange: 1600,
      },
    },

    UPGRADES: [
      {
        id: 'twin_barrel',
        tag: 'WEAPON',
        accent: 'cyan',
        name: 'SPLIT EMITTER',
        desc: 'Fires an additional angled pulse bolt with each volley.',
        effect: '+1 PROJECTILE',
        maxStacks: 3,
        apply(p) {
          p.multishot = Math.min(4, p.multishot + 1);
          p.damage = Math.round(p.damage * 0.94);
        },
      },
      {
        id: 'hyper_cap',
        tag: 'WEAPON',
        accent: 'cyan',
        name: 'HYPER CAPACITORS',
        desc: 'Overclocks bolt cycling rate and muzzle velocity.',
        effect: '+22% FIRE RATE',
        maxStacks: 5,
        apply(p) {
          p.fireCooldown *= 0.82;
          p.bulletSpeed += 85;
        },
      },
      {
        id: 'thermal_rounds',
        tag: 'WEAPON',
        accent: 'amber',
        name: 'PLASMA CORES',
        desc: 'Superheats pulse bolts for heavier single-target impact.',
        effect: '+30% DAMAGE',
        maxStacks: 6,
        apply(p) {
          p.damage = Math.round(p.damage * 1.3);
          p.bulletRadius = Math.min(9, p.bulletRadius + 0.6);
        },
      },
      {
        id: 'resonant_pulse',
        tag: 'PULSE',
        accent: 'cyan',
        name: 'RESONANT WAVE',
        desc: 'Expands Pulse Wave radius, force, and recharge efficiency.',
        effect: '+28% RADIUS / -15% CD',
        maxStacks: 5,
        apply(p) {
          p.pulseRadius += 52;
          p.pulseDamage += 20;
          p.pulseCooldown = Math.max(1.2, p.pulseCooldown * 0.85);
        },
      },
      {
        id: 'arc_chain',
        tag: 'PULSE',
        accent: 'indigo',
        name: 'ARC CONDUCTOR',
        desc: 'Pulse bolts arc lightning to nearby hostile units on hit.',
        effect: '+1 CHAIN TARGET',
        maxStacks: 4,
        apply(p) {
          p.chainTargets += 1;
        },
      },
      {
        id: 'phase_thrusters',
        tag: 'MOBILITY',
        accent: 'indigo',
        name: 'PHASE THRUSTERS',
        desc: 'Increases movement speed and cuts Phase Dash recharge time.',
        effect: '+12% SPD / -22% DASH CD',
        maxStacks: 4,
        apply(p) {
          p.speed += 42;
          p.dashCooldown = Math.max(0.75, p.dashCooldown * 0.78);
        },
      },
      {
        id: 'aegis_matrix',
        tag: 'DEFENSE',
        accent: 'emerald',
        name: 'AEGIS MATRIX',
        desc: 'Boosts rechargeable energy shielding and refills current shield.',
        effect: '+25 MAX SHIELD',
        maxStacks: 4,
        apply(p) {
          p.maxShield += 25;
          p.shield = p.maxShield;
          p.shieldRegenDelay = Math.max(2.6, p.shieldRegenDelay * 0.88);
        },
      },
      {
        id: 'nano_hull',
        tag: 'DEFENSE',
        accent: 'emerald',
        name: 'NANO REPAIR HULL',
        desc: 'Reinforces chassis plating and immediately restores integrity.',
        effect: '+25 MAX HP & REPAIR 40',
        maxStacks: 5,
        apply(p) {
          p.maxHp += 25;
          p.hp = Math.min(p.maxHp, p.hp + 40);
        },
      },
      {
        id: 'nova_reactor',
        tag: 'CORE',
        accent: 'amber',
        name: 'REACTOR SURGE',
        desc: 'Accelerates EMP Nova charging and expands shard attraction.',
        effect: '+35% CHARGE / +55 MAGNET',
        maxStacks: 4,
        apply(p) {
          p.novaChargeMult += 0.35;
          p.pickupRadius += 55;
        },
      },
      {
        id: 'pierce_lens',
        tag: 'WEAPON',
        accent: 'indigo',
        name: 'RAIL FOCUSER',
        desc: 'Pulse bolts pierce through an extra hostile before dissipating.',
        effect: '+1 PIERCE',
        maxStacks: 3,
        apply(p) {
          p.pierce += 1;
        },
      },
    ],
  };

  /* ------------------------------------------------------------------------
     2. MATH & FORMATTING UTILITIES
     ------------------------------------------------------------------------ */
  const Utils = {
    clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    },
    lerp(a, b, t) {
      return a + (b - a) * t;
    },
    lerpAngle(a, b, t) {
      let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      return a + diff * t;
    },
    rand(min, max) {
      return min + Math.random() * (max - min);
    },
    randInt(min, max) {
      return Math.floor(min + Math.random() * (max - min + 1));
    },
    distSq(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      return dx * dx + dy * dy;
    },
    dist(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    },
    angle(x1, y1, x2, y2) {
      return Math.atan2(y2 - y1, x2 - x1);
    },
    padNumber(num, digits) {
      return String(Math.floor(Math.max(0, num))).padStart(digits, '0');
    },
    roman(n) {
      const map = [
        [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
      ];
      let out = '';
      let rem = Math.max(1, n);
      for (const [val, sym] of map) {
        while (rem >= val) {
          out += sym;
          rem -= val;
        }
      }
      return out;
    },
    circleHitsRect(cx, cy, r, rect) {
      const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
      const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
      const dx = cx - nx;
      const dy = cy - ny;
      return dx * dx + dy * dy <= r * r;
    },
    resolveCircleRect(entity, rect, extraPad = 0) {
      const rx = rect.x - extraPad;
      const ry = rect.y - extraPad;
      const rw = rect.w + extraPad * 2;
      const rh = rect.h + extraPad * 2;
      const r = entity.radius;

      const nx = Math.max(rx, Math.min(entity.x, rx + rw));
      const ny = Math.max(ry, Math.min(entity.y, ry + rh));
      const dx = entity.x - nx;
      const dy = entity.y - ny;
      const distSq = dx * dx + dy * dy;

      if (distSq >= r * r) return false;

      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const push = r - dist;
        entity.x += (dx / dist) * push;
        entity.y += (dy / dist) * push;
      } else {
        // Center is inside rect — push out along shallowest axis
        const left = entity.x - rx;
        const right = rx + rw - entity.x;
        const top = entity.y - ry;
        const bottom = ry + rh - entity.y;
        const minPen = Math.min(left, right, top, bottom);
        if (minPen === left) entity.x = rx - r;
        else if (minPen === right) entity.x = rx + rw + r;
        else if (minPen === top) entity.y = ry - r;
        else entity.y = ry + rh + r;
      }
      return true;
    },
  };

  /* ------------------------------------------------------------------------
     3. PROCEDURAL WEB AUDIO ENGINE
     ------------------------------------------------------------------------ */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.34;
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.02);
      }
      return this.muted;
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 0.6;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _tone(type, fStart, fEnd, duration, gainPeak, delay = 0) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t + duration);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }

    _noise(duration, filterFreq, gainPeak, filterType = 'bandpass') {
      if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, t);
      filter.Q.value = 1.1;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t);
      src.stop(t + duration + 0.02);
    }

    shoot() {
      const pitch = Utils.rand(0.95, 1.07);
      this._tone('triangle', 680 * pitch, 190 * pitch, 0.085, 0.2);
      this._tone('sine', 1200 * pitch, 420 * pitch, 0.055, 0.09);
    }

    pulse() {
      this._tone('sine', 190, 44, 0.42, 0.55);
      this._tone('triangle', 460, 120, 0.28, 0.26);
      this._tone('sine', 920, 1480, 0.16, 0.12);
      this._noise(0.24, 900, 0.2, 'bandpass');
    }

    dash() {
      this._noise(0.18, 1600, 0.26, 'bandpass');
      this._tone('sine', 340, 920, 0.14, 0.16);
    }

    nova() {
      this._tone('sawtooth', 160, 32, 0.72, 0.42);
      this._tone('sine', 520, 1080, 0.48, 0.24);
      this._tone('triangle', 880, 220, 0.55, 0.18, 0.05);
      this._noise(0.45, 720, 0.28, 'lowpass');
    }

    hit() {
      this._tone('square', Utils.rand(240, 310), 110, 0.045, 0.09);
    }

    kill(isHeavy = false) {
      if (isHeavy) {
        this._tone('sawtooth', 180, 40, 0.34, 0.36);
        this._noise(0.28, 600, 0.28, 'lowpass');
      } else {
        this._tone('triangle', Utils.rand(290, 380), 82, 0.16, 0.22);
        this._noise(0.12, 1200, 0.16, 'bandpass');
      }
    }

    reflect() {
      this._tone('sine', 780, 1680, 0.12, 0.22);
      this._tone('triangle', 1120, 660, 0.09, 0.12);
    }

    chargeTick(ratio) {
      const base = 320 + ratio * 260;
      this._tone('sine', base, base * 1.18, 0.11, 0.085);
    }

    pickup(combo) {
      const semitone = Math.min(12, combo - 1);
      const base = 520 * Math.pow(2, semitone / 12);
      this._tone('sine', base, base * 1.25, 0.08, 0.12);
    }

    heal() {
      this._tone('sine', 440, 660, 0.14, 0.18);
      this._tone('sine', 660, 880, 0.18, 0.18, 0.07);
    }

    playerHit() {
      this._tone('sawtooth', 160, 48, 0.24, 0.42);
      this._noise(0.18, 420, 0.28, 'lowpass');
    }

    waveStart(isBoss = false) {
      if (isBoss) {
        this._tone('sawtooth', 110, 82, 0.65, 0.32);
        this._tone('triangle', 220, 165, 0.65, 0.22, 0.12);
      } else {
        this._tone('sine', 330, 554, 0.22, 0.18);
        this._tone('sine', 440, 659, 0.24, 0.16, 0.09);
      }
    }

    upgrade() {
      this._tone('triangle', 440, 660, 0.14, 0.2);
      this._tone('triangle', 660, 880, 0.16, 0.2, 0.06);
      this._tone('sine', 880, 1320, 0.24, 0.18, 0.12);
    }

    gameOver() {
      this._tone('sawtooth', 260, 58, 0.65, 0.3);
      this._tone('triangle', 195, 42, 0.78, 0.24, 0.08);
    }
  }

  /* ------------------------------------------------------------------------
     4. INPUT MANAGER
     ------------------------------------------------------------------------ */
  class InputManager {
    constructor(canvas, mapper) {
      this.canvas = canvas;
      this.mapper = mapper;
      this.keys = new Set();
      this.axisHistoryX = [];
      this.axisHistoryY = [];
      this.mouseX = CONFIG.ARENA_W * 0.5 + 120;
      this.mouseY = CONFIG.ARENA_H * 0.5;
      this.mouseDown = false;
      this.mouseActive = false;

      this._onKeyDown = (e) => this._handleKeyDown(e);
      this._onKeyUp = (e) => this._handleKeyUp(e);
      this._onMouseMove = (e) => this._handleMouseMove(e);
      this._onMouseDown = (e) => this._handleMouseDown(e);
      this._onMouseUp = (e) => this._handleMouseUp(e);
      this._onContextMenu = (e) => e.preventDefault();
      this._onBlur = () => this.clear();

      this.listeners = {
        action: null,
      };
    }

    attach() {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);
      this.canvas.addEventListener('mousemove', this._onMouseMove);
      this.canvas.addEventListener('mousedown', this._onMouseDown);
      window.addEventListener('mouseup', this._onMouseUp);
      this.canvas.addEventListener('contextmenu', this._onContextMenu);
    }

    clear() {
      this.keys.clear();
      this.axisHistoryX.length = 0;
      this.axisHistoryY.length = 0;
      this.mouseDown = false;
    }

    isDown(code) {
      return this.keys.has(code);
    }

    getMoveVector() {
      let x = 0;
      let y = 0;
      const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
      const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
      const up = this.keys.has('KeyW') || this.keys.has('ArrowUp');
      const down = this.keys.has('KeyS') || this.keys.has('ArrowDown');

      // Last-key-wins resolution prevents dead-stops during rapid strafe flips
      if (left && right) {
        const lastX = this.axisHistoryX[this.axisHistoryX.length - 1];
        x = lastX === 'left' ? -1 : 1;
      } else if (left) {
        x = -1;
      } else if (right) {
        x = 1;
      }

      if (up && down) {
        const lastY = this.axisHistoryY[this.axisHistoryY.length - 1];
        y = lastY === 'up' ? -1 : 1;
      } else if (up) {
        y = -1;
      } else if (down) {
        y = 1;
      }

      const len = Math.hypot(x, y);
      if (len > 0) {
        x /= len;
        y /= len;
      }
      return { x, y };
    }

    _handleKeyDown(e) {
      const code = e.code;
      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault();
      }

      const wasDown = this.keys.has(code);
      if (!wasDown) {
        if (code === 'KeyA' || code === 'ArrowLeft') {
          this.axisHistoryX = this.axisHistoryX.filter((v) => v !== 'left');
          this.axisHistoryX.push('left');
        } else if (code === 'KeyD' || code === 'ArrowRight') {
          this.axisHistoryX = this.axisHistoryX.filter((v) => v !== 'right');
          this.axisHistoryX.push('right');
        } else if (code === 'KeyW' || code === 'ArrowUp') {
          this.axisHistoryY = this.axisHistoryY.filter((v) => v !== 'up');
          this.axisHistoryY.push('up');
        } else if (code === 'KeyS' || code === 'ArrowDown') {
          this.axisHistoryY = this.axisHistoryY.filter((v) => v !== 'down');
          this.axisHistoryY.push('down');
        }
      }

      this.keys.add(code);

      if (!wasDown && this.listeners.action) {
        this.listeners.action(code);
      }
    }

    _handleKeyUp(e) {
      const code = e.code;
      this.keys.delete(code);
      if (code === 'KeyA' || code === 'ArrowLeft') {
        if (!this.keys.has('KeyA') && !this.keys.has('ArrowLeft')) {
          this.axisHistoryX = this.axisHistoryX.filter((v) => v !== 'left');
        }
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        if (!this.keys.has('KeyD') && !this.keys.has('ArrowRight')) {
          this.axisHistoryX = this.axisHistoryX.filter((v) => v !== 'right');
        }
      } else if (code === 'KeyW' || code === 'ArrowUp') {
        if (!this.keys.has('KeyW') && !this.keys.has('ArrowUp')) {
          this.axisHistoryY = this.axisHistoryY.filter((v) => v !== 'up');
        }
      } else if (code === 'KeyS' || code === 'ArrowDown') {
        if (!this.keys.has('KeyS') && !this.keys.has('ArrowDown')) {
          this.axisHistoryY = this.axisHistoryY.filter((v) => v !== 'down');
        }
      }
    }

    _handleMouseMove(e) {
      const pt = this.mapper(e.clientX, e.clientY);
      this.mouseX = pt.x;
      this.mouseY = pt.y;
      this.mouseActive = true;
    }

    _handleMouseDown(e) {
      const pt = this.mapper(e.clientX, e.clientY);
      this.mouseX = pt.x;
      this.mouseY = pt.y;
      this.mouseActive = true;

      if (e.button === 0) {
        this.mouseDown = true;
      } else if (e.button === 2 && this.listeners.action) {
        this.listeners.action('RightClick');
      }
    }

    _handleMouseUp(e) {
      if (e.button === 0) {
        this.mouseDown = false;
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. PARTICLE, SHOCKWAVE & REACTIVE GRID EFFECTS
     ------------------------------------------------------------------------ */
  class EffectsSystem {
    constructor() {
      this.particles = [];
      this.waves = [];
      this.texts = [];
      this.afterimages = [];
      this.arcs = [];
      this.gridRipples = [];
    }

    reset() {
      this.particles.length = 0;
      this.waves.length = 0;
      this.texts.length = 0;
      this.afterimages.length = 0;
      this.arcs.length = 0;
      this.gridRipples.length = 0;
    }

    spawnSparks(x, y, color, count = 10, speedMin = 80, speedMax = 300, life = 0.42, size = 2.6) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = Utils.rand(speedMin, speedMax);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: Utils.rand(life * 0.55, life * 1.1),
          maxLife: life,
          color,
          size: Utils.rand(size * 0.65, size * 1.35),
          drag: 4.5,
          kind: 'spark',
        });
      }
    }

    spawnDirectionalSparks(x, y, dirAngle, spread, color, count = 6, speedMin = 120, speedMax = 320, life = 0.28) {
      for (let i = 0; i < count; i++) {
        const a = dirAngle + Utils.rand(-spread, spread);
        const sp = Utils.rand(speedMin, speedMax);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: Utils.rand(life * 0.55, life),
          maxLife: life,
          color,
          size: Utils.rand(1.8, 3.2),
          drag: 5.5,
          kind: 'spark',
        });
      }
    }

    spawnShards(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = Utils.rand(90, 290);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          rot: Math.random() * Math.PI * 2,
          vrot: Utils.rand(-11, 11),
          life: Utils.rand(0.32, 0.62),
          maxLife: 0.62,
          color,
          size: Utils.rand(4, 8),
          drag: 3.4,
          kind: 'shard',
        });
      }
    }

    spawnWave(x, y, maxRadius, color, width = 4, duration = 0.36) {
      this.waves.push({
        x,
        y,
        r: 12,
        maxR: maxRadius,
        color,
        width,
        life: duration,
        maxLife: duration,
      });
    }

    spawnGridRipple(x, y, maxRadius, color = 'rgba(34, 211, 238, 0.65)') {
      this.gridRipples.push({
        x,
        y,
        r: 10,
        maxR: maxRadius,
        color,
        life: 0.58,
        maxLife: 0.58,
      });
    }

    spawnAfterimage(x, y, angle, radius, color) {
      this.afterimages.push({
        x,
        y,
        angle,
        radius,
        color,
        life: 0.24,
        maxLife: 0.24,
      });
    }

    spawnArc(x1, y1, x2, y2, color = '#67e8f9') {
      const points = [{ x: x1, y: y1 }];
      const segs = 5;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const offset = Utils.rand(-14, 14);
        points.push({
          x: x1 + dx * t + nx * offset,
          y: y1 + dy * t + ny * offset,
        });
      }
      points.push({ x: x2, y: y2 });
      this.arcs.push({
        points,
        color,
        life: 0.14,
        maxLife: 0.14,
      });
    }

    spawnText(x, y, text, color = '#e0faff', size = 14) {
      this.texts.push({
        x,
        y,
        vy: -56,
        text,
        color,
        size,
        life: 0.72,
        maxLife: 0.72,
      });
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'shard') p.rot += p.vrot * dt;
      }

      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.life -= dt;
        if (w.life <= 0) {
          this.waves.splice(i, 1);
          continue;
        }
        const prog = 1 - w.life / w.maxLife;
        const eased = 1 - Math.pow(1 - prog, 3);
        w.r = Utils.lerp(12, w.maxR, eased);
      }

      for (let i = this.gridRipples.length - 1; i >= 0; i--) {
        const g = this.gridRipples[i];
        g.life -= dt;
        if (g.life <= 0) {
          this.gridRipples.splice(i, 1);
          continue;
        }
        const prog = 1 - g.life / g.maxLife;
        g.r = Utils.lerp(10, g.maxR, 1 - Math.pow(1 - prog, 2.2));
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const a = this.afterimages[i];
        a.life -= dt;
        if (a.life <= 0) this.afterimages.splice(i, 1);
      }

      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const arc = this.arcs[i];
        arc.life -= dt;
        if (arc.life <= 0) this.arcs.splice(i, 1);
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.life -= dt;
        if (t.life <= 0) {
          this.texts.splice(i, 1);
          continue;
        }
        t.y += t.vy * dt;
        t.vy *= Math.exp(-2.8 * dt);
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. ENTITY FACTORIES
     ------------------------------------------------------------------------ */
  function createPlayer() {
    const base = CONFIG.PLAYER;
    const startX = CONFIG.ARENA_W * 0.5;
    const startY = CONFIG.ARENA_H * 0.5;
    return {
      // Explicit core gameplay variables: position, direction, health, energy
      position: { x: startX, y: startY },
      direction: { x: 0, y: -1, angle: -Math.PI * 0.5 },
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      dirX: 0,
      dirY: -1,
      angle: -Math.PI * 0.5,
      facingSign: 1,
      radius: base.radius,
      speed: base.speed,
      hp: base.maxHp,
      health: base.maxHp,
      maxHp: base.maxHp,
      energy: base.startEnergy,
      maxEnergy: base.maxEnergy,
      energyRegen: base.energyRegen,
      chargeRadius: base.chargeRadius,
      chargeRate: 0,
      chargeRateMult: 1,
      isCharging: false,
      chargeSources: [],
      chargeAudioTimer: 0,
      shield: 20,
      maxShield: 20,
      shieldRegenDelay: 4.5,
      shieldTimer: 0,
      // Sprite animation state
      animState: 'idle', // 'idle' | 'move' | 'dash'
      animTime: 0,
      stridePhase: 0,
      moveBlend: 0,
      stepSparkTimer: 0,
      fireCooldown: base.fireCooldown,
      fireTimer: 0,
      bulletSpeed: base.bulletSpeed,
      bulletRadius: base.bulletRadius,
      damage: base.bulletDamage,
      multishot: 1,
      pierce: 0,
      chainTargets: 0,
      pulseCooldown: base.pulseCooldown,
      pulseTimer: 0,
      pulseRadius: base.pulseRadius,
      pulseDamage: base.pulseDamage,
      pulseKnockback: base.pulseKnockback,
      dashCooldown: base.dashCooldown,
      dashTimer: 0,
      dashActiveTimer: 0,
      dashDirX: 0,
      dashDirY: 0,
      dashPerfectFlash: 0,
      novaCharge: 0,
      novaChargeMult: 1,
      pickupRadius: base.pickupRadius,
      invulnTimer: 0,
      recoil: 0,
      hitFlash: 0,
      augments: {},
      augmentCount: 0,
      afterimageTimer: 0,
    };
  }

  function createEnemy(type, x, y, wave) {
    const def = CONFIG.ENEMIES[type];
    const hpScale = type === 'boss'
      ? 1 + (Math.floor(wave / 5) - 1) * 0.42
      : 1 + (wave - 1) * 0.115;
    const speedScale = 1 + Math.min(0.45, (wave - 1) * 0.025);
    const maxHp = Math.round(def.hp * hpScale);

    return {
      id: Math.random().toString(36).slice(2),
      type,
      name: def.name,
      // Explicit position, direction, health, speed & state fields
      position: { x, y },
      direction: { x: 1, y: 0, angle: 0 },
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      radius: def.radius,
      hp: maxHp,
      health: maxHp,
      maxHp,
      speed: def.speed * speedScale,
      damage: def.damage,
      score: def.score,
      color: def.color,
      core: def.core,
      knockResist: def.knockResist,
      novaCharge: def.novaCharge,
      detectRange: def.detectRange || 520,
      // Detection & patrol state
      aggroed: type === 'boss' || type === 'shardling',
      alertFlash: 0,
      patrolTargetX: Utils.clamp(x + Utils.rand(-180, 180), CONFIG.ARENA_WALL + def.radius + 20, CONFIG.ARENA_W - CONFIG.ARENA_WALL - def.radius - 20),
      patrolTargetY: Utils.clamp(y + Utils.rand(-140, 140), CONFIG.ARENA_WALL + def.radius + 20, CONFIG.ARENA_H - CONFIG.ARENA_WALL - def.radius - 20),
      patrolTimer: Utils.rand(1.4, 2.8),
      // Behavior state machine: 'patrol' | 'chase' | 'strafe' | 'telegraph' | 'charge' | 'recover' | 'stunned' | 'overdrive'
      state: type === 'boss' || type === 'shardling' ? 'chase' : 'patrol',
      stateTimer: 0,
      animTime: Math.random() * Math.PI * 2,
      moveCycle: Math.random() * Math.PI * 2,
      hitFlash: 0,
      stunTimer: 0,
      // Ranged / Dash AI timers
      aiTimer: Utils.rand(0.9, 2.0),
      telegraphTimer: 0,
      telegraphAngle: 0,
      phase: 1,
      orbitAngle: Math.random() * Math.PI * 2,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      chargeDirX: 0,
      chargeDirY: 0,
      chargeTimer: 0,
    };
  }

  /* ------------------------------------------------------------------------
     7. ARENA CANVAS RENDERER
     ------------------------------------------------------------------------ */
  class ArenaRenderer {
    constructor(canvas, effects) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.effects = effects;

      // Viewport transform (screen -> logical 1280x720)
      this.viewScale = 1;
      this.viewOffsetX = 0;
      this.viewOffsetY = 0;
      this.dpr = 1;
      this.width = CONFIG.ARENA_W;
      this.height = CONFIG.ARENA_H;
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      this.dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);
      this.width = rect.width;
      this.height = rect.height;

      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);

      const scaleX = rect.width / CONFIG.ARENA_W;
      const scaleY = rect.height / CONFIG.ARENA_H;
      this.viewScale = Math.min(scaleX, scaleY);
      this.viewOffsetX = (rect.width - CONFIG.ARENA_W * this.viewScale) * 0.5;
      this.viewOffsetY = (rect.height - CONFIG.ARENA_H * this.viewScale) * 0.5;
    }

    screenToWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: Utils.clamp((sx - this.viewOffsetX) / this.viewScale, 0, CONFIG.ARENA_W),
        y: Utils.clamp((sy - this.viewOffsetY) / this.viewScale, 0, CONFIG.ARENA_H),
      };
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // Full-bleed dark arena void background with subtle neon blue & purple washes
      const outer = ctx.createLinearGradient(0, 0, this.width, this.height);
      outer.addColorStop(0, '#020612');
      outer.addColorStop(0.5, '#050616');
      outer.addColorStop(1, '#0a0418');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, this.width, this.height);

      // Subtle screen shake in logical coordinates
      const shakeX = state.shakeX;
      const shakeY = state.shakeY;

      ctx.translate(this.viewOffsetX + shakeX * this.viewScale, this.viewOffsetY + shakeY * this.viewScale);
      ctx.scale(this.viewScale, this.viewScale);

      // Arena floor & reactive grid
      this._drawArenaFloor(ctx, state.time, state.ambientMotes);

      // Clip entities inside playable arena interior
      const wall = CONFIG.ARENA_WALL;
      ctx.save();
      this._roundRectPath(ctx, wall, wall, CONFIG.ARENA_W - wall * 2, CONFIG.ARENA_H - wall * 2, 6);
      ctx.clip();

      // Grid ripples & shockwaves on floor layer
      this._drawWaves(ctx);

      // Spawn portals
      this._drawPortals(ctx, state.portals, state.time);

      // Elevated tactical platforms & cover obstacles (distinct from floor & actors)
      this._drawObstacles(ctx, CONFIG.ARENA_OBSTACLES, state.time);

      // Pickups
      this._drawPickups(ctx, state.pickups, state.time);

      // Lightning arcs
      this._drawArcs(ctx);

      // Dash afterimages
      this._drawAfterimages(ctx);

      // Proximity danger-charge field & energy siphon tethers (core Pulse Warrior mechanic)
      if (state.mode === 'PLAYING' && state.player) {
        this._drawChargeLinks(ctx, state.player, state.time);
      }

      // Enemies + telegraph lines
      this._drawEnemies(ctx, state.enemies, state.time);

      // Projectiles
      this._drawProjectiles(ctx, state.projectiles);

      // Player (only outside menu)
      if (state.mode !== 'MENU' && state.player) {
        this._drawPlayer(ctx, state.player, state.time);
      }

      // Sparks, shards, and floating text
      this._drawParticles(ctx);
      this._drawTexts(ctx);

      ctx.restore();

      // Visible perimeter arena walls, corner energy pylons & wall light strips
      this._drawArenaBorder(ctx, state.time, state.mode === 'PLAYING' && state.player && state.player.novaCharge >= CONFIG.PLAYER.novaChargeNeeded);

      // Custom tactical cursor reticle during active play
      if (state.mode === 'PLAYING' && state.input && state.input.mouseActive) {
        this._drawReticle(ctx, state.input.mouseX, state.input.mouseY, state.player, state.time);
      }

      ctx.restore();
    }

    _roundRectPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    _drawArenaFloor(ctx, time, motes) {
      const W = CONFIG.ARENA_W;
      const H = CONFIG.ARENA_H;

      // Radial dark arena core gradient
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 60, W * 0.5, H * 0.5, W * 0.65);
      bg.addColorStop(0, CONFIG.COLORS.bgInner);
      bg.addColorStop(0.58, CONFIG.COLORS.bgMid);
      bg.addColorStop(1, CONFIG.COLORS.bgOuter);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Neon blue (top-left) and electric purple (bottom-right) corner arena lighting
      const glowBlue = ctx.createRadialGradient(0, 0, 20, 0, 0, 560);
      glowBlue.addColorStop(0, 'rgba(0, 217, 255, 0.14)');
      glowBlue.addColorStop(0.55, 'rgba(59, 130, 246, 0.05)');
      glowBlue.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = glowBlue;
      ctx.fillRect(0, 0, W, H);

      const glowPurple = ctx.createRadialGradient(W, H, 20, W, H, 600);
      glowPurple.addColorStop(0, 'rgba(168, 85, 247, 0.16)');
      glowPurple.addColorStop(0.55, 'rgba(124, 58, 237, 0.06)');
      glowPurple.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = glowPurple;
      ctx.fillRect(0, 0, W, H);

      // Floor panel seam framing around the perimeter
      const wall = CONFIG.ARENA_WALL;
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(wall + 24, wall + 24, W - (wall + 24) * 2, H - (wall + 24) * 2);

      // Diagonal energy floor conduits linking corner pylons to central core
      const conduits = [
        [wall + 10, wall + 10, W * 0.5 - 115, H * 0.5 - 115, '#00d9ff'],
        [W - wall - 10, wall + 10, W * 0.5 + 115, H * 0.5 - 115, '#a855f7'],
        [wall + 10, H - wall - 10, W * 0.5 - 115, H * 0.5 + 115, '#a855f7'],
        [W - wall - 10, H - wall - 10, W * 0.5 + 115, H * 0.5 + 115, '#00d9ff'],
        // Horizontal and vertical lane conduits
        [wall + 8, H * 0.5, W * 0.5 - 165, H * 0.5, '#00d9ff'],
        [W - wall - 8, H * 0.5, W * 0.5 + 165, H * 0.5, '#a855f7'],
        [W * 0.5, wall + 8, W * 0.5, H * 0.5 - 165, '#3b82f6'],
        [W * 0.5, H - wall - 8, W * 0.5, H * 0.5 + 165, '#3b82f6'],
      ];

      for (let i = 0; i < conduits.length; i++) {
        const [x1, y1, x2, y2, col] = conduits[i];
        ctx.strokeStyle = this._hexWithAlpha(col, 0.14);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = this._hexWithAlpha(col, 0.28);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Traveling energy pulse packet along each floor conduit
        const t = (time * 0.42 + i * 0.19) % 1;
        const px = Utils.lerp(x1, x2, t);
        const py = Utils.lerp(y1, y2, t);
        ctx.fillStyle = this._hexWithAlpha(col, 0.72);
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Subtle central octagon floor deck emblem
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      this._regularPolyPath(ctx, 8, 134);
      ctx.fillStyle = 'rgba(10, 18, 42, 0.52)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      this._regularPolyPath(ctx, 8, 112);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.13)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Inner crosshair floor stencil
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-48, 0);
      ctx.lineTo(-18, 0);
      ctx.moveTo(18, 0);
      ctx.lineTo(48, 0);
      ctx.moveTo(0, -48);
      ctx.lineTo(0, -18);
      ctx.moveTo(0, 18);
      ctx.lineTo(0, 48);
      ctx.stroke();
      ctx.restore();

      // Sector floor stencil codes for spatial orientation
      ctx.font = "700 10px 'Orbitron', sans-serif";
      ctx.fillStyle = 'rgba(148, 178, 224, 0.16)';
      ctx.textAlign = 'left';
      ctx.fillText('SECTOR // A-01', wall + 34, wall + 42);
      ctx.fillText('SECTOR // C-03', wall + 34, H - wall - 32);
      ctx.textAlign = 'right';
      ctx.fillText('SECTOR // B-02', W - wall - 34, wall + 42);
      ctx.fillText('SECTOR // D-04', W - wall - 34, H - wall - 32);
      ctx.restore();

      // Tactical center arena rings
      ctx.save();
      const ringGrad = ctx.createLinearGradient(W * 0.5 - 160, H * 0.5, W * 0.5 + 160, H * 0.5);
      ringGrad.addColorStop(0, 'rgba(0, 217, 255, 0.18)');
      ringGrad.addColorStop(1, 'rgba(168, 85, 247, 0.18)');
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 160, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([10, 14]);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.13)';
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 265, time * 0.04, time * 0.04 + Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 18]);
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.11)';
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 86, -time * 0.08, -time * 0.08 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Grid lines
      const cell = 64;
      ctx.lineWidth = 1;
      for (let x = cell; x < W; x += cell) {
        ctx.strokeStyle = x % (cell * 4) === 0 ? CONFIG.COLORS.gridMajor : CONFIG.COLORS.gridLine;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = cell; y < H; y += cell) {
        ctx.strokeStyle = y % (cell * 4) === 0 ? CONFIG.COLORS.gridMajor : CONFIG.COLORS.gridLine;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Reactive grid nodes illuminated by Pulse ripples
      const ripples = this.effects.gridRipples;
      if (ripples.length > 0) {
        for (let x = cell; x < W; x += cell) {
          for (let y = cell; y < H; y += cell) {
            let glow = 0;
            for (let i = 0; i < ripples.length; i++) {
              const rp = ripples[i];
              const d = Math.hypot(x - rp.x, y - rp.y);
              const band = Math.abs(d - rp.r);
              if (band < 38) {
                const strength = (1 - band / 38) * (rp.life / rp.maxLife);
                if (strength > glow) glow = strength;
              }
            }
            if (glow > 0.04) {
              const blendBlue = (x + y) / (W + H);
              const red = Math.round(Utils.lerp(0, 168, blendBlue));
              const green = Math.round(Utils.lerp(217, 85, blendBlue));
              const blue = Math.round(Utils.lerp(255, 247, blendBlue));
              ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${Math.min(0.88, glow * 0.92)})`;
              const r = 1.6 + glow * 3.6;
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Ambient floating dust motes
      if (motes) {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          const alpha = m.alpha * (0.65 + 0.35 * Math.sin(time * m.twinkle + m.phase));
          ctx.fillStyle = m.color.replace('ALPHA', alpha.toFixed(3));
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    _drawObstacles(ctx, obstacles, time) {
      if (!obstacles) return;
      for (let i = 0; i < obstacles.length; i++) {
        const ob = obstacles[i];
        const accentColor = ob.accent === 'purple' ? '#a855f7' : '#00d9ff';
        const brightColor = ob.accent === 'purple' ? '#e9d5ff' : '#a5f3fc';
        const pulse = 0.65 + 0.35 * Math.sin(time * 3.1 + i * 1.1);

        ctx.save();

        // Grounded drop shadow to clearly convey elevated solid cover
        ctx.fillStyle = 'rgba(2, 4, 12, 0.72)';
        this._roundRectPath(ctx, ob.x + 5, ob.y + 8, ob.w, ob.h, 6);
        ctx.fill();

        // Subtle ambient rim halo onto the floor
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = this._hexWithAlpha(accentColor, 0.32);
        ctx.lineWidth = 3;
        this._roundRectPath(ctx, ob.x - 1, ob.y - 1, ob.w + 2, ob.h + 2, 6);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Main armored body (high-contrast matte slate-indigo vs dark floor)
        const bodyGrad = ob.kind === 'platform'
          ? ctx.createLinearGradient(ob.x, ob.y, ob.x, ob.y + ob.h)
          : ctx.createLinearGradient(ob.x, ob.y, ob.x + ob.w, ob.y);
        bodyGrad.addColorStop(0, '#233056');
        bodyGrad.addColorStop(0.5, '#19223f');
        bodyGrad.addColorStop(1, '#111831');
        ctx.fillStyle = bodyGrad;
        this._roundRectPath(ctx, ob.x, ob.y, ob.w, ob.h, 6);
        ctx.fill();

        // Crisp neon outer rim
        ctx.strokeStyle = this._hexWithAlpha(accentColor, 0.88);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Top beveled inner plate
        const inset = 6;
        ctx.fillStyle = 'rgba(8, 13, 30, 0.58)';
        this._roundRectPath(
          ctx,
          ob.x + inset,
          ob.y + inset,
          ob.w - inset * 2,
          ob.h - inset * 2,
          3
        );
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (ob.kind === 'platform') {
          // Horizontal energy light strip + vent slots
          const midY = ob.y + ob.h * 0.5;
          ctx.fillStyle = this._hexWithAlpha(accentColor, 0.35 + pulse * 0.4);
          ctx.shadowColor = accentColor;
          ctx.shadowBlur = 8;
          ctx.fillRect(ob.x + 22, midY - 2, ob.w - 44, 4);
          ctx.shadowBlur = 0;

          // Bright end-cap beacon nodes
          ctx.fillStyle = brightColor;
          ctx.beginPath();
          ctx.arc(ob.x + 12, midY, 2.8, 0, Math.PI * 2);
          ctx.arc(ob.x + ob.w - 12, midY, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Vertical energy rail + end-cap beacon nodes
          const midX = ob.x + ob.w * 0.5;
          ctx.fillStyle = this._hexWithAlpha(accentColor, 0.35 + pulse * 0.4);
          ctx.shadowColor = accentColor;
          ctx.shadowBlur = 8;
          ctx.fillRect(midX - 2, ob.y + 22, 4, ob.h - 44);
          ctx.shadowBlur = 0;

          ctx.fillStyle = brightColor;
          ctx.beginPath();
          ctx.arc(midX, ob.y + 12, 2.8, 0, Math.PI * 2);
          ctx.arc(midX, ob.y + ob.h - 12, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle platform code stamp
        ctx.font = "700 8px 'Orbitron', sans-serif";
        ctx.fillStyle = 'rgba(226, 232, 240, 0.32)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (ob.kind === 'platform') {
          ctx.fillText(ob.label, ob.x + ob.w * 0.5, ob.y + ob.h - 4.5);
        }

        ctx.restore();
      }
    }

    _drawArenaBorder(ctx, time, novaReady) {
      const W = CONFIG.ARENA_W;
      const H = CONFIG.ARENA_H;
      const wall = CONFIG.ARENA_WALL;
      const pulse = 0.65 + 0.35 * Math.sin(time * 3.8);

      ctx.save();

      // Solid armored perimeter walls (top, bottom, left, right)
      ctx.fillStyle = '#0d142b';
      ctx.fillRect(0, 0, W, wall);
      ctx.fillRect(0, H - wall, W, wall);
      ctx.fillRect(0, wall, wall, H - wall * 2);
      ctx.fillRect(W - wall, wall, wall, H - wall * 2);

      // Subtle inner metallic bevel ridge on walls
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(4, 4, W - 8, H - 8);

      // Decorative recessed energy light strips embedded along walls
      const drawWallLights = (count, isHorizontal) => {
        for (let i = 0; i < count; i++) {
          const frac = (i + 1) / (count + 1);
          const wave = 0.45 + 0.55 * Math.sin(time * 3.4 - i * 0.9);
          const col = novaReady
            ? '#fbbf24'
            : i % 2 === 0
              ? '#00d9ff'
              : '#a855f7';

          ctx.fillStyle = this._hexWithAlpha(col, 0.45 + wave * 0.5);
          ctx.shadowColor = col;
          ctx.shadowBlur = 10;

          if (isHorizontal) {
            const x = wall + frac * (W - wall * 2) - 24;
            ctx.fillRect(x, 7, 48, 4);
            ctx.fillRect(x, H - 11, 48, 4);
          } else {
            const y = wall + frac * (H - wall * 2) - 22;
            ctx.fillRect(7, y, 4, 44);
            ctx.fillRect(W - 11, y, 4, 44);
          }
        }
      };

      drawWallLights(6, true);
      drawWallLights(3, false);
      ctx.shadowBlur = 0;

      // Glowing inner perimeter boundary line (clearly separates wall & arena floor)
      this._roundRectPath(ctx, wall, wall, W - wall * 2, H - wall * 2, 6);
      if (novaReady) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.65 + 0.3 * Math.sin(time * 6)})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = CONFIG.COLORS.amber;
        ctx.shadowBlur = 20;
      } else {
        const borderGrad = ctx.createLinearGradient(0, 0, W, H);
        borderGrad.addColorStop(0, 'rgba(0, 217, 255, 0.85)');
        borderGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.65)');
        borderGrad.addColorStop(1, 'rgba(168, 85, 247, 0.88)');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 16;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Corner structural energy pylons with pulsing circular beacons
      const corners = [
        [wall * 0.62, wall * 0.62, '#00d9ff'],
        [W - wall * 0.62, wall * 0.62, '#a855f7'],
        [wall * 0.62, H - wall * 0.62, '#a855f7'],
        [W - wall * 0.62, H - wall * 0.62, '#00d9ff'],
      ];
      for (const [cx, cy, col] of corners) {
        ctx.fillStyle = '#141d3a';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = novaReady ? '#fbbf24' : col;
        ctx.shadowColor = novaReady ? '#fbbf24' : col;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.8 + pulse * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }

    _drawWaves(ctx) {
      for (const w of this.effects.waves) {
        const t = w.life / w.maxLife;
        ctx.save();
        ctx.globalAlpha = t * 0.9;
        ctx.strokeStyle = w.color;
        ctx.lineWidth = w.width * (0.4 + 0.6 * t);
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle inner echo ring
        if (w.r > 26) {
          ctx.globalAlpha = t * 0.28;
          ctx.lineWidth = Math.max(1, w.width * 0.35);
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r - 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawPortals(ctx, portals, time) {
      for (const p of portals) {
        const def = CONFIG.ENEMIES[p.type];
        const prog = 1 - p.timer / p.duration;
        const r = def.radius * (1.85 - prog * 0.7);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = 0.25 + prog * 0.75;
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = def.color;
        ctx.shadowBlur = 14;
        ctx.setLineDash([6, 6]);
        ctx.rotate(time * 3.8);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Expanding inner core
        ctx.globalAlpha = prog * 0.65;
        ctx.fillStyle = def.color;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, def.radius * prog * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPickups(ctx, pickups, time) {
      for (const pk of pickups) {
        const bob = Math.sin(time * 5 + pk.phase) * 2.5;
        ctx.save();
        ctx.translate(pk.x, pk.y + bob);

        if (pk.kind === 'health') {
          ctx.shadowColor = CONFIG.COLORS.emerald;
          ctx.shadowBlur = 14;
          ctx.fillStyle = 'rgba(52, 211, 153, 0.2)';
          ctx.strokeStyle = CONFIG.COLORS.emerald;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d1fae5';
          ctx.fillRect(-5, -1.7, 10, 3.4);
          ctx.fillRect(-1.7, -5, 3.4, 10);
        } else {
          ctx.rotate(time * 2.8 + pk.phase);
          const color = pk.value >= 25 ? CONFIG.COLORS.amber : CONFIG.COLORS.cyan;
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = color;
          const s = pk.value >= 25 ? 6.2 : 4.5;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawArcs(ctx) {
      for (const arc of this.effects.arcs) {
        const alpha = arc.life / arc.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = arc.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        arc.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawChargeLinks(ctx, p, time) {
      if (!p) return;
      const charging = p.isCharging && p.chargeSources && p.chargeSources.length > 0;

      // Diegetic proximity charge zone ring around the Pulse Warrior
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.setLineDash(charging ? [12, 8] : [6, 14]);
      ctx.lineDashOffset = charging ? -time * 52 : -time * 12;
      if (charging) {
        const ringGrad = ctx.createLinearGradient(-p.chargeRadius, 0, p.chargeRadius, 0);
        ringGrad.addColorStop(0, 'rgba(0, 217, 255, 0.55)');
        ringGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.62)');
        ringGrad.addColorStop(1, 'rgba(0, 217, 255, 0.55)');
        ctx.strokeStyle = ringGrad;
        ctx.lineWidth = 2.0;
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 12;
      } else {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1.2;
      }
      ctx.beginPath();
      ctx.arc(0, 0, p.chargeRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      if (!charging) return;

      // Draw animated energy siphon beams from each nearby dangerous enemy into the warrior
      for (let i = 0; i < p.chargeSources.length; i++) {
        const e = p.chargeSources[i];
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const wave = Math.sin(time * 14 + i * 2.1) * 14;
        const cpx = (e.x + p.x) * 0.5 + nx * wave;
        const cpy = (e.y + p.y) * 0.5 + ny * wave;

        ctx.save();
        const beamGrad = ctx.createLinearGradient(e.x, e.y, p.x, p.y);
        beamGrad.addColorStop(0, this._hexWithAlpha(e.color, 0.72));
        beamGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
        beamGrad.addColorStop(1, 'rgba(0, 217, 255, 0.92)');

        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.quadraticCurveTo(cpx, cpy, p.x, p.y);
        ctx.stroke();

        // Crisp inner core filament
        ctx.strokeStyle = 'rgba(224, 250, 255, 0.75)';
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // Animated energy pulse orb traveling from enemy -> Pulse Warrior
        const t = (time * 1.9 + i * 0.37) % 1;
        const inv = 1 - t;
        const ox = inv * inv * e.x + 2 * inv * t * cpx + t * t * p.x;
        const oy = inv * inv * e.y + 2 * inv * t * cpy + t * t * p.y;
        ctx.fillStyle = '#e0faff';
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawAfterimages(ctx) {
      for (const a of this.effects.afterimages) {
        const t = a.life / a.maxLife;
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);
        ctx.globalAlpha = t * 0.4;
        ctx.fillStyle = a.color;
        ctx.shadowColor = a.color;
        ctx.shadowBlur = 10;
        // Warrior torso silhouette echo
        ctx.beginPath();
        ctx.roundRect(-7, -11, 14, 22, 6);
        ctx.fill();
        // Pauldrons
        ctx.beginPath();
        ctx.arc(-1, -11, 5.2, 0, Math.PI * 2);
        ctx.arc(-1, 11, 5.2, 0, Math.PI * 2);
        ctx.fill();
        // Helmet & visor streak
        ctx.beginPath();
        ctx.arc(3, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0faff';
        ctx.fillRect(6, -4.5, 4, 9);
        ctx.restore();
      }
    }

    _drawEnemies(ctx, enemies, time) {
      for (const e of enemies) {
        const animT = e.animTime || time;

        // Draw telegraph laser for Striker before firing
        if (e.type === 'striker' && e.state === 'telegraph' && e.telegraphTimer > 0) {
          const alpha = 0.25 + 0.6 * (1 - e.telegraphTimer / CONFIG.ENEMIES.striker.telegraphTime);
          ctx.save();
          ctx.strokeStyle = `rgba(232, 121, 249, ${alpha})`;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(
            e.x + Math.cos(e.telegraphAngle) * 460,
            e.y + Math.sin(e.telegraphAngle) * 460
          );
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Draw glowing dash-lane warning ribbon for Charger during telegraph
        if (e.type === 'charger' && e.state === 'telegraph' && e.telegraphTimer > 0) {
          const prog = 1 - e.telegraphTimer / CONFIG.ENEMIES.charger.telegraphTime;
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(e.telegraphAngle);
          ctx.fillStyle = `rgba(250, 204, 21, ${0.08 + prog * 0.16})`;
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.35 + prog * 0.55})`;
          ctx.lineWidth = 1.5;
          ctx.fillRect(0, -e.radius * 0.72, 260, e.radius * 1.44);
          ctx.strokeRect(0, -e.radius * 0.72, 260, e.radius * 1.44);
          ctx.restore();
        }

        // Subtle hover-bob + velocity-scaled squash/stretch movement animation
        const spd = Math.hypot(e.vx, e.vy);
        const moveRatio = Utils.clamp(spd / Math.max(1, e.speed), 0, 1.35);
        const hoverBob = Math.sin(e.moveCycle || animT * 5) * (e.type === 'boss' ? 2.4 : 1.7 + moveRatio * 0.9);
        const pulseScale = 1 + Math.sin((e.moveCycle || animT * 5) * 1.6) * 0.035 * Math.min(1, moveRatio);

        // Grounded shadow beneath each enemy for strong arena separation
        ctx.save();
        ctx.fillStyle = 'rgba(2, 4, 12, 0.52)';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + e.radius * 0.44, e.radius * 0.92, e.radius * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(e.x, e.y + hoverBob);
        ctx.scale(pulseScale, 2 - pulseScale);

        // Subtle sensor arc while patrolling so players can read unaware vs aggroed enemies
        if (e.state === 'patrol') {
          ctx.save();
          ctx.rotate(e.angle);
          ctx.strokeStyle = this._hexWithAlpha(e.color, 0.16);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 14, -0.45, 0.45);
          ctx.stroke();
          ctx.restore();
        }

        // Brief "!" alert indicator ring when an enemy detects the player
        if (e.alertFlash > 0) {
          ctx.save();
          ctx.globalAlpha = Utils.clamp(e.alertFlash / 0.55, 0, 1);
          ctx.font = "900 13px 'Orbitron', sans-serif";
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fde047';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.fillText('!', 0, -e.radius - 13);
          ctx.restore();
        }

        const bodyColor = e.hitFlash > 0 ? '#ffffff' : e.color;
        const fillAlpha = e.hitFlash > 0 ? 0.95 : 0.24;

        ctx.shadowColor = e.state === 'charge' ? '#fef08a' : e.color;
        ctx.shadowBlur = e.type === 'boss' ? 24 : e.state === 'charge' ? 22 : 12;

        // Subtle stunned indicator ring
        if (e.state === 'stunned' || e.stunTimer > 0) {
          ctx.strokeStyle = 'rgba(0, 217, 255, 0.85)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 6, time * 8, time * 8 + Math.PI * 1.35);
          ctx.stroke();
        }

        // Charge recovery vulnerability pulse ring
        if (e.type === 'charger' && e.state === 'recover') {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.rotate(e.angle);

        if (e.type === 'stalker') {
          // Animated thruster flame behind Stalker
          const flame = 6 + Math.sin(animT * 18) * 3;
          ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
          ctx.beginPath();
          ctx.moveTo(-e.radius * 0.55, -4);
          ctx.lineTo(-e.radius * 0.55 - flame, 0);
          ctx.lineTo(-e.radius * 0.55, 4);
          ctx.closePath();
          ctx.fill();

          this._polyPath(ctx, [
            [e.radius * 1.22, 0],
            [-e.radius * 0.78, -e.radius * 0.9],
            [-e.radius * 0.35, 0],
            [-e.radius * 0.78, e.radius * 0.9],
          ]);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, fillAlpha);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = e.core;
          ctx.beginPath();
          ctx.arc(2.5, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (e.type === 'striker') {
          // Diamond sniper chassis + charging core & twin emitter prongs
          this._polyPath(ctx, [
            [e.radius * 1.12, 0],
            [0, -e.radius * 0.92],
            [-e.radius * 0.95, 0],
            [0, e.radius * 0.92],
          ]);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, fillAlpha);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          const chargeR = e.state === 'telegraph' ? 4.8 + Math.sin(animT * 28) * 1.2 : 3.2;
          ctx.fillStyle = e.state === 'telegraph' ? '#ffffff' : e.core;
          ctx.beginPath();
          ctx.arc(1, 0, chargeR, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = e.core;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(4, -6);
          ctx.lineTo(e.radius + 6, -3);
          ctx.moveTo(4, 6);
          ctx.lineTo(e.radius + 6, 3);
          ctx.stroke();
        } else if (e.type === 'charger') {
          // Heavy armored battering ram arrowhead with twin booster vents
          if (e.state === 'charge') {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.7)';
            ctx.beginPath();
            ctx.moveTo(-e.radius * 0.8, -8);
            ctx.lineTo(-e.radius * 0.8 - 22 - Math.random() * 10, 0);
            ctx.lineTo(-e.radius * 0.8, 8);
            ctx.closePath();
            ctx.fill();
          }

          this._polyPath(ctx, [
            [e.radius * 1.28, 0],
            [e.radius * 0.12, -e.radius * 0.95],
            [-e.radius * 0.9, -e.radius * 0.72],
            [-e.radius * 0.62, 0],
            [-e.radius * 0.9, e.radius * 0.72],
            [e.radius * 0.12, e.radius * 0.95],
          ]);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, e.state === 'charge' ? 0.52 : 0.26);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          // Reinforced amber ram chevrons
          ctx.strokeStyle = e.core;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(e.radius * 0.15, -e.radius * 0.45);
          ctx.lineTo(e.radius * 0.72, 0);
          ctx.lineTo(e.radius * 0.15, e.radius * 0.45);
          ctx.stroke();
        } else if (e.type === 'splitter') {
          ctx.rotate(time * 1.25);
          this._regularPolyPath(ctx, 6, e.radius);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, fillAlpha);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Split fracture cross + pulsing inner core
          ctx.strokeStyle = e.core;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-e.radius * 0.58, 0);
          ctx.lineTo(e.radius * 0.58, 0);
          ctx.moveTo(0, -e.radius * 0.58);
          ctx.lineTo(0, e.radius * 0.58);
          ctx.stroke();

          ctx.fillStyle = e.core;
          ctx.beginPath();
          ctx.arc(0, 0, 3.8 + Math.sin(animT * 6) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (e.type === 'shardling') {
          this._polyPath(ctx, [
            [e.radius * 1.25, 0],
            [-e.radius * 0.7, -e.radius * 0.74],
            [-e.radius * 0.7, e.radius * 0.74],
          ]);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, 0.4);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (e.type === 'bulwark') {
          // Heavy armored octagon + counter-rotating shield plates
          ctx.save();
          ctx.rotate(time * 0.65);
          this._regularPolyPath(ctx, 8, e.radius);
          ctx.fillStyle = this._hexWithAlpha(bodyColor, 0.28);
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 3.4;
          ctx.stroke();
          ctx.restore();

          // Corner armor rivets
          ctx.save();
          ctx.rotate(-time * 0.55);
          this._regularPolyPath(ctx, 4, e.radius * 0.54);
          ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : 'rgba(249, 115, 22, 0.58)';
          ctx.fill();
          ctx.strokeStyle = e.core;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();
        } else if (e.type === 'boss') {
          // Outer rotating shield pylons
          ctx.rotate(-e.angle); // keep pylons on independent orbit
          const pylonCount = e.phase >= 2 ? 4 : 3;
          for (let i = 0; i < pylonCount; i++) {
            const pa = e.orbitAngle + (i * Math.PI * 2) / pylonCount;
            const px = Math.cos(pa) * (e.radius + 18);
            const py = Math.sin(pa) * (e.radius + 18);
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(pa);
            ctx.fillStyle = 'rgba(244, 63, 94, 0.34)';
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.rect(-6, -12, 12, 24);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Boss main octagon
          ctx.rotate(time * 0.55);
          this._regularPolyPath(ctx, 8, e.radius);
          ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : 'rgba(244, 63, 94, 0.26)';
          ctx.fill();
          ctx.strokeStyle = bodyColor;
          ctx.lineWidth = 3.5;
          ctx.stroke();

          // Counter-rotating inner star
          ctx.rotate(-time * 1.4);
          this._regularPolyPath(ctx, 4, e.radius * 0.6);
          ctx.strokeStyle = e.phase >= 2 ? CONFIG.COLORS.amber : '#fecdd3';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          ctx.fillStyle = e.phase >= 2 ? CONFIG.COLORS.amber : '#fff1f2';
          ctx.beginPath();
          ctx.arc(0, 0, 10 + Math.sin(time * 8) * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Compact HP bar for damaged non-boss enemies (always shown for heavy Bulwark/Charger when hit)
        if (e.type !== 'boss' && e.hp < e.maxHp) {
          const pct = Utils.clamp(e.hp / e.maxHp, 0, 1);
          const barW = Math.max(24, e.radius * 1.65);
          const bx = e.x - barW * 0.5;
          const by = e.y - e.radius - 11;
          ctx.fillStyle = 'rgba(7, 11, 24, 0.9)';
          ctx.fillRect(bx - 1, by - 1, barW + 2, 5.5);
          ctx.fillStyle = e.color;
          ctx.fillRect(bx, by, barW * pct, 3.5);
        }
      }
    }

    _drawProjectiles(ctx, projectiles) {
      for (const b of projectiles) {
        ctx.save();
        ctx.translate(b.x, b.y);
        const angle = Math.atan2(b.vy, b.vx);
        ctx.rotate(angle);

        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;

        if (b.friendly) {
          // Elongated cyan plasma bolt
          const len = b.reflected ? 14 : 11;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.roundRect(-len, -b.radius * 0.62, len * 2, b.radius * 1.24, b.radius);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.roundRect(-len * 0.5, -b.radius * 0.28, len * 1.2, b.radius * 0.56, b.radius * 0.5);
          ctx.fill();
        } else {
          // Enemy plasma orb
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff5f7';
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawPlayer(ctx, p, time) {
      const animT = p.animTime || time;
      const moveBlend = p.moveBlend || 0;
      const speed = Math.hypot(p.vx, p.vy);
      const isDashing = p.dashActiveTimer > 0;
      const novaReady = p.novaCharge >= CONFIG.PLAYER.novaChargeNeeded;
      const mainAccent = isDashing ? '#a855f7' : novaReady ? CONFIG.COLORS.amber : CONFIG.COLORS.cyan;
      const secondaryAccent = isDashing ? '#00d9ff' : '#a855f7';

      ctx.save();
      ctx.translate(p.x, p.y);

      // Grounded soft shadow beneath warrior boots
      ctx.save();
      const shadowScale = 1 - Math.sin(animT * 3.8) * 0.04 * (1 - moveBlend);
      ctx.fillStyle = 'rgba(2, 4, 14, 0.62)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 16 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Diegetic Pulse Wave ready halo / recharge arc
      if (p.pulseTimer <= 0) {
        const pulseAlpha = 0.16 + 0.09 * Math.sin(time * 4.2);
        ctx.strokeStyle = `rgba(0, 217, 255, ${pulseAlpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 12 + Math.sin(time * 4.2) * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const readyPct = 1 - p.pulseTimer / p.pulseCooldown;
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.25)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 12, -Math.PI * 0.5, -Math.PI * 0.5 + readyPct * Math.PI * 2);
        ctx.stroke();
      }

      // Shield bubble aura
      if (p.shield > 0) {
        const sAlpha = 0.18 + 0.22 * (p.shield / Math.max(1, p.maxShield));
        ctx.strokeStyle = `rgba(168, 85, 247, ${sAlpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Flicker during invulnerability frames
      if (p.invulnTimer > 0 && Math.floor(time * 24) % 2 === 0 && !isDashing) {
        ctx.globalAlpha = 0.45;
      }

      // Idle breathing bob vs crisp running bounce
      const idleBob = Math.sin(animT * 3.8) * 1.8 * (1 - moveBlend);
      const runBob = Math.abs(Math.sin(p.stridePhase)) * -2.6 * moveBlend;
      ctx.translate(0, idleBob + runBob);

      // Rotate warrior sprite cleanly toward facing aim angle
      ctx.rotate(p.angle);

      // Directional torso lean matched to actual velocity relative to facing angle
      const vxLocal = p.vx * Math.cos(p.angle) + p.vy * Math.sin(p.angle);
      const vyLocal = -p.vx * Math.sin(p.angle) + p.vy * Math.cos(p.angle);
      const maxSpd = Math.max(1, p.speed);
      const leanX = Utils.clamp(vxLocal / maxSpd, -1, 1) * 3.0 - p.recoil * 3.2;
      const leanY = Utils.clamp(vyLocal / maxSpd, -1, 1) * 1.8;
      ctx.translate(leanX, leanY);

      // --- 1. Trailing Energy Cape / Dual Jetpack Ribbons ---
      const capeLen = (isDashing ? 34 : 16 + moveBlend * 14) + Math.sin(animT * (moveBlend > 0.2 ? 18 : 5)) * 3.5;
      const capeFlutter = Math.sin(animT * (moveBlend > 0.2 ? 16 : 4.2)) * (2.6 + moveBlend * 3.4);
      ctx.save();
      const capeGrad = ctx.createLinearGradient(-8, 0, -8 - capeLen, 0);
      capeGrad.addColorStop(0, this._hexWithAlpha(secondaryAccent, 0.72));
      capeGrad.addColorStop(0.55, this._hexWithAlpha(mainAccent, 0.36));
      capeGrad.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = capeGrad;
      ctx.beginPath();
      ctx.moveTo(-7, -8.5);
      ctx.quadraticCurveTo(-8 - capeLen * 0.55, -10 + capeFlutter * 0.6, -8 - capeLen, -5 + capeFlutter);
      ctx.lineTo(-8 - capeLen * 0.85, capeFlutter * 0.4);
      ctx.lineTo(-8 - capeLen, 6 + capeFlutter * 0.85);
      ctx.quadraticCurveTo(-8 - capeLen * 0.55, 10 + capeFlutter * 0.5, -7, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Thruster plasma exhaust flare when moving or dashing
      if (speed > 28 || isDashing) {
        const plumeLen = isDashing ? 26 : Utils.clamp(speed / 28, 6, 15);
        ctx.save();
        ctx.fillStyle = isDashing ? '#e9d5ff' : '#a5f3fc';
        ctx.shadowColor = mainAccent;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = isDashing ? 0.9 : 0.65;
        for (const py of [-6.5, 6.5]) {
          ctx.beginPath();
          ctx.moveTo(-10, py - 2.6);
          ctx.lineTo(-10 - plumeLen * Utils.rand(0.85, 1.15), py);
          ctx.lineTo(-10, py + 2.6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // --- 2. Articulated Animated Legs / Armored Boots ---
      const strideAmp = (isDashing ? 9.5 : 7.5) * Math.max(moveBlend, isDashing ? 1 : 0);
      const leftLegX = Math.sin(p.stridePhase) * strideAmp;
      const rightLegX = -leftLegX;
      const idleFootStance = 1.6 * (1 - moveBlend);

      const drawBoot = (bx, by) => {
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = '#111a36';
        ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : mainAccent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-5.5, -3.8, 12, 7.6, 3);
        ctx.fill();
        ctx.stroke();
        // Glowing toe accent
        ctx.fillStyle = '#e0faff';
        ctx.fillRect(3.2, -2, 2.2, 4);
        ctx.restore();
      };
      drawBoot(leftLegX + idleFootStance, -8.5);
      drawBoot(rightLegX - idleFootStance, 8.5);

      // --- 3. Armored Cyber Torso & Jetpack Back ---
      ctx.shadowColor = mainAccent;
      ctx.shadowBlur = isDashing ? 24 : 15;

      // Jetpack spine housing
      ctx.fillStyle = '#0e1730';
      ctx.strokeStyle = secondaryAccent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12.5, -9, 8, 18, 3);
      ctx.fill();
      ctx.stroke();

      // Main armored chestplate
      ctx.fillStyle = p.hitFlash > 0 ? '#fda4af' : '#162447';
      ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : mainAccent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-7, -11.5, 15.5, 23, 6);
      ctx.fill();
      ctx.stroke();

      // Neon Pulse Core reactor embedded on chest/shoulder line
      const corePulse = 3.2 + Math.sin(animT * 6) * 0.5;
      ctx.fillStyle = novaReady ? CONFIG.COLORS.amber : '#e0faff';
      ctx.beginPath();
      ctx.arc(0.5, 0, corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // --- 4. Off-Hand Stabilizer Arm & Pauldrons ---
      const offArmSwing = Math.sin(p.stridePhase + Math.PI) * 3.8 * moveBlend;
      ctx.save();
      ctx.translate(offArmSwing, -13.5);
      ctx.fillStyle = '#1b2b52';
      ctx.strokeStyle = '#00d9ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-5, -4, 11, 7.5, 3);
      ctx.fill();
      ctx.stroke();
      // Gauntlet forearm extending slightly forward
      ctx.fillStyle = '#e0faff';
      ctx.fillRect(4.5, -2.2, 4.5, 3.6);
      ctx.restore();

      // Left/Right angular shoulder pauldrons
      const drawPauldron = (py, rimColor) => {
        ctx.fillStyle = '#1f2e58';
        ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : rimColor;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-6, py - 4);
        ctx.lineTo(5, py - 5);
        ctx.lineTo(7, py + 1.5);
        ctx.lineTo(-5, py + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      drawPauldron(-11, '#00d9ff');
      drawPauldron(11, '#a855f7');

      // --- 5. Right-Hand Pulse Rifle Weapon Arm ---
      ctx.save();
      const weaponSway = Math.sin(animT * 3.8) * 0.5 * (1 - moveBlend);
      ctx.translate(3 - p.recoil * 4.2, 11.5 + weaponSway);
      // Rifle chassis
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#00d9ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-2, -3.6, 20, 7.2, 2.5);
      ctx.fill();
      ctx.stroke();
      // Glowing plasma rail coil
      ctx.fillStyle = '#67e8f9';
      ctx.shadowColor = '#00d9ff';
      ctx.shadowBlur = 8;
      ctx.fillRect(6, -1.3, 10, 2.6);
      // Muzzle emitter tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(18, 0, 2.1 + p.recoil * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // --- 6. Futuristic Helmet & Glowing Visor ---
      ctx.save();
      ctx.translate(2.5, 0);
      ctx.fillStyle = p.hitFlash > 0 ? '#ffffff' : '#101b36';
      ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : mainAccent;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing cyber visor slit wrapping around front of helmet
      ctx.fillStyle = novaReady ? '#fde68a' : '#67e8f9';
      ctx.shadowColor = novaReady ? '#fbbf24' : '#00d9ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(1.2, 0, 6.2, -0.78, 0.78);
      ctx.arc(-0.8, 0, 4.3, 0.72, -0.72, true);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Sleek helmet fin crest
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(1, -2);
      ctx.lineTo(4, 0);
      ctx.lineTo(1, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    _drawParticles(ctx) {
      for (const p of this.effects.particles) {
        const alpha = Utils.clamp(p.life / p.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.kind === 'shard') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.moveTo(p.size, 0);
          ctx.lineTo(-p.size * 0.6, -p.size * 0.55);
          ctx.lineTo(-p.size * 0.4, p.size * 0.65);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawTexts(ctx) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const t of this.effects.texts) {
        const alpha = Utils.clamp(t.life / t.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${t.size}px 'Orbitron', sans-serif`;
        ctx.fillStyle = t.color;
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 8;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.restore();
    }

    _drawReticle(ctx, x, y, player, time) {
      ctx.save();
      ctx.translate(x, y);
      const r = 12 + (player ? player.recoil * 5 : 0);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.rotate(time * 0.6);

      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI * 0.5);
        ctx.beginPath();
        ctx.moveTo(r * 0.55, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }

      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _polyPath(ctx, pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.closePath();
    }

    _regularPolyPath(ctx, sides, radius) {
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    _hexWithAlpha(hex, alpha) {
      if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  /* ------------------------------------------------------------------------
     8. CORE GAME CONTROLLER & STATE MACHINE
     ------------------------------------------------------------------------ */
  class Game {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.sound = new SoundEngine();
      this.effects = new EffectsSystem();
      this.renderer = new ArenaRenderer(this.canvas, this.effects);
      this.input = new InputManager(this.canvas, (cx, cy) => this.renderer.screenToWorld(cx, cy));

      this.dom = this._collectDom();
      this.mode = 'MENU'; // MENU | PLAYING | UPGRADE | PAUSED | GAMEOVER
      this.autoFire = false;

      this.time = 0;
      this.lastFrameTime = 0;
      this.hitstop = 0;
      this.slowMoTimer = 0;
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
      this.bannerTimer = 0;
      this.vignetteTimer = 0;

      this.score = 0;
      this.bestScore = this._loadBestScore();
      this.wave = 1;
      this.kills = 0;
      this.reflectedCount = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.comboTimer = 0;
      this.waveClearDelay = 0;

      this.player = null;
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.portals = [];
      this.currentUpgradeChoices = [];
      this.spawnQueue = [];
      this.spawnTimer = 0;

      this.ambientMotes = this._createAmbientMotes(38);
      this.attractPulseTimer = 1.4;

      this._bindUI();
      this.input.attach();
      this.renderer.resize();
      window.addEventListener('resize', () => this.renderer.resize());
      if (typeof ResizeObserver !== 'undefined' && this.dom.shell) {
        this._resizeObserver = new ResizeObserver(() => this.renderer.resize());
        this._resizeObserver.observe(this.dom.shell);
      }

      this._syncBestScoreUI();
      this._setMode('MENU');

      this.lastFrameTime = performance.now();
      requestAnimationFrame((now) => this._loop(now));
    }

    _collectDom() {
      return {
        shell: document.getElementById('canvas-shell'),
        hudTop: document.getElementById('hud-top'),
        hudBottom: document.getElementById('hud-bottom'),
        hpText: document.getElementById('hp-text'),
        hpFill: document.getElementById('hp-fill'),
        hpLag: document.getElementById('hp-lag'),
        hpTrack: document.querySelector('.bar-hp'),
        shieldText: document.getElementById('shield-text'),
        shieldFill: document.getElementById('shield-fill'),
        waveValue: document.getElementById('wave-value'),
        enemiesLeft: document.getElementById('enemies-left'),
        comboWrap: document.getElementById('combo-wrap'),
        comboValue: document.getElementById('combo-value'),
        comboBarFill: document.getElementById('combo-bar-fill'),
        scoreValue: document.getElementById('score-value'),
        bestValue: document.getElementById('best-value'),
        menuBestValue: document.getElementById('menu-best-value'),
        btnAutoFire: document.getElementById('btn-autofire'),
        btnMute: document.getElementById('btn-mute'),
        btnPause: document.getElementById('btn-pause'),
        bossBarWrap: document.getElementById('boss-bar-wrap'),
        bossName: document.getElementById('boss-name'),
        bossHpFill: document.getElementById('boss-hp-fill'),
        bossHpLag: document.getElementById('boss-hp-lag'),
        waveBanner: document.getElementById('wave-banner'),
        waveBannerKicker: document.getElementById('wave-banner-kicker'),
        waveBannerTitle: document.getElementById('wave-banner-title'),
        vignette: document.getElementById('hit-vignette'),
        overlayMenu: document.getElementById('overlay-menu'),
        overlayUpgrade: document.getElementById('overlay-upgrade'),
        overlayPause: document.getElementById('overlay-pause'),
        overlayGameOver: document.getElementById('overlay-gameover'),
        upgradeCards: document.getElementById('upgrade-cards'),
        btnStart: document.getElementById('btn-start'),
        btnResume: document.getElementById('btn-resume'),
        btnRestartPause: document.getElementById('btn-restart-pause'),
        btnMenuPause: document.getElementById('btn-menu-pause'),
        btnRetry: document.getElementById('btn-retry'),
        btnMenuGo: document.getElementById('btn-menu-go'),
        goScore: document.getElementById('go-score'),
        goBest: document.getElementById('go-best'),
        goNewBest: document.getElementById('go-new-best'),
        goWave: document.getElementById('go-wave'),
        goKills: document.getElementById('go-kills'),
        goMaxCombo: document.getElementById('go-max-combo'),
        goReflected: document.getElementById('go-reflected'),
        goAugments: document.getElementById('go-augments'),
        abilityPulse: document.getElementById('ability-pulse'),
        cdPulse: document.getElementById('cd-pulse'),
        barPulse: document.getElementById('bar-pulse'),
        abilityDash: document.getElementById('ability-dash'),
        cdDash: document.getElementById('cd-dash'),
        barDash: document.getElementById('bar-dash'),
        abilityNova: document.getElementById('ability-nova'),
        cdNova: document.getElementById('cd-nova'),
        barNova: document.getElementById('bar-nova'),
        energyCard: document.getElementById('energy-card'),
        energyText: document.getElementById('energy-text'),
        barEnergy: document.getElementById('bar-energy'),
        miniKills: document.getElementById('mini-kills'),
        miniDmg: document.getElementById('mini-dmg'),
        miniTier: document.getElementById('mini-tier'),
      };
    }

    _bindUI() {
      this.dom.btnStart.addEventListener('click', () => {
        this.sound.unlock();
        this.startNewRun();
      });

      this.dom.btnResume.addEventListener('click', () => this.togglePause());
      this.dom.btnRestartPause.addEventListener('click', () => this.startNewRun());
      this.dom.btnMenuPause.addEventListener('click', () => this.returnToMenu());
      this.dom.btnRetry.addEventListener('click', () => this.startNewRun());
      this.dom.btnMenuGo.addEventListener('click', () => this.returnToMenu());

      this.dom.btnMute.addEventListener('click', () => {
        this.sound.unlock();
        const muted = this.sound.toggleMute();
        this.dom.btnMute.classList.toggle('is-muted', muted);
        this.dom.btnMute.setAttribute('aria-pressed', String(muted));
      });

      this.dom.btnAutoFire.addEventListener('click', () => this.toggleAutoFire());

      this.dom.btnPause.addEventListener('click', () => {
        if (this.mode === 'PLAYING' || this.mode === 'PAUSED') {
          this.togglePause();
        }
      });

      this.input.listeners.action = (code) => this._handleAction(code);
    }

    _handleAction(code) {
      if (code === 'KeyM') {
        this.sound.unlock();
        const muted = this.sound.toggleMute();
        this.dom.btnMute.classList.toggle('is-muted', muted);
        this.dom.btnMute.setAttribute('aria-pressed', String(muted));
        return;
      }

      if (code === 'KeyT') {
        this.toggleAutoFire();
        return;
      }

      if (this.mode === 'MENU' && (code === 'Enter' || code === 'Space')) {
        this.sound.unlock();
        this.startNewRun();
        return;
      }

      if (this.mode === 'GAMEOVER' && (code === 'KeyR' || code === 'Enter')) {
        this.startNewRun();
        return;
      }

      if (this.mode === 'UPGRADE') {
        if (code === 'Digit1') this._selectUpgrade(0);
        else if (code === 'Digit2') this._selectUpgrade(1);
        else if (code === 'Digit3') this._selectUpgrade(2);
        return;
      }

      if (code === 'KeyP' || code === 'Escape') {
        if (this.mode === 'PLAYING' || this.mode === 'PAUSED') {
          this.togglePause();
        }
        return;
      }

      if (this.mode !== 'PLAYING' || !this.player) return;

      this.sound.unlock();

      if (code === 'Space' || code === 'RightClick' || code === 'KeyE') {
        this.triggerPulseWave();
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.triggerDash();
      } else if (code === 'KeyQ' || code === 'KeyF') {
        this.triggerNova();
      }
    }

    toggleAutoFire() {
      this.autoFire = !this.autoFire;
      this.dom.btnAutoFire.setAttribute('aria-pressed', String(this.autoFire));
      if (this.mode === 'PLAYING' && this.player) {
        this.effects.spawnText(
          this.player.x,
          this.player.y - 30,
          this.autoFire ? 'AUTO-FIRE ON' : 'AUTO-FIRE OFF',
          CONFIG.COLORS.cyan,
          11
        );
      }
    }

    _createAmbientMotes(count) {
      const motes = [];
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * CONFIG.ARENA_W,
          y: Math.random() * CONFIG.ARENA_H,
          vx: Utils.rand(-14, 14),
          vy: Utils.rand(-12, 12),
          r: Utils.rand(1.1, 2.5),
          alpha: Utils.rand(0.18, 0.55),
          twinkle: Utils.rand(1.2, 3.2),
          phase: Math.random() * Math.PI * 2,
          color: Math.random() < 0.56 ? 'rgba(0, 217, 255, ALPHA)' : 'rgba(168, 85, 247, ALPHA)',
        });
      }
      return motes;
    }

    _loadBestScore() {
      try {
        const raw = localStorage.getItem(CONFIG.BEST_SCORE_KEY);
        return raw ? parseInt(raw, 10) || 0 : 0;
      } catch {
        return 0;
      }
    }

    _saveBestScore(val) {
      try {
        localStorage.setItem(CONFIG.BEST_SCORE_KEY, String(val));
      } catch {
        // Ignore storage failures in restricted contexts
      }
    }

    _syncBestScoreUI() {
      const formatted = Utils.padNumber(this.bestScore, 6);
      this.dom.bestValue.textContent = formatted;
      this.dom.menuBestValue.textContent = formatted;
    }

    _setMode(mode) {
      this.mode = mode;
      const isMenu = mode === 'MENU';
      const isModal = mode === 'UPGRADE' || mode === 'PAUSED' || mode === 'GAMEOVER';

      this.dom.overlayMenu.classList.toggle('hidden', !isMenu);
      this.dom.overlayUpgrade.classList.toggle('hidden', mode !== 'UPGRADE');
      this.dom.overlayPause.classList.toggle('hidden', mode !== 'PAUSED');
      this.dom.overlayGameOver.classList.toggle('hidden', mode !== 'GAMEOVER');

      this.dom.hudTop.classList.toggle('is-dimmed', isMenu);
      this.dom.hudBottom.classList.toggle('is-dimmed', isMenu);
      this.dom.shell.classList.toggle('is-menu', isMenu);
      this.dom.shell.classList.toggle('is-modal', isModal);

      if (mode !== 'PLAYING') {
        this.input.clear();
      }
    }

    startNewRun() {
      this.sound.unlock();
      this.effects.reset();
      this.player = createPlayer();
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.portals = [];
      this.spawnQueue = [];

      this.score = 0;
      this.wave = 1;
      this.kills = 0;
      this.reflectedCount = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.comboTimer = 0;
      this.waveClearDelay = 0;
      this.hitstop = 0;
      this.slowMoTimer = 0;
      this.shakeMag = 0;

      this.dom.bossBarWrap.classList.add('hidden');
      this.dom.hpLag.style.width = '100%';
      this.dom.bossHpLag.style.width = '100%';

      this._setMode('PLAYING');
      this._beginWave(1);
      this._updateHUD();
    }

    returnToMenu() {
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.portals = [];
      this.spawnQueue = [];
      this.effects.reset();
      this.dom.bossBarWrap.classList.add('hidden');
      this.dom.waveBanner.classList.remove('is-visible');
      this._setMode('MENU');
    }

    togglePause() {
      if (this.mode === 'PLAYING') {
        this._setMode('PAUSED');
      } else if (this.mode === 'PAUSED') {
        this._setMode('PLAYING');
        this.lastFrameTime = performance.now();
      }
    }

    /* ---------- Wave Director ---------- */
    _beginWave(waveNum) {
      this.wave = waveNum;
      this.spawnQueue = [];
      const isBossWave = waveNum % 5 === 0;

      if (isBossWave) {
        this.spawnQueue.push('boss');
        const escorts = 3 + Math.min(5, Math.floor(waveNum / 2));
        for (let i = 0; i < escorts; i++) {
          this.spawnQueue.push(i % 3 === 0 ? 'charger' : i % 2 === 0 ? 'stalker' : 'striker');
        }
        this._showBanner('OMEGA THREAT DETECTED', `WAVE ${Utils.padNumber(waveNum, 2)}`, true);
        this.sound.waveStart(true);
      } else {
        const count = 5 + waveNum * 2 + Math.floor(waveNum * 0.4);
        for (let i = 0; i < count; i++) {
          const roll = Math.random();
          if (waveNum >= 3 && roll < 0.14) {
            this.spawnQueue.push('bulwark');
          } else if (waveNum >= 2 && roll < 0.30) {
            this.spawnQueue.push('charger');
          } else if (waveNum >= 2 && roll < 0.46) {
            this.spawnQueue.push('splitter');
          } else if (roll < 0.72) {
            this.spawnQueue.push('striker');
          } else {
            this.spawnQueue.push('stalker');
          }
        }
        // Guarantee at least one Charger starting wave 2 and one Bulwark starting wave 3
        if (waveNum === 1) {
          this.spawnQueue.unshift('stalker', 'striker');
        } else if (waveNum === 2 && !this.spawnQueue.includes('charger')) {
          this.spawnQueue.push('charger');
        } else if (waveNum >= 3 && !this.spawnQueue.includes('bulwark')) {
          this.spawnQueue.push('bulwark');
        }
        this._showBanner(
          waveNum === 1 ? 'ARENA INITIALIZED' : 'HOSTILE WAVE INBOUND',
          `WAVE ${Utils.padNumber(waveNum, 2)}`,
          false
        );
        this.sound.waveStart(false);
      }

      this.spawnTimer = 0.25;
      this.effects.spawnGridRipple(CONFIG.ARENA_W * 0.5, CONFIG.ARENA_H * 0.5, 620);
    }

    _showBanner(kicker, title, isBoss = false) {
      this.dom.waveBannerKicker.textContent = kicker;
      this.dom.waveBannerTitle.textContent = title;
      this.dom.waveBanner.classList.toggle('is-boss', isBoss);
      this.dom.waveBanner.classList.add('is-visible');
      this.bannerTimer = 2.05;
    }

    _flashVignette(cls, duration = 0.22) {
      this.dom.vignette.classList.remove('flash-damage', 'flash-nova', 'flash-heal');
      this.dom.vignette.classList.add(cls);
      this.vignetteTimer = duration;
    }

    _addShake(amount) {
      this.shakeMag = Math.min(22, Math.max(this.shakeMag, amount));
    }

    /* ---------- Player Abilities ---------- */
    triggerPulseWave() {
      const p = this.player;
      if (!p || p.pulseTimer > 0) return;
      if (p.energy < CONFIG.PLAYER.pulseEnergyCost) {
        this.effects.spawnText(p.x, p.y - 32, 'LOW ENERGY', CONFIG.COLORS.purple, 11);
        return;
      }

      p.energy = Math.max(0, p.energy - CONFIG.PLAYER.pulseEnergyCost);
      p.pulseTimer = p.pulseCooldown;
      this.sound.pulse();
      this._addShake(9);
      this.effects.spawnWave(p.x, p.y, p.pulseRadius, CONFIG.COLORS.cyan, 6, 0.34);
      this.effects.spawnWave(p.x, p.y, p.pulseRadius * 0.72, '#e0faff', 2.5, 0.24);
      this.effects.spawnGridRipple(p.x, p.y, p.pulseRadius * 1.45);
      this.effects.spawnSparks(p.x, p.y, CONFIG.COLORS.cyan, 20, 120, 340, 0.38, 2.8);

      // Reflect/vaporize hostile projectiles within Pulse radius
      let reflected = 0;
      for (const b of this.projectiles) {
        if (b.friendly) continue;
        const d = Utils.dist(p.x, p.y, b.x, b.y);
        if (d <= p.pulseRadius) {
          b.friendly = true;
          b.reflected = true;
          const speed = Math.hypot(b.vx, b.vy) * 1.85;
          const ang = Utils.angle(p.x, p.y, b.x, b.y);
          b.vx = Math.cos(ang) * speed;
          b.vy = Math.sin(ang) * speed;
          b.damage = p.pulseDamage * 1.25;
          b.color = CONFIG.COLORS.amber;
          b.life = 1.6;
          reflected++;
          this.reflectedCount++;
          this.effects.spawnSparks(b.x, b.y, CONFIG.COLORS.amber, 7, 60, 200, 0.28, 2.4);
        }
      }

      if (reflected > 0) {
        this.sound.reflect();
        this.hitstop = Math.max(this.hitstop, 0.045);
        this.score += reflected * 60 * this.combo;
        p.novaCharge = Math.min(CONFIG.PLAYER.novaChargeNeeded, p.novaCharge + reflected * 6 * p.novaChargeMult);
        this.effects.spawnText(p.x, p.y - 34, `REFLECT ×${reflected}`, CONFIG.COLORS.amber, 14);
      }

      // Damage, stun, and knock back enemies
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const d = Utils.dist(p.x, p.y, e.x, e.y);
        if (d <= p.pulseRadius + e.radius) {
          const ang = Utils.angle(p.x, p.y, e.x, e.y);
          const push = p.pulseKnockback * (1 - e.knockResist) * Utils.lerp(1.15, 0.5, d / p.pulseRadius);
          e.vx += Math.cos(ang) * push;
          e.vy += Math.sin(ang) * push;
          e.stunTimer = Math.max(e.stunTimer, e.type === 'boss' ? 0.15 : 0.45);
          e.telegraphTimer = 0; // Interrupt Striker laser lock
          this._damageEnemy(e, p.pulseDamage, CONFIG.COLORS.cyan);
        }
      }
    }

    triggerDash() {
      const p = this.player;
      if (!p || p.dashTimer > 0 || p.dashActiveTimer > 0) return;
      if (p.energy < CONFIG.PLAYER.dashEnergyCost) {
        this.effects.spawnText(p.x, p.y - 32, 'LOW ENERGY', CONFIG.COLORS.purple, 11);
        return;
      }

      p.energy = Math.max(0, p.energy - CONFIG.PLAYER.dashEnergyCost);
      const mv = this.input.getMoveVector();
      let dx = mv.x;
      let dy = mv.y;
      if (dx === 0 && dy === 0) {
        dx = Math.cos(p.angle);
        dy = Math.sin(p.angle);
      }

      p.dashDirX = dx;
      p.dashDirY = dy;
      p.dashActiveTimer = CONFIG.PLAYER.dashDuration;
      p.dashTimer = p.dashCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, CONFIG.PLAYER.dashDuration + 0.12);
      p.dashPerfectFlash = 0;

      this.sound.dash();
      this._addShake(3.5);
      this.effects.spawnDirectionalSparks(
        p.x,
        p.y,
        Math.atan2(-dy, -dx),
        0.55,
        CONFIG.COLORS.indigo,
        14,
        140,
        360,
        0.3
      );
    }

    triggerNova() {
      const p = this.player;
      if (!p || p.novaCharge < CONFIG.PLAYER.novaChargeNeeded) return;

      p.novaCharge = 0;
      this.sound.nova();
      this.slowMoTimer = 0.28;
      this.hitstop = 0.06;
      this._addShake(16);
      this._flashVignette('flash-nova', 0.4);

      this.effects.spawnWave(p.x, p.y, 760, CONFIG.COLORS.amber, 10, 0.56);
      this.effects.spawnWave(p.x, p.y, 580, CONFIG.COLORS.cyan, 6, 0.44);
      this.effects.spawnGridRipple(p.x, p.y, 900);
      this.effects.spawnSparks(p.x, p.y, CONFIG.COLORS.amber, 42, 180, 560, 0.55, 3.6);
      this.effects.spawnText(p.x, p.y - 42, 'EMP NOVA!', CONFIG.COLORS.amber, 18);

      // Clear all enemy projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const b = this.projectiles[i];
        if (!b.friendly) {
          this.effects.spawnSparks(b.x, b.y, CONFIG.COLORS.amber, 4, 40, 140, 0.22, 2);
          this.projectiles.splice(i, 1);
        }
      }

      // Massive radial damage to all enemies
      const novaDmg = 135 + this.wave * 24;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const ang = Utils.angle(p.x, p.y, e.x, e.y);
        e.vx += Math.cos(ang) * 420 * (1 - e.knockResist);
        e.vy += Math.sin(ang) * 420 * (1 - e.knockResist);
        e.stunTimer = Math.max(e.stunTimer, e.type === 'boss' ? 0.5 : 1.0);
        this._damageEnemy(e, novaDmg, CONFIG.COLORS.amber);
      }

      // Instant pulse cooldown reset
      p.pulseTimer = 0;
    }

    _firePrimary() {
      const p = this.player;
      p.fireTimer = p.fireCooldown;
      p.recoil = 1;
      this.sound.shoot();

      const count = p.multishot;
      const spreadStep = count === 1 ? 0 : 0.11;
      const muzzleX = p.x + Math.cos(p.angle) * (p.radius + 9);
      const muzzleY = p.y + Math.sin(p.angle) * (p.radius + 9);

      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) * 0.5) * spreadStep;
        const a = p.angle + offset;
        this.projectiles.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * p.bulletSpeed,
          vy: Math.sin(a) * p.bulletSpeed,
          radius: p.bulletRadius,
          damage: p.damage,
          color: CONFIG.COLORS.cyan,
          friendly: true,
          reflected: false,
          pierce: p.pierce,
          hitIds: new Set(),
          life: 1.4,
        });
      }

      this.effects.spawnDirectionalSparks(muzzleX, muzzleY, p.angle, 0.38, CONFIG.COLORS.cyanBright, 3, 90, 220, 0.14);
    }

    /* ---------- Damage, Combos & Drops ---------- */
    _damageEnemy(enemy, amount, flashColor = '#e0faff') {
      const idx = this.enemies.indexOf(enemy);
      if (idx === -1) return;

      enemy.hp -= amount;
      enemy.health = Math.max(0, enemy.hp);
      enemy.hitFlash = 0.085;
      if (!enemy.aggroed) {
        enemy.aggroed = true;
        enemy.alertFlash = 0.55;
      }
      this.sound.hit();

      if (enemy.hp <= 0) {
        this._killEnemy(enemy, idx);
      } else {
        this.effects.spawnSparks(enemy.x, enemy.y, flashColor, 4, 60, 170, 0.22, 2.1);
      }
    }

    _killEnemy(enemy, idx) {
      this.enemies.splice(idx, 1);
      this.kills++;

      // Combo bump
      if (this.comboTimer > 0) {
        this.combo = Math.min(CONFIG.COMBO.maxMultiplier, this.combo + 1);
      } else {
        this.combo = 1;
      }
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.comboTimer = CONFIG.COMBO.window;

      const pts = enemy.score * this.combo;
      this.score += pts;

      // Faster Pulse recharge & energy recovery on kills
      if (this.player) {
        this.player.pulseTimer = Math.max(0, this.player.pulseTimer - 0.22);
        this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 4);
        this.player.novaCharge = Math.min(
          CONFIG.PLAYER.novaChargeNeeded,
          this.player.novaCharge + enemy.novaCharge * this.player.novaChargeMult
        );
      }

      const isHeavy = enemy.type === 'bulwark' || enemy.type === 'boss';
      this.sound.kill(isHeavy);
      this._addShake(enemy.type === 'boss' ? 20 : isHeavy ? 8 : 3.2);
      if (isHeavy) {
        this.hitstop = Math.max(this.hitstop, enemy.type === 'boss' ? 0.12 : 0.035);
      }

      this.effects.spawnShards(enemy.x, enemy.y, enemy.color, enemy.type === 'boss' ? 28 : isHeavy ? 14 : 8);
      this.effects.spawnSparks(enemy.x, enemy.y, enemy.core, enemy.type === 'boss' ? 40 : 12, 90, enemy.type === 'boss' ? 460 : 280, 0.45, enemy.type === 'boss' ? 3.8 : 2.6);
      this.effects.spawnWave(enemy.x, enemy.y, enemy.type === 'boss' ? 220 : enemy.radius * 2.5, enemy.color, enemy.type === 'boss' ? 6 : 2.5, enemy.type === 'boss' ? 0.5 : 0.24);
      this.effects.spawnText(enemy.x, enemy.y - 6, `+${pts}`, this.combo >= 4 ? CONFIG.COLORS.amber : '#e0faff', isHeavy ? 16 : 12);

      // Splitter spawns 2 agile shardlings
      if (enemy.type === 'splitter') {
        for (let k = 0; k < 2; k++) {
          const ang = Math.random() * Math.PI * 2;
          const child = createEnemy(
            'shardling',
            Utils.clamp(enemy.x + Math.cos(ang) * 18, CONFIG.ARENA_WALL + 16, CONFIG.ARENA_W - CONFIG.ARENA_WALL - 16),
            Utils.clamp(enemy.y + Math.sin(ang) * 18, CONFIG.ARENA_WALL + 16, CONFIG.ARENA_H - CONFIG.ARENA_WALL - 16),
            this.wave
          );
          for (const ob of CONFIG.ARENA_OBSTACLES) {
            Utils.resolveCircleRect(child, ob, 2);
          }
          child.vx = Math.cos(ang) * 180;
          child.vy = Math.sin(ang) * 180;
          this.enemies.push(child);
        }
      }

      // Drop energy shards
      const shardCount = enemy.type === 'boss' ? 12 : isHeavy ? 3 : 1;
      for (let s = 0; s < shardCount; s++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Utils.rand(55, 160);
        this.pickups.push({
          kind: 'energy',
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          value: enemy.type === 'boss' ? 30 : 12,
          phase: Math.random() * Math.PI * 2,
          life: 14,
        });
      }

      // Health cell chance
      const dropChance = enemy.type === 'boss' ? 1 : enemy.type === 'bulwark' ? 0.42 : 0.08;
      if (Math.random() < dropChance) {
        this.pickups.push({
          kind: 'health',
          x: enemy.x,
          y: enemy.y,
          vx: Utils.rand(-40, 40),
          vy: Utils.rand(-40, 40),
          value: enemy.type === 'boss' ? 35 : 18,
          phase: Math.random() * Math.PI * 2,
          life: 18,
        });
      }

      if (enemy.type === 'boss') {
        this.dom.bossBarWrap.classList.add('hidden');
        this.effects.spawnGridRipple(enemy.x, enemy.y, 900);
      }

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this._syncBestScoreUI();
      }
    }

    _damagePlayer(amount, sourceX, sourceY) {
      const p = this.player;
      if (!p || p.invulnTimer > 0 || this.mode !== 'PLAYING') return;

      p.invulnTimer = CONFIG.PLAYER.invulnAfterHit;
      p.shieldTimer = p.shieldRegenDelay;
      p.hitFlash = 0.16;

      let remaining = amount;
      if (p.shield > 0) {
        const absorbed = Math.min(p.shield, remaining);
        p.shield -= absorbed;
        remaining -= absorbed;
      }
      if (remaining > 0) {
        p.hp = Math.max(0, p.hp - remaining);
        p.health = p.hp;
      }

      // Knockback nudge away from source
      const ang = Utils.angle(sourceX, sourceY, p.x, p.y);
      p.vx += Math.cos(ang) * 260;
      p.vy += Math.sin(ang) * 260;

      this.sound.playerHit();
      this._addShake(11);
      this._flashVignette('flash-damage', 0.24);
      this.effects.spawnSparks(p.x, p.y, CONFIG.COLORS.crimson, 14, 90, 290, 0.36, 2.8);
      this.effects.spawnText(p.x, p.y - 26, `-${Math.round(amount)}`, CONFIG.COLORS.crimson, 14);

      if (p.hp <= 0) {
        this._triggerGameOver();
      }
    }

    _triggerGameOver() {
      const p = this.player;
      const isNewBest = this.score >= this.bestScore && this.score > 0;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      this._saveBestScore(this.bestScore);
      this._syncBestScoreUI();

      this.sound.gameOver();
      if (p) {
        this.effects.spawnShards(p.x, p.y, CONFIG.COLORS.cyan, 22);
        this.effects.spawnWave(p.x, p.y, 240, CONFIG.COLORS.crimson, 6, 0.55);
      }

      this.dom.bossBarWrap.classList.add('hidden');
      this.dom.goScore.textContent = Utils.padNumber(this.score, 6);
      this.dom.goBest.textContent = Utils.padNumber(this.bestScore, 6);
      this.dom.goNewBest.classList.toggle('hidden', !isNewBest);
      this.dom.goWave.textContent = Utils.padNumber(this.wave, 2);
      this.dom.goKills.textContent = String(this.kills);
      this.dom.goMaxCombo.textContent = `x${this.maxCombo}`;
      this.dom.goReflected.textContent = String(this.reflectedCount);
      this.dom.goAugments.textContent = String(p ? p.augmentCount : 0);

      this._setMode('GAMEOVER');
    }

    /* ---------- Upgrade Draft System ---------- */
    _openUpgradePicker() {
      const p = this.player;
      const eligible = CONFIG.UPGRADES.filter((u) => (p.augments[u.id] || 0) < u.maxStacks);
      const pool = eligible.length >= 3 ? [...eligible] : [...CONFIG.UPGRADES];

      // Shuffle and take 3
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this.currentUpgradeChoices = pool.slice(0, 3);

      this.dom.upgradeCards.innerHTML = '';
      this.currentUpgradeChoices.forEach((upg, idx) => {
        const lvl = (p.augments[upg.id] || 0) + 1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'upgrade-card';
        btn.setAttribute('data-accent', upg.accent);
        btn.innerHTML = `
          <div class="upgrade-top-row">
            <span class="upgrade-tag">${upg.tag} · LV${lvl}</span>
            <span class="upgrade-key">[${idx + 1}]</span>
          </div>
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.desc}</div>
          <div class="upgrade-effect">${upg.effect}</div>
        `;
        btn.addEventListener('click', () => this._selectUpgrade(idx));
        this.dom.upgradeCards.appendChild(btn);
      });

      this._setMode('UPGRADE');
    }

    _selectUpgrade(idx) {
      const upg = this.currentUpgradeChoices[idx];
      if (!upg || !this.player) return;

      upg.apply(this.player);
      this.player.augments[upg.id] = (this.player.augments[upg.id] || 0) + 1;
      this.player.augmentCount++;

      // Small wave clear hull top-up
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 10);

      this.sound.upgrade();
      this.effects.spawnWave(this.player.x, this.player.y, 160, CONFIG.COLORS.cyan, 4, 0.36);
      this.effects.spawnText(this.player.x, this.player.y - 34, upg.name, CONFIG.COLORS.cyanBright, 13);

      this._setMode('PLAYING');
      this._beginWave(this.wave + 1);
      this._updateHUD();
      this.lastFrameTime = performance.now();
    }

    /* ---------- Main Update Loop ---------- */
    _loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Utils.clamp(rawDt, 0, CONFIG.MAX_DT);

      this.time += dt;

      // Update ambient motes always
      for (const m of this.ambientMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x < 0) m.x += CONFIG.ARENA_W;
        if (m.x > CONFIG.ARENA_W) m.x -= CONFIG.ARENA_W;
        if (m.y < 0) m.y += CONFIG.ARENA_H;
        if (m.y > CONFIG.ARENA_H) m.y -= CONFIG.ARENA_H;
      }

      if (this.mode === 'MENU') {
        this.attractPulseTimer -= dt;
        if (this.attractPulseTimer <= 0) {
          this.attractPulseTimer = Utils.rand(1.8, 2.8);
          const rx = Utils.rand(220, CONFIG.ARENA_W - 220);
          const ry = Utils.rand(140, CONFIG.ARENA_H - 140);
          this.effects.spawnGridRipple(rx, ry, 420);
          this.effects.spawnWave(rx, ry, 180, 'rgba(34, 211, 238, 0.32)', 2, 0.65);
        }
        this.effects.update(dt);
      } else if (this.mode === 'PLAYING') {
        this._updateGameplay(dt);
      } else {
        // Keep fading effects slightly crisp on game over
        if (this.mode === 'GAMEOVER') {
          this.effects.update(dt * 0.6);
        }
      }

      // Transient banner & vignette timers
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.dom.waveBanner.classList.remove('is-visible');
        }
      }
      if (this.vignetteTimer > 0) {
        this.vignetteTimer -= dt;
        if (this.vignetteTimer <= 0) {
          this.dom.vignette.classList.remove('flash-damage', 'flash-nova', 'flash-heal');
        }
      }

      // Decay screen shake
      if (this.shakeMag > 0.1) {
        this.shakeX = Utils.rand(-this.shakeMag, this.shakeMag);
        this.shakeY = Utils.rand(-this.shakeMag, this.shakeMag);
        this.shakeMag *= Math.exp(-13 * dt);
      } else {
        this.shakeMag = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }

      this.renderer.render({
        mode: this.mode,
        time: this.time,
        shakeX: this.shakeX,
        shakeY: this.shakeY,
        ambientMotes: this.ambientMotes,
        player: this.player,
        enemies: this.enemies,
        projectiles: this.projectiles,
        pickups: this.pickups,
        portals: this.portals,
        input: this.input,
      });

      requestAnimationFrame((t) => this._loop(t));
    }

    _updateGameplay(rawDt) {
      if (this.hitstop > 0) {
        this.hitstop -= rawDt;
        return;
      }

      let timeScale = 1;
      if (this.slowMoTimer > 0) {
        this.slowMoTimer -= rawDt;
        timeScale = 0.48;
      }
      const dt = rawDt * timeScale;

      this._updatePlayer(dt);
      this._updateSpawner(dt);
      this._updateEnemies(dt);
      this._updateProjectiles(dt);
      this._updatePickups(dt);
      this.effects.update(dt);

      // Combo decay
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 1;
          this.comboTimer = 0;
        }
      }

      // Check wave clear
      const remaining = this.spawnQueue.length + this.portals.length + this.enemies.length;
      if (remaining === 0) {
        this.waveClearDelay += rawDt;
        if (this.waveClearDelay >= 0.9) {
          this.waveClearDelay = 0;
          this._openUpgradePicker();
        }
      } else {
        this.waveClearDelay = 0;
      }

      this._updateHUD();
    }

    _updatePlayer(dt) {
      const p = this.player;
      if (!p) return;

      p.fireTimer = Math.max(0, p.fireTimer - dt);
      p.pulseTimer = Math.max(0, p.pulseTimer - dt);
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.recoil = Math.max(0, p.recoil - dt * 8);
      p.hitFlash = Math.max(0, p.hitFlash - dt);

      // Shield regeneration
      if (p.shield < p.maxShield) {
        if (p.shieldTimer > 0) {
          p.shieldTimer -= dt;
        } else {
          p.shield = Math.min(p.maxShield, p.shield + dt * 9.5);
        }
      }

      // Core signature mechanic: charge Energy ONLY while staying near dangerous enemies
      const chargeSources = [];
      let rawChargeRate = 0;
      const chargeR = p.chargeRadius;

      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        const edgeDist = Utils.dist(p.x, p.y, e.x, e.y) - e.radius;
        if (edgeDist <= chargeR) {
          chargeSources.push(e);
          const proximityFactor = Utils.lerp(1.25, 0.65, Utils.clamp(edgeDist / chargeR, 0, 1));
          const dangerMult = e.type === 'boss'
            ? 1.75
            : e.type === 'bulwark' || e.type === 'charger'
              ? 1.35
              : 1.0;
          rawChargeRate += CONFIG.PLAYER.chargeRatePerEnemy * proximityFactor * dangerMult;
        }
      }

      p.chargeSources = chargeSources;
      if (chargeSources.length > 0) {
        const cappedRate = Math.min(CONFIG.PLAYER.chargeRateMax, rawChargeRate) * p.chargeRateMult;
        p.isCharging = true;
        p.chargeRate = cappedRate;
        if (p.energy < p.maxEnergy) {
          p.energy = Math.min(p.maxEnergy, p.energy + cappedRate * dt);
          p.novaCharge = Math.min(CONFIG.PLAYER.novaChargeNeeded, p.novaCharge + cappedRate * 0.14 * dt * p.novaChargeMult);
        }
        p.chargeAudioTimer -= dt;
        if (p.chargeAudioTimer <= 0 && p.energy < p.maxEnergy) {
          p.chargeAudioTimer = 0.28;
          this.sound.chargeTick(p.energy / p.maxEnergy);
        }
      } else {
        // Immediately stop charging when the player moves outside the danger zone
        p.isCharging = false;
        p.chargeRate = 0;
        p.chargeAudioTimer = 0;
      }

      // Aim & facing direction
      if (this.input.mouseActive) {
        p.angle = Utils.angle(p.x, p.y, this.input.mouseX, this.input.mouseY);
        p.facingSign = Math.cos(p.angle) >= 0 ? 1 : -1;
      }

      // Movement / Dash with crisp counter-steering & smooth deceleration
      const mv = this.input.getMoveVector();
      if (p.dashActiveTimer > 0) {
        p.dashActiveTimer -= dt;
        p.dirX = p.dashDirX;
        p.dirY = p.dashDirY;
        p.vx = p.dashDirX * CONFIG.PLAYER.dashSpeed;
        p.vy = p.dashDirY * CONFIG.PLAYER.dashSpeed;
        p.afterimageTimer -= dt;
        if (p.afterimageTimer <= 0) {
          p.afterimageTimer = 0.028;
          this.effects.spawnAfterimage(p.x, p.y, p.angle, p.radius, CONFIG.COLORS.indigo);
        }
      } else if (mv.x !== 0 || mv.y !== 0) {
        p.dirX = mv.x;
        p.dirY = mv.y;
        // Smoothly rotate warrior toward travel direction when playing keyboard-only
        if (!this.input.mouseActive) {
          const targetAngle = Math.atan2(mv.y, mv.x);
          p.angle = Utils.lerpAngle(p.angle, targetAngle, 1 - Math.exp(-18 * dt));
          p.facingSign = Math.cos(p.angle) >= 0 ? 1 : -1;
        }
        const targetVx = mv.x * p.speed;
        const targetVy = mv.y * p.speed;
        // Boost acceleration when reversing direction for snappy turnaround feel
        const reversing = p.vx * mv.x + p.vy * mv.y < 0;
        const rate = reversing ? CONFIG.PLAYER.turnAccel : CONFIG.PLAYER.accel;
        const blend = 1 - Math.exp(-rate * dt);
        p.vx = Utils.lerp(p.vx, targetVx, blend);
        p.vy = Utils.lerp(p.vy, targetVy, blend);
      } else {
        const damp = Math.exp(-CONFIG.PLAYER.friction * dt);
        p.vx *= damp;
        p.vy *= damp;
        if (Math.hypot(p.vx, p.vy) < 4) {
          p.vx = 0;
          p.vy = 0;
        }
      }

      // Sub-stepped integration prevents wall/barrier tunneling during high-speed dashes
      const minX = CONFIG.ARENA_WALL + p.radius + 2;
      const maxX = CONFIG.ARENA_W - CONFIG.ARENA_WALL - p.radius - 2;
      const minY = CONFIG.ARENA_WALL + p.radius + 2;
      const maxY = CONFIG.ARENA_H - CONFIG.ARENA_WALL - p.radius - 2;
      const totalDist = Math.hypot(p.vx * dt, p.vy * dt);
      const subSteps = Math.max(1, Math.ceil(totalDist / 10));
      const stepDt = dt / subSteps;

      for (let s = 0; s < subSteps; s++) {
        p.x += p.vx * stepDt;
        p.y += p.vy * stepDt;

        // Strictly contain player inside arena perimeter walls and cancel outward push
        if (p.x < minX) {
          p.x = minX;
          if (p.vx < 0) p.vx = 0;
        } else if (p.x > maxX) {
          p.x = maxX;
          if (p.vx > 0) p.vx = 0;
        }
        if (p.y < minY) {
          p.y = minY;
          if (p.vy < 0) p.vy = 0;
        } else if (p.y > maxY) {
          p.y = maxY;
          if (p.vy > 0) p.vy = 0;
        }

        // Resolve collisions against elevated platforms & barriers
        for (const ob of CONFIG.ARENA_OBSTACLES) {
          Utils.resolveCircleRect(p, ob, 1);
        }
      }

      // Keep explicit gameplay state objects in sync
      p.position.x = p.x;
      p.position.y = p.y;
      p.direction.x = p.dirX;
      p.direction.y = p.dirY;
      p.direction.angle = p.angle;
      p.health = p.hp;

      // Update idle vs movement sprite animation timers (reverse stride when walking backward)
      p.animTime += dt;
      const moveSpeed = Math.hypot(p.vx, p.vy);
      const isMoving = moveSpeed > 18;
      const targetBlend = p.dashActiveTimer > 0 ? 1 : Utils.clamp(moveSpeed / Math.max(1, p.speed), 0, 1);
      p.moveBlend = Utils.lerp(p.moveBlend, targetBlend, 1 - Math.exp(-14 * dt));
      p.animState = p.dashActiveTimer > 0 ? 'dash' : isMoving ? 'move' : 'idle';

      if (isMoving || p.dashActiveTimer > 0) {
        const forwardDot = p.vx * Math.cos(p.angle) + p.vy * Math.sin(p.angle);
        const strideSign = forwardDot < -10 ? -1 : 1;
        p.stridePhase += dt * strideSign * (p.dashActiveTimer > 0 ? 18 : 10 + targetBlend * 6.5);
        p.stepSparkTimer -= dt;
        if (p.stepSparkTimer <= 0 && p.dashActiveTimer <= 0) {
          p.stepSparkTimer = 0.13;
          const tailX = p.x - (p.vx / Math.max(1, moveSpeed)) * 10;
          const tailY = p.y - (p.vy / Math.max(1, moveSpeed)) * 10 + 8;
          this.effects.spawnSparks(tailX, tailY, 'rgba(0, 217, 255, 0.72)', 2, 18, 56, 0.22, 1.8);
        }
      }

      // Primary fire
      const firing = this.input.mouseDown || this.autoFire || this.input.isDown('KeyJ');
      if (firing && p.fireTimer <= 0) {
        this._firePrimary();
      }
    }

    _updateSpawner(dt) {
      // Process active portals
      for (let i = this.portals.length - 1; i >= 0; i--) {
        const pt = this.portals[i];
        pt.timer -= dt;
        if (pt.timer <= 0) {
          const enemy = createEnemy(pt.type, pt.x, pt.y, this.wave);
          this.enemies.push(enemy);
          this.effects.spawnWave(pt.x, pt.y, enemy.radius * 2.3, enemy.color, 2.2, 0.25);
          this.portals.splice(i, 1);
        }
      }

      if (this.spawnQueue.length === 0) return;

      const maxConcurrent = Math.min(20, 6 + this.wave * 2);
      if (this.enemies.length + this.portals.length >= maxConcurrent) return;

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const type = this.spawnQueue.shift();
        const pos = this._pickSpawnPosition(type);
        this.portals.push({
          type,
          x: pos.x,
          y: pos.y,
          duration: type === 'boss' ? 1.45 : 0.85,
          timer: type === 'boss' ? 1.45 : 0.85,
        });
        this.spawnTimer = type === 'boss' ? 1.4 : Math.max(0.32, 0.92 - this.wave * 0.045);
      }
    }

    _pickSpawnPosition(type) {
      const clearance = CONFIG.ENEMIES[type].radius + 22;
      const margin = CONFIG.ARENA_WALL + clearance;
      const p = this.player;
      for (let tries = 0; tries < 40; tries++) {
        const x = Utils.rand(margin, CONFIG.ARENA_W - margin);
        const y = Utils.rand(margin, CONFIG.ARENA_H - margin);
        if (p && Utils.dist(x, y, p.x, p.y) < (type === 'boss' ? 280 : 210)) continue;

        let blocked = false;
        for (const ob of CONFIG.ARENA_OBSTACLES) {
          if (Utils.circleHitsRect(x, y, clearance, ob)) {
            blocked = true;
            break;
          }
        }
        if (!blocked) return { x, y };
      }
      return { x: CONFIG.ARENA_W - margin, y: CONFIG.ARENA_H * 0.5 };
    }

    _updateEnemies(dt) {
      const p = this.player;
      if (!p) return;

      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        e.hitFlash = Math.max(0, e.hitFlash - dt);
        e.alertFlash = Math.max(0, e.alertFlash - dt);
        e.animTime += dt;

        const currSpeed = Math.hypot(e.vx, e.vy);
        e.moveCycle += dt * (3.2 + (currSpeed / Math.max(1, e.speed)) * 6.5);

        const toPlayerAngle = Utils.angle(e.x, e.y, p.x, p.y);
        const d = Utils.dist(e.x, e.y, p.x, p.y);

        // Proximity detection AI with hysteresis so enemies spot and pursue the player reliably
        if (!e.aggroed && d <= e.detectRange) {
          e.aggroed = true;
          e.alertFlash = 0.55;
          e.state = e.type === 'striker' ? 'strafe' : 'chase';
          this.effects.spawnWave(e.x, e.y, e.radius * 1.9, e.color, 1.6, 0.24);
        } else if (
          e.aggroed &&
          e.type !== 'boss' &&
          e.type !== 'shardling' &&
          e.state !== 'charge' &&
          e.state !== 'telegraph' &&
          e.hp >= e.maxHp &&
          d > e.detectRange * 1.65
        ) {
          e.aggroed = false;
          e.state = 'patrol';
        }

        if (e.stunTimer > 0) {
          e.state = 'stunned';
          e.stunTimer -= dt;
          e.telegraphTimer = 0;
          const damp = Math.exp(-5 * dt);
          e.vx *= damp;
          e.vy *= damp;
        } else if (!e.aggroed && e.state === 'patrol') {
          // Smooth arena patrol inside inner boundaries while player is outside detect range
          e.patrolTimer -= dt;
          const pDist = Utils.dist(e.x, e.y, e.patrolTargetX, e.patrolTargetY);
          if (e.patrolTimer <= 0 || pDist < 28) {
            const pad = CONFIG.ARENA_WALL + e.radius + 26;
            e.patrolTargetX = Utils.rand(pad, CONFIG.ARENA_W - pad);
            e.patrolTargetY = Utils.rand(pad, CONFIG.ARENA_H - pad);
            e.patrolTimer = Utils.rand(2.0, 4.0);
          }
          const patrolAng = Utils.angle(e.x, e.y, e.patrolTargetX, e.patrolTargetY);
          const patrolSpeed = e.speed * 0.52;
          e.vx = Utils.lerp(e.vx, Math.cos(patrolAng) * patrolSpeed, 1 - Math.exp(-3.6 * dt));
          e.vy = Utils.lerp(e.vy, Math.sin(patrolAng) * patrolSpeed, 1 - Math.exp(-3.6 * dt));
          e.angle = Utils.lerpAngle(e.angle, patrolAng, 1 - Math.exp(-4.5 * dt));
        } else if (e.type === 'stalker' || e.type === 'shardling' || e.type === 'bulwark') {
          e.state = 'chase';
          const desiredVx = Math.cos(toPlayerAngle) * e.speed;
          const desiredVy = Math.sin(toPlayerAngle) * e.speed;
          const accel = e.type === 'bulwark' ? 4.2 : e.type === 'shardling' ? 7.4 : 6.2;
          e.vx = Utils.lerp(e.vx, desiredVx, 1 - Math.exp(-accel * dt));
          e.vy = Utils.lerp(e.vy, desiredVy, 1 - Math.exp(-accel * dt));
          e.angle = Utils.lerpAngle(e.angle, toPlayerAngle, 1 - Math.exp(-10 * dt));
        } else if (e.type === 'splitter') {
          e.state = 'chase';
          const desiredVx = Math.cos(toPlayerAngle) * e.speed;
          const desiredVy = Math.sin(toPlayerAngle) * e.speed;
          e.vx = Utils.lerp(e.vx, desiredVx, 1 - Math.exp(-4.8 * dt));
          e.vy = Utils.lerp(e.vy, desiredVy, 1 - Math.exp(-4.8 * dt));
          e.angle = Utils.lerpAngle(e.angle, toPlayerAngle, 1 - Math.exp(-8 * dt));
        } else if (e.type === 'charger') {
          const def = CONFIG.ENEMIES.charger;
          if (e.state === 'telegraph') {
            e.telegraphTimer -= dt;
            e.vx *= Math.exp(-9 * dt);
            e.vy *= Math.exp(-9 * dt);
            e.angle = e.telegraphAngle;
            if (e.telegraphTimer <= 0) {
              e.state = 'charge';
              e.stateTimer = def.chargeDuration;
              e.chargeDirX = Math.cos(e.telegraphAngle);
              e.chargeDirY = Math.sin(e.telegraphAngle);
              e.vx = e.chargeDirX * def.chargeSpeed;
              e.vy = e.chargeDirY * def.chargeSpeed;
              this.effects.spawnDirectionalSparks(e.x, e.y, e.telegraphAngle + Math.PI, 0.5, e.color, 10, 90, 220, 0.25);
            }
          } else if (e.state === 'charge') {
            e.stateTimer -= dt;
            e.vx = e.chargeDirX * def.chargeSpeed;
            e.vy = e.chargeDirY * def.chargeSpeed;
            e.angle = e.telegraphAngle;
            if (e.stateTimer <= 0) {
              e.state = 'recover';
              e.stateTimer = def.recoverDuration;
              e.aiTimer = def.chargeCooldown;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            e.vx *= Math.exp(-6.5 * dt);
            e.vy *= Math.exp(-6.5 * dt);
            e.angle = Utils.lerpAngle(e.angle, toPlayerAngle, 1 - Math.exp(-5 * dt));
            if (e.stateTimer <= 0) {
              e.state = 'chase';
            }
          } else {
            e.state = 'chase';
            const desiredVx = Math.cos(toPlayerAngle) * e.speed;
            const desiredVy = Math.sin(toPlayerAngle) * e.speed;
            e.vx = Utils.lerp(e.vx, desiredVx, 1 - Math.exp(-5.2 * dt));
            e.vy = Utils.lerp(e.vy, desiredVy, 1 - Math.exp(-5.2 * dt));
            e.angle = Utils.lerpAngle(e.angle, toPlayerAngle, 1 - Math.exp(-9 * dt));

            e.aiTimer -= dt;
            if (e.aiTimer <= 0 && d < 420) {
              e.state = 'telegraph';
              e.telegraphAngle = toPlayerAngle;
              e.telegraphTimer = def.telegraphTime;
            }
          }
        } else if (e.type === 'striker') {
          const def = CONFIG.ENEMIES.striker;
          e.angle = Utils.lerpAngle(e.angle, toPlayerAngle, 1 - Math.exp(-10 * dt));

          if (e.telegraphTimer > 0) {
            e.state = 'telegraph';
            e.telegraphTimer -= dt;
            e.vx *= Math.exp(-6 * dt);
            e.vy *= Math.exp(-6 * dt);
            if (e.telegraphTimer <= 0) {
              this._fireEnemyProjectile(e.x, e.y, e.telegraphAngle, def.projectileSpeed, 14, CONFIG.COLORS.magenta, 6.2);
              e.aiTimer = def.fireInterval;
              e.state = 'strafe';
            }
          } else {
            e.state = 'strafe';
            let moveAngle = toPlayerAngle + Math.PI * 0.5 * e.strafeDir;
            if (d > def.preferredRange + 70) moveAngle = toPlayerAngle;
            else if (d < def.preferredRange - 70) moveAngle = toPlayerAngle + Math.PI;
            e.vx = Utils.lerp(e.vx, Math.cos(moveAngle) * e.speed, 1 - Math.exp(-5 * dt));
            e.vy = Utils.lerp(e.vy, Math.sin(moveAngle) * e.speed, 1 - Math.exp(-5 * dt));

            e.aiTimer -= dt;
            if (e.aiTimer <= 0) {
              e.state = 'telegraph';
              e.telegraphTimer = def.telegraphTime;
              e.telegraphAngle = toPlayerAngle;
            }
          }
        } else if (e.type === 'boss') {
          e.state = e.phase >= 2 ? 'overdrive' : 'chase';
          this._updateBossAI(e, p, d, toPlayerAngle, dt);
        }

        // Soft separation so enemies don't stack on top of one another
        for (let j = i + 1; j < this.enemies.length; j++) {
          const o = this.enemies[j];
          const minDist = e.radius + o.radius + 4;
          const dist = Utils.dist(e.x, e.y, o.x, o.y);
          if (dist > 0 && dist < minDist) {
            const overlap = (minDist - dist) * 0.5;
            const nx = (o.x - e.x) / dist;
            const ny = (o.y - e.y) / dist;
            const wE = e.type === 'boss' ? 0.1 : 0.5;
            const wO = o.type === 'boss' ? 0.1 : 0.5;
            e.x -= nx * overlap * wE;
            e.y -= ny * overlap * wE;
            o.x += nx * overlap * wO;
            o.y += ny * overlap * wO;
          }
        }

        // Sub-stepped displacement guarantees airtight arena boundary & obstacle containment
        const eMinX = CONFIG.ARENA_WALL + e.radius + 2;
        const eMaxX = CONFIG.ARENA_W - CONFIG.ARENA_WALL - e.radius - 2;
        const eMinY = CONFIG.ARENA_WALL + e.radius + 2;
        const eMaxY = CONFIG.ARENA_H - CONFIG.ARENA_WALL - e.radius - 2;
        const eStepDist = Math.hypot(e.vx * dt, e.vy * dt);
        const eSubSteps = Math.max(1, Math.ceil(eStepDist / 12));
        const eStepDt = dt / eSubSteps;
        let hitWall = false;
        let hitObstacle = false;

        for (let s = 0; s < eSubSteps; s++) {
          e.x += e.vx * eStepDt;
          e.y += e.vy * eStepDt;

          if (e.x < eMinX) {
            e.x = eMinX;
            if (e.vx < 0) e.vx = 0;
            hitWall = true;
          } else if (e.x > eMaxX) {
            e.x = eMaxX;
            if (e.vx > 0) e.vx = 0;
            hitWall = true;
          }
          if (e.y < eMinY) {
            e.y = eMinY;
            if (e.vy < 0) e.vy = 0;
            hitWall = true;
          } else if (e.y > eMaxY) {
            e.y = eMaxY;
            if (e.vy > 0) e.vy = 0;
            hitWall = true;
          }

          for (const ob of CONFIG.ARENA_OBSTACLES) {
            if (Utils.resolveCircleRect(e, ob, 1)) {
              hitObstacle = true;
              if (e.type !== 'charger' || e.state !== 'charge') {
                const cx = ob.x + ob.w * 0.5;
                const cy = ob.y + ob.h * 0.5;
                if (ob.kind === 'platform') {
                  e.x += (e.x >= cx ? 1 : -1) * 48 * eStepDt;
                } else {
                  e.y += (e.y >= cy ? 1 : -1) * 48 * eStepDt;
                }
              }
            }
          }
        }

        // Final boundary clamp after separation / obstacle sliding
        e.x = Utils.clamp(e.x, eMinX, eMaxX);
        e.y = Utils.clamp(e.y, eMinY, eMaxY);

        if ((hitWall || hitObstacle) && e.type === 'charger' && e.state === 'charge') {
          e.state = 'recover';
          e.stateTimer = CONFIG.ENEMIES.charger.recoverDuration + 0.25;
          e.aiTimer = CONFIG.ENEMIES.charger.chargeCooldown;
          e.vx = 0;
          e.vy = 0;
          this._addShake(5);
          this.effects.spawnSparks(e.x, e.y, e.color, 10, 80, 220, 0.28, 2.5);
        } else if (hitWall && e.state === 'patrol') {
          // Pick a fresh interior waypoint when bumping a perimeter wall while patrolling
          e.patrolTimer = 0;
        }

        // Sync explicit enemy state fields
        e.position.x = e.x;
        e.position.y = e.y;
        e.direction.angle = e.angle;
        e.direction.x = Math.cos(e.angle);
        e.direction.y = Math.sin(e.angle);
        e.health = e.hp;

        // Contact damage against player
        const contactDist = e.radius + p.radius - 3;
        if (Utils.distSq(e.x, e.y, p.x, p.y) <= contactDist * contactDist) {
          this._damagePlayer(e.damage, e.x, e.y);
        }
      }
    }

    _updateBossAI(e, p, d, toPlayerAngle, dt) {
      e.orbitAngle += dt * (e.phase >= 2 ? 2.4 : 1.4);
      if (e.hp <= e.maxHp * 0.5 && e.phase === 1) {
        e.phase = 2;
        this.effects.spawnWave(e.x, e.y, 260, CONFIG.COLORS.amber, 7, 0.45);
        this.effects.spawnText(e.x, e.y - e.radius - 20, 'PHASE II', CONFIG.COLORS.amber, 16);
        this.sound.waveStart(true);
        this._addShake(10);
      }

      // Orbit-approach movement
      const targetSpd = e.phase >= 2 ? e.speed * 1.24 : e.speed;
      const mvAng = d > 220 ? toPlayerAngle : toPlayerAngle + Math.PI * 0.42;
      e.vx = Utils.lerp(e.vx, Math.cos(mvAng) * targetSpd, 1 - Math.exp(-3.6 * dt));
      e.vy = Utils.lerp(e.vy, Math.sin(mvAng) * targetSpd, 1 - Math.exp(-3.6 * dt));

      e.aiTimer -= dt;
      if (e.aiTimer <= 0) {
        const count = e.phase >= 2 ? 12 : 8;
        const offset = e.orbitAngle;
        for (let k = 0; k < count; k++) {
          const ang = offset + (k * Math.PI * 2) / count;
          this._fireEnemyProjectile(
            e.x + Math.cos(ang) * (e.radius * 0.8),
            e.y + Math.sin(ang) * (e.radius * 0.8),
            ang,
            e.phase >= 2 ? 320 : 265,
            16,
            e.phase >= 2 ? CONFIG.COLORS.amber : CONFIG.COLORS.danger,
            7
          );
        }
        e.aiTimer = e.phase >= 2 ? 1.45 : 2.15;
      }
    }

    _fireEnemyProjectile(x, y, angle, speed, damage, color, radius) {
      this.projectiles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius,
        damage,
        color,
        friendly: false,
        reflected: false,
        pierce: 0,
        hitIds: null,
        life: 3.4,
      });
    }

    _updateProjectiles(dt) {
      const p = this.player;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const b = this.projectiles[i];
        b.life -= dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        const wallMin = CONFIG.ARENA_WALL + b.radius;
        if (
          b.life <= 0 ||
          b.x < wallMin ||
          b.x > CONFIG.ARENA_W - wallMin ||
          b.y < wallMin ||
          b.y > CONFIG.ARENA_H - wallMin
        ) {
          if (b.life > 0) {
            this.effects.spawnSparks(
              Utils.clamp(b.x, CONFIG.ARENA_WALL, CONFIG.ARENA_W - CONFIG.ARENA_WALL),
              Utils.clamp(b.y, CONFIG.ARENA_WALL, CONFIG.ARENA_H - CONFIG.ARENA_WALL),
              b.color,
              4,
              45,
              150,
              0.2,
              1.9
            );
          }
          this.projectiles.splice(i, 1);
          continue;
        }

        // Solid impact against arena platforms & cover barriers
        let hitObstacle = false;
        for (const ob of CONFIG.ARENA_OBSTACLES) {
          if (Utils.circleHitsRect(b.x, b.y, b.radius, ob)) {
            hitObstacle = true;
            this.effects.spawnSparks(b.x, b.y, b.color, 5, 55, 175, 0.22, 2.0);
            break;
          }
        }
        if (hitObstacle) {
          this.projectiles.splice(i, 1);
          continue;
        }

        if (b.friendly) {
          let destroyed = false;
          const candidates = this.enemies.slice();
          for (let j = 0; j < candidates.length; j++) {
            const e = candidates[j];
            if (!e || e.hp <= 0) continue;
            if (b.hitIds && b.hitIds.has(e.id)) continue;
            const hitR = b.radius + e.radius;
            if (Utils.distSq(b.x, b.y, e.x, e.y) <= hitR * hitR) {
              if (b.hitIds) b.hitIds.add(e.id);

              // Subtle knockback impulse
              const ang = Math.atan2(b.vy, b.vx);
              e.vx += Math.cos(ang) * 72 * (1 - e.knockResist);
              e.vy += Math.sin(ang) * 72 * (1 - e.knockResist);

              this._damageEnemy(e, b.damage, b.reflected ? CONFIG.COLORS.amber : CONFIG.COLORS.cyan);

              // Arc Conductor chain lightning
              if (p && p.chainTargets > 0 && !b.reflected) {
                this._triggerArcChain(e, p.chainTargets, b.damage * 0.52);
              }

              if (b.pierce > 0) {
                b.pierce--;
              } else {
                destroyed = true;
                break;
              }
            }
          }
          if (destroyed) {
            this.projectiles.splice(i, 1);
          }
        } else if (p) {
          const hitR = b.radius + p.radius - 2;
          if (Utils.distSq(b.x, b.y, p.x, p.y) <= hitR * hitR) {
            if (p.dashActiveTimer > 0 && !p.dashPerfectFlash) {
              // Perfect Phase Dash through projectile!
              p.dashPerfectFlash = 1;
              p.novaCharge = Math.min(CONFIG.PLAYER.novaChargeNeeded, p.novaCharge + 14 * p.novaChargeMult);
              this.score += 120 * this.combo;
              this.sound.reflect();
              this.effects.spawnText(p.x, p.y - 32, 'PHASED +120', CONFIG.COLORS.indigo, 13);
              this.effects.spawnSparks(b.x, b.y, CONFIG.COLORS.indigo, 10, 60, 220, 0.28, 2.4);
              this.projectiles.splice(i, 1);
            } else if (p.invulnTimer <= 0) {
              this._damagePlayer(b.damage, b.x, b.y);
              this.projectiles.splice(i, 1);
            }
          }
        }
      }
    }

    _triggerArcChain(originEnemy, jumps, dmg) {
      const visited = new Set([originEnemy.id]);
      let curr = originEnemy;
      for (let j = 0; j < jumps; j++) {
        let best = null;
        let bestDist = 165;
        for (const cand of this.enemies) {
          if (visited.has(cand.id)) continue;
          const d = Utils.dist(curr.x, curr.y, cand.x, cand.y);
          if (d < bestDist) {
            bestDist = d;
            best = cand;
          }
        }
        if (!best) break;
        visited.add(best.id);
        this.effects.spawnArc(curr.x, curr.y, best.x, best.y, CONFIG.COLORS.cyanBright);
        this._damageEnemy(best, dmg, CONFIG.COLORS.indigo);
        curr = best;
      }
    }

    _updatePickups(dt) {
      const p = this.player;
      if (!p) return;

      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.life -= dt;
        if (pk.life <= 0) {
          this.pickups.splice(i, 1);
          continue;
        }

        const damp = Math.exp(-4.5 * dt);
        pk.vx *= damp;
        pk.vy *= damp;

        const d = Utils.dist(pk.x, pk.y, p.x, p.y);
        const magnetR = pk.kind === 'health' ? p.pickupRadius * 0.85 : p.pickupRadius;
        if (d < magnetR && d > 1) {
          const pull = (1 - d / magnetR) * 620 + 180;
          pk.vx += ((p.x - pk.x) / d) * pull * dt * 6;
          pk.vy += ((p.y - pk.y) / d) * pull * dt * 6;
        }

        pk.x = Utils.clamp(pk.x + pk.vx * dt, CONFIG.ARENA_WALL + 14, CONFIG.ARENA_W - CONFIG.ARENA_WALL - 14);
        pk.y = Utils.clamp(pk.y + pk.vy * dt, CONFIG.ARENA_WALL + 14, CONFIG.ARENA_H - CONFIG.ARENA_WALL - 14);
        for (const ob of CONFIG.ARENA_OBSTACLES) {
          if (Utils.circleHitsRect(pk.x, pk.y, 12, ob)) {
            const temp = { x: pk.x, y: pk.y, radius: 12 };
            Utils.resolveCircleRect(temp, ob, 2);
            pk.x = temp.x;
            pk.y = temp.y;
          }
        }

        if (d < p.radius + 14) {
          if (pk.kind === 'health') {
            p.hp = Math.min(p.maxHp, p.hp + pk.value);
            p.health = p.hp;
            this.sound.heal();
            this._flashVignette('flash-heal', 0.2);
            this.effects.spawnText(p.x, p.y - 24, `+${pk.value} HP`, CONFIG.COLORS.emerald, 13);
          } else {
            this.score += pk.value * this.combo;
            p.energy = Math.min(p.maxEnergy, p.energy + 12);
            p.novaCharge = Math.min(CONFIG.PLAYER.novaChargeNeeded, p.novaCharge + 2.2 * p.novaChargeMult);
            this.sound.pickup(this.combo);
            if (this.score > this.bestScore) {
              this.bestScore = this.score;
              this._syncBestScoreUI();
            }
          }
          this.pickups.splice(i, 1);
        }
      }
    }

    /* ---------- HUD Sync ---------- */
    _updateHUD() {
      const p = this.player;
      if (!p) return;

      const hpPct = Utils.clamp((p.hp / p.maxHp) * 100, 0, 100);
      this.dom.hpFill.style.width = `${hpPct}%`;
      this.dom.hpLag.style.width = `${hpPct}%`;
      this.dom.hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
      this.dom.hpTrack.classList.toggle('is-low', hpPct <= 30);

      const shieldPct = p.maxShield > 0 ? Utils.clamp((p.shield / p.maxShield) * 100, 0, 100) : 0;
      this.dom.shieldFill.style.width = `${shieldPct}%`;
      this.dom.shieldText.textContent = `${Math.floor(p.shield)}`;

      const hostilesRemaining = this.spawnQueue.length + this.portals.length + this.enemies.length;
      this.dom.waveValue.textContent = Utils.padNumber(this.wave, 2);
      this.dom.enemiesLeft.textContent = `${Utils.padNumber(hostilesRemaining, 2)} HOSTILES`;

      this.dom.comboWrap.classList.toggle('is-active', this.combo > 1);
      this.dom.comboValue.textContent = `x${this.combo}`;
      this.dom.comboBarFill.style.width = `${Utils.clamp((this.comboTimer / CONFIG.COMBO.window) * 100, 0, 100)}%`;

      this.dom.scoreValue.textContent = Utils.padNumber(this.score, 6);

      // Boss health bar
      const boss = this.enemies.find((e) => e.type === 'boss');
      if (boss) {
        this.dom.bossBarWrap.classList.remove('hidden');
        const bPct = Utils.clamp((boss.hp / boss.maxHp) * 100, 0, 100);
        this.dom.bossHpFill.style.width = `${bPct}%`;
        this.dom.bossHpLag.style.width = `${bPct}%`;
      } else {
        this.dom.bossBarWrap.classList.add('hidden');
      }

      // Bottom abilities
      const pulseReady = p.pulseTimer <= 0;
      const pulsePct = pulseReady ? 100 : (1 - p.pulseTimer / p.pulseCooldown) * 100;
      this.dom.abilityPulse.classList.toggle('is-ready', pulseReady);
      this.dom.cdPulse.textContent = pulseReady ? 'READY' : `${p.pulseTimer.toFixed(1)}s`;
      this.dom.barPulse.style.width = `${pulsePct}%`;

      const dashReady = p.dashTimer <= 0;
      const dashPct = dashReady ? 100 : (1 - p.dashTimer / p.dashCooldown) * 100;
      this.dom.abilityDash.classList.toggle('is-ready', dashReady);
      this.dom.cdDash.textContent = dashReady ? 'READY' : `${p.dashTimer.toFixed(1)}s`;
      this.dom.barDash.style.width = `${dashPct}%`;

      const novaPct = Math.floor(Utils.clamp((p.novaCharge / CONFIG.PLAYER.novaChargeNeeded) * 100, 0, 100));
      const novaReady = novaPct >= 100;
      this.dom.abilityNova.classList.toggle('is-ready', novaReady);
      this.dom.cdNova.textContent = novaReady ? 'READY' : `${novaPct}%`;
      this.dom.barNova.style.width = `${novaPct}%`;

      // Core Energy bar readout (live charging rate when near dangerous enemies)
      if (this.dom.energyText && this.dom.barEnergy) {
        const energyPct = Utils.clamp((p.energy / p.maxEnergy) * 100, 0, 100);
        if (p.isCharging && p.energy < p.maxEnergy) {
          this.dom.energyText.textContent = `+${Math.round(p.chargeRate)}/s · ${Math.floor(p.energy)}`;
        } else if (p.isCharging && p.energy >= p.maxEnergy) {
          this.dom.energyText.textContent = `MAX · ${Math.floor(p.energy)}`;
        } else {
          this.dom.energyText.textContent = `${Math.floor(p.energy)} / ${p.maxEnergy}`;
        }
        this.dom.barEnergy.style.width = `${energyPct}%`;
        this.dom.energyCard.classList.toggle('is-ready', p.energy >= CONFIG.PLAYER.pulseEnergyCost);
        this.dom.energyCard.classList.toggle('is-charging', p.isCharging);
      }

      // Mini telemetry
      this.dom.miniKills.textContent = String(this.kills);
      this.dom.miniDmg.textContent = String(Math.round(p.damage * (p.multishot > 1 ? p.multishot : 1)));
      this.dom.miniTier.textContent = `MK-${Utils.roman(1 + p.augmentCount)}`;
    }
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  window.addEventListener('DOMContentLoaded', () => {
    window.pulseWarrior = new Game();
  });
})();
