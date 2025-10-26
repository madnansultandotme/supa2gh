# supa2gh

`supa2gh` backs up all repositories for a GitHub user and optionally uploads the resulting archive to Supabase Storage.

## Usage

```bash
npx supa2gh --username your-github-handle [--token YOUR_GITHUB_TOKEN] [--upload --url SUPABASE_URL --key SUPABASE_KEY]
```

## Options

| Flag | Env Var | Description |
| --- | --- | --- |
| `--username` | `GITHUB_USERNAME` | GitHub account to export repositories from (required). |
| `--token` | `GITHUB_TOKEN` | Personal access token to extend rate limits and access private repos. |
| `--output` | — | Directory where repositories will be cloned. Defaults to `github_backups_<timestamp>`. |
| `--upload` | — | Upload the generated archive to Supabase Storage. |
| `--url` | `SUPABASE_URL` | Supabase project URL, required when `--upload` is passed. |
| `--key` | `SUPABASE_KEY` | Supabase anon or service role key, required when `--upload` is passed. |
| `--bucket` | `BUCKET_NAME` | Supabase Storage bucket name. Defaults to `github-backups`. |

## Development

```bash
npm install
npm run build
node dist/cli.js --username demo
```
