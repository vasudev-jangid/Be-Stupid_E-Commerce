import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Country, State, City } from "country-state-city";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import LoadingSpinner from "../components/LoadingSpinner";

const PlaceOrder = () => {
  const navigate = useNavigate();

  const { currency, delivery_fee } = useContext(ShopContext);
  const { clearCart } = useContext(CartContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [method, setMethod] = useState("cod");
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");

  const [deliveryAddressData, setDeliveryAddressData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    country: "",
    state: "",
    city: "",
    pincode: "",
  });
  const [isNewAddress, setIsNewAddress] = useState(true);
  let total = cartTotal + delivery_fee - discount;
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
    if (!user) {
      navigate("/login");
    }
    fetchCartData();
  }, []);

  const handleChange = (e) => {
    setIsNewAddress(true);
    const { name, value } = e.target;
    setDeliveryAddressData({ ...deliveryAddressData, [name]: value });
  };

  const addressValidation = () => {
    if (
      deliveryAddressData.first_name === "" ||
      deliveryAddressData.last_name === "" ||
      deliveryAddressData.email === "" ||
      deliveryAddressData.phone === "" ||
      deliveryAddressData.address === "" ||
      deliveryAddressData.country === "" ||
      deliveryAddressData.state === "" ||
      deliveryAddressData.city === "" ||
      deliveryAddressData.pincode === ""
    ) {
      setError("Please fill all the fields or select from existing addresses");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    const isValid = addressValidation();
    if (!isValid) {
      return;
    } else {
      setError(null);
    }

    const orderData = {
      products: cartItems.map((item) => ({
        product_id: item.id,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
      })),
      sub_total: cartTotal,
      delivery_charge: delivery_fee,
      discount: discount,
      total: total,
      delivery_address: deliveryAddressData,
      payment_method: method,
      payment_status: "pending",
      order_status: "pending",
    };
    console.log("Order Data : ", orderData);

    try {
      setIsLoading(true);
      if (isNewAddress) {
        await axios
          .put(
            `${import.meta.env.VITE_APP_API_URL}/api/user/add-address`,
            { address: deliveryAddressData },
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          )
          .then(() => {
            setError("Address Saved Successfully.");
          })
          .catch((error) => {
            console.error("Error adding address:", error);
            setError("Failed to add address.");
          });
      }
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/order/add`,
        orderData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.data.success) {
        setError(response.data.message);
        return;
      }

      const deleteCart = await axios.delete(
        `${import.meta.env.VITE_APP_API_URL}/api/cart/clear-cart`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!deleteCart.data.success) {
        alert(deleteCart.data.message);
        return;
      }

      clearCart();
      navigate("/orders");
    } catch (error) {
      console.error("Error adding order:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    console.log("Coupon Code:", couponCode);
    if (!couponCode) {
      setCouponMessage("Please enter a coupon code");
      return;
    }
    setIsApplying(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/coupon/apply`,
        {
          code: couponCode,
          total,
        }
      );
      const { discount, discountedTotal } = response.data;
      setDiscount(discount);
      setCouponMessage(
        `Coupon applied! You saved ${currency + " " + discount.toFixed(2)}`
      );
    } catch (error) {
      console.error("Error verifying coupon:", error);
      setCouponMessage(
        error.response?.data?.error || "Invalid or expired coupon code"
      );
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    setDiscount(0);
    setCouponCode("");
    setCouponMessage("Coupon removed!");
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-[1310px] mx-auto flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t border-t-gray-200">
      {/* Left side */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={"DELEVERY"} text2={"INFORMATION"} />
        </div>

        <div className="flex gap-3">
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="First name"
            type="text"
            name="first_name"
            value={deliveryAddressData.first_name}
            onChange={handleChange}
          />
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="Last name"
            type="text"
            name="last_name"
            value={deliveryAddressData.last_name}
            onChange={handleChange}
          />
        </div>
        <input
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          placeholder="Email address"
          type="email"
          name="email"
          value={deliveryAddressData.email}
          onChange={handleChange}
        />
        <input
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          placeholder="Street"
          type="text"
          name="address"
          value={deliveryAddressData.address}
          onChange={handleChange}
        />
        <div className="flex gap-3">
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="City"
            type="text"
            name="city"
            value={deliveryAddressData.city}
            onChange={handleChange}
          />
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="State"
            type="text"
            name="state"
            value={deliveryAddressData.state}
            onChange={handleChange}
          />
        </div>
        <div className="flex gap-3">
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="Zipcode"
            type="number"
            name="pincode"
            value={deliveryAddressData.pincode}
            onChange={handleChange}
          />
          <input
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="Country"
            type="text"
            name="country"
            value={deliveryAddressData.country}
            onChange={handleChange}
          />
        </div>
        <input
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          placeholder="Phone"
          type="number"
          name="phone"
          value={deliveryAddressData.phone}
          onChange={handleChange}
        />
      </div>

      {/* Right side */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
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
              {discount > 0 && (
                <>
                  <div className="flex justify-between">
                    <p>Discount</p>
                    <p>
                      - {currency}
                      {discount.toFixed(2)}
                    </p>
                  </div>
                  <hr />
                </>
              )}

              <div className="flex justify-between">
                <b>Total</b>
                <b>
                  {currency}
                  {total}
                </b>
              </div>
            </div>
          </div>
        </div>

        {/* Coupon Section */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Apply Coupon
          </label>
          <div className="flex gap-2">
            <input
              className="border border-gray-300 rounded px-3 py-2 text-sm w-full focus:outline-none focus:ring-1 focus:ring-black"
              type="text"
              placeholder="Enter Your coupon Code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={discount > 0}
            />
            {discount > 0 ? (
              <button
                className="bg-black text-white text-sm px-4 py-2 rounded hover:bg-gray-800"
                onClick={handleRemoveCoupon}
              >
                Remove
              </button>
            ) : (
              <button
                className="bg-black text-white text-sm px-4 py-2 rounded hover:bg-gray-800"
                onClick={handleApplyCoupon}
                disabled={isApplying}
              >
                {isApplying ? "Applying..." : "Apply"}
              </button>
            )}
          </div>
          {couponMessage && (
            <p
              className={`mt-1 text-sm ${
                discount > 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {couponMessage}
            </p>
          )}
        </div>

        {/* Payment  */}
        <div className="mt-12">
          <Title text1={"PAYMENT"} text2={"METHOD"} />
          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex items-center gap-6 border border-gray-200 p-2 px-3 cursor-pointer w-full">
              {/* Razorpay */}
              <div
                onClick={() => setMethod("razorpay")}
                className="flex items-center gap-2"
              >
                {/* Hidden radio input */}
                <input
                  type="radio"
                  name="payment"
                  checked={method === "razorpay"}
                  className="hidden"
                />
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${
                    method === "razorpay" ? "bg-green-400" : ""
                  }`}
                ></p>
                <img
                  className="h-5"
                  src={assets.razorpay_icon}
                  alt="Razorpay"
                />
              </div>

              {/* Cash on Delivery */}
              <div
                onClick={() => setMethod("cod")}
                className="flex items-center gap-2"
              >
                {/* Hidden radio input */}
                <input
                  type="radio"
                  name="payment"
                  checked={method === "cod"}
                  className="hidden"
                />
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${
                    method === "cod" ? "bg-green-400" : ""
                  }`}
                ></p>
                <p className="text-gray-500 text-sm font-medium">
                  CASH ON DELIVERY
                </p>
              </div>
            </div>
          </div>
          <div className="w-full text-end mt-8">
            <button
              onClick={() => handleSubmit()}
              className="bg-black text-white px-16 py-3 text-sm rounded hover:bg-gray-800"
            >
              PLACE ORDER
            </button>
          </div>
          <p className="text-sm text-red-500 mt-4">{error}</p>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;
