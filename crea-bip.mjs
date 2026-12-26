// Genera assets/bip.wav: due note brevi, la seconda più acuta.
import { writeFileSync } from 'node:fs';

const freq = 44100;
const n = Math.floor(freq * 0.62);
const b = Buffer.alloc(44 + n * 2);
b.write('RIFF', 0);
b.writeUInt32LE(36 + n * 2, 4);
b.write('WAVEfmt ', 8);
b.writeUInt32LE(16, 16);
b.writeUInt16LE(1, 20);
b.writeUInt16LE(1, 22);
b.writeUInt32LE(freq, 24);
b.writeUInt32LE(freq * 2, 28);
b.writeUInt16LE(2, 32);
b.writeUInt16LE(16, 34);
b.write('data', 36);
b.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) {
  let v = 0;
  for (const [inizio, nota, durata] of [[0, 880, 0.18], [0.26, 1175, 0.32]]) {
    const t = i / freq - inizio;
    if (t >= 0 && t < durata) v = Math.sin(2 * Math.PI * nota * t) * Math.min(1, t / 0.008, (durata - t) / 0.05);
  }
  b.writeInt16LE(Math.round(v * 0.85 * 32767), 44 + i * 2);
}
writeFileSync('assets/bip.wav', b);
