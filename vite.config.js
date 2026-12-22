import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Share previews need a full address. Netlify provides it as URL while building.
const fullAddresses = {
  name: "full-addresses",
  transformIndexHtml: (html) => html.replaceAll("%SITE%", (globalThis.process?.env.URL ?? "").replace(/\/$/, "")),
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fullAddresses],
});
