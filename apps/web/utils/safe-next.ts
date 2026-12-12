import { SAFE_NEXT_PATH } from "@repo/contract";

// `next` from the URL, or `/` when it's missing or points off-site
export function safeNext(next: string | null): string {
  return next && SAFE_NEXT_PATH.test(next) ? next : "/";
}
