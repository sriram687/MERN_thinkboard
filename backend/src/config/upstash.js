import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import dotenv from "dotenv";
dotenv.config();

let ratelimit = null;

try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
        ratelimit = new Ratelimit({
            redis: Redis.fromEnv(),
            limiter: Ratelimit.slidingWindow(20, "60 s"),
        });
    } else {
        console.warn("⚠️ Upstash Redis credentials not found. Rate limiting is disabled.");
    }
} catch (error) {
    console.error("⚠️ Failed to initialize Upstash Ratelimit:", error.message || error);
}

export default ratelimit;

