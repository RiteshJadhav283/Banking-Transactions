import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const transactionSchema = new mongoose.Schema({
    txnId: { type: String, default: uuidv4, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    type: { type: String, enum: ['Credit', 'Debit'], required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['INR'], required: true },
    date: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: ['SUCCESS', 'FAILED', 'PENDING'], default: 'PENDING' },
    channel: { type: String, enum: ['NetBanking', 'ATM', 'UPI'], required: true },
    remarks: { type: String, maxlength: 200 },
    tags: {
        type: [String],
        validate: { validator: arr => arr.length <= 5, message: 'Maximum 5 tags allowed' }
    },
    address: {
        city: { type: String },
        country: { type: String }
    }
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema, 'transactions');