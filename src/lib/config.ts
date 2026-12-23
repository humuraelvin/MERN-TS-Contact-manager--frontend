/**
 * Runtime configuration.
 *
 * VITE_DEMO_MODE defaults to "true": the app runs entirely in the browser with a
 * localStorage-backed data layer. Set VITE_DEMO_MODE=false and VITE_API_URL to the
 * Express/MongoDB backend (repo: MERN-TS-Contact-manager--backend) to use the real API.
 */
export const DEMO_MODE = (import.meta.env.VITE_DEMO_MODE ?? "true") !== "false";
export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:5050";
export const APP_NAME = "Contacts Manager";
