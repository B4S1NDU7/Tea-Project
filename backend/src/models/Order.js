import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  unitPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  lineTotal: { type: Number, required: true },
}, { _id: false });

const guestDetailsSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  guest: {
    type: guestDetailsSchema,
    required() { return !this.customer; },
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: [(items) => items.length > 0, 'An order must contain at least one product.'],
  },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String },
  unitPrice: { type: Number },
  quantity: { type: Number, min: 1, validate: Number.isInteger },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['cash_on_delivery'], default: 'cash_on_delivery' },
  status: { type: String, enum: ['pending', 'accepted', 'cancelled'], default: 'pending' },
  shippingAddress: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
