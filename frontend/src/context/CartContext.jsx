// CartContext.jsx
import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export const CartContextProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Load cart items from local storage on component mount
  useEffect(() => {
    console.log("Saving cart items to local storage");
    const storedCartItems = localStorage.getItem("cartItems");
    if (storedCartItems) {
      setCartItems(JSON.parse(storedCartItems));
    }
  }, []);

  // Save cart items to local storage whenever cartItems changes
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  const addItemToCart = (item) => {
    console.log(item);

    const isDuplicate = cartItems.some(
      (cartItem) =>
        cartItem.product_id === item.product_id 
    );

    if (!isDuplicate) {
      console.log("new item added to cart");
      setCartItems((prevCartItems) => [...prevCartItems, item]);
    } else {
      console.log("Item already exists in cart, ignoring.");
    }
  };

  const removeItemFromCart = (itemId, size) => {
    console.log("Removing item with ID:", itemId, size);
    setCartItems(
      cartItems.filter(
        (item) =>
          !(item.product_id === itemId && item.size === size)
      )
    );
  };

  const clearCart = () => {
    localStorage.removeItem("cartItems");
    setCartItems([]);
  };

  const updateItemQuantity = (itemId, size) => {
    if (newQuantity > 0) {
      setCartItems(
        cartItems.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    } else {
      removeItemFromCart(itemId);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addItemToCart,
        removeItemFromCart,
        clearCart,
        updateItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
