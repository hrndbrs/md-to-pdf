import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  readTextFile,
  writeTextFile,
  exists,
  readDir,
} from "@tauri-apps/plugin-fs";
import { open, save } from "@tauri-apps/plugin-dialog";
import { convertFileSrc } from "@tauri-apps/api/core";
import { FileSystemService } from "@/services/fileSystem";
import { AppError } from "@/types/errors";

describe("FileSystemService", () => {
  let svc: FileSystemService;

  beforeEach(() => {
    svc = new FileSystemService();
  });

  it("openFile reads content from path", async () => {
    vi.mocked(readTextFile).mockResolvedValue("# Hello World");
    const content = await svc.readFile("/path/to/file.md");
    expect(readTextFile).toHaveBeenCalledWith("/path/to/file.md");
    expect(content).toBe("# Hello World");
  });

  it("openFile throws AppError on failure", async () => {
    vi.mocked(readTextFile).mockRejectedValue(new Error("ENOENT"));
    await expect(svc.readFile("/missing.md")).rejects.toBeInstanceOf(AppError);
  });

  it("saveFile writes content to path", async () => {
    vi.mocked(writeTextFile).mockResolvedValue();
    await svc.writeFile("/path/to/file.md", "# Content");
    expect(writeTextFile).toHaveBeenCalledWith("/path/to/file.md", "# Content");
  });

  it("saveFile throws AppError on failure", async () => {
    vi.mocked(writeTextFile).mockRejectedValue(new Error("EACCES"));
    await expect(svc.writeFile("/no-perm.md", "")).rejects.toBeInstanceOf(
      AppError,
    );
  });

  it("showOpenDialog returns path on selection", async () => {
    vi.mocked(open).mockResolvedValue("/chosen/file.md");
    const result = await svc.showOpenDialog();
    expect(result).toBe("/chosen/file.md");
    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({ filters: expect.any(Array), multiple: false }),
    );
  });

  it("showOpenDialog returns null on cancel", async () => {
    vi.mocked(open).mockResolvedValue(null);
    const result = await svc.showOpenDialog();
    expect(result).toBeNull();
  });

  it("showSaveDialog returns path on selection", async () => {
    vi.mocked(save).mockResolvedValue("/save/here.md");
    const result = await svc.showSaveDialog("untitled.md");
    expect(result).toBe("/save/here.md");
  });

  it("resolveAssetUrl converts local path to asset URL", () => {
    vi.mocked(convertFileSrc).mockReturnValue("asset://localhost/abs/img.png");
    const url = svc.resolveAssetUrl("/abs/img.png");
    expect(url).toBe("asset://localhost/abs/img.png");
    expect(convertFileSrc).toHaveBeenCalledWith("/abs/img.png");
  });

  it("fileExists delegates to exists()", async () => {
    vi.mocked(exists).mockResolvedValue(true);
    const result = await svc.fileExists("/some/path.png");
    expect(result).toBe(true);
  });

  describe("folder operations", () => {
    it("showOpenFolderDialog returns selected directory", async () => {
      vi.mocked(open).mockResolvedValue("/home/user/notes");
      const result = await svc.showOpenFolderDialog();
      expect(result).toBe("/home/user/notes");
      expect(open).toHaveBeenCalledWith({ directory: true, multiple: false });
    });

    it("showOpenFolderDialog returns null when cancelled", async () => {
      vi.mocked(open).mockResolvedValue(null);
      expect(await svc.showOpenFolderDialog()).toBeNull();
    });

    it("readDirRecursive builds nested entries with normalized paths", async () => {
      vi.mocked(readDir).mockImplementation(async (path: string | URL) => {
        if (String(path) === "/root") {
          return [
            { name: "sub", isDirectory: true, isFile: false, isSymlink: false },
            {
              name: "a.md",
              isDirectory: false,
              isFile: true,
              isSymlink: false,
            },
          ] as never;
        }
        return [
          { name: "b.md", isDirectory: false, isFile: true, isSymlink: false },
        ] as never;
      });

      const entries = await svc.readDirRecursive("/root");

      expect(entries).toEqual([
        {
          name: "sub",
          path: "/root/sub",
          isDirectory: true,
          children: [
            { name: "b.md", path: "/root/sub/b.md", isDirectory: false },
          ],
        },
        { name: "a.md", path: "/root/a.md", isDirectory: false },
      ]);
    });

    it("readDirRecursive throws AppError on failure", async () => {
      vi.mocked(readDir).mockRejectedValue(new Error("denied"));
      await expect(svc.readDirRecursive("/root")).rejects.toMatchObject({
        name: "AppError",
        code: "IO_ERROR",
      });
    });

    it("readDirRecursive omits subdirectories that fail to read, keeps siblings", async () => {
      vi.mocked(readDir).mockImplementation(async (path: string | URL) => {
        if (String(path) === "/root") {
          return [
            {
              name: "bad",
              isDirectory: true,
              isFile: false,
              isSymlink: false,
            },
            {
              name: "a.md",
              isDirectory: false,
              isFile: true,
              isSymlink: false,
            },
          ] as never;
        }
        throw new Error("scope denied");
      });

      const entries = await svc.readDirRecursive("/root");

      expect(entries).toEqual([
        { name: "a.md", path: "/root/a.md", isDirectory: false },
      ]);
    });
  });
});
