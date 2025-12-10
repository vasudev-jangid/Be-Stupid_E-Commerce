import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  information: { type: String, required: true },
  description: { type: String, required: true },
  product_images: { type: Array, required: true },
  sizes: { type: Array, required: true },
  price: { type: Number, required: true },
  mrp: { type: Number, required: true },
  category: { type: String, required: true },
  type: { type: String, required: true },
  tags: { type: Array, required: true },
  rating: { type: Number, default: 0 },
  reviews: [
    {
      user_id: { type: String },
      comment: { type: String },
      rating: { type: Number },
      status: { type: String },
      created_at: { type: Date, default: Date.now },
    },
  ],
  best_seller: { type: Boolean, default: false },
  alias: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

export default mongoose.model("Product", productSchema);
