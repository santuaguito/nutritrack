"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseCredentials } from "./env";

export function createBrowserSupabaseClient() {
  const { url, key } = getSupabaseCredentials();
  return createBrowserClient(url, key, {
    auth: {
      experimental: {
        appendPkceFlowIdToRedirects: true,
      },
    },
  });
}
