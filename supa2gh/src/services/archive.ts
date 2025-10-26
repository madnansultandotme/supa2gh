import fs from "fs";
import path from "path";
import archiver from "archiver";

export async function archiveDirectory(sourceDir: string, archiveName: string): Promise<string> {
  const resolvedSource = path.resolve(sourceDir);
  const archivePath = path.resolve(process.cwd(), `${archiveName}.zip`);

  await new Promise<void>((resolve, reject) => {
    const output = fs.createWriteStream(archivePath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", resolve);
    archive.on("error", reject);

    archive.pipe(output);
    archive.directory(resolvedSource, false);
    archive.finalize().catch(reject);
  });

  return archivePath;
}
