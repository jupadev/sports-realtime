import aj, { adminRateLimit, publicRateLimit } from '../config/arcjet.js';
import logger from '../utils/logger.js';

// General protection middleware (Shield + Bot detection)
export async function arcjetProtect(req, res, next) {
  // Skip if no ARCJET_KEY configured (development mode)
  if (!process.env.ARCJET_KEY) {
    return next();
  }

  try {
    const decision = await aj.protect(req);

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
        return res.status(429).json({
          error: "Too many requests",
          message: "You've exceeded the rate limit. Please try again later."
        });
      }

      if (decision.reason.isBot()) {
        logger.warn(`Bot detected from IP: ${req.ip}`);
        return res.status(403).json({
          error: "Forbidden",
          message: "Automated access is not permitted."
        });
      }

      if (decision.reason.isShield()) {
        logger.warn(`Shield blocked request from IP: ${req.ip}`);
        return res.status(403).json({
          error: "Forbidden",
          message: "Request blocked by security shield."
        });
      }

      // Generic denial
      logger.warn(`Request denied from IP: ${req.ip}`, decision.reason);
      return res.status(403).json({
        error: "Forbidden",
        message: "Access denied."
      });
    }

    next();
  } catch (error) {
    logger.error('Arcjet protection error:', error);
    // Fail open - allow request if Arcjet service fails
    next();
  }
}

// Admin endpoint protection (stricter rate limits)
export async function arcjetAdminProtect(req, res, next) {
  // Skip if no ARCJET_KEY configured (development mode)
  if (!process.env.ARCJET_KEY) {
    return next();
  }

  try {
    const decision = await adminRateLimit.protect(req);

    if (decision.isDenied()) {
      logger.warn(`Admin rate limit exceeded for IP: ${req.ip}`);
      return res.status(429).json({
        error: "Too many requests",
        message: "Admin rate limit exceeded. Max 20 requests per minute."
      });
    }

    next();
  } catch (error) {
    logger.error('Arcjet admin protection error:', error);
    // Fail open - allow request if Arcjet service fails
    next();
  }
}

// Public endpoint protection (permissive rate limits)
export async function arcjetPublicProtect(req, res, next) {
  // Skip if no ARCJET_KEY configured (development mode)
  if (!process.env.ARCJET_KEY) {
    return next();
  }

  try {
    const decision = await publicRateLimit.protect(req);

    if (decision.isDenied()) {
      logger.warn(`Public rate limit exceeded for IP: ${req.ip}`);
      return res.status(429).json({
        error: "Too many requests",
        message: "Rate limit exceeded. Max 150 requests per minute."
      });
    }

    next();
  } catch (error) {
    logger.error('Arcjet public protection error:', error);
    // Fail open - allow request if Arcjet service fails
    next();
  }
}
