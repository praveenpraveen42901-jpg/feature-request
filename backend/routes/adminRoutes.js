const express = require('express');
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  requestIdParamSchema,
  updateStatusSchema,
  updateVisibilitySchema,
  updateRemarksSchema,
} = require('../validators/requestValidator');

const router = express.Router();

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/stats', adminController.getStats);
router.get('/requests', adminController.getAllRequests);
router.get(
  '/requests/:id',
  validate(requestIdParamSchema),
  adminController.getRequestById
);
router.patch(
  '/requests/:id/status',
  validate(updateStatusSchema),
  adminController.updateStatus
);
router.patch(
  '/requests/:id/visibility',
  validate(updateVisibilitySchema),
  adminController.updateVisibility
);
router.patch(
  '/requests/:id/remarks',
  validate(updateRemarksSchema),
  adminController.updateRemarks
);

module.exports = router;
