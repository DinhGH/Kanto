const express = require('express');
const { z } = require('zod');
const { noStoreMiddleware } = require('../../middleware/requestContext');
const {
  versionSchema,
  addressSchema,
  validateIdempotencyKeyHeader,
  requireEmptyQuery,
  validateBody,
} = require('../../middleware/validate');
const { createRateLimitMiddleware } = require('../../middleware/rateLimit');
const { methodNotAllowed } = require('../../middleware/errorHandler');

const createOrderSchema = z
  .object({
    cartVersion: versionSchema,
    shippingAddress: addressSchema,
  })
  .strict();

function createOrdersRouter({ ordersService, authMiddleware, rateLimiter }) {
  const router = express.Router();
  router.use(noStoreMiddleware);

  const orderCreateUserLimit = createRateLimitMiddleware({
    name: 'order_create_user',
    limit: 5,
    keyFn: (req) => req.auth?.userId,
    limiter: rateLimiter,
  });

  router.post(
    '/',
    requireEmptyQuery,
    authMiddleware.requireAuth,
    authMiddleware.requireCsrfAndOrigin,
    orderCreateUserLimit,
    validateIdempotencyKeyHeader,
    validateBody(createOrderSchema),
    async (req, res, next) => {
      try {
        const result = await ordersService.createOrder({
          userId: req.auth.userId,
          idempotencyKey: req.idempotencyKey,
          cartVersion: req.validatedBody.cartVersion,
          shippingAddress: req.validatedBody.shippingAddress,
        });
        if (result.resourceId) {
          res.setHeader('Location', `/api/v1/orders/${result.resourceId}`);
        }
        return res.status(result.status).json(result.body);
      } catch (err) {
        return next(err);
      }
    }
  );
  router.all('/', methodNotAllowed(['POST']));

  return router;
}

module.exports = {
  createOrdersRouter,
};
