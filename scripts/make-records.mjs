// Makes the three records played on the homepage. Every sound is generated here, so there is nothing to license.
// Needs ffmpeg. Run: node scripts/make-records.mjs [name]
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RATE = 44100;
const TAU = Math.PI * 2;
const NEEDLE = 1; // seconds before the needle lands; the arm on the page takes this long too
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

function studio(seconds, seed) {
  const size = Math.round(seconds * RATE);
  const dry = [new Float32Array(size), new Float32Array(size)];
  const wet = [new Float32Array(size), new Float32Array(size)];
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = () => random() * 2 - 1;

  // Adds one sound. `at` in seconds, pan 0 to 1, `send` is how much goes to the room.
  const add = (at, length, pan, send, wave) => {
    const from = Math.round(at * RATE);
    const n = Math.min(Math.round(length * RATE), size - from);
    for (let i = 0; i < n; i++) {
      const s = wave(i / RATE);
      dry[0][from + i] += s * (1 - pan) * 1.4;
      dry[1][from + i] += s * pan * 1.4;
      wet[0][from + i] += s * (1 - pan) * send;
      wet[1][from + i] += s * pan * send;
    }
  };

  const piano = (at, note, loud, pan = 0.5) => {
    const f = hz(note);
    const length = Math.min(8, 5 * 2 ** ((60 - note) / 24) + 1.5);
    const partials = [1, 0.5 * (0.6 + loud), 0.22 * (0.4 + loud), 0.1 * loud, 0.05 * loud, 0.03 * loud];
    add(at + random() * 0.018, length, pan, 0.5, (t) => {
      let s = 0;
      partials.forEach((level, k) => {
        const h = k + 1;
        const fh = f * h * Math.sqrt(1 + 0.0004 * h * h);
        s += level * Math.exp(-t * (0.5 + 0.5 * h) * 2 ** ((note - 60) / 28)) * (Math.sin(TAU * fh * t) + Math.sin(TAU * fh * 1.0008 * t + 0.4)) * 0.5;
      });
      const hammer = t < 0.03 ? noise() * 0.12 * loud * Math.exp(-t * 180) : 0;
      return (s * (1 - Math.exp(-t * 220)) + hammer) * loud * 0.34 * Math.min(1, (length - t) * 2);
    });
  };

  const keys = (at, note, loud, length, pan = 0.5) => {
    const f = hz(note);
    add(at + random() * 0.012, length + 0.5, pan, 0.28, (t) => {
      const bite = 1.5 * loud * Math.exp(-t * 3.5) + 0.25;
      const tine = Math.exp(-t * 14) * 0.12 * Math.sin(TAU * f * 7.01 * t);
      const body = Math.sin(TAU * f * t + bite * Math.sin(TAU * f * 1.002 * t));
      const hold = t < length ? 1 : Math.exp(-(t - length) * 14);
      return (body + tine) * Math.exp(-t * 0.9) * hold * (1 - Math.exp(-t * 300)) * (1 + 0.16 * Math.sin(TAU * 4.6 * t)) * loud * 0.24;
    });
  };

  const bass = (at, note, length, loud = 1) => {
    const f = hz(note);
    add(at, length + 0.1, 0.5, 0.02, (t) => {
      const s = Math.tanh(1.6 * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 5)));
      return s * (1 - Math.exp(-t * 160)) * Math.exp(-t * 0.7) * Math.min(1, Math.max(0, (length + 0.1 - t) * 12)) * loud * 0.24;
    });
  };

  const strings = (at, notes, length, loud) => notes.forEach((note, i) => {
    const f = hz(note);
    add(at, length + 2.5, 0.3 + (0.4 * i) / Math.max(1, notes.length - 1), 0.7, (t) => {
      const swell = Math.sin(Math.PI * Math.min(1, t / (length + 2.5))) ** 1.3;
      const vibrato = 0.004 * f * Math.sin(TAU * 4.8 * t + i) / 4.8;
      let s = 0;
      for (let h = 1; h <= 6; h++) s += (Math.sin(TAU * f * h * t + vibrato * h) + Math.sin(TAU * f * h * 1.003 * t + i)) / (h ** 1.7);
      return s * swell * loud * 0.05;
    });
  });

  // A plucked string. `to` bends the note after it is struck.
  const pluck = (at, note, loud, { to = note, bend = 0.25, length = 4, pan = 0.5, bright = 0.5, send = 0.45 } = {}) => {
    const line = new Float32Array(2048);
    for (let i = 0, last = 0; i < line.length; i++) line[i] = last = last * (1 - bright) + noise() * bright;
    let write = 0;
    let low = 0;
    let settle = 0;
    add(at, length, pan, send, (t) => {
      const glide = Math.min(1, Math.max(0, (t - 0.12) / bend));
      const f = hz(note + (to - note) * glide * glide * (3 - 2 * glide)) * (1 + (t > 0.5 ? 0.0025 * Math.sin(TAU * 5 * t) : 0));
      const back = RATE / f - 1; // the softening below delays the string by one sample
      const whole = Math.floor(back);
      const read = (k) => line[(write - k + 4096) % 2048];
      const s = read(whole) * (1 - (back - whole)) + read(whole + 1) * (back - whole);
      low = low * 0.5 + s * 0.5;
      line[write] = low * 0.9965;
      write = (write + 1) % 2048;
      settle += (s - settle) * 0.004;
      return (s - settle) * (1 - Math.exp(-t * 350)) * loud * 1.1 * Math.min(1, (length - t) * 3);
    });
  };

  const drone = (from, until) => {
    // Four strings, one after another: Pa, Sa, Sa, low Sa.
    for (let at = from, k = 0; at < until; at += 1.25, k++) {
      const note = [57, 62, 62, 50][k % 4];
      const f = hz(note);
      const rise = Math.min(1, (at - from) / 6 + 0.35) * Math.min(1, (until - at) / 5);
      add(at, 6, [0.35, 0.6, 0.65, 0.45][k % 4], 0.4, (t) => {
        let s = 0;
        for (let h = 1; h <= 12; h++) {
          const shimmer = 0.35 + 0.65 * Math.exp(-(((h - 2 - t * 2.6) / 2.4) ** 2));
          s += (Math.sin(TAU * f * h * t) * shimmer) / h ** 0.85;
        }
        return s * (1 - Math.exp(-t * 90)) * Math.exp(-t * 0.75) * Math.min(1, 6 - t) * 0.045 * rise;
      });
    }
  };

  const kick = (at, loud = 1) => add(at, 0.35, 0.5, 0.03, (t) => Math.sin(TAU * (48 * t + 3.2 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11) * 0.5 * loud);
  const brush = (at, loud = 1) => {
    let a = 0;
    let b = 0;
    add(at, 0.28, 0.54, 0.2, (t) => {
      const n = noise();
      a += (n - a) * 0.42;
      b += (a - b) * 0.12;
      return ((a - b) * Math.exp(-t * 17) * 0.2 + Math.sin(TAU * 185 * t) * Math.exp(-t * 32) * 0.12) * loud;
    });
  };
  const hat = (at, loud = 1) => {
    let a = 0;
    add(at, 0.09, 0.62, 0.05, (t) => {
      const n = noise();
      a += (n - a) * 0.55;
      return (n - a) * Math.exp(-t * 60) * 0.07 * loud;
    });
  };

  const rain = (from, until, loud) => [0.12, 0.88].forEach((pan) => {
    let a = 0;
    let b = 0;
    let drop = 0;
    const length = until - from;
    add(from, length, pan, 0, (t) => {
      a += (noise() - a) * 0.35;
      b += (a - b) * 0.03;
      drop = drop * 0.8 + (random() < 0.0004 ? noise() * 0.6 : 0);
      return (a - b + drop) * loud * (0.75 + 0.25 * Math.sin(t * 0.4 + pan * 3)) * Math.min(1, t / 7) * Math.min(1, (length - t) / 7);
    });
  });

  const room = (input, spread) => {
    const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ line: new Float32Array(Math.round(d * 1.9) + spread), at: 0, low: 0 }));
    const passes = [225, 556, 441].map((d) => ({ line: new Float32Array(d + spread), at: 0 }));
    return input.map((x) => {
      let s = 0;
      for (const c of combs) {
        const y = c.line[c.at];
        c.low = y * 0.6 + c.low * 0.4;
        c.line[c.at] = x + c.low * 0.83;
        c.at = (c.at + 1) % c.line.length;
        s += y / 6;
      }
      for (const p of passes) {
        const y = p.line[p.at];
        const z = y - 0.5 * s;
        p.line[p.at] = s + 0.5 * z;
        p.at = (p.at + 1) % p.line.length;
        s = z;
      }
      return s;
    });
  };

  // Mixes the room in, fades the ending, then presses it: needle drop, hiss and dust.
  const press = (name, level = 1) => {
    const rooms = [room(wet[0], 0), room(wet[1], 23)];
    const out = dry.map((d, c) => d.map((s, i) => (s + rooms[c][i] * 0.8) * Math.min(1, (size - i) / RATE / 5)));
    let energy = 0;
    out.forEach((c) => c.forEach((s) => { energy += s * s; }));
    const gain = (0.115 * level) / Math.sqrt(energy / (2 * size));
    const down = NEEDLE * RATE;
    let hiss = 0;
    let pop = 0;
    for (let i = 0; i < size; i++) {
      const t = (i - down) / RATE;
      let dust = 0;
      if (t >= 0) {
        hiss += (noise() - hiss) * 0.3;
        if (random() < 5 / RATE) pop = noise() * 0.05;
        pop *= -0.72;
        const thump = Math.sin(TAU * 58 * t) * Math.exp(-t * 16) * 0.3 + noise() * Math.exp(-t * 90) * 0.12;
        dust = hiss * 0.006 + pop + thump;
      }
      out.forEach((c) => { c[i] = Math.tanh(c[i] * gain * 1.05) + dust; });
    }
    const wav = Buffer.alloc(44 + size * 4);
    wav.write("RIFF");
    wav.writeUInt32LE(36 + size * 4, 4);
    wav.write("WAVEfmt ", 8);
    [[16, 16, 4], [20, 1, 2], [22, 2, 2], [24, RATE, 4], [28, RATE * 4, 4], [32, 4, 2], [34, 16, 2]].forEach(([at, value, bytes]) => wav.writeUIntLE(value, at, bytes));
    wav.write("data", 36);
    wav.writeUInt32LE(size * 4, 40);
    for (let i = 0; i < size; i++) out.forEach((c, k) => wav.writeInt16LE(Math.round(Math.max(-0.97, Math.min(0.97, c[i])) * 32767), 44 + i * 4 + k * 2));
    const folder = mkdtempSync(join(tmpdir(), "record-"));
    const file = join(folder, "record.wav");
    writeFileSync(file, wav);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-af", "lowpass=f=10500", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", `public/story/${name}.m4a`]);
    rmSync(folder, { recursive: true });
    console.log(name, `${seconds}s`);
  };

  return { random, piano, keys, bass, strings, pluck, drone, kick, brush, hat, rain, press };
}

