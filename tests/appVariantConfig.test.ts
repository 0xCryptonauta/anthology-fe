import { describe, expect, test } from "bun:test";
import { getAppVariantConfig } from "../src/utils/appVariantConfig";

describe("app variant branding", () => {
  test("dev uses amber branding and dev icon files", () => {
    const dev = getAppVariantConfig("dev");

    expect({
      name: dev.name,
      shortName: dev.shortName,
      themeColor: dev.themeColor,
      backgroundColor: dev.backgroundColor,
      appUrl: dev.appUrl,
      appIcon: dev.appIcon,
      appIcon60: dev.appIcon60,
      appleIcon: dev.appleIcon,
      icon192: dev.icon192,
      icon512: dev.icon512,
      maskableIcon: dev.maskableIcon,
    }).toEqual({
      name: "Anthology Dev",
      shortName: "Anthology Dev",
      themeColor: "#b45309",
      backgroundColor: "#b45309",
      appUrl: "https://memoria.inbytes.xyz",
      appIcon: "/IB_icon-dev.png",
      appIcon60: "/IB_icon-dev-60.png",
      appleIcon: "/apple-touch-icon-dev.png",
      icon192: "/pwa-dev-192x192.png",
      icon512: "/pwa-dev-512x512.png",
      maskableIcon: "/pwa-dev-maskable-512x512.png",
    });
  });

  test("prod keeps the main branding", () => {
    const prod = getAppVariantConfig("prod");

    expect({
      name: prod.name,
      shortName: prod.shortName,
      themeColor: prod.themeColor,
      backgroundColor: prod.backgroundColor,
      appUrl: prod.appUrl,
      appIcon: prod.appIcon,
      appIcon60: prod.appIcon60,
      appleIcon: prod.appleIcon,
      icon192: prod.icon192,
      icon512: prod.icon512,
      maskableIcon: prod.maskableIcon,
    }).toEqual({
      name: "Anthology",
      shortName: "Anthology",
      themeColor: "#242424",
      backgroundColor: "#ffffff",
      appUrl: "https://memory.inbytes.xyz",
      appIcon: "/IB_icon.png",
      appIcon60: "/IB_icon-60.png",
      appleIcon: "/apple-touch-icon.png",
      icon192: "/pwa-192x192.png",
      icon512: "/pwa-512x512.png",
      maskableIcon: "/pwa-maskable-512x512.png",
    });
  });
});
