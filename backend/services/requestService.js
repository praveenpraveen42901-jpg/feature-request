const mongoose = require('mongoose');
const FeatureRequest = require('../models/FeatureRequest');
const User = require('../models/User');
const {
  STATUSES,
  PRIORITIES,
  CATEGORIES,
  VISIBILITIES,
  ALLOWED_STATUS_TRANSITIONS,
} = require('../models/FeatureRequest');
const normalizeTitle = require('../utils/normalizeTitle');
const ApiError = require('../utils/ApiError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePaginationAndSort(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const allowedSortFields = ['createdAt', 'updatedAt', 'title', 'priority', 'status'];
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  return { page, limit, skip, sort: { [sortBy]: sortOrder } };
}

function buildFilterQuery(query, baseFilter = {}) {
  const filter = { ...baseFilter };

  if (query.status && STATUSES.includes(query.status)) {
    filter.status = query.status;
  }
  if (query.priority && PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }
  if (query.category && CATEGORIES.includes(query.category)) {
    filter.category = query.category;
  }
  if (query.visibility && VISIBILITIES.includes(query.visibility)) {
    filter.visibility = query.visibility;
  }
  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const safeSearch = escapeRegex(query.search.trim());
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  return filter;
}

async function createFeatureRequest(userId, { title, description, category, priority }) {
  const normalizedTitle = normalizeTitle(title);

  const existing = await FeatureRequest.findOne({ normalizedTitle });
  if (existing) {
    throw new ApiError(
      409,
      'DUPLICATE_TITLE',
      'A feature request with this title already exists.'
    );
  }

  try {
    const request = await FeatureRequest.create({
      title: title.trim(),
      normalizedTitle,
      description: description.trim(),
      category: category || 'GENERAL',
      priority: priority || 'MEDIUM',
      status: 'PENDING',
      visibility: 'VISIBLE',
      createdBy: userId,
      statusHistory: [
        {
          fromStatus: null,
          toStatus: 'PENDING',
          changedBy: userId,
          changedAt: new Date(),
          remarks: 'Feature request submitted',
        },
      ],
    });

    return request.toJSON();
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(
        409,
        'DUPLICATE_TITLE',
        'A feature request with this title already exists.'
      );
    }
    throw err;
  }
}

async function getMyRequests(userId, query) {
  const { page, limit, skip, sort } = parsePaginationAndSort(query);
  const filter = buildFilterQuery(query, { createdBy: userId });

  const [requests, total, statusAggregation] = await Promise.all([
    FeatureRequest.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    FeatureRequest.countDocuments(filter),
    FeatureRequest.aggregate([
      { $match: { createdBy: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const statusMap = {
    PENDING: 0,
    UNDER_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
  };
  let totalAll = 0;
  statusAggregation.forEach((item) => {
    statusMap[item._id] = item.count;
    totalAll += item.count;
  });

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
    summary: {
      total: totalAll,
      ...statusMap,
    },
  };
}

async function getRequestById(requestId, user) {
  const request = await FeatureRequest.findById(requestId)
    .populate('createdBy', 'name email role')
    .populate('statusHistory.changedBy', 'name email role');

  if (!request) {
    throw new ApiError(404, 'NOT_FOUND', 'Feature request not found.');
  }

  const isOwner =
    request.createdBy && request.createdBy._id.toString() === user._id.toString();

  if (user.role !== 'ADMIN' && !isOwner) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'You do not have permission to view this feature request.'
    );
  }

  return request.toJSON();
}

async function getAllRequestsAdmin(query) {
  const { page, limit, skip, sort } = parsePaginationAndSort(query);
  const filter = buildFilterQuery(query);

  const [requests, total] = await Promise.all([
    FeatureRequest.find(filter)
      .populate('createdBy', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    FeatureRequest.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

async function getRequestByIdAdmin(requestId) {
  const request = await FeatureRequest.findById(requestId)
    .populate('createdBy', 'name email role')
    .populate('statusHistory.changedBy', 'name email role');

  if (!request) {
    throw new ApiError(404, 'NOT_FOUND', 'Feature request not found.');
  }

  return request.toJSON();
}

async function updateRequestStatus(requestId, adminId, { status, remarks }) {
  const current = await FeatureRequest.findById(requestId);
  if (!current) {
    throw new ApiError(404, 'NOT_FOUND', 'Feature request not found.');
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[current.status] || [];
  if (!allowedNext.includes(status)) {
    throw new ApiError(
      400,
      'INVALID_STATUS_TRANSITION',
      `Cannot transition status from ${current.status} to ${status}.`
    );
  }

  const updateFields = { status };
  if (remarks !== undefined) {
    updateFields.adminRemarks = remarks;
  }

  const updated = await FeatureRequest.findOneAndUpdate(
    { _id: requestId, status: current.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          fromStatus: current.status,
          toStatus: status,
          changedBy: adminId,
          changedAt: new Date(),
          remarks: remarks || '',
        },
      },
    },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'name email role')
    .populate('statusHistory.changedBy', 'name email role');

  if (!updated) {
    throw new ApiError(
      409,
      'CONCURRENT_MODIFICATION',
      'Request status was modified concurrently. Please refresh and try again.'
    );
  }

  return updated.toJSON();
}

async function updateRequestVisibility(requestId, { visibility }) {
  const updated = await FeatureRequest.findByIdAndUpdate(
    requestId,
    { $set: { visibility } },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'name email role')
    .populate('statusHistory.changedBy', 'name email role');

  if (!updated) {
    throw new ApiError(404, 'NOT_FOUND', 'Feature request not found.');
  }

  return updated.toJSON();
}

async function updateRequestRemarks(requestId, { remarks }) {
  const updated = await FeatureRequest.findByIdAndUpdate(
    requestId,
    { $set: { adminRemarks: remarks } },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'name email role')
    .populate('statusHistory.changedBy', 'name email role');

  if (!updated) {
    throw new ApiError(404, 'NOT_FOUND', 'Feature request not found.');
  }

  return updated.toJSON();
}

async function getAdminStats() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalUsers,
    totalRequests,
    statusAgg,
    visibilityAgg,
    categoryAgg,
    overTimeAgg,
    recentSubmissions,
  ] = await Promise.all([
    User.countDocuments({ role: 'USER' }),
    FeatureRequest.countDocuments(),
    FeatureRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    FeatureRequest.aggregate([
      { $group: { _id: '$visibility', count: { $sum: 1 } } },
    ]),
    FeatureRequest.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    FeatureRequest.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    FeatureRequest.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const statusCounts = {
    PENDING: 0,
    UNDER_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
  };
  statusAgg.forEach((s) => {
    statusCounts[s._id] = s.count;
  });

  const visibilityCounts = { VISIBLE: 0, HIDDEN: 0 };
  visibilityAgg.forEach((v) => {
    visibilityCounts[v._id] = v.count;
  });

  const categoryDistribution = categoryAgg.map((c) => ({
    category: c._id,
    count: c.count,
  }));

  const requestsOverTime = overTimeAgg.map((d) => ({
    date: d._id,
    count: d.count,
  }));

  return {
    totalUsers,
    totalRequests,
    statusCounts,
    visibilityCounts,
    categoryDistribution,
    requestsOverTime,
    recentSubmissions,
  };
}

module.exports = {
  createFeatureRequest,
  getMyRequests,
  getRequestById,
  getAllRequestsAdmin,
  getRequestByIdAdmin,
  updateRequestStatus,
  updateRequestVisibility,
  updateRequestRemarks,
  getAdminStats,
};
