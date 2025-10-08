import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  _id: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  shop: mongoose.Types.ObjectId;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  comparePrice?: number;
  cost?: number;
  sku: string;
  barcode?: string;
  trackQuantity: boolean;
  quantity: number;
  allowBackorder: boolean;
  images: string[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: 'cm' | 'in';
  };
  materials?: string[];
  colors?: string[];
  sizes?: string[];
  customizations?: {
    name: string;
    options: string[];
    required: boolean;
  }[];
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
  isActive: boolean;
  isFeatured: boolean;
  isHandmade: boolean;
  processingTime: string;
  shippingProfile?: mongoose.Types.ObjectId;
  rating: number;
  totalReviews: number;
  totalSales: number;
  createdAt: Date;
  updatedAt: Date;
}

const DimensionsSchema = new Schema({
  length: { type: Number, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  unit: { 
    type: String, 
    enum: ['cm', 'in'], 
    default: 'cm' 
  }
});

const CustomizationSchema = new Schema({
  name: { type: String, required: true },
  options: [{ type: String, required: true }],
  required: { type: Boolean, default: false }
});

const ProductSchema = new Schema<IProduct>({
  seller: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shop: {
    type: Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  comparePrice: {
    type: Number,
    min: 0
  },
  cost: {
    type: Number,
    min: 0
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  barcode: {
    type: String,
    trim: true
  },
  trackQuantity: {
    type: Boolean,
    default: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  allowBackorder: {
    type: Boolean,
    default: false
  },
  images: [{
    type: String,
    required: true
  }],
  weight: {
    type: Number,
    min: 0
  },
  dimensions: {
    type: DimensionsSchema,
    default: null
  },
  materials: [{
    type: String,
    trim: true
  }],
  colors: [{
    type: String,
    trim: true
  }],
  sizes: [{
    type: String,
    trim: true
  }],
  customizations: [CustomizationSchema],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  seoTitle: {
    type: String,
    trim: true,
    maxlength: 60
  },
  seoDescription: {
    type: String,
    trim: true,
    maxlength: 160
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isHandmade: {
    type: Boolean,
    default: true
  },
  processingTime: {
    type: String,
    required: true,
    default: '1-3 business days'
  },
  shippingProfile: {
    type: Schema.Types.ObjectId,
    ref: 'ShippingProfile'
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  totalSales: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create indexes for better performance
ProductSchema.index({ seller: 1 });
ProductSchema.index({ shop: 1 });
ProductSchema.index({ category: 1, subcategory: 1 });
ProductSchema.index({ isActive: 1, isFeatured: 1 });
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });
ProductSchema.index({ price: 1 });
ProductSchema.index({ rating: -1 });
ProductSchema.index({ createdAt: -1 });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);