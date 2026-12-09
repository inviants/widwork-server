import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import app from "./app.js";
import { connectDatabase, disconnectDatabase, } from "./config/database.js";
async function startServer() {
    try {
        await connectDatabase();
        const server = app.listen(env.PORT, () => {
            logger.info(`Widwork API running at http://localhost:${env.PORT}`);
        });
        let shuttingDown = false;
        const shutdown = async (signal) => {
            if (shuttingDown)
                return;
            shuttingDown = true;
            logger.info(`${signal} received. Shutting down...`);
            server.close(async () => {
                try {
                    await disconnectDatabase();
                    logger.info("Widwork server stopped successfully");
                    process.exit(0);
                }
                catch (error) {
                    logger.error(error, "Error during shutdown");
                    process.exit(1);
                }
            });
        };
        process.on("SIGTERM", () => void shutdown("SIGTERM"));
        process.on("SIGINT", () => void shutdown("SIGINT"));
    }
    catch (error) {
        logger.fatal(error, "Failed to start Widwork server");
        await disconnectDatabase().catch((disconnectError) => {
            logger.error(disconnectError, "Database disconnection failed");
        });
        process.exit(1);
    }
}
void startServer();
//# sourceMappingURL=server.js.map