import mongoose, { Document, Schema } from 'mongoose';

export interface IWallet extends Document {
  _id: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  balance: number;
  pendingBalance: number;
  totalEarnings: number;
  totalWithdrawn: number;
  currency: string;
  transactions: {
    type: 'earning' | 'withdrawal' | 'commission' | 'refund';
    amount: number;
    description: string;
    orderId?: mongoose.Types.ObjectId;
    stripeTransferId?: string;
    status: 'pending' | 'completed' | 'failed';
    createdAt: Date;
  }[];
  withdrawalMethods: {
    type: 'bank' | 'paypal' | 'stripe';
    details: {
      accountNumber?: string;
      routingNumber?: string;
      bankName?: string;
      accountHolderName?: string;
      paypalEmail?: string;
      stripeAccountId?: string;
    };
    isDefault: boolean;
    isVerified: boolean;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ICommissionSetting extends Document {
  _id: mongoose.Types.ObjectId;
  category?: string;
  subcategory?: string;
  commissionRate: number;
  fixedFee?: number;
  minCommission?: number;
  maxCommission?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema({
  type: {
    type: String,
    enum: ['earning', 'withdrawal', 'commission', 'refund'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  orderId: {
    type: Schema.Types.ObjectId,
    ref: 'Order'
  },
  stripeTransferId: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const WithdrawalMethodSchema = new Schema({
  type: {
    type: String,
    enum: ['bank', 'paypal', 'stripe'],
    required: true
  },
  details: {
    accountNumber: { type: String },
    routingNumber: { type: String },
    bankName: { type: String },
    accountHolderName: { type: String },
    paypalEmail: { type: String },
    stripeAccountId: { type: String }
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  }
});

const WalletSchema = new Schema<IWallet>({
  seller: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  balance: {
    type: Number,
    default: 0,
    min: 0
  },
  pendingBalance: {
    type: Number,
    default: 0,
    min: 0
  },
  totalEarnings: {
    type: Number,
    default: 0,
    min: 0
  },
  totalWithdrawn: {
    type: Number,
    default: 0,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  transactions: [TransactionSchema],
  withdrawalMethods: [WithdrawalMethodSchema]
}, {
  timestamps: true
});

const CommissionSettingSchema = new Schema<ICommissionSetting>({
  category: {
    type: String,
    trim: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  commissionRate: {
    type: Number,
    required: true,
    min: 0,
    max: 1 // Represents percentage as decimal (0.1 = 10%)
  },
  fixedFee: {
    type: Number,
    min: 0,
    default: 0
  },
  minCommission: {
    type: Number,
    min: 0
  },
  maxCommission: {
    type: Number,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create indexes for better performance
WalletSchema.index({ seller: 1 });
WalletSchema.index({ 'transactions.createdAt': -1 });
CommissionSettingSchema.index({ category: 1, subcategory: 1 });
CommissionSettingSchema.index({ isActive: 1 });

export const Wallet = mongoose.model<IWallet>('Wallet', WalletSchema);
export const CommissionSetting = mongoose.model<ICommissionSetting>('CommissionSetting', CommissionSettingSchema);