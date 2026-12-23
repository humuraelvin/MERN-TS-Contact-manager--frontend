import { DEMO_MODE } from "./config";
import { demoApi } from "./demo-api";
import { httpApi } from "./http-api";
import type { ContactsApi } from "./types";

export const api: ContactsApi = DEMO_MODE ? demoApi : httpApi;

export const errorMessage = (err: unknown, fallback = "Something went wrong"): string => {
  if (err && typeof err === "object") {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    return e.response?.data?.message ?? e.message ?? fallback;
  }
  return fallback;
};
