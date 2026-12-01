// Shared chain reads for the UNLINK pools (Elysium, chain 99901).
import { createPublicClient, http, parseAbi, parseAbiItem, formatEther, defineChain } from "/zk/viem.js";
const B = window.BRAND;
export const elysium = defineChain({ id: B.chain.id, name: B.chain.name, nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 }, rpcUrls: { default: { http: [B.chain.rpc] } } });
export const client = createPublicClient({ chain: elysium, transport: http(B.chain.rpc, { batch: { batchSize: 40 } }) });
export const ABI = parseAbi([
  "function deposit(uint256 commitment) payable",
  "function withdraw(uint256[2] a, uint256[2][2] b, uint256[2] c, uint256 root, uint256 nullifierHash, address recipient, address relayer, uint256 fee)",
  "function isSpent(uint256) view returns (bool)",
  "function isKnownRoot(uint256) view returns (bool)",
  "function getLastRoot() view returns (uint256)",
  "function ZERO_LEAF() view returns (uint256)",
  "function nextIndex() view returns (uint32)",
]);
export const DEPOSIT = parseAbiItem("event Deposit(uint256 indexed commitment, uint32 leafIndex, uint256 timestamp)");
export const WITHDRAWAL = parseAbiItem("event Withdrawal(address to, uint256 nullifierHash, address indexed relayer, uint256 fee)");
export const live = () => B.pools.filter((p) => p.address);
export const fmt = (wei, d = 2) => Number(formatEther(wei)).toLocaleString("en-US", { maximumFractionDigits: d });

/** Logs in chunks, in case the RPC caps the block range. */
async function logs(address, event, fromBlock) {
  const to = await client.getBlockNumber();
  const out = [];
  let from = BigInt(fromBlock || 0), step = 200000n;
  while (from <= to) {
    const end = from + step > to ? to : from + step;
    try { out.push(...(await client.getLogs({ address, event, fromBlock: from, toBlock: end }))); from = end + 1n; }
    catch (e) { if (step <= 1000n) throw e; step /= 4n; }
  }
  return out;
}
export const deposits = (p) => logs(p.address, DEPOSIT, p.fromBlock).then((l) => l.sort((a, b) => a.args.leafIndex - b.args.leafIndex));
export const withdrawals = (p) => logs(p.address, WITHDRAWAL, p.fromBlock);
export async function stats(p) {
  const [d, w, bal] = await Promise.all([deposits(p), withdrawals(p), client.getBalance({ address: p.address })]);
  const last = d.length ? Number(d[d.length - 1].args.timestamp) * 1000 : 0;
  return { deposits: d.length, withdrawn: w.length, balance: bal, last };
}
export const ago = (ms) => { if (!ms) return "—"; const s = (Date.now() - ms) / 1000; return s < 3600 ? `${Math.max(1, Math.round(s / 60))} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };
