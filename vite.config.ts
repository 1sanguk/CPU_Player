import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => {
  const isStandalone = mode === "standalone";
  return {
    plugins: [react(), isStandalone && viteSingleFile()],
    base: isStandalone ? "./" : "/CPU_Player/",
    build: {
      outDir: isStandalone ? "preview" : "dist",
      emptyOutDir: true,
    },
    test: {
      environment: "node",
      include: ["src/**/*.test.ts"],
    },
  };
});
