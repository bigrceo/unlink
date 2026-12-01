// Optional withdrawal relayer: pays the gas so the fresh address needs no HYPE, takes RELAY_FEE_WEI from the note.
// Off until the RELAYER_KEY and POOLS secrets are set (wrangler secret put). The proof binds recipient, relayer and fee, so the relayer cannot redirect funds.
import { createPublicClient, createWalletClient, http, parseAbi, defineChain, getAddress } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const RPC = "https://rpc.elysium.kinetiq.xyz";
const chain = defineChain({ id: 99901, name: "Elysium", nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 }, rpcUrls: { default: { http: [RPC] } } });
const ABI = parseAbi(["function withdraw(uint256[2] a, uint256[2][2] b, uint256[2] c, uint256 root, uint256 nullifierHash, address recipient, address relayer, uint256 fee)"]);

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json" } });
export async function relay(req, env) {
  const POOLS = (env.POOLS || "").split(",").filter(Boolean).map((a) => getAddress(a));
  const FEE = BigInt(env.RELAY_FEE_WEI || "20000000000000000"); // 0.02 HYPE
  const key = env.RELAYER_KEY;
  if (!key || !POOLS.length) return json({ enabled: false });
  const account = privateKeyToAccount(key);
  if (req.method === "GET") return json({ enabled: true, address: account.address, fee: FEE.toString() });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const { pool, args } = await req.json();
    if (!POOLS.includes(getAddress(pool))) throw new Error("Unknown pool");
    const [a, b, c, root, nh, to, rel, fee] = args;
    if (getAddress(rel) !== account.address) throw new Error("Proof is not made for this relayer");
    if (BigInt(fee) < FEE) throw new Error("Fee below the relayer fee");
    const call = { address: getAddress(pool), abi: ABI, functionName: "withdraw", args: [a.map(BigInt), b.map((r) => r.map(BigInt)), c.map(BigInt), BigInt(root), BigInt(nh), getAddress(to), account.address, BigInt(fee)] };
    const pub = createPublicClient({ chain, transport: http(RPC) });
    const { request } = await pub.simulateContract({ account, ...call });
    const hash = await createWalletClient({ account, chain, transport: http(RPC) }).writeContract(request);
    return json({ hash });
  } catch (e) { return json({ error: e.shortMessage || e.message }, 400); }
}
