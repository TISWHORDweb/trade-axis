import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  /** coin | weekly | monthly for the desk catalog; custom for anything else */
  planKey: {
    type: String,
    enum: ['coin', 'weekly', 'monthly', 'custom'],
    default: 'custom',
  },
  /** How long an active subscription lasts after purchase */
  durationDays: {
    type: Number,
    default: 30,
    min: 1,
  },
  billingLabel: {
    type: String,
    trim: true,
    default: '',
  },
  brokerName: {
    type: String,
    trim: true,
    default: 'JustMarket',
  },
  brokerUrl: {
    type: String,
    trim: true,
    default: 'https://justmarkets.com',
  },
  features: [{
    type: String,
    trim: true
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

packageSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const Package = mongoose.models.Package || mongoose.model('Package', packageSchema);

export default Package;

