export type AppVariant = "dev" | "prod";

export type AppVariantConfig = {
  variant: AppVariant;
  name: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  appUrl: string;
  appIcon: string;
  appIcon60: string;
  appleIcon: string;
  icon192: string;
  icon512: string;
  maskableIcon: string;
};

/**
 * Branding shared by the Vite config (manifest/HTML) and the browser bundle.
 *
 * Keep this module free of `import.meta.env` and `window`: `vite.config.ts`
 * imports it in Node, while `appVariant.ts` resolves the active variant in the
 * browser. Both sites are separate origins, so the manifest `id` can stay `/`;
 * the name, icon and theme color are what make the installed apps distinct.
 */
export const getAppVariantConfig = (
  variant: AppVariant
): AppVariantConfig => {
  const isDev = variant === "dev";

  return {
    variant,
    name: isDev ? "Anthology Dev" : "Anthology",
    shortName: isDev ? "Anthology Dev" : "Anthology",
    themeColor: isDev ? "#b45309" : "#242424",
    backgroundColor: isDev ? "#b45309" : "#ffffff",
    appUrl: isDev
      ? "https://memoria.inbytes.xyz"
      : "https://memory.inbytes.xyz",
    appIcon: isDev ? "/IB_icon-dev.png" : "/IB_icon.png",
    appIcon60: isDev ? "/IB_icon-dev-60.png" : "/IB_icon-60.png",
    appleIcon: isDev
      ? "/apple-touch-icon-dev.png"
      : "/apple-touch-icon.png",
    icon192: isDev ? "/pwa-dev-192x192.png" : "/pwa-192x192.png",
    icon512: isDev ? "/pwa-dev-512x512.png" : "/pwa-512x512.png",
    maskableIcon: isDev
      ? "/pwa-dev-maskable-512x512.png"
      : "/pwa-maskable-512x512.png",
  };
};
