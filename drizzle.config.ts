import { defineConfig } from "drizzle-kit";
import os from "os";
import path from "path";

const dbPath = path.join(os.homedir(), ".bloom.db");

export default defineConfig({
  schema: "src/lib/db/schema.ts",
  out: "src/lib/db/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: dbPath,
  },
});
