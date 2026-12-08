import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  price: { type: Number, required: true, min: 0.01 },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  weight: { type: String, required: true, trim: true, maxlength: 40 },
  imageUrl: { type: String, trim: true, default: '' },
  hasImage: { type: Boolean, default: false },
  imageData: { type: Buffer, select: false },
  imageContentType: { type: String, select: false },
}, { timestamps: true });

productSchema.set('toJSON', {
  transform(document, product) {
    delete product.imageData;
    delete product.imageContentType;
    if (document.hasImage) product.imageUrl = `/api/products/${product._id}/image`;
    return product;
  },
});

export default mongoose.model('Product', productSchema);
