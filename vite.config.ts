import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
//import { viteSingleFile } from "vite-plugin-singlefile";
import { VitePWA, type ManifestOptions } from "vite-plugin-pwa";
import { visualizer } from "rollup-plugin-visualizer";
import path from "path";

import baseManifest from "./src/manifest.json";
import {
  getAppVariantConfig,
  type AppVariant,
  type AppVariantConfig,
} from "./src/utils/appVariantConfig";

const appVariantHtml = (app: AppVariantConfig): Plugin => ({
  name: "app-variant-html",
  transformIndexHtml(html) {
    return html
      .replaceAll("__APP_TITLE__", app.name)
      .replaceAll("__APP_SHORT_NAME__", app.shortName)
      .replaceAll("__APP_FAVICON__", app.appIcon60)
      .replaceAll("__APP_APPLE_ICON__", app.appleIcon)
      .replaceAll("__APP_OG_IMAGE__", `${app.appUrl}/og-image.png`)
      .replaceAll("__APP_OG_URL__", `${app.appUrl}/`)
      .replaceAll("__APP_OG_LOGO__", `${app.appUrl}${app.appIcon}`);
  },
});

const createManifest = (app: AppVariantConfig): ManifestOptions => ({
  ...(baseManifest as ManifestOptions),
  name: app.name,
  short_name: app.shortName,
  theme_color: app.themeColor,
  background_color: app.backgroundColor,
  icons: [
    {
      src: app.icon192,
      sizes: "192x192",
      type: "image/png",
    },
    {
      src: app.icon512,
      sizes: "512x512",
      type: "image/png",
    },
    {
      src: app.maskableIcon,
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const variant: AppVariant =
    (process.env.VITE_APP_VARIANT || env.VITE_APP_VARIANT) === "dev"
      ? "dev"
      : "prod";
  const app = getAppVariantConfig(variant);

  return {
    base: "/",
    //base: "/anthology-fe/",
    build: {
      outDir: "dist",
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Web3 is opt-in: pin Reown/WalletConnect modules to a stable-named
            // chunk so the service worker can keep the wallet UI and provider
            // out of the precache. It is only fetched when the user clicks
            // connect. Shared runtime dependencies are assigned below so the
            // entry never grows a static import edge to this chunk.
            if (
              id.includes("node_modules/@reown/") ||
              id.includes("node_modules/@walletconnect/") ||
              id.includes("node_modules/@phosphor-icons/webcomponents") ||
              id.includes("node_modules/lit") ||
              id.includes("node_modules/@lit/")
            ) {
              return "walletconnect-vendor";
            }
            // viem/ox, noble crypto and Vite's preload-helper are shared by the
            // entry graph and the vendor graph. Without an explicit home, Rollup
            // drops them into the vendor chunk, which gives the entry a static
            // import edge to it — and a modulepreload that downloads wallet code
            // at boot. Keep them in their own chunk that both sides import.
            if (
              id.includes("node_modules/abitype") ||
              id.includes("node_modules/viem") ||
              id.includes("node_modules/ox") ||
              id.includes("node_modules/@noble/curves") ||
              id.includes("node_modules/@noble/hashes") ||
              id.includes("node_modules/@scure/base") ||
              id.includes("node_modules/eventemitter3") ||
              id.includes("preload-helper")
            ) {
              return "shared-deps";
            }
            if (id.includes("node_modules/@remix-run/router/dist/router.js")) {
              return "remix-run-router";
            }
            if (id.includes("node_modules/react-dom")) {
              return "react-dom";
            }
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      visualizer({
        filename: "stats.html",
        open: false,
        gzipSize: true,
        brotliSize: true,
      }),
      appVariantHtml(app),
      VitePWA({
        registerType: "autoUpdate", // || prompt
        injectRegister: "script-defer",
        devOptions: {
          enabled: true,
          type: "module",
        },
        includeAssets: [
          app.appIcon,
          app.appIcon60,
          app.appleIcon,
          app.icon192,
          app.icon512,
          app.maskableIcon,
        ],
        manifest: createManifest(app),

        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          globPatterns: ["**/*.{js,css,html,woff2,webp,wasm}"],
          // Wallet code is opt-in and on-demand: neither the connector shim
          // nor the WalletConnect vendor chunk is precached, so local-only
          // users never download it. The runtime route below serves both
          // after the first connect click fetches them.
          globIgnores: [
            "**/walletconnect-vendor-*.js",
            "**/walletConnect-*.js",
            "**/Ph*-*.js",
            "**/property-*.js",
          ],
          navigateFallbackDenylist: [/^\/onboarding\.html/, /^\/og-image\.html/],
          ignoreURLParametersMatching: [/^lang$/, /^utm_/, /^fbclid$/],
          runtimeCaching: [
            {
              // Web3 is opt-in — the connector shim and the WalletConnect
              // vendor chunk download on the first wallet-connect click and
              // are cached from then on. Never precached (see globIgnores
              // above).
              urlPattern:
                /\/assets\/(walletconnect-vendor|walletConnect|Ph[A-Za-z0-9_-]+|property)-[^/]+\.js$/,
              handler: "CacheFirst",
              options: {
                cacheName: "wc-vendor",
                expiration: {
                  maxEntries: 4,
                  purgeOnQuotaError: true,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              // Note: "script" is intentionally NOT cached here — caching Vite's
              // dev modules makes reloads serve stale code (and prod app scripts
              // are already covered by the workbox precache).
              //
              // Same-origin only: cross-origin images are fetched without CORS
              // (opaque responses) and Chromium pads each cached opaque response
              // by 0–14 MB of quota (≈7 MB average), which made a 50-thumbnail
              // list report ~350 MB in navigator.storage.estimate(). Let the
              // browser HTTP cache handle third-party images instead.
              urlPattern: ({ request, sameOrigin }) =>
                sameOrigin &&
                (request.destination === "style" ||
                  request.destination === "font" ||
                  request.destination === "image"),
              handler: "CacheFirst",
              options: {
                cacheName: "static-assets",
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                  purgeOnQuotaError: true,
                },
                cacheableResponse: {
                  // 0 means "opaque" — never cache those (see comment above).
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: ({ url }) =>
                url.pathname === "/" || url.pathname.endsWith("index.html"),
              handler: "NetworkFirst",
              options: {
                cacheName: "html-cache",
              },
            },
          ],
        },
      }),
    ],

    resolve: {
      alias: {
        "@src": path.resolve(__dirname, "src"),
        "@abi": path.resolve(__dirname, "src/abi"),
        "@components": path.resolve(__dirname, "./src/components"),
        "@contract-functions": path.resolve(
          __dirname,
          "./src/contract-functions"
        ),
        "@hooks": path.resolve(__dirname, "src/hooks"),
        "@store": path.resolve(__dirname, "src/store"),
        "@types": path.resolve(__dirname, "src/types"),
        "@utils": path.resolve(__dirname, "src/utils"),
        "@views": path.resolve(__dirname, "src/views"),
      },
    },
  };
});
