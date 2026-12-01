// Browser bundle: notes, Merkle tree and Groth16 proof for UnlinkPool. Mirrors circuits/scripts/lib.mjs.
import poseidonRef from "/Users/rayane/quantmask/circuits/node_modules/circomlibjs/src/poseidon_reference.js";
import * as snarkjs from "/Users/rayane/quantmask/circuits/node_modules/snarkjs/build/browser.esm.js";

export const FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
export const LEVELS = 20;
let P;
export async function hasher() {
  if (!P) P = poseidonRef();
  const p = await P;
  return (xs) => p.F.toObject(p(xs));
}
const rnd = () => { const b = crypto.getRandomValues(new Uint8Array(31)); return BigInt("0x" + [...b].map((x) => x.toString(16).padStart(2, "0")).join("")) % FIELD; };
export async function newNote() {
  const h = await hasher();
  const nullifier = rnd(), secret = rnd();
  return { nullifier, secret, commitment: h([nullifier, secret]), nullifierHash: h([nullifier]) };
}
export async function fromSecrets(nullifier, secret) {
  const h = await hasher();
  return { nullifier, secret, commitment: h([nullifier, secret]), nullifierHash: h([nullifier]) };
}
export async function buildTree(leaves, zeroLeaf) {
  const h = await hasher();
  const zeros = [zeroLeaf];
  for (let i = 1; i <= LEVELS; i++) zeros[i] = h([zeros[i - 1], zeros[i - 1]]);
  const lv = [leaves.slice()];
  for (let i = 0; i < LEVELS; i++) {
    const cur = lv[i], next = [];
    for (let j = 0; j < cur.length; j += 2) next.push(h([cur[j], j + 1 < cur.length ? cur[j + 1] : zeros[i]]));
    if (!next.length) next.push(zeros[i + 1]);
    lv.push(next);
  }
  return {
    root: lv[LEVELS][0],
    path(index) {
      const pathElements = [], pathIndices = [];
      let idx = index;
      for (let i = 0; i < LEVELS; i++) {
        const s = idx ^ 1;
        pathElements.push(s < lv[i].length ? lv[i][s] : zeros[i]);
        pathIndices.push(idx & 1);
        idx >>= 1;
      }
      return { pathElements, pathIndices };
    },
  };
}
export async function prove(note, tree, index, recipient, relayer, fee, wasm, zkey) {
  const { pathElements, pathIndices } = tree.path(index);
  const input = { root: tree.root, nullifierHash: note.nullifierHash, recipient: BigInt(recipient), relayer: BigInt(relayer), fee: BigInt(fee), nullifier: note.nullifier, secret: note.secret, pathElements, pathIndices };
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(input, wasm, zkey);
  const cd = await snarkjs.groth16.exportSolidityCallData(proof, publicSignals);
  const [a, b, c] = JSON.parse("[" + cd + "]");
  return { a, b, c };
}
