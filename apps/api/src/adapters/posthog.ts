import { PostHog, setupExpressRequestContext } from "posthog-node";
import type { AnalyticsEvent } from "@repo/contract";
import type express from "express";
import { env } from "api/env";
import { logger } from "api/logger";

// ponytail: no key → no client, so the API boots without PostHog (every call is a no-op)
const createPostHogClient = (): PostHog | undefined => {
  if (!env.POSTHOG_API_KEY || !env.POSTHOG_HOST) {
    logger.warn("PostHog is off: POSTHOG_API_KEY or POSTHOG_HOST is empty");
    return undefined;
  }

  return new PostHog(env.POSTHOG_API_KEY, {
    host: env.POSTHOG_HOST,
    enableExceptionAutocapture: true,
  });
};

const client = createPostHogClient();

// Server-side PostHog: unhandled errors, plus events the API should record itself (ad blockers
// can't drop them). Browser events live in apps/web/adapters/posthog.ts.
export const posthogAdapter = {
  /** Binds browser identity and session headers to all work performed during an API request. */
  setupRequestContext: (app: express.Express): void => {
    if (client) {
      setupExpressRequestContext(client, app);
    }
  },

  /** Records an event. Never throws: tracking must not break a request. */
  capture: (
    event: AnalyticsEvent,
    distinctId: string,
    properties: Record<string, unknown> = {}
  ): void => {
    try {
      client?.capture({ distinctId, event, properties });
    } catch (error) {
      logger.error(error, "posthog capture failed");
    }
  },

  /** Reports unhandled errors from the API error middleware without affecting the response. */
  captureException: (error: unknown): void => {
    try {
      client?.captureException(error);
    } catch (captureError) {
      logger.error(captureError, "posthog exception capture failed");
    }
  },

  /** Sends queued events before the process exits. */
  shutdown: async (): Promise<void> => {
    await client?.shutdown(3_000).catch((error) => {
      logger.error(error, "posthog shutdown failed");
    });
  },
};
