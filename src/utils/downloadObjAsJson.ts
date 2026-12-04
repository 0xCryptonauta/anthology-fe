import { encryptJson } from "./jsonEncryption";

export const downloadObjAsJson = async <T extends object>(
  sliceData: T,
  filename: string = "slice.json",
  passphrase?: string
): Promise<void> => {
  const normalizedPassphrase = passphrase?.trim();
  const payload = normalizedPassphrase
    ? await encryptJson(sliceData, normalizedPassphrase)
    : sliceData;

  let jsonStr: string;
  try {
    jsonStr = JSON.stringify(payload, null, 2);
  } catch {
    throw new Error("Could not serialize the JSON payload.");
  }

  if (!filename.toLowerCase().endsWith(".json")) {
    filename += ".json";
  }

  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
};
