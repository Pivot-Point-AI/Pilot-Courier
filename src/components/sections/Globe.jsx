'use client';
import { useEffect, useRef } from 'react';
import { LAND_MASK_B64 } from './landMask';

/*
 * Home-hero globe: a glass sphere with dotted continents, curved shipping routes fanning out from Toronto
 * (a parcel travels along each one) and a small plane circling on an orbit ring.
 *
 * Drawn on a plain 2D canvas with its own orthographic projection, so it needs no map library. The land
 * shape comes from landMask.js (a 10 KB bitmap). It only animates while visible and on screen, and shows a
 * still frame when the visitor prefers reduced motion.
 */

const DEG = Math.PI / 180;

// Toronto is the home hub; every route starts there
const ORIGIN = { name: 'Toronto', lat: 43.65, lon: -79.38 };
const DESTINATIONS = [
  { lat: 34.05, lon: -118.24, name: 'Los Angeles' },
  { lat: -23.55, lon: -46.63, name: 'São Paulo' },
  { lat: 51.51, lon: -0.13, name: 'London' },
  { lat: -26.2, lon: 28.05, name: 'Johannesburg' },
  { lat: 25.2, lon: 55.3, name: 'Dubai' },
  { lat: 19.08, lon: 72.88, name: 'Mumbai' },
  { lat: 1.35, lon: 103.82, name: 'Singapore' },
  { lat: 35.68, lon: 139.69, name: 'Tokyo' },
  { lat: -33.87, lon: 151.21, name: 'Sydney' },
];

const TILT = 24 * DEG; // how far the north pole leans toward the viewer
const START_LON = -62 * DEG;
const SPIN_SECONDS = 70; // one full turn
const ARC_SAMPLES = 56;
const COMET_PERIOD = 5.6; // seconds per parcel trip
const COMET_TAIL = 0.3; // fraction of the route the glowing tail covers
const RING_PERIOD = 16; // seconds per plane lap
const RING_TILT = -17 * DEG;
const RING_A = 1.4; // orbit radii, in globe radii
const RING_B = 0.36;
const PLANE_PATH =
  'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z';

const toVec = (lat, lon, r = 1) => {
  const p = lat * DEG;
  const l = lon * DEG;
  return [r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l)];
};

// Unpack the land bitmap and lay dots on it at an even spacing (fewer per row toward the poles)
function buildLandDots(stepDeg) {
  const bin = typeof atob === 'function' ? atob(LAND_MASK_B64) : '';
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const isLand = (lat, lon) => {
    const row = Math.min(179, Math.max(0, Math.floor(90 - lat)));
    const col = Math.min(359, Math.max(0, Math.floor(lon + 180)));
    const i = row * 360 + col;
    return (bytes[i >> 3] >> (i & 7)) & 1;
  };
  const out = [];
  for (let lat = 84; lat >= -56; lat -= stepDeg) {
    const n = Math.max(1, Math.round((360 * Math.cos(lat * DEG)) / stepDeg));
    for (let j = 0; j < n; j++) {
      const lon = -180 + ((j + 0.5) * 360) / n;
      if (isLand(lat, lon)) out.push(...toVec(lat, lon));
    }
  }
  return new Float32Array(out);
}

// A great-circle route that rises off the surface in the middle, as a list of 3D points
function buildArc(a, b) {
  const va = toVec(a.lat, a.lon);
  const vb = toVec(b.lat, b.lon);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega) || 1;
  const rise = 0.05 + 0.14 * Math.min(1, omega / 2.2);
  const pts = new Float32Array((ARC_SAMPLES + 1) * 3);
  for (let i = 0; i <= ARC_SAMPLES; i++) {
    const t = i / ARC_SAMPLES;
    const s1 = Math.sin((1 - t) * omega) / sinO;
    const s2 = Math.sin(t * omega) / sinO;
    const lift = 1 + rise * Math.sin(Math.PI * t);
    for (let k = 0; k < 3; k++) pts[i * 3 + k] = (va[k] * s1 + vb[k] * s2) * lift;
  }
  return pts;
}

