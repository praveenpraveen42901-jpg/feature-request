const requestService = require('../services/requestService');

async function createRequest(req, res, next) {
  try {
    const request = await requestService.createFeatureRequest(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: 'Feature request submitted successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

async function getMyRequests(req, res, next) {
  try {
    const result = await requestService.getMyRequests(req.user._id, req.query);
    res.status(200).json({
      success: true,
      message: 'Feature requests retrieved successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function getRequestById(req, res, next) {
  try {
    const request = await requestService.getRequestById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: 'Feature request retrieved successfully',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createRequest,
  getMyRequests,
  getRequestById,
};
