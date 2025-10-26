export interface BackupOptions {
  token?: string;
  username: string;
  outputDir: string;
  upload: boolean;
  supabaseUrl?: string;
  supabaseKey?: string;
  bucket: string;
  timestamp: string;
}

export interface RepositorySummary {
  name: string;
  cloneUrl: string;
}
