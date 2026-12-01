// Shared note / tree / proof helpers (node). The web app mirrors this in TS.
import { buildPoseidon } from "circomlibjs";
import { randomBytes, createHash } from "node:crypto";
import * as snarkjs from "snarkjs";

export const FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
export const LEVELS = 20;
export const ZERO_LEAF = BigInt("0x" + createHash("sha3-256").update("quantmask").digest("hex")) % FIELD; // placeholder, replaced below

let poseidonP;
export async function poseidon() {
  if (!poseidonP) poseidonP = buildPoseidon();
  const p = await poseidonP;
  return (inputs) => p.F.toObject(p(inputs));
}

export function keccakZero() {
  // keccak256("quantmask") % FIELD, same as the contract. Use viem-less keccak via js-sha3 from snarkjs deps? keep simple: hardcode computed by forge below.
  return null;
}

export function randomField() {
  return BigInt("0x" + randomBytes(31).toString("hex")) % FIELD;
}

export async function makeNote(entropy = 0n) {
  const h = await poseidon();
  const nullifier = (randomField() ^ entropy) % FIELD;
  const secret = randomField();
  return { nullifier, secret, commitment: h([nullifier, secret]), nullifierHash: h([nullifier]) };
}

export class Tree {
  constructor(hash, zeroLeaf) {
    this.hash = hash;
    this.zeros = [zeroLeaf];
    for (let i = 1; i <= LEVELS; i++) this.zeros[i] = hash([this.zeros[i - 1], this.zeros[i - 1]]);
    this.leaves = [];
  }
  insert(leaf) { this.leaves.push(leaf); return this.leaves.length - 1; }
  root() { return this.levels()[LEVELS][0]; }
  levels() {
    const lv = [this.leaves.slice()];
    for (let i = 0; i < LEVELS; i++) {
      const cur = lv[i], next = [];
      for (let j = 0; j < cur.length; j += 2) {
        const l = cur[j], r = j + 1 < cur.length ? cur[j + 1] : this.zeros[i];
        next.push(this.hash([l, r]));
      }
      if (next.length === 0) next.push(this.zeros[i + 1]);
      lv.push(next);
    }
    return lv;
  }
  path(index) {
    const lv = this.levels();
    const pathElements = [], pathIndices = [];
    let idx = index;
    for (let i = 0; i < LEVELS; i++) {
      const sib = idx ^ 1;
      pathElements.push(sib < lv[i].length ? lv[i][sib] : this.zeros[i]);
      pathIndices.push(idx & 1);
      idx >>= 1;
    }
    return { pathElements, pathIndices };
  }
}

export async function prove(note, tree, index, recipient, relayer, fee, wasm, zkey) {
  const { pathElements, pathIndices } = tree.path(index);
  const input = {
    root: tree.root(), nullifierHash: note.nullifierHash,
    recipient: BigInt(recipient), relayer: BigInt(relayer), fee: BigInt(fee),
    nullifier: note.nullifier, secret: note.secret, pathElements, pathIndices,
  };
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(input, wasm, zkey);
  const cd = await snarkjs.groth16.exportSolidityCallData(proof, publicSignals);
  const [a, b, c, pub] = JSON.parse("[" + cd + "]");
  return { a, b, c, pub, proof, publicSignals };
}
