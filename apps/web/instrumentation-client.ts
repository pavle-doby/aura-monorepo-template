import { posthogAdapter } from "@/adapters";

// Runs once in the browser before the app hydrates (Next.js instrumentation-client)
posthogAdapter.init();
