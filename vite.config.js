import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // The spelling word list (src/spelling.ts) is about 565 kB by itself. It is already loaded
    // separately in the background, which is what this warning asks for, so the default 500 kB
    // limit would warn about something that can't get smaller without dropping words.
    chunkSizeWarningLimit: 600,
  },
});
