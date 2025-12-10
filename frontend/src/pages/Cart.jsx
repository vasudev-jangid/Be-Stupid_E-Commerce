import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import Title from "../components/Title";
import { assets } from "../assets/assets";
import CartTotal from "../components/CartTotal";
import LoadingSpinner from "../components/LoadingSpinner";

const cart = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { currency, delivery_fee } = useContext(ShopContext);
  const { user } = useContext(AuthContext);
  const { removeItemFromCart } = useContext(CartContext);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCartData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_APP_API_URL}/api/cart/get-cart-items`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setCartItems(response.data.cartItems);
      setCartTotal(response.data.totalCartPrice);
      console.log("fetch cart data : ", response.data);
    } catch (error) {
      console.error("Error fetching cart data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCartData();
    } else {
      console.log("User is not logged in.");
      navigate("/login");
    }
  }, [user]);

  const handleQuantityChange = async (id, size, value) => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${
          import.meta.env.VITE_APP_API_URL
        }/api/cart/change-quantity/${id}/${size}`,
        {
          quantity: value,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(response.data);
      if (response.data.success) {
        fetchCartData();
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (id, size) => {
    console.log("Removing item with ID:", id, size);
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${
          import.meta.env.VITE_APP_API_URL
        }/api/cart/remove-from-cart/${id}/${size}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(response.data);
      if (response.data.success) {
        removeItemFromCart(id, size);
        fetchCartData();
      }
    } catch (error) {
      console.error("Error removing item from cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-[1310px] mx-auto border-t pt-14">
      <div className="text-2xl mb-3"></div>
      <Title text1={"YOUR"} text2={"CART"} />

      <div>
        {cartItems.length === 0 && (
          <p className="text-gray-600 text-center my-10">
            No items in your cart, please add some items to your cart.
          </p>
        )}
        {cartItems.map((item, index) => {
          return (
            <div
              key={index}
              className="py-4 border-t border-t-gray-200 border-b border-b-gray-200 text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4"
            >
              <div className="flex items-start gap-6">
                <img
                  className="w-16 sm:w-20"
                  src={item.image}
                  alt={item.name}
                />
                <div>
                  <p className="text-xs sm:text-lg font-medium">
                    {" "}
                    {item.name}{" "}
                  </p>
                  <div className="flex items-center gap-5 mt-2">
                    <div>
                      {currency}
                      {item.price}
                      <p className="px-2 sm:px-3 sm:py-1 border border-gray-200 bg-slate-50">
                        {" "}
                        {item.size}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <input
                onChange={(e) =>
                  handleQuantityChange(item.id, item.size, e.target.value)
                }
                value={item.quantity}
                className="border border-gray-200 max-w-10 sm:max-w-20 px-1 sm:px-2 py-1"
                type="number"
                min={1}
              />

              <img
                onClick={() => handleRemove(item.id, item.size)}
                className="w-4 mr-4 sm:w-5 mb-1 cursor-pointer"
                src={assets.bin_icon}
                alt=""
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-end my-20">
        {cartItems.length > 0 && (
          <div className="w-full sm:w-[450px]">
            <div className="w-full">
              <div className="text-2xl">
                <Title text1={"CART"} text2={"TOTALS"} />
              </div>
              <div className="flex flex-col gap-2 mt-2 text-sm">
                <div className="flex justify-between">
                  <p>Subtotal</p>
                  <p>
                    {currency} {cartTotal.toFixed(2)}
                  </p>
                </div>
                <hr />
                <div className="flex justify-between">
                  <p>Shipping Fee</p>
                  <p>
                    {currency}
                    {delivery_fee.toFixed(2)}
                  </p>
                </div>
                <hr />
                <div className="flex justify-between">
                  <b>Total</b>
                  <b>
                    {currency}
                    {(cartTotal + delivery_fee).toFixed(2)}
                  </b>
                </div>
              </div>
            </div>
            <div className="w-full text-end">
              <button
                onClick={() => navigate("/place-order")}
                className="bg-black text-white text-sm my-8 px-8 py-3 "
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default cart;
