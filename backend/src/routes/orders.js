import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { authenticate, optionalAuthenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

async function releaseStock(reservedItems) {
  while (reservedItems.length) {
    const { product, quantity } = reservedItems[0];
    await Product.updateOne({ _id: product._id }, { $inc: { stock: quantity } });
    reservedItems.shift();
  }
}

router.post('/', optionalAuthenticate, async (req, res, next) => {
  const reservedItems = [];
  try {
    if (req.user?.role === 'admin') return res.status(403).json({ message: 'Administrator accounts cannot place customer orders.' });
    const { items, productId, quantity, shippingAddress, guest } = req.body;
    const requestedItems = Array.isArray(items) ? items : [{ productId, quantity }];
    if (requestedItems.length < 1 || requestedItems.length > 25) {
      return res.status(400).json({ message: 'A cart must contain between 1 and 25 tea packets.' });
    }
    const productIds = new Set();
    for (const item of requestedItems) {
      const units = Number(item?.quantity);
      const normalizedId = typeof item?.productId === 'string' ? item.productId.toLowerCase() : '';
      if (typeof item?.productId !== 'string' || !mongoose.isValidObjectId(item.productId)
        || !Number.isInteger(units) || units < 1 || units > 10000
        || productIds.has(normalizedId)) {
        return res.status(400).json({ message: 'Choose valid tea packets and quantities. A packet can only appear once in the cart.' });
      }
      productIds.add(normalizedId);
    }
    if (typeof shippingAddress !== 'string' || shippingAddress.trim().length < 8) {
      return res.status(400).json({ message: 'Enter a complete delivery address.' });
    }
    let guestDetails;
    if (!req.user) {
      const name = typeof guest?.name === 'string' ? guest.name.trim() : '';
      const phone = typeof guest?.phone === 'string' ? guest.phone.trim() : '';
      const email = typeof guest?.email === 'string' ? guest.email.trim().toLowerCase() : '';
      const phoneDigits = phone.replace(/\D/g, '');
      if (name.length < 2 || name.length > 80) {
        return res.status(400).json({ message: 'Enter your name (2 to 80 characters).' });
      }
      if (phoneDigits.length < 7 || phoneDigits.length > 15 || phone.length > 30) {
        return res.status(400).json({ message: 'Enter a valid contact phone number.' });
      }
      if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        return res.status(400).json({ message: 'Enter a valid email address.' });
      }
      guestDetails = { name, phone, ...(email ? { email } : {}) };
    }

    for (const item of requestedItems) {
      const units = Number(item.quantity);
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: units } },
        { $inc: { stock: -units } },
        { new: true },
      );
      if (!product) {
        const exists = await Product.exists({ _id: item.productId });
        await releaseStock(reservedItems);
        return res.status(exists ? 409 : 404).json({
          message: exists ? 'There is not enough stock for a tea packet in your cart.' : 'A tea packet in your cart is no longer available.',
        });
      }
      reservedItems.push({ product, quantity: units });
    }

    const orderItems = reservedItems.map(({ product, quantity }) => ({
      product: product._id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: Number((product.price * quantity).toFixed(2)),
    }));
    const total = Number(orderItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
    const order = await Order.create({
      ...(req.user ? { customer: req.user._id } : { guest: guestDetails }),
      items: orderItems,
      total,
      paymentMethod: 'cash_on_delivery',
      shippingAddress: shippingAddress.trim(),
    });
    return res.status(201).json({ order });
  } catch (error) {
    if (reservedItems.length) {
      try {
        await releaseStock(reservedItems);
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid tea packet.' });
    return next(error);
  }
});

router.get('/mine', authenticate, async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
});

router.get('/', authenticate, requireAdmin, async (_req, res, next) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Choose accepted or cancelled.' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (order.status !== 'pending') return res.status(409).json({ message: 'Only pending orders can be updated.' });

    if (status === 'cancelled') {
      const updated = await Order.findOneAndUpdate(
        { _id: order._id, status: 'pending' },
        { $set: { status } },
        { new: true },
      );
      if (!updated) return res.status(409).json({ message: 'This order has already been updated.' });
      const reservedItems = order.items?.length
        ? order.items
        : (order.product ? [{ product: order.product, quantity: order.quantity }] : []);
      for (const item of reservedItems) {
        if (await Product.exists({ _id: item.product })) {
          await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
        }
      }
      return res.json({ order: updated });
    }

    const updated = await Order.findOneAndUpdate(
      { _id: order._id, status: 'pending' },
      { $set: { status } },
      { new: true },
    );
    if (!updated) return res.status(409).json({ message: 'This order has already been updated.' });
    return res.json({ order: updated });
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid order ID.' });
    return next(error);
  }
});

export default router;
