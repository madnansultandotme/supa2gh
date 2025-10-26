import fs from "fs/promises";
import path from "path";
import ora from "ora";
import { cloneRepositories } from "./services/git";
import { fetchRepositories } from "./services/github";
import { archiveDirectory } from "./services/archive";
import { uploadArchive } from "./services/supabase";
import { log } from "./utils/logger";
import { BackupOptions } from "./types";

export async function runBackup(options: BackupOptions): Promise<void> {
  const spinner = ora("Fetching repositories").start();

  try {
    const repositories = await fetchRepositories({
      username: options.username,
      token: options.token
    });

    spinner.succeed(`Found ${repositories.length} repositories.`);

    if (repositories.length === 0) {
      log.warn("No repositories found to clone.");
      return;
    }

    spinner.start("Cloning repositories");
    await cloneRepositories({
      repos: repositories,
      destination: options.outputDir,
      throttleMs: 500
    });
    spinner.succeed("Repositories cloned.");

    spinner.start("Creating archive");
    const archiveBaseName = `github_backups_${options.timestamp}`;
    const archivePath = await archiveDirectory(options.outputDir, archiveBaseName);
    spinner.succeed(`Archive created at ${archivePath}`);

    if (options.upload) {
      if (!options.supabaseUrl || !options.supabaseKey) {
        throw new Error("Supabase URL and Key are required when upload is enabled.");
      }

      spinner.start("Uploading archive to Supabase");
      const publicUrl = await uploadArchive({
        filePath: archivePath,
        fileName: `${archiveBaseName}.zip`,
        url: options.supabaseUrl,
        key: options.supabaseKey,
        bucket: options.bucket
      });
      spinner.succeed("Upload complete.");
      log.success(`Public URL: ${publicUrl}`);
    }
  } catch (error) {
    spinner.fail("Backup failed");
    throw error;
  } finally {
    await cleanup(options.outputDir);
  }
}

async function cleanup(directory: string): Promise<void> {
  try {
    await fs.rm(directory, { recursive: true, force: true });
    log.info(`Removed temporary directory ${path.resolve(directory)}`);
  } catch (error) {
    log.warn(`Failed to remove temporary directory: ${(error as Error).message}`);
  }
}
