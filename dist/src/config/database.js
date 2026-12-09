import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing in environment variables");
}
const adapter = new PrismaPg({
    connectionString: databaseUrl,
});
export const prisma = new PrismaClient({
    adapter,
});
export async function connectDatabase() {
    try {
        await prisma.$connect();
        console.log("✅ PostgreSQL connected successfully");
    }
    catch (error) {
        console.error("❌ PostgreSQL connection failed:", error);
        throw error;
    }
}
export async function disconnectDatabase() {
    await prisma.$disconnect();
    console.log("PostgreSQL disconnected");
}
//# sourceMappingURL=database.js.map