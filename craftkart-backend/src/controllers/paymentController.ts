import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { Wallet, CommissionSetting } from '../models/Wallet';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-08-16',
});

// Create Payment Intent
export const createPaymentIntent = async (req: Request, res: Response) => {
  try {
    const { items, shippingAddress, billingAddress } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId)
        .populate('seller', 'firstName lastName')
        .populate('shop', 'name');

      if (!product || !product.isActive) {
        return res.status(400).json({ 
          message: `Product ${item.productId} is not available` 
        });
      }

      if (product.trackQuantity && product.quantity < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}` 
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        seller: product.seller,
        shop: product.shop,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        customizations: item.customizations || [],
        image: product.images[0]
      });
    }

    // Calculate commission (default 5%)
    const commissionRate = 0.05;
    const commission = subtotal * commissionRate;
    const tax = subtotal * 0.08; // 8% tax (adjust as needed)
    const shippingCost = 10; // Flat shipping rate (implement proper calculation)
    const total = subtotal + tax + shippingCost;

    // Generate order number
    const orderNumber = `CK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // Create Stripe Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderNumber,
        userId,
        itemCount: items.length.toString(),
      },
    });

    // Create order in database
    const order = new Order({
      orderNumber,
      buyer: userId,
      items: orderItems,
      subtotal,
      tax,
      shippingCost,
      commission,
      total,
      currency: 'USD',
      paymentMethod: 'stripe',
      paymentStatus: 'pending',
      paymentId: paymentIntent.id,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      orderStatus: 'pending'
    });

    await order.save();

    res.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id,
      orderNumber,
      total,
    });
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Confirm Payment and Update Order
export const confirmPayment = async (req: Request, res: Response) => {
  try {
    const { paymentIntentId, orderId } = req.body;

    // Verify payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    // Update order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = 'completed';
    order.orderStatus = 'confirmed';
    await order.save();

    // Update product quantities
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product && product.trackQuantity) {
        product.quantity -= item.quantity;
        product.totalSales += item.quantity;
        await product.save();
      }
    }

    // Update seller wallets
    const sellerEarnings = new Map();
    
    for (const item of order.items) {
      const sellerId = item.seller.toString();
      const itemRevenue = item.price * item.quantity;
      const sellerShare = itemRevenue * (1 - 0.05); // 95% to seller, 5% commission
      
      if (sellerEarnings.has(sellerId)) {
        sellerEarnings.set(sellerId, sellerEarnings.get(sellerId) + sellerShare);
      } else {
        sellerEarnings.set(sellerId, sellerShare);
      }
    }

    // Update each seller's wallet
    for (const [sellerId, earnings] of sellerEarnings) {
      const wallet = await Wallet.findOne({ seller: sellerId });
      if (wallet) {
        wallet.pendingBalance += earnings;
        wallet.totalEarnings += earnings;
        wallet.transactions.push({
          type: 'earning',
          amount: earnings,
          description: `Sale from order ${order.orderNumber}`,
          orderId: order._id,
          status: 'completed',
          createdAt: new Date()
        });
        await wallet.save();
      }
    }

    res.json({
      message: 'Payment confirmed successfully',
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.orderStatus,
        total: order.total,
      },
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Payment History
export const getPaymentHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    const orders = await Order.find({ buyer: userId })
      .sort({ createdAt: -1 })
      .populate('items.seller', 'firstName lastName')
      .populate('items.shop', 'name');

    res.json({ orders });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Stripe Webhook Handler
export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('Payment succeeded:', paymentIntent.id);
      
      // Update order status if needed
      const order = await Order.findOne({ paymentId: paymentIntent.id });
      if (order && order.paymentStatus === 'pending') {
        order.paymentStatus = 'completed';
        order.orderStatus = 'confirmed';
        await order.save();
      }
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      
      // Update order status
      const failedOrder = await Order.findOne({ paymentId: failedPayment.id });
      if (failedOrder) {
        failedOrder.paymentStatus = 'failed';
        await failedOrder.save();
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
};

// Get Stripe Public Key
export const getStripeConfig = async (req: Request, res: Response) => {
  res.json({
    publicKey: process.env.STRIPE_PUBLISHABLE_KEY,
  });
};