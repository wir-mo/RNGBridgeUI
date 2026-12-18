import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";

function inlineAssets() {
    return {
        name: "inline-assets",
        enforce: "post",
        generateBundle(_, bundle) {
            const html = bundle["index.html"];
            if (!html || html.type !== "asset") return;

            html.source = html.source
                .replace(/<script type="module" crossorigin src="\/([^\"]+)"><\/script>/, (_, file) => {
                    const asset = bundle[file];
                    return asset ? `<script type="module">${asset.code}</script>` : _;
                })
                .replace(/<link rel="stylesheet" crossorigin href="\/([^\"]+)">/, (_, file) => {
                    const asset = bundle[file];
                    return asset ? `<style>${asset.source}</style>` : _;
                });
        },
    };
}

export default defineConfig({
    plugins: [vue(), vuetify({ autoImport: true }), inlineAssets()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    build: {
        outDir: "dist",
        assetsInlineLimit: 1_000_000,
        cssCodeSplit: false,
        rollupOptions: {
            input: "index.html",
        },
    },
});
