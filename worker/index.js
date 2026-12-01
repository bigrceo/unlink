import { relay } from "./relay.js";
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/relay") return relay(req, env);
    return env.ASSETS.fetch(req);
  },
};
