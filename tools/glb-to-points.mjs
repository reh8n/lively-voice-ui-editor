// Sample a glTF binary (.glb) mesh into a point cloud for the particle-disintegrate effect.
// Usage: node tools/glb-to-points.mjs model.glb out.points [count=60000]
// Output (little-endian): uint32 count, then count × int16 xyz (scaled to -1..1, centred),
// then count × int8 xyz normals. Points are spread over the surface by triangle area.
import { readFile, writeFile } from 'node:fs/promises';

const [, , src, out, n = '60000'] = process.argv;
if (!src || !out) { console.error('usage: node tools/glb-to-points.mjs model.glb out.points [count]'); process.exit(1); }
const COUNT = Number(n);
const buf = await readFile(src);
if (buf.toString('ascii', 0, 4) !== 'glTF') throw new Error('not a .glb file');
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
const binStart = 20 + jsonLen + 8;
if (gltf.extensionsUsed?.length) console.warn('extensions used (may be unsupported):', gltf.extensionsUsed);

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const READ = { 5126: ['readFloatLE', 4], 5125: ['readUInt32LE', 4], 5123: ['readUInt16LE', 2], 5121: ['readUInt8', 1] };
function accessor(i) {
  const a = gltf.accessors[i], v = gltf.bufferViews[a.bufferView];
  const [fn, bytes] = READ[a.componentType], comps = SIZE[a.type];
  const stride = v.byteStride || bytes * comps, base = binStart + (v.byteOffset || 0) + (a.byteOffset || 0);
  const outArr = new Float64Array(a.count * comps);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < comps; c++) outArr[k * comps + c] = buf[fn](base + k * stride + c * bytes);
  return outArr;
}

// Gather every triangle of every mesh primitive (node transforms ignored: fine for single-mesh models)
const tris = [];
for (const mesh of gltf.meshes) for (const prim of mesh.primitives) {
  if (prim.mode != null && prim.mode !== 4) continue;
  const P = accessor(prim.attributes.POSITION), N = prim.attributes.NORMAL != null ? accessor(prim.attributes.NORMAL) : null;
  const idx = prim.indices != null ? accessor(prim.indices) : Float64Array.from({ length: P.length / 3 }, (_, i) => i);
  for (let t = 0; t < idx.length; t += 3) tris.push({ P, N, a: idx[t], b: idx[t + 1], c: idx[t + 2] });
}
const v = (P, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const len = (p) => Math.hypot(...p);
let total = 0;
const cum = tris.map((t) => { const A = v(t.P, t.a); total += len(cross(sub(v(t.P, t.b), A), sub(v(t.P, t.c), A))) / 2; return total; });

const pos = new Float64Array(COUNT * 3), nor = new Float64Array(COUNT * 3);
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
for (let i = 0; i < COUNT; i++) {
  const r = rnd() * total;
  let lo = 0, hi = cum.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
  const t = tris[lo];
  let u = rnd(), w = rnd();
  if (u + w > 1) { u = 1 - u; w = 1 - w; }
  const A = v(t.P, t.a), B = v(t.P, t.b), C = v(t.P, t.c);
  for (let k = 0; k < 3; k++) pos[i * 3 + k] = A[k] + (B[k] - A[k]) * u + (C[k] - A[k]) * w;
  let nn = t.N ? [0, 1, 2].map((k) => t.N[t.a * 3 + k] * (1 - u - w) + t.N[t.b * 3 + k] * u + t.N[t.c * 3 + k] * w) : cross(sub(B, A), sub(C, A));
  const L = len(nn) || 1;
  for (let k = 0; k < 3; k++) nor[i * 3 + k] = nn[k] / L;
}
// Centre and scale into -1..1 on the longest axis
const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < COUNT; i++) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], pos[i * 3 + k]); max[k] = Math.max(max[k], pos[i * 3 + k]); }
const mid = min.map((m, k) => (m + max[k]) / 2), half = Math.max(...max.map((m, k) => (m - min[k]) / 2));
const outBuf = Buffer.alloc(4 + COUNT * 6 + COUNT * 3);
outBuf.writeUInt32LE(COUNT, 0);
for (let i = 0; i < COUNT * 3; i++) outBuf.writeInt16LE(Math.round(((pos[i] - mid[i % 3]) / half) * 32767), 4 + i * 2);
for (let i = 0; i < COUNT * 3; i++) outBuf.writeInt8(Math.round(nor[i] * 127), 4 + COUNT * 6 + i);
await writeFile(out, outBuf);
console.log(`${out}: ${COUNT} points from ${tris.length} triangles (${(outBuf.length / 1024).toFixed(0)} KB)`);
