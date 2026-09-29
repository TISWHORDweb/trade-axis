import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const tradeSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true,
  },
  type: {
    type: String,
    enum: ['BUY', 'SELL'],
    required: true,
  },
  pip: {
    type: Number,
    required: true,
  },
  spread: {
    type: Number,
    required: true,
  },
  /** Price the signal is meant to be filled at */
  entryPrice: {
    type: Number,
    default: null,
  },
  /** Take profit 1 (legacy field name kept) */
  takeProfit: {
    type: Number,
    required: true,
  },
  /** Take profit 2 */
  takeProfit2: {
    type: Number,
    default: null,
  },
  stopLoss: {
    type: Number,
    required: true,
  },
  orderType: {
    type: String,
    enum: ['market', 'limit'],
    default: 'market',
  },
  brokerLink: {
    type: String,
    trim: true,
    default: 'https://justmarkets.com',
  },
  /** Creator modification text shown on the signal */
  adminNote: {
    type: String,
    trim: true,
    default: '',
    maxlength: 1000,
  },
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active',
  },
  closedAt: {
    type: Date,
  },
  closeReason: {
    type: String,
    enum: ['TP', 'TP1', 'TP2', 'SL', 'Manual'],
    default: null,
  },
  packages: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
    },
  ],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  acknowledgements: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  comments: [commentSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Trade = mongoose.models.Trade || mongoose.model('Trade', tradeSchema);

export default Trade;
