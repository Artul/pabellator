import { defineConfig } from "vite";

export default defineConfig({
    build: {
        outDir: "dist",
        emptyOutDir: true,
        sourcemap: true,
        lib: {
            entry: "src/pabellator.ts",
            formats: ["es"],
            fileName: () => "pabellator.js"
        }
    }
});
