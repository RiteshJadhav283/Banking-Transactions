import Transaction from '../models/transactions.js';
import { User } from '../models/user.js';
import { randomUUID } from 'crypto';
import mongoose from 'mongoose';

// Pay / Ask money
export const payController = async (req, res) => {
  try {
    // Auth check
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: 'Unauthorized: user not attached' });
    }
    const senderId = req.user._id;

    // Extract payload
    const {
      accountId: rawAccountId,
      amount: rawAmount,
      currency,
      date: rawDate,
      channel,
      remarks,
      tags: rawTags,
      address,
      type: rawType
    } = req.body;

    // Validate basic required fields
    const amount = Number(rawAmount);
    if (!rawAccountId || !rawType || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Validation failed: accountId, positive amount and type are required' });
    }

    const type = String(rawType).trim().toLowerCase();
    if (!['send', 'ask'].includes(type)) {
      return res.status(400).json({ error: "Validation failed: type must be 'send' or 'ask'" });
    }

    // Find sender
    const sender = await User.findById(senderId);
    if (!sender) return res.status(404).json({ error: 'Sender not found' });

    // Find receiver by username or ObjectId
    let receiver = null;
    if (mongoose.isValidObjectId(rawAccountId)) {
      receiver = await User.findOne({ $or: [{ username: rawAccountId }, { _id: rawAccountId }] });
    } else {
      receiver = await User.findOne({ username: rawAccountId });
    }

    // Normalize date and tags
    const date = rawDate ? new Date(rawDate) : new Date();
    if (isNaN(date.getTime())) return res.status(400).json({ error: 'Invalid date' });

    const tags = Array.isArray(rawTags)
      ? rawTags.map(t => String(t).trim()).filter(Boolean)
      : rawTags
      ? String(rawTags).split(',').map(t => t.trim()).filter(Boolean)
      : [];

    // Determine status
    let status = 'PENDING';
    if (type === 'send') status = receiver ? 'SUCCESS' : 'FAILED';

    // Generate unique txnIds
    const senderTxnId = `txn_${randomUUID()}`;

    // Sender transaction
    const senderTxnPayload = {
      txnId: senderTxnId,
      userId: sender._id,
      accountId: receiver ? receiver._id : rawAccountId,
      type: type === 'send' ? 'Debit' : 'Credit',
      amount,
      currency,
      date,
      channel,
      remarks,
      tags,
      address,
      status
    };
    const senderTxn = await Transaction.create(senderTxnPayload);

    // Receiver transaction (only if send and receiver exists)
    if (receiver && type === 'send') {
      const receiverTxnPayload = {
        txnId: `txn_${randomUUID()}`,
        userId: receiver._id,
        accountId: sender._id,
        type: 'Credit',
        amount,
        currency,
        date,
        channel,
        remarks: remarks || `Money received from ${sender.username}`,
        tags,
        address,
        status: 'SUCCESS'
      };
      await Transaction.create(receiverTxnPayload);
    }

    res.status(201).json({ message: 'Transaction processed', status, senderTxn });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get all transactions for logged-in user
export const getAllTransactions = async (req, res) => {
  try {
    if (!req.user || !req.user._id) return res.status(401).json({ error: 'Unauthorized: user not attached' });

    const filter = { userId: req.user._id };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.tags) {
      const tags = Array.isArray(req.query.tags) ? req.query.tags : String(req.query.tags).split(',');
      filter.tags = { $in: tags.map(t => t.trim()) };
    }

    const txns = await Transaction.find(filter).sort({ createdAt: -1 });
    res.json(txns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Dashboard API
export const getDashboard = async (req, res) => {
  try {
    if (!req.user || !req.user._id) return res.status(401).json({ error: 'Unauthorized: user not attached' });

    const user = await User.findById(req.user._id).select('username');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const transactions = await Transaction.find({ userId: req.user._id }).sort({ createdAt: -1 });

    let balance = 0;
    transactions.forEach(txn => {
      if (txn.status === 'SUCCESS') {
        balance += txn.type === 'Credit' ? txn.amount : -txn.amount;
      }
    });

    res.json({ username: user.username, balance, transactions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};