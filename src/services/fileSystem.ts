import {
  readTextFile,
  writeTextFile,
  exists,
  readDir,
} from "@tauri-apps/plugin-fs";
import { open, save } from "@tauri-apps/plugin-dialog";
import { join } from "@tauri-apps/api/path";
import { convertFileSrc } from "@tauri-apps/api/core";
import { AppError } from "@/types/errors";

export interface RawDirEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: RawDirEntry[];
}

export class FileSystemService {
  async readFile(path: string): Promise<string> {
    try {
      return await readTextFile(path);
    } catch (err) {
      throw new AppError("IO_ERROR", `Failed to read file: ${path}`, err);
    }
  }

  async writeFile(path: string, content: string): Promise<void> {
    try {
      await writeTextFile(path, content);
    } catch (err) {
      throw new AppError("IO_ERROR", `Failed to write file: ${path}`, err);
    }
  }

  async showOpenDialog(): Promise<string | null> {
    const result = await open({
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
      multiple: false,
    });
    if (Array.isArray(result)) return result[0] ?? null;
    return result;
  }

  async showSaveDialog(defaultName = "untitled.md"): Promise<string | null> {
    return save({
      filters: [{ name: "Markdown", extensions: ["md"] }],
      defaultPath: defaultName,
    });
  }

  async showOpenFolderDialog(): Promise<string | null> {
    const result = await open({ directory: true, multiple: false });
    if (Array.isArray(result)) return result[0] ?? null;
    return result;
  }

  async readDirRecursive(dirPath: string): Promise<RawDirEntry[]> {
    try {
      const entries = await readDir(dirPath);
      const out: RawDirEntry[] = [];
      for (const entry of entries) {
        const childPath = (await join(dirPath, entry.name)).replace(/\\/g, "/");
        if (entry.isDirectory) {
          out.push({
            name: entry.name,
            path: childPath,
            isDirectory: true,
            children: await this.readDirRecursive(childPath),
          });
        } else {
          out.push({ name: entry.name, path: childPath, isDirectory: false });
        }
      }
      return out;
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError(
        "IO_ERROR",
        `Failed to read directory: ${dirPath}`,
        err,
      );
    }
  }

  resolveAssetUrl(absolutePath: string): string {
    return convertFileSrc(absolutePath);
  }

  async fileExists(path: string): Promise<boolean> {
    try {
      return await exists(path);
    } catch {
      return false;
    }
  }
}

export const fileSystemService = new FileSystemService();
