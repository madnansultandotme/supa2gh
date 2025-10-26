import path from "path";
import { config } from "dotenv";

let envLoaded = false;

export function loadEnv(customPath?: string): void {
  if (envLoaded) {
    return;
  }
  const envPath = customPath ? path.resolve(customPath) : undefined;
  config(envPath ? { path: envPath } : undefined);
  envLoaded = true;
}

export function resolveOption<T>(cliValue: T | undefined, envValue: T | undefined, fallback?: T): T | undefined {
  if (isDefined(cliValue)) {
    return cliValue;
  }
  if (isDefined(envValue)) {
    return envValue;
  }
  return fallback;
}

function isDefined<T>(value: T | undefined | null): value is T {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  return true;
}

export function formatTimestamp(date: Date = new Date()): string {
  const pad = (value: number) => value.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}_${month}_${day}_${hours}_${minutes}_${seconds}`;
}