const START = NEEDLE + 0.9;

// Slow piano. It starts alone, the strings join, it climbs once, and then it is alone again.
function nightDrive() {
  const s = studio(87, 7);
  const bar = 4;
  const beat = bar / 4;
  const chords = {
    Bm: [35, 47, 54, 59, 62], G: [31, 43, 50, 59, 62], D: [38, 45, 54, 57, 62], A: [33, 45, 52, 57, 61],
    Em: [40, 47, 55, 59, 64], Fs: [30, 42, 49, 58, 61], Gh: [43, 50, 59, 62, 67],
  };
  // [chord, how full the left hand is, melody as beat/note pairs]
  const score = [
    ["Bm", 0, [[0, 66], [2, 69], [3, 71]]], ["G", 0, [[0, 74], [2.5, 73]]], ["D", 0, [[0, 69], [3, 66]]], ["A", 0, [[0, 64]]],
    ["Bm", 1, [[0, 66], [2, 69], [3, 71]]], ["G", 1, [[0, 74], [1.5, 76], [2.5, 73]]], ["D", 1, [[0, 74], [2, 69]]], ["A", 1, [[0.5, 71], [2, 69], [3, 64]]],
    ["Em", 2, [[0, 67], [1, 71], [2, 76]]], ["Gh", 2, [[0, 78], [2, 76], [3, 74]]], ["Bm", 2, [[0, 74], [1.5, 73], [2, 71]]], ["Fs", 2, [[0, 73], [2, 70]]],
    ["Em", 2, [[0, 79], [1.5, 78], [2.5, 76]]], ["Gh", 2, [[0, 83], [2, 81], [3, 78]]], ["D", 2, [[0, 81], [1.5, 78], [3, 74]]], ["A", 1, [[0, 76], [2, 73]]],
    ["Bm", 1, [[0, 74], [2, 69], [3, 66]]], ["G", 1, [[0, 71], [2.5, 69]]], ["Fs", 0, [[0, 66], [2, 61]]], ["Bm", 0, [[0, 59]]],
  ];
  const runs = [[[0, 0], [1.5, 2], [2.5, 3]], [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2, 4], [3, 2]], [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2, 4], [2.5, 3], [3, 2], [3.5, 3]]];
  score.forEach(([name, full, melody], i) => {
    const at = START + i * bar;
    const chord = chords[name];
    runs[full].forEach(([when, k]) => s.piano(at + when * beat, chord[k], ((when === 0 ? 0.55 : 0.26) + full * 0.07) * (0.85 + s.random() * 0.3), 0.38 + k * 0.05));
    melody.forEach(([when, note]) => s.piano(at + when * beat + 0.02, note, 0.52 + full * 0.14, 0.6));
    if (full) s.strings(at - 0.5, chord.slice(1, 4), bar, 0.35 + full * 0.35);
  });
  s.press("night-drive");
}

