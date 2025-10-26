import fs from "fs/promises";
import { createClient } from "@supabase/supabase-js";
import { log } from "../utils/logger";

interface UploadOptions {
  filePath: string;
  fileName: string;
  url: string;
  key: string;
  bucket: string;
}

export async function uploadArchive(options: UploadOptions): Promise<string> {
  const { filePath, fileName, url, key, bucket } = options;

  const client = createClient(url, key);
  const content = await fs.readFile(filePath);

  const { error } = await client.storage.from(bucket).upload(fileName, content, {
    contentType: "application/zip",
    upsert: true
  });

  if (error) {
    log.error("Upload to Supabase failed.");
    throw error;
  }

  const { data } = client.storage.from(bucket).getPublicUrl(fileName);
  return data.publicUrl;
}
