import express from 'express';
import { payController, getAllTransactions, getDashboard } from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /transactions/pay
// - Protected: requires JWT (protect must attach req.user)
// - Body: { accountId, amount, type, ... }
router.post('/pay', protect, payController);

// GET /transactions/
// - Protected: returns transactions for logged-in user (supports query filters)
router.get('/', protect, getAllTransactions);

// GET /transactions/dashboard
// - Protected: returns username, balance, and transaction history
router.get('/dashboard', protect, getDashboard);

export default router;