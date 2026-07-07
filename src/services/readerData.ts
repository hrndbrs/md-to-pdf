import { load } from "@tauri-apps/plugin-store";

import type { ReaderFileData } from "@/types/reader";

const STORE_FILE = "reader-data.json";

function keyFor(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

export class ReaderDataService {
  async loadFileData(filePath: string): Promise<ReaderFileData | null> {
    try {
      const store = await load(STORE_FILE, { defaults: {}, autoSave: true });
      const data = await store.get<ReaderFileData>(keyFor(filePath));
      return data ?? null;
    } catch {
      return null;
    }
  }

  async saveFileData(filePath: string, data: ReaderFileData): Promise<void> {
    try {
      const store = await load(STORE_FILE, { defaults: {}, autoSave: true });
      await store.set(keyFor(filePath), data);
    } catch {
      // Non-fatal — reader data not persisted but the app continues
    }
  }

  async loadAllForDir(
    dirPath: string,
  ): Promise<Record<string, ReaderFileData>> {
    try {
      const store = await load(STORE_FILE, { defaults: {}, autoSave: true });
      const entries = await store.entries<ReaderFileData>();
      const prefix = `${keyFor(dirPath).replace(/\/$/, "")}/`;
      const out: Record<string, ReaderFileData> = {};
      for (const [key, value] of entries) {
        if (key.startsWith(prefix)) out[key] = value;
      }
      return out;
    } catch {
      return {};
    }
  }
}

export const readerDataService = new ReaderDataService();
