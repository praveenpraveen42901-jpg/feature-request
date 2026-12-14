const requestService = require('../services/requestService');

async function getAllRequests(req, res, next) {
  try {
    const result = await requestService.getAllRequestsAdmin(req.query);
    res.status(200).json({
      success: true,
      message: 'All feature requests retrieved successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function getRequestById(req, res, next) {
  try {
    const request = await requestService.getRequestByIdAdmin(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Feature request retrieved successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const request = await requestService.updateRequestStatus(
      req.params.id,
      req.user._id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: 'Feature request status updated successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

async function updateVisibility(req, res, next) {
  try {
    const request = await requestService.updateRequestVisibility(
      req.params.id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: 'Feature request visibility updated successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

async function updateRemarks(req, res, next) {
  try {
    const request = await requestService.updateRequestRemarks(
      req.params.id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: 'Administrator remarks updated successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

async function getStats(_req, res, next) {
  try {
    const stats = await requestService.getAdminStats();
    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: { stats },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllRequests,
  getRequestById,
  updateStatus,
  updateVisibility,
  updateRemarks,
  getStats,
};