export default function Globe({ className = '' }) {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const landDots = buildLandDots(1.4);
    const originVec = toVec(ORIGIN.lat, ORIGIN.lon);
    const destVecs = DESTINATIONS.map((d) => toVec(d.lat, d.lon));
    const arcs = DESTINATIONS.map((d) => buildArc(ORIGIN, d));

    // Soft round glow, drawn once and stamped for every parcel head
    const glow = document.createElement('canvas');
    glow.width = 64;
    glow.height = 64;
    {
      const g = glow.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,214,150,1)');
      grad.addColorStop(0.25, 'rgba(255,150,60,0.75)');
      grad.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
    }
    const plane = new Path2D(PLANE_PATH);

    let dpr = 1;
    let cssSize = 0; // canvas side, CSS px
    let R = 0; // globe radius, CSS px
    let raf = 0;
    let inView = true;
    let disposed = false;
    let startStamp = 0;
    let elapsedBeforePause = 0;

    const resize = () => {
      const d = box.clientWidth;
      if (!d) {
        cssSize = 0;
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssSize = d * 1.7;
      R = d / 2;
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
      draw(currentTime());
    };

    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);
    let lon0 = START_LON;
    let cosL = Math.cos(lon0);
    let sinL = Math.sin(lon0);
    const setView = (l) => {
      lon0 = l;
      cosL = Math.cos(l);
      sinL = Math.sin(l);
    };
    // world vector -> view space (x right, y up, z toward the viewer)
    const view = (x, y, z, o) => {
      const x1 = x * cosL - z * sinL;
      const z1 = x * sinL + z * cosL;
      o[0] = x1;
      o[1] = y * cosT - z1 * sinT;
      o[2] = y * sinT + z1 * cosT;
    };
    const tmp = [0, 0, 0];

    const drawRing = (front, t, c) => {
      const cr = Math.cos(RING_TILT);
      const sr = Math.sin(RING_TILT);
      const pos = (th) => {
        const ex = RING_A * R * Math.cos(th);
        const ey = RING_B * R * Math.sin(th);
        return [c + ex * cr - ey * sr, c + ex * sr + ey * cr];
      };
      const isFront = (th) => Math.sin(th) > 0;

      // the orbit line, split into short segments so each half goes in its own layer
      const N = 120;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([1.6, 5]);
      ctx.strokeStyle = front ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const t0 = (i / N) * Math.PI * 2;
        const t1 = ((i + 1) / N) * Math.PI * 2;
        if (isFront((t0 + t1) / 2) !== front) continue;
        const p0 = pos(t0);
        const p1 = pos(t1);
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // plane and its fading wake (moves left to right across the front, against the glass)
      const th = -(t / RING_PERIOD) * Math.PI * 2;
      const wake = 0.85;
      const W = 14;
      ctx.lineCap = 'round';
      for (let i = 0; i < W; i++) {
        const a0 = th + (i / W) * wake;
        const a1 = th + ((i + 1) / W) * wake;
        if (isFront((a0 + a1) / 2) !== front) continue;
        const p0 = pos(a0);
        const p1 = pos(a1);
        const k = 1 - i / W;
        ctx.strokeStyle = `rgba(255,255,255,${(0.55 * k * k * (front ? 1 : 0.5)).toFixed(3)})`;
        ctx.lineWidth = 0.6 + 1.6 * k;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.stroke();
      }
      if (isFront(th) !== front) return;
      const p = pos(th);
      const dxl = -RING_A * R * Math.sin(th);
      const dyl = RING_B * R * Math.cos(th);
      const hx = -(dxl * cr - dyl * sr);
      const hy = -(dxl * sr + dyl * cr);
      const heading = Math.atan2(hy, hx);
      const size = R * (front ? 0.28 : 0.22);
      ctx.save();
      ctx.translate(p[0], p[1]);
      ctx.rotate(heading + Math.PI / 4);
      ctx.scale(size / 24, size / 24);
      ctx.translate(-12, -12);
      ctx.shadowColor = 'rgba(160,200,255,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = front ? '#ffffff' : 'rgba(255,255,255,0.55)';
      ctx.fill(plane);
      ctx.restore();
    };

    const draw = (t) => {
      if (!cssSize) return;
      const c = cssSize / 2;
      setView(START_LON - (t / SPIN_SECONDS) * Math.PI * 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      // soft shadow so the globe sits on the photo instead of floating flat against it
      {
        const g = ctx.createRadialGradient(c + R * 0.08, c + R * 0.14, R * 0.7, c + R * 0.08, c + R * 0.14, R * 1.6);
        g.addColorStop(0, 'rgba(4,12,46,0.5)');
        g.addColorStop(1, 'rgba(4,12,46,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c + R * 0.08, c + R * 0.14, R * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // atmosphere
      {
        const g = ctx.createRadialGradient(c, c, R * 0.92, c, c, R * 1.3);
        g.addColorStop(0, 'rgba(120,175,255,0.6)');
        g.addColorStop(0.3, 'rgba(110,160,255,0.22)');
        g.addColorStop(1, 'rgba(110,160,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c, c, R * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // fine instrument ring around the globe: a hairline circle with degree ticks that creep round slowly
      {
        const r0 = R * 1.1;
        ctx.strokeStyle = 'rgba(210,228,255,0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(c, c, r0, 0, Math.PI * 2);
        ctx.stroke();
        const drift = t * 0.012;
        for (let i = 0; i < 72; i++) {
          const a = i * 5 * DEG + drift;
          const major = i % 6 === 0;
          const len = R * (major ? 0.055 : 0.026);
          ctx.strokeStyle = `rgba(225,238,255,${major ? 0.55 : 0.28})`;
          ctx.lineWidth = major ? 1.3 : 0.9;
          ctx.beginPath();
          ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
          ctx.lineTo(c + Math.cos(a) * (r0 + len), c + Math.sin(a) * (r0 + len));
          ctx.stroke();
        }
      }

      drawRing(false, t, c);

      // ocean: deep blue with light pooling top left and a cool reflected glow along the lower rim
      {
        const g = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.05, c, c, R);
        g.addColorStop(0, '#5b8ef0');
        g.addColorStop(0.3, '#2f5cc4');
        g.addColorStop(0.65, '#16358d');
        g.addColorStop(1, '#0a1a58');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c, c, R, 0, Math.PI * 2);
        ctx.fill();
        const bounce = ctx.createRadialGradient(c + R * 0.45, c + R * 0.55, R * 0.2, c + R * 0.45, c + R * 0.55, R * 0.95);
        bounce.addColorStop(0, 'rgba(70,190,255,0)');
        bounce.addColorStop(1, 'rgba(70,190,255,0.22)');
        ctx.save();
        ctx.beginPath();
        ctx.arc(c, c, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = bounce;
        ctx.fillRect(c - R, c - R, R * 2, R * 2);
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.clip();

      // graticule: a 30 degree grid, front side only
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = 'rgba(190,215,255,0.16)';
      ctx.beginPath();
      for (let lon = -180; lon < 180; lon += 30) {
        let pen = false;
        for (let lat = -90; lat <= 90; lat += 6) {
          const v = toVec(lat, lon);
          view(v[0], v[1], v[2], tmp);
          if (tmp[2] > 0) {
            const x = c + tmp[0] * R;
            const y = c - tmp[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        let pen = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const v = toVec(lat, lon);
          view(v[0], v[1], v[2], tmp);
          if (tmp[2] > 0) {
            const x = c + tmp[0] * R;
            const y = c - tmp[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
      }
      ctx.stroke();

      // continents as dots: the far side shows through faintly, the near side is bright toward the middle
      const BUCKETS = 6;
      const near = Array.from({ length: BUCKETS }, () => []);
      ctx.fillStyle = 'rgba(190,215,255,0.1)';
      ctx.beginPath();
      const farSize = Math.max(0.9, R * 0.008);
      for (let i = 0; i < landDots.length; i += 3) {
        view(landDots[i], landDots[i + 1], landDots[i + 2], tmp);
        if (tmp[2] > 0) {
          near[Math.min(BUCKETS - 1, Math.floor(tmp[2] * BUCKETS))].push(c + tmp[0] * R, c - tmp[1] * R);
        } else {
          ctx.rect(c - tmp[0] * R * 0.97 - farSize / 2, c - tmp[1] * R * 0.97 - farSize / 2, farSize, farSize);
        }
      }
      ctx.fill();
      for (let b = 0; b < BUCKETS; b++) {
        const z = (b + 0.5) / BUCKETS;
        const r = R * (0.0042 + 0.0056 * z);
        ctx.fillStyle = `rgba(${Math.round(190 + 65 * z)},${Math.round(220 + 33 * z)},255,${(0.28 + 0.72 * Math.pow(z, 0.55)).toFixed(3)})`;
        ctx.beginPath();
        const pts = near[b];
        for (let i = 0; i < pts.length; i += 2) {
          ctx.moveTo(pts[i] + r, pts[i + 1]);
          ctx.arc(pts[i], pts[i + 1], r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // shading: lit from the upper left, a soft night side bottom right, light catching the rim
      {
        const g = ctx.createRadialGradient(c - R * 0.4, c - R * 0.45, R * 0.5, c - R * 0.4, c - R * 0.45, R * 1.6);
        g.addColorStop(0, 'rgba(3,10,40,0)');
        g.addColorStop(1, 'rgba(3,10,40,0.62)');
        ctx.fillStyle = g;
        ctx.fillRect(c - R, c - R, R * 2, R * 2);

        const rim = ctx.createRadialGradient(c, c, R * 0.74, c, c, R);
        rim.addColorStop(0, 'rgba(130,175,255,0)');
        rim.addColorStop(0.75, 'rgba(130,175,255,0.2)');
        rim.addColorStop(1, 'rgba(170,205,255,0.6)');
        ctx.fillStyle = rim;
        ctx.fillRect(c - R, c - R, R * 2, R * 2);

        const hl = ctx.createRadialGradient(c - R * 0.42, c - R * 0.5, 0, c - R * 0.42, c - R * 0.5, R * 0.7);
        hl.addColorStop(0, 'rgba(255,255,255,0.32)');
        hl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hl;
        ctx.fillRect(c - R, c - R, R * 2, R * 2);
      }
      ctx.restore();

      // shipping routes
      const sample = [0, 0, 0];
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const screen = (arc, i, out) => {
        view(arc[i * 3], arc[i * 3 + 1], arc[i * 3 + 2], sample);
        // routes stay on the visible face and melt away toward the edge, so nothing loops off into the sky
        const edge = Math.sqrt(sample[0] * sample[0] + sample[1] * sample[1]);
        const fade = Math.min(1, Math.max(0, (sample[2] - 0.02) / 0.3), Math.max(0, (1.0 - edge) / 0.06 + 0.15));
        out[0] = c + sample[0] * R;
        out[1] = c - sample[1] * R;
        out[2] = fade > 0 ? 1 : 0;
        out[3] = fade;
      };
      const a0 = [0, 0, 0, 0];
      const a1 = [0, 0, 0, 0];

      // base lines: a thin glowing thread under each parcel
      const thread = Math.max(1, R * 0.007);
      ctx.lineWidth = thread;
      for (const arc of arcs) {
        for (let i = 0; i < ARC_SAMPLES; i++) {
          screen(arc, i, a0);
          screen(arc, i + 1, a1);
          if (!a0[2] || !a1[2]) continue;
          ctx.strokeStyle = `rgba(255,184,110,${(0.4 * Math.min(a0[3], a1[3])).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a0[0], a0[1]);
          ctx.lineTo(a1[0], a1[1]);
          ctx.stroke();
        }
      }

      // moving parcels
      arcs.forEach((arc, idx) => {
        const u = ((t + idx * 0.83) % COMET_PERIOD) / COMET_PERIOD;
        const head = u * (1 + COMET_TAIL);
        const from = Math.max(0, head - COMET_TAIL);
        const to = Math.min(1, head);
        if (to <= from) return;
        const i0 = Math.floor(from * ARC_SAMPLES);
        const i1 = Math.ceil(to * ARC_SAMPLES);
        for (let i = i0; i < i1; i++) {
          screen(arc, i, a0);
          screen(arc, i + 1, a1);
          if (!a0[2] || !a1[2]) continue;
          const k = Math.max(0, Math.min(1, 1 - (head - (i + 0.5) / ARC_SAMPLES) / COMET_TAIL));
          ctx.strokeStyle = `rgba(255,212,150,${(0.95 * k * k * Math.min(a0[3], a1[3])).toFixed(3)})`;
          ctx.lineWidth = thread * (0.7 + 1.5 * k);
          ctx.beginPath();
          ctx.moveTo(a0[0], a0[1]);
          ctx.lineTo(a1[0], a1[1]);
          ctx.stroke();
        }
        if (head <= 1) {
          screen(arc, Math.min(ARC_SAMPLES, Math.round(head * ARC_SAMPLES)), a0);
          if (a0[2]) {
            const gs = R * 0.16;
            ctx.globalAlpha = a0[3];
            ctx.drawImage(glow, a0[0] - gs / 2, a0[1] - gs / 2, gs, gs);
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(a0[0], a0[1], Math.max(1.3, R * 0.014), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      });

      // hubs: a pulsing ring and a bright dot on each, Toronto larger and in the brand orange
      const hub = (v, main, phase) => {
        view(v[0], v[1], v[2], tmp);
        if (tmp[2] < 0.04) return;
        const x = c + tmp[0] * R;
        const y = c - tmp[1] * R;
        const fade = Math.min(1, tmp[2] * 3);
        const pulse = ((t + phase) % 2.4) / 2.4;
        ctx.strokeStyle = `rgba(${main ? '255,150,60' : '200,225,255'},${((1 - pulse) * 0.7 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, R * (main ? 0.028 + 0.075 * pulse : 0.016 + 0.045 * pulse), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = fade;
        ctx.fillStyle = main ? '#ff7a1a' : '#ffffff';
        ctx.strokeStyle = main ? '#ffffff' : 'rgba(40,80,170,0.9)';
        ctx.lineWidth = main ? 1.6 : 1;
        ctx.beginPath();
        ctx.arc(x, y, R * (main ? 0.032 : 0.017), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
        return { x, y, fade };
      };
      destVecs.forEach((v, i) => {
        const h = hub(v, false, i * 0.37);
        if (!h || h.fade < 0.9) return;
        // small city name beside hubs that face the viewer
        view(v[0], v[1], v[2], tmp);
        const a = Math.min(1, (tmp[2] - 0.45) / 0.25);
        if (a <= 0) return;
        const fs = Math.max(8.5, R * 0.062);
        ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        const text = DESTINATIONS[i].name;
        const w = ctx.measureText(text).width + fs * 0.9;
        const ph = fs * 1.55;
        const lx = h.x + R * 0.045;
        const ly = h.y - ph / 2;
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(7,18,56,0.72)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(lx, ly, w, ph, ph / 2);
        else ctx.rect(lx, ly, w, ph);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = '#f2f7ff';
        ctx.fillText(text, lx + fs * 0.45, h.y + 0.5);
        ctx.globalAlpha = 1;
      });
      const o = hub(originVec, true, 0);
      if (o && o.fade > 0.6) {
        const fs = Math.max(9, R * 0.075);
        ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
        const label = ORIGIN.name;
        const w = ctx.measureText(label).width + fs * 1.1;
        const h = fs * 1.7;
        const lx = o.x + R * 0.06;
        const ly = o.y - R * 0.1 - h;
        ctx.globalAlpha = Math.min(1, (o.fade - 0.6) * 2.5);
        ctx.fillStyle = 'rgba(7,18,56,0.78)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(lx, ly, w, h, h / 2);
        else ctx.rect(lx, ly, w, h);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + fs * 0.55, ly + h / 2 + 0.5);
        ctx.globalAlpha = 1;
      }

      // glass edge
      ctx.strokeStyle = 'rgba(200,222,255,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(c, c, R - 0.6, 0, Math.PI * 2);
      ctx.stroke();

      drawRing(true, t, c);
    };

    const currentTime = () => (elapsedBeforePause + (startStamp ? (performance.now() - startStamp) / 1000 : 0));

    const frame = () => {
      raf = 0;
      draw(currentTime());
      raf = requestAnimationFrame(frame);
    };
    const play = () => {
      if (reduceMotion || raf || disposed || !cssSize) return;
      startStamp = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (startStamp) {
        elapsedBeforePause += (performance.now() - startStamp) / 1000;
        startStamp = 0;
      }
    };
    // Only spend CPU while the globe is on screen in a visible tab
    const sync = () => {
      if (inView && !document.hidden) play();
      else pause();
    };

    const sizeObserver = new ResizeObserver(() => {
      resize();
      sync();
    });
    sizeObserver.observe(box);
    const viewObserver =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
          })
        : null;
    viewObserver?.observe(box);
    document.addEventListener('visibilitychange', sync);
    resize();
    sync();

    return () => {
      disposed = true;
      pause();
      sizeObserver.disconnect();
      viewObserver?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div ref={boxRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} style={{ position: 'absolute', left: '-35%', top: '-35%', width: '170%', height: '170%' }} />
    </div>
  );
}
