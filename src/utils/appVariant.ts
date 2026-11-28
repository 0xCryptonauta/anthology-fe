import { getAppVariantConfig } from "./appVariantConfig";

const variant = import.meta.env.VITE_APP_VARIANT === "dev" ? "dev" : "prod";

export const APP = getAppVariantConfig(variant);