// Electric piano, bass and brushes, a little late on the beat. Written bar by bar, so no bar comes back the same.
function rickshaw() {
  const beat = 60 / 78;
  const bar = beat * 4;
  const chords = {
    Dm9: [38, 53, 57, 60, 64], G13: [43, 53, 57, 59, 64], Cmaj9: [36, 52, 55, 59, 62], A7: [45, 55, 58, 61, 65],
    Em7: [40, 50, 55, 59, 64], Fmaj9: [41, 57, 60, 64, 67], Fm6: [41, 56, 60, 62, 65], Bbmaj9: [34, 57, 60, 62, 65],
    Gsus: [43, 53, 57, 60, 64], Am9: [45, 55, 59, 60, 64],
  };
  // [part, chord, tune as beat/note pairs]
  const score = [
    ["intro", "Dm9", []], ["intro", "G13", []], ["bass in", "Cmaj9", []], ["bass in", "A7", [[2.5, 69], [3.5, 70]]],

    ["main", "Dm9", [[1, 69], [1.5, 72], [2.5, 74], [3.5, 72]]], ["main", "G13", [[0.5, 71], [2, 69], [3, 67]]],
    ["main", "Cmaj9", [[1, 64], [1.5, 67], [2.5, 71], [3, 69]]], ["main", "A7", [[1, 70], [2, 69], [3.5, 65]]],
    ["main", "Dm9", [[0.5, 77], [1.5, 76], [2, 74], [3, 72]]], ["main", "G13", [[0.5, 74], [1.5, 71], [3, 69]]],
    ["main", "Em7", [[0, 67], [1.5, 71], [2.5, 74]]], ["main fill", "A7", [[1, 73], [2, 70], [3, 67]]],

    ["middle", "Fmaj9", [[0, 76], [2.5, 74], [3, 72]]], ["middle", "Fm6", [[0, 74], [2.5, 72], [3, 68]]],
    ["middle", "Em7", [[0, 71], [2, 74], [3.5, 71]]], ["middle", "A7", [[1, 73], [2.5, 77]]],
    ["middle", "Dm9", [[0, 76], [1.5, 74], [2.5, 72]]], ["middle", "Bbmaj9", [[0, 74], [1.5, 72], [2.5, 69]]],
    ["middle", "Gsus", [[1, 69], [2, 72], [3, 74]]], ["middle fill", "G13", [[0, 76], [1.5, 74], [3, 71]]],

    ["break", "Cmaj9", []], ["break", "A7", [[2, 69], [2.5, 73], [3, 76], [3.5, 79]]],

    ["last", "Dm9", [[0, 81], [1, 79], [1.5, 77], [2.5, 76], [3.5, 74]]], ["last", "G13", [[0.5, 76], [1.5, 74], [2, 71], [3.5, 69]]],
    ["last", "Cmaj9", [[0.5, 71], [1, 74], [1.5, 76], [2.5, 79]]], ["last", "Am9", [[0, 76], [1.5, 74], [3, 69]]],
    ["last", "Dm9", [[0.5, 69], [1, 72], [1.5, 74], [2, 77], [3, 76]]], ["last fill", "G13", [[1, 74], [2, 71], [3, 67]]],

    ["end", "Cmaj9", [[0, 64], [1, 67], [2, 71], [3, 74]]],
  ];
  // When the chords land: [beat, length in beats, loudness]
  const hands = {
    intro: [[0, 3.6, 0.55]], "bass in": [[0, 1.9, 0.55], [2.5, 1.1, 0.4]],
    main: [[0, 1.9, 0.6], [2.5, 1.1, 0.44]], middle: [[0, 3.7, 0.5]],
    break: [[0, 0.4, 0.66], [1.5, 0.4, 0.5]], last: [[0, 0.8, 0.58], [1.5, 0.9, 0.46], [3, 0.7, 0.42]], end: [[0, 7, 0.56]],
  };
  const s = studio(Math.ceil(START + score.length * bar + 7), 11);
  const swing = (b) => (b % 1 === 0.5 ? b + 0.11 : b) * beat;

  score.forEach(([name, chord, tune], i) => {
    const at = START + i * bar;
    const fill = name.endsWith(" fill");
    const part = name.replace(" fill", "");
    const [root, ...notes] = chords[chord];
    const next = score[i + 1] ? chords[score[i + 1][1]][0] : root;
    const fifth = root + (chord === "A7" ? 10 : 7);

    hands[part].forEach(([b, length, loud]) => {
      const roll = part === "end" ? 0.07 : 0.011;
      notes.forEach((note, k) => s.keys(at + swing(b) + k * roll, note, loud * (0.92 + s.random() * 0.16), length * beat, 0.34 + k * 0.09));
    });

    if (part === "end") s.bass(at, root, beat * 5);
    if (part === "bass in" || part === "main") {
      s.bass(at, root, beat * 1.4);
      s.bass(at + swing(2.5), fifth, beat * 0.6, 0.75);
      s.bass(at + swing(3.5), next - 1, beat * 0.4, 0.7);
    }
    if (part === "middle") {
      s.bass(at, root, beat * 2.6);
      s.bass(at + beat * 3, fifth, beat * 0.8, 0.65);
      s.strings(at, notes.slice(1), bar * 0.8, 0.5);
    }
    if (part === "last") [root, notes[1] - 12, fifth, next - 1].forEach((note, b) => s.bass(at + b * beat, note, beat * 0.85, b ? 0.75 : 1));

    if (part === "main") {
      s.kick(at);
      s.kick(at + swing(2.5), 0.75);
      if (i % 2) s.kick(at + swing(1.5), 0.45);
      s.brush(at + beat + 0.018);
      if (!fill) s.brush(at + beat * 3 + 0.018, 1.1);
    }
    if (part === "middle") {
      s.kick(at, 0.85);
      if (!fill) s.brush(at + beat * 2 + 0.02, 0.9);
    }
    if (part === "last") {
      s.kick(at);
      s.kick(at + swing(1.5), 0.6);
      s.kick(at + swing(2.5), 0.8);
      s.brush(at + beat + 0.018, 1.1);
      if (!fill) s.brush(at + beat * 3 + 0.018, 1.2);
    }
    if (fill) [2.5, 3, 3.25, 3.5, 3.75].forEach((b, k) => s.brush(at + b * beat, 0.55 + k * 0.13));
    const step = { main: 0.5, middle: 1, last: 0.5 }[part];
    for (let b = 0; step && b < 4; b += step) s.hat(at + swing(b), (b % 1 ? 0.65 : 1) * (0.75 + s.random() * 0.5));

    const loud = { middle: 0.62, last: 0.76, end: 0.45 }[part] ?? 0.7;
    tune.forEach(([b, note], k) => {
      const until = tune[k + 1] ? tune[k + 1][0] : 4;
      s.keys(at + swing(b) + 0.015, note, loud * (0.92 + s.random() * 0.16), Math.min(until - b, 2.4) * beat * 0.92, 0.62);
    });
  });
  s.press("rickshaw", 1.1);
}

