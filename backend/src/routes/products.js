import { Router } from 'express';
import multer from 'multer';
import Product from '../models/Product.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
const fields = ['name', 'category', 'description', 'price', 'stock', 'weight', 'imageUrl'];
const requiredFields = ['name', 'category', 'description', 'price', 'stock', 'weight'];
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (!imageTypes.has(file.mimetype)) {
      const error = new Error('Choose a JPEG, PNG, or WebP image.');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

function isValidImage(file) {
  const { buffer, mimetype } = file;
  if (mimetype === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimetype === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return mimetype === 'image/webp'
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP';
}

function receiveImage(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({
        message: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'The image upload could not be processed.',
      });
    }
    if (error) return next(error);
    if (req.file && !isValidImage(req.file)) return res.status(400).json({ message: 'The selected file is not a valid JPEG, PNG, or WebP image.' });
    return next();
  });
}

function productInput(body, partial = false) {
  const data = {};
  for (const field of fields) if (body[field] !== undefined) data[field] = body[field];
  if (!partial && requiredFields.some((field) => data[field] === undefined || data[field] === '')) {
    const error = new Error('Complete all required product fields.');
    error.status = 400;
    throw error;
  }
  if (data.price !== undefined && (!Number.isFinite(Number(data.price)) || Number(data.price) <= 0)) {
    const error = new Error('Price must be greater than zero.');
    error.status = 400;
    throw error;
  }
  if (data.stock !== undefined && (!Number.isInteger(Number(data.stock)) || Number(data.stock) < 0)) {
    const error = new Error('Stock must be a whole number of zero or more.');
    error.status = 400;
    throw error;
  }
  if (data.price !== undefined) data.price = Number(data.price);
  if (data.stock !== undefined) data.stock = Number(data.stock);
  return data;
}

router.get('/', authenticate, async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json({ products });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id/image', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select('+imageData +imageContentType');
    if (!product?.imageData || !product.imageContentType) return res.status(404).json({ message: 'Product image not found.' });
    res.set('Content-Type', product.imageContentType);
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Cache-Control', 'public, max-age=3600');
    return res.send(product.imageData);
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid tea packet ID.' });
    return next(error);
  }
});

router.post('/', authenticate, requireAdmin, receiveImage, async (req, res, next) => {
  try {
    const data = productInput(req.body);
    if (req.file) {
      data.imageData = req.file.buffer;
      data.imageContentType = req.file.mimetype;
      data.hasImage = true;
      data.imageUrl = '';
    }
    const product = await Product.create(data);
    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authenticate, requireAdmin, receiveImage, async (req, res, next) => {
  try {
    const data = productInput(req.body, true);
    if (req.file) {
      data.imageData = req.file.buffer;
      data.imageContentType = req.file.mimetype;
      data.hasImage = true;
      data.imageUrl = '';
    }
    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Tea packet not found.' });
    return res.json({ product });
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid tea packet ID.' });
    return next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Tea packet not found.' });
    return res.json({ message: 'Tea packet removed.' });
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid tea packet ID.' });
    return next(error);
  }
});

export default router;
