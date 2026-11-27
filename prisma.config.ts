import path from "node:path";
import dotenv from "dotenv";

// Load .env explicitly from project root
dotenv.config({ path: path.resolve(__dirname, ".env") });

import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "database/prisma/schema.prisma",
  migrations: {
    path: "database/prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
