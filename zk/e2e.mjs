// E2E on local anvil: deposit 1 HYPE, rebuild the tree from logs, prove in the browser bundle, withdraw to a fresh address.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
globalThis.Worker = (await import(process.env.HOME + "/quantmask/circuits/node_modules/web-worker/node.js")).default;
const zk = await import("../public/zk/zk.js");
const RPC = "http://127.0.0.1:8599", POOL = process.argv[2], FROM = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const sh = (c) => execSync(c, { encoding: "utf8" }).trim();
const zero = BigInt(sh(`cast call ${POOL} "ZERO_LEAF()(uint256)" --rpc-url ${RPC}`).split(" ")[0]);
const notes = [];
for (let i = 0; i < 3; i++) { const n = await zk.newNote(); notes.push(n); sh(`cast send ${POOL} "deposit(uint256)" ${n.commitment} --value 1ether --unlocked --from ${FROM} --rpc-url ${RPC}`); }
const logs = JSON.parse(sh(`cast logs --from-block 0 --address ${POOL} "Deposit(uint256 indexed,uint32,uint256)" --rpc-url ${RPC} --json`));
const leaves = logs.map((l) => BigInt(l.topics[1]));
const tree = await zk.buildTree(leaves, zero);
const onchain = BigInt(sh(`cast call ${POOL} "getLastRoot()(uint256)" --rpc-url ${RPC}`).split(" ")[0]);
console.log("root match:", tree.root === onchain);
const fresh = "0x000000000000000000000000000000000000dEaD", relayer = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", fee = 10n ** 16n;
const t0 = Date.now();
const snarkjs = await import(process.env.HOME + "/quantmask/circuits/node_modules/snarkjs/main.js");
const { pathElements, pathIndices } = tree.path(leaves.indexOf(notes[1].commitment));
const n = notes[1];
const { proof, publicSignals } = await snarkjs.groth16.fullProve({ root: tree.root, nullifierHash: n.nullifierHash, recipient: BigInt(fresh), relayer: BigInt(relayer), fee, nullifier: n.nullifier, secret: n.secret, pathElements, pathIndices }, "public/zk/withdraw.wasm", "public/zk/withdraw_final.zkey");
const [a, b, c] = JSON.parse("[" + (await snarkjs.groth16.exportSolidityCallData(proof, publicSignals)) + "]");
const p = { a, b, c };
console.log("proof ms", Date.now() - t0);
const fmt = (x) => JSON.stringify(x).replace(/"/g, "");
const before = sh(`cast balance ${fresh} --rpc-url ${RPC}`);
sh(`cast send ${POOL} "withdraw(uint256[2],uint256[2][2],uint256[2],uint256,uint256,address,address,uint256)" "${fmt(p.a)}" "${fmt(p.b)}" "${fmt(p.c)}" ${tree.root} ${notes[1].nullifierHash} ${fresh} ${relayer} ${fee} --unlocked --from 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 --rpc-url ${RPC}`);
console.log("fresh balance before/after:", before, sh(`cast balance ${fresh} --rpc-url ${RPC}`));
process.exit(0);
