import app from "./app.js";

import { env } from "./config/env.js";
import connectMongoDB from "./database/mongodb.js";
import connectRedis from "./redis/redis.js";

import { connectRabbitMQ } from "./queue/rabbitmq.js";
import { setupQueues } from "./queue/queue-setup.js";
import { startEmailConsumer } from "./queue/email.consumer.js";

// ============================================================
// START SERVER
// ============================================================
await connectMongoDB();
await connectRedis();
await connectRabbitMQ();
await setupQueues();
await startEmailConsumer();

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);

  console.log(`Environment: ${env.NODE_ENV}`);
});
