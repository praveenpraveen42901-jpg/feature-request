const mongoose = require('mongoose');
const normalizeTitle = require('../utils/normalizeTitle');

const CATEGORIES = [
  'GENERAL',
  'USER_INTERFACE',
  'PERFORMANCE',
  'SECURITY',
  'INTEGRATION',
  'ACCESSIBILITY',
  'FUNCTIONALITY',
  'OTHER',
];

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

const STATUSES = [
  'PENDING',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'IN_PROGRESS',
  'COMPLETED',
];

const VISIBILITIES = ['VISIBLE', 'HIDDEN'];

const ALLOWED_STATUS_TRANSITIONS = {
  PENDING: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['IN_PROGRESS'],
  IN_PROGRESS: ['COMPLETED'],
  REJECTED: [],
  COMPLETED: [],
};

const statusHistorySchema = new mongoose.Schema(
  {
    fromStatus: {
      type: String,
      enum: STATUSES,
      default: null,
    },
    toStatus: {
      type: String,
      enum: STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
  },
  { _id: false }
);

const featureRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title must not exceed 150 characters'],
    },
    normalizedTitle: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description must not exceed 2000 characters'],
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Invalid category',
      },
      default: 'GENERAL',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Invalid priority',
      },
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Invalid status',
      },
      default: 'PENDING',
    },
    visibility: {
      type: String,
      enum: {
        values: VISIBILITIES,
        message: 'Invalid visibility',
      },
      default: 'VISIBLE',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: [1000, 'Remarks must not exceed 1000 characters'],
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

featureRequestSchema.index({ createdBy: 1 });
featureRequestSchema.index({ status: 1 });
featureRequestSchema.index({ createdAt: -1 });

featureRequestSchema.pre('validate', function setNormalizedTitle(next) {
  if (this.title) {
    this.normalizedTitle = normalizeTitle(this.title);
  }
  next();
});

const FeatureRequest = mongoose.model('FeatureRequest', featureRequestSchema);

module.exports = FeatureRequest;
module.exports.CATEGORIES = CATEGORIES;
module.exports.PRIORITIES = PRIORITIES;
module.exports.STATUSES = STATUSES;
module.exports.VISIBILITIES = VISIBILITIES;
module.exports.ALLOWED_STATUS_TRANSITIONS = ALLOWED_STATUS_TRANSITIONS;
