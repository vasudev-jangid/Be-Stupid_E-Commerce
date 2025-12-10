import express from "express";
import {
  addToCart,
  getCartItems,
  getCartItemsById,
  changeCartQuantity,
  removeCartItem,
  clearCart,
} from "../controllers/cartController.js";

const cartRouter = express.Router();

cartRouter.post("/add-to-cart", addToCart);
cartRouter.get("/get-cart-items", getCartItems);
cartRouter.get("/get-cart-items/:id", getCartItemsById);
cartRouter.put("/change-quantity/:productId/:size", changeCartQuantity);
cartRouter.delete("/remove-from-cart/:productId/:size", removeCartItem);
cartRouter.delete("/clear-cart", clearCart);

export default cartRouter;
