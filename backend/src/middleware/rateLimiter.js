import ratelimit from "../config/upstash.js";

const rateLimiter = async (req, res, next) => {
    // If ratelimiter is not configured, bypass gracefully
    if (!ratelimit) {
        return next();
    }

    try {
        const { success } = await ratelimit.limit("my-rate-limit");
        if (!success) {
            return res.status(429).json({ message: "Too many requests, please wait" });
        }
        next();
    } catch (error) {
        console.error("Rate limit error (failing open):", error.message || error);
        // Fail open: Allow request through so Redis issues don't crash the whole app
        next();
    }   
};

export default rateLimiter;
