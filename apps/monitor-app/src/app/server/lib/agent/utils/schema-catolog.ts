import fs from "node:fs/promises";
import path from "node:path";
import { logger } from "@/app/server/lib/logger";

let cachedCatalog: string | null = null;

export async function loadSchemaCatalog(): Promise<string> {
  if (cachedCatalog) return cachedCatalog;
  try {
    const catalogPath = path.join(process.cwd(), "clickhouse", "catalog.yml");
    cachedCatalog = await fs.readFile(catalogPath, "utf8");
    return cachedCatalog;
  } catch (error) {
    logger.error({ err: error }, "Failed to read schema catalog");
    return "# Schema catalog unavailable";
  }
}
