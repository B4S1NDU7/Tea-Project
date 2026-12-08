import { Router } from 'express';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find({ role: 'customer' }).select('name email createdAt').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, role: 'customer' });
    if (!user) return res.status(404).json({ message: 'Customer not found.' });
    return res.json({ message: 'Customer account removed.' });
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid customer ID.' });
    return next(error);
  }
});

router.get('/overview', async (_req, res, next) => {
  try {
    const [products, pendingOrders, customers, recentOrders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'customer' }),
      Order.find().populate('customer', 'name email').sort({ createdAt: -1 }).limit(5),
    ]);
    return res.json({ stats: { products, pendingOrders, customers }, recentOrders });
  } catch (error) {
    return next(error);
  }
});

export default router;
