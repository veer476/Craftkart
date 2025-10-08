import express from 'express';
import { body } from 'express-validator';
import {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  handleStripeWebhook,
  getStripeConfig
} from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';

const router = express.Router();

// Validation rules
const createPaymentValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items array is required and must contain at least one item'),
  body('items.*.productId')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
  body('shippingAddress.firstName')
    .trim()
    .notEmpty()
    .withMessage('Shipping address first name is required'),
  body('shippingAddress.lastName')
    .trim()
    .notEmpty()
    .withMessage('Shipping address last name is required'),
  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Shipping address street is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('Shipping address city is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty()
    .withMessage('Shipping address state is required'),
  body('shippingAddress.country')
    .trim()
    .notEmpty()
    .withMessage('Shipping address country is required'),
  body('shippingAddress.zipCode')
    .trim()
    .notEmpty()
    .withMessage('Shipping address zip code is required'),
  body('shippingAddress.phone')
    .trim()
    .notEmpty()
    .withMessage('Shipping address phone is required'),
];

const confirmPaymentValidation = [
  body('paymentIntentId')
    .notEmpty()
    .withMessage('Payment intent ID is required'),
  body('orderId')
    .isMongoId()
    .withMessage('Valid order ID is required'),
];

// Routes
router.get('/config', getStripeConfig);
router.post('/create-intent', authenticate, createPaymentValidation, validateRequest, createPaymentIntent);
router.post('/confirm', authenticate, confirmPaymentValidation, validateRequest, confirmPayment);
router.get('/history', authenticate, getPaymentHistory);

// Webhook endpoint (no authentication required)
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

export default router;