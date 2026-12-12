import type { PostHog } from "posthog-js";
import type { AnalyticsEvent } from "@repo/contract";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

// Browser PostHog: pageviews, product events, and the signed-in person. Server-side events and
// errors go through the API (see apps/api/src/adapters/posthog.ts).
// ponytail: no key → every call is a no-op, so local dev runs without PostHog
//
// posthog-js (~120 KB) is a separate chunk loaded after the page starts, not part of the bundle
// every page must run before it paints. Calls made before it has loaded wait for it.
let client: Promise<PostHog> | null = null;

function withClient(run: (posthog: PostHog) => void): void {
  client?.then(run).catch(() => undefined);
}

export const posthogAdapter = {
  /** Starts PostHog once, from instrumentation-client.ts. */
  init: (): void => {
    if (!key || !host || client) {
      return;
    }

    client = import("posthog-js").then(({ default: posthog }) => {
      initPostHog(posthog, key, host);
      return posthog;
    });
  },

  identify: (user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  }): void => {
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
    withClient((posthog) =>
      posthog.identify(user.id, { email: user.email, ...(name ? { name } : {}) })
    );
  },

  capture: (event: AnalyticsEvent, properties?: Record<string, unknown>): void => {
    withClient((posthog) => posthog.capture(event, properties));
  },

  /** Forgets the signed-in person on sign out. */
  reset: (): void => {
    withClient((posthog) => posthog.reset());
  },
};

function initPostHog(posthog: PostHog, key: string, host: string): void {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  posthog.init(key, {
    // Our own reverse proxy (next.config.ts rewrites) so ad blockers don't drop events
    api_host: "/ingest",
    // Links in the toolbar still open the real PostHog app
    ui_host: host.replace(".i.posthog.com", ".posthog.com"),
    defaults: "2025-05-24",
    // ponytail: no cookie consent banner yet, so nothing is stored on the device. Every page
    // load is a new anonymous visitor; signed-in users are re-identified (useIdentifyUser).
    persistence: "memory",
    // Sends the session headers to our API so server events join the browser session
    ...(apiUrl ? { tracing_headers: [new URL(apiUrl).hostname] } : {}),
  });
}
