import { Command } from "commander";
import { runBackup } from "./runBackup";
import { loadEnv, resolveOption, formatTimestamp } from "./utils/env";
import { log } from "./utils/logger";
import type { BackupOptions } from "./types";

interface CliFlags {
  token?: string;
  username?: string;
  output?: string;
  upload?: boolean;
  url?: string;
  key?: string;
  bucket?: string;
}

export async function main(argv: string[]): Promise<void> {
  loadEnv();

  const program = new Command();

  program
    .name("supa2gh")
    .description("Backup GitHub repositories and optionally upload the archive to Supabase Storage.")
    .version("0.1.0")
    .option("--token <token>", "GitHub personal access token")
    .option("--username <username>", "GitHub username to export repositories from")
    .option("--output <path>", "Directory where repositories will be cloned")
    .option("--upload", "Upload formed archive to Supabase Storage")
    .option("--url <url>", "Supabase project URL")
    .option("--key <key>", "Supabase anon or service key")
    .option("--bucket <bucket>", "Supabase Storage bucket name")
    .showHelpAfterError()
    .showSuggestionAfterError();

  program.parse(argv);
  const flags = program.opts<CliFlags>();

  const username = resolveOption(flags.username, process.env.GITHUB_USERNAME);
  if (!username) {
    program.error("GitHub username is required. Pass --username or set GITHUB_USERNAME.");
  }

  const timestamp = formatTimestamp();
  const outputDir = resolveOption(flags.output, undefined, `github_backups_${timestamp}`) ?? `github_backups_${timestamp}`;
  const bucket = resolveOption(flags.bucket, process.env.BUCKET_NAME, "github-backups") ?? "github-backups";

  const options: BackupOptions = {
    token: resolveOption(flags.token, process.env.GITHUB_TOKEN),
    username: username!,
    outputDir,
    upload: Boolean(flags.upload),
    supabaseUrl: resolveOption(flags.url, process.env.SUPABASE_URL),
    supabaseKey: resolveOption(flags.key, process.env.SUPABASE_KEY),
    bucket,
    timestamp
  };

  try {
    await runBackup(options);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.error(message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv);
}
