// Genera le icone dell'app: tre strisce inclinate blu, arancione e verde.
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const STRISCE = [[0.2, 0.62, 0.34, [47, 98, 198]], [0.27, 0.71, 0.5, [201, 74, 20]], [0.34, 0.8, 0.66, [17, 120, 92]]];

function png(nome, lato, scala, sfondo) {
  const riga = lato * 4 + 1;
  const dati = Buffer.alloc(riga * lato);
  const colore = (x, y) => {
    const u = (x / lato - 0.5) / scala + 0.5;
    const v = (y / lato - 0.5) / scala + 0.5;
    for (const [a, b, c, rgb] of STRISCE) {
      const obliquo = u + (v - c) * 0.35;
      if (Math.abs(v - c) < 0.06 && obliquo > a && obliquo < b) return [...rgb, 255];
    }
    return sfondo ? [...sfondo, 255] : [0, 0, 0, 0];
  };
  for (let y = 0; y < lato; y++) for (let x = 0; x < lato; x++) {
    // Media di 9 punti per bordi morbidi.
    const s = [0, 0, 0, 0];
    for (let i = 0; i < 9; i++) {
      const [r, g, b, a] = colore(x + (i % 3) / 3, y + Math.floor(i / 3) / 3);
      s[0] += r * a; s[1] += g * a; s[2] += b * a; s[3] += a;
    }
    const p = y * riga + 1 + x * 4;
    for (let k = 0; k < 3; k++) dati[p + k] = s[3] ? Math.round(s[k] / s[3]) : 0;
    dati[p + 3] = Math.round(s[3] / 9);
  }
  const blocco = (tipo, corpo) => {
    const t = Buffer.concat([Buffer.from(tipo), corpo]);
    const l = Buffer.alloc(4); l.writeUInt32BE(corpo.length);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc32(t));
    return Buffer.concat([l, t, c]);
  };
  const testa = Buffer.alloc(13);
  testa.writeUInt32BE(lato, 0); testa.writeUInt32BE(lato, 4); testa[8] = 8; testa[9] = 6;
  writeFileSync(`assets/${nome}`, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), blocco('IHDR', testa), blocco('IDAT', deflateSync(dati)), blocco('IEND', Buffer.alloc(0)),
  ]));
}

png('icon.png', 1024, 1, [244, 245, 242]);
png('android-icon-foreground.png', 1024, 0.62, null);
png('splash-icon.png', 512, 1, null);
png('favicon.png', 48, 1, [244, 245, 242]);
