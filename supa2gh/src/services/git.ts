import path from "path";
import fs from "fs/promises";
import simpleGit from "simple-git";
import { log } from "../utils/logger";
import { RepositorySummary } from "../types";

const git = simpleGit();

interface CloneOptions {
  repos: RepositorySummary[];
  destination: string;
  throttleMs?: number;
}

export async function cloneRepositories(options: CloneOptions): Promise<void> {
  const { repos, destination, throttleMs = 0 } = options;
  await fs.mkdir(destination, { recursive: true });

  for (const repo of repos) {
    const targetDirectory = path.join(destination, repo.name);
    log.info(`Cloning ${repo.name}...`);

    await fs.rm(targetDirectory, { recursive: true, force: true });
    await git.clone(repo.cloneUrl, targetDirectory, ["--depth", "1"]);

    if (throttleMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, throttleMs));
    }
  }
}
