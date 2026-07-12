import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import os from "os";
import path from "path";

const dbPath = path.join(os.homedir(), ".bloom.db");

const sqlite = new Database(dbPath);

export const db = drizzle(sqlite, { schema });
