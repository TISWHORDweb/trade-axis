import express from 'express';
import { body } from 'express-validator';
import {
  createTrade,
  getActiveTrades,
  getCompletedTrades,
  getSubscriberActiveTrades,
  getSubscriberCompletedTrades,
  acknowledgeTrade,
  toggleTradeLike,
  commentOnTrade,
  closeTrade,
  updateAdminNote,
  getTrade,
} from '../controllers/trade.controller.js';
import { protect, creatorOnly, subscriberOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

const tradeValidation = [
  body('asset').isMongoId().withMessage('Valid asset ID is required'),
  body('type').isIn(['BUY', 'SELL']).withMessage('Trade type must be BUY or SELL'),
  body('pip').isFloat().withMessage('PIP must be a number'),
  body('spread').isFloat({ min: 0 }).withMessage('Spread must be a positive number'),
  body('entryPrice').isFloat().withMessage('Entry price must be a number'),
  body('takeProfit').isFloat().withMessage('Take profit 1 must be a number'),
  body('takeProfit2').optional({ values: 'falsy' }).isFloat().withMessage('Take profit 2 must be a number'),
  body('stopLoss').isFloat().withMessage('Stop Loss must be a number'),
  body('orderType').isIn(['market', 'limit']).withMessage('Order type must be market or limit'),
  body('brokerLink').optional({ values: 'falsy' }).trim().isLength({ max: 500 }),
];

const closeTradeValidation = [
  body('closeReason').isIn(['TP', 'TP1', 'TP2', 'SL', 'Manual']).withMessage('Invalid close reason'),
];

const commentValidation = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters'),
];

router.post('/', protect, creatorOnly, tradeValidation, createTrade);
router.get('/active', protect, creatorOnly, getActiveTrades);
router.get('/completed', protect, creatorOnly, getCompletedTrades);
router.get('/subscriber/active', protect, subscriberOnly, getSubscriberActiveTrades);
router.get('/subscriber/completed', protect, subscriberOnly, getSubscriberCompletedTrades);
router.post('/:id/acknowledge', protect, subscriberOnly, acknowledgeTrade);
router.post('/:id/like', protect, subscriberOnly, toggleTradeLike);
router.post('/:id/comments', protect, subscriberOnly, commentValidation, commentOnTrade);
router.put('/:id/close', protect, creatorOnly, closeTradeValidation, closeTrade);
router.put(
  '/:id/note',
  protect,
  creatorOnly,
  [body('adminNote').optional().isLength({ max: 1000 }).withMessage('Note is too long')],
  updateAdminNote
);
router.get('/:id', protect, getTrade);

export default router;
