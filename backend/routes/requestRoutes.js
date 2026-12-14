const express = require('express');
const requestController = require('../controllers/requestController');
const authenticate = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createRequestSchema,
  requestIdParamSchema,
} = require('../validators/requestValidator');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorizeRoles('USER'),
  validate(createRequestSchema),
  requestController.createRequest
);

router.get(
  '/my',
  authorizeRoles('USER'),
  requestController.getMyRequests
);

router.get(
  '/:id',
  authorizeRoles('USER', 'ADMIN'),
  validate(requestIdParamSchema),
  requestController.getRequestById
);

module.exports = router;
