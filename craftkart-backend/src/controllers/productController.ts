import { Request, Response } from 'express';
import { Product } from '../models/Product';
import { Shop } from '../models/Shop';

// Get All Products (with filtering and search)
export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      isHandmade,
      sellerId,
      shopId
    } = req.query;

    // Build filter object
    const filter: any = { isActive: true };

    if (category) filter.category = category;
    if (sellerId) filter.seller = sellerId;
    if (shopId) filter.shop = shopId;
    if (isHandmade !== undefined) filter.isHandmade = isHandmade === 'true';

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }

    // Sort options
    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Get products with pagination
    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('seller', 'firstName lastName')
      .populate('shop', 'name rating')
      .select('-__v');

    const total = await Product.countDocuments(filter);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      products,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalProducts: total,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Single Product
export const getProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id)
      .populate('seller', 'firstName lastName email')
      .populate('shop', 'name description rating totalReviews');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create Product (Sellers only)
export const createProduct = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    // Check if user has a shop
    const shop = await Shop.findOne({ seller: userId, isApproved: true });
    if (!shop) {
      return res.status(403).json({ 
        message: 'You need an approved shop to create products' 
      });
    }

    const {
      name,
      description,
      category,
      subcategory,
      price,
      comparePrice,
      cost,
      sku,
      barcode,
      trackQuantity = true,
      quantity = 0,
      allowBackorder = false,
      images,
      weight,
      dimensions,
      materials,
      colors,
      sizes,
      customizations,
      tags,
      seoTitle,
      seoDescription,
      isHandmade = true,
      processingTime = '1-3 business days',
    } = req.body;

    // Check if SKU already exists
    const existingSku = await Product.findOne({ sku });
    if (existingSku) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const product = new Product({
      seller: userId,
      shop: shop._id,
      name,
      description,
      category,
      subcategory,
      price,
      comparePrice,
      cost,
      sku,
      barcode,
      trackQuantity,
      quantity,
      allowBackorder,
      images,
      weight,
      dimensions,
      materials,
      colors,
      sizes,
      customizations,
      tags,
      seoTitle,
      seoDescription,
      isHandmade,
      processingTime,
    });

    await product.save();

    const populatedProduct = await Product.findById(product._id)
      .populate('seller', 'firstName lastName')
      .populate('shop', 'name');

    res.status(201).json({
      message: 'Product created successfully',
      product: populatedProduct,
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update Product (Owner only)
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check ownership
    if (product.seller.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('seller', 'firstName lastName')
      .populate('shop', 'name');

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Product (Owner only)
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check ownership
    if (product.seller.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Product.findByIdAndDelete(id);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Seller's Products
export const getSellerProducts = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const {
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    const products = await Product.find({ seller: userId })
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('shop', 'name');

    const total = await Product.countDocuments({ seller: userId });
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      products,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalProducts: total,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    console.error('Get seller products error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};