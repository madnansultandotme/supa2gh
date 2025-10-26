import { Octokit } from "@octokit/rest";
import type { RestEndpointMethodTypes } from "@octokit/rest";
import { log } from "../utils/logger";
import { RepositorySummary } from "../types";

interface FetchRepositoriesOptions {
  username: string;
  token?: string;
}

export async function fetchRepositories(options: FetchRepositoriesOptions): Promise<RepositorySummary[]> {
  const { username, token } = options;
  const octokit = new Octokit(token ? { auth: token } : {});

  type GitHubRepo = RestEndpointMethodTypes["repos"]["listForUser"]["response"]["data"][number];

  try {
    const repositories = await octokit.paginate(octokit.repos.listForUser, {
      username,
      per_page: 100
    });

    log.info(`Fetched ${repositories.length} repositories for ${username}.`);

    return (repositories as GitHubRepo[]).map((repo) => ({
      name: repo.name,
      cloneUrl: repo.clone_url ?? ""
    })).filter((repo) => repo.cloneUrl.length > 0);
  } catch (error) {
    log.error("Failed to fetch repositories from GitHub.");
    throw error;
  }
}