// The notes of Megh, a raga for the rains, over a drone.
function firstRain() {
  const length = 90;
  const s = studio(length, 23);
  s.rain(NEEDLE, length, 0.045);
  s.drone(START, length - 6);
  // [seconds after the start, note, loudness, bends to]
  const phrases = [
    [6, 62, 0.6], [8, 60, 0.5, 62], [10.5, 64, 0.6, 67], [13.5, 67, 0.55, 64], [14.6, 62, 0.6],
    [18, 57, 0.5], [18.7, 60, 0.55], [19.4, 62, 0.6], [20.8, 64, 0.65, 67], [23.6, 69, 0.7], [26, 67, 0.55, 64], [28.2, 62, 0.6],
    [32, 67, 0.6], [32.6, 69, 0.65], [33.2, 72, 0.7], [34.6, 72, 0.6, 74], [37.6, 74, 0.75], [39.4, 72, 0.6], [40, 69, 0.6], [41.2, 67, 0.6, 69],
    [44, 74, 0.7], [44.5, 76, 0.75, 79], [47.2, 76, 0.65], [47.8, 74, 0.7], [49.4, 72, 0.6], [49.9, 69, 0.6], [50.4, 67, 0.6], [51.6, 64, 0.65, 67],
    [54.6, 69, 0.7], [55, 72, 0.7], [55.4, 74, 0.75], [57.4, 72, 0.6], [57.8, 69, 0.6], [58.2, 67, 0.6], [58.6, 64, 0.6], [59.6, 62, 0.65],
    [63.4, 60, 0.5, 62], [66, 64, 0.55, 67], [69, 67, 0.5, 64], [70.2, 62, 0.55], [74, 57, 0.45], [75.2, 60, 0.45, 62],
  ];
  phrases.forEach(([at, note, loud, to]) => {
    s.pluck(START + at, note, loud * 0.85, { to: to ?? note, bend: 0.34, length: 4.5, pan: 0.52, bright: 0.28 });
    s.pluck(START + at + 0.004, note - 12, loud * 0.22, { to: (to ?? note) - 12, bend: 0.34, length: 4, pan: 0.42, bright: 0.25 });
  });
  s.press("first-rain", 0.8);
}

const records = { "night-drive": nightDrive, rickshaw, "first-rain": firstRain };
const wanted = process.argv.slice(2);
(wanted.length ? wanted : Object.keys(records)).forEach((name) => records[name]());
