// A .png from plain colours, for the scripts here that show what they painted without a browser.
import { crc32, deflateSync } from 'node:zlib';

/** One piece of a .png: its name and what's in it. */
function piece(kind, data) {
  const body = Buffer.concat([Buffer.from(kind), data]);
  const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, sum]);
}
/** A .png of w by h: colour(x, y) gives each dot as [red, green, blue]. */
export function png(w, h, colour) {
  const rows = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0, k = 0; y < h; y++) {
    rows[k++] = 0;
    for (let x = 0; x < w; x++) for (const c of colour(x, y)) rows[k++] = c;
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    piece('IHDR', head),
    piece('IDAT', deflateSync(rows)),
    piece('IEND', Buffer.alloc(0)),
  ]);
}
