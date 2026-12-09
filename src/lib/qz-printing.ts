export type PrintSettings = { name: string; printer: string; width: 58 | 80; acceptSince: number; printSince: number };
export const defaultPrintSettings: PrintSettings = { name: "Padrão", printer: "", width: 80, acceptSince: 0, printSince: 0 };
const key = (store: string) => `qz-station:${store}`;

export function readPrintSettings(store: string): PrintSettings {
  try {
    return { ...defaultPrintSettings, ...JSON.parse(localStorage.getItem(key(store)) ?? "{}") };
  } catch {
    return defaultPrintSettings;
  }
}

export function savePrintSettings(store: string, settings: PrintSettings) {
  localStorage.setItem(key(store), JSON.stringify(settings));
}

let connecting: Promise<unknown> | undefined;
async function getQz() {
  const { default: qz } = await import("qz-tray");
  if (!qz.websocket.isActive()) {
    connecting ??= qz.websocket.connect({ host: "localhost", retries: 0 }).finally(() => { connecting = undefined; });
    await connecting;
  }
  return qz;
}

export async function listStationPrinters() {
  const qz = await getQz();
  return [...new Set(await qz.printers.find())].sort();
}

export async function printStationReceipt(settings: PrintSettings, html: string, label: string, beforeSend?: () => void) {
  const qz = await getQz();
  const config = qz.configs.create(settings.printer, { units: "mm", margins: 0, jobName: label });
  beforeSend?.();
  await qz.print(config, [{ type: "pixel", format: "html", flavor: "plain", data: html }]);
}
