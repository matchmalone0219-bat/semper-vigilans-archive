import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { resolve } from "node:path";

// Exercise the actual auth integration and schema without contacting a broker.
test(
  "auth upgrade preserves anonymous sessions, PKCE and popup initiation",
  { timeout: 60000 },
  async () => {
    process.env.DATABASE_URL = "";
    process.env.BETTER_AUTH_URL = "http://localhost:8080";
    process.env.VITE_AUTH_ENABLED = "true";
    process.env.GROK_AUTH_ISSUER = "https://auth.example.test";
    process.env.GROK_AUTH_CLIENT_ID = "release-check-client";
    process.env.GROK_AUTH_CLIENT_SECRET = "release-check-client-secret";
    process.env.BETTER_AUTH_SECRET = "local-release-check-ephemeral-secret-at-least-32-characters";
    const vite = await createServer({
      server: { middlewareMode: true },
      cacheDir: resolve("node_modules/.vite-auth-test"),
    });
    const fetchOriginal = globalThis.fetch;
    globalThis.fetch = async () => {
      throw new Error("Unexpected network access during local auth compatibility check");
    };
    let db;
    try {
      const { auth } = await vite.ssrLoadModule("/src/lib/auth/server.ts");
      const mod = await vite.ssrLoadModule("/src/lib/db.ts");
      await mod.ensureDbReady();
      db = await mod.getPglite();
      const ok = await auth.handler(new Request("http://localhost:8080/api/auth/ok"));
      assert.equal(ok.status, 200);
      assert.equal(await auth.api.getSession({ headers: new Headers() }), null);
      for (const [provider, idp] of [
        ["grok-google", "google"],
        ["grok-x", "twitter"],
      ]) {
        const response = await auth.api.signInSocial({
          body: { provider, callbackURL: "http://localhost:8080/auth/popup?done=1" },
          headers: new Headers({ origin: "http://localhost:8080" }),
          asResponse: true,
        });
        assert.equal(response.status, 200);
        const body = await response.json();
        const url = new URL(body.url);
        assert.equal(url.origin, "https://auth.example.test");
        assert.equal(url.searchParams.get("idp"), idp);
        assert.equal(
          url.searchParams.get("redirect_uri"),
          `http://localhost:8080/api/auth/callback/${provider}`,
        );
        assert.ok(url.searchParams.get("state"));
        assert.ok(url.searchParams.get("code_challenge"));
        assert.ok(response.headers.getSetCookie().length);
      }
      const { handleAuthPopupRequest } = await vite.ssrLoadModule("/src/lib/auth/popup.server.ts");
      const popup = await handleAuthPopupRequest(
        new Request("http://localhost:8080/auth/popup?providerId=grok-google", {
          headers: { origin: "http://localhost:8080" },
        }),
      );
      assert.equal(popup.status, 302);
      assert.equal(new URL(popup.headers.get("location")).origin, "https://auth.example.test");
      assert.ok(popup.headers.getSetCookie().length);
    } finally {
      globalThis.fetch = fetchOriginal;
      await vite.close();
      await db?.close();
    }
  },
);
