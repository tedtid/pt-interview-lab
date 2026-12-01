// Prisma CLI 설정 (마이그레이션 등)
// pnpm add -D prisma dotenv
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // 마이그레이션은 풀링이 아닌 직접 연결 주소로 실행
    // Neon(Vercel 연동)은 직접 연결 주소를 DATABASE_URL_UNPOOLED로 제공
    url:
      process.env["DIRECT_URL"] ??
      process.env["DATABASE_URL_UNPOOLED"] ??
      process.env["DATABASE_URL"],
  },
});
