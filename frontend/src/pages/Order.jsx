import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import { AuthContext } from "../context/AuthContext";
import Title from "../components/Title";
import LoadingSpinner from "../components/LoadingSpinner";

const Order = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const { currency } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        const response = await axios.post(
          `${import.meta.env.VITE_APP_API_URL}/api/order/get-user-orders`,
          {},
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        console.log("Orders:", response.data);
        const sortedOrders = response.data.orders.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setOrders(sortedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    } else {
      setError("Please login to view your order history.");
      navigate("/login");
    }
  }, [user]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-[1310px] mx-auto border-t border-t-gray-200 pt-16">
      <div className="text-2xl">
        <Title text1={"MY"} text2={"ORDERS"} />
      </div>

      {orders.map((item, index) => (
        <div key={item.order_id}>
          <div className="flex md:items-center md:justify-between gap-4 flex-col md:flex-row p-4 border-t border-t-gray-200 text-gray-700">
            <p className="text-sm md:text-base font-medium">
              Order ID: {item.order_id}
            </p>
            <p className="text-sm md:text-base font-medium">
              Date: {new Date(item.created_at).toLocaleDateString()}
            </p>
            <p className="text-sm md:text-base font-medium">
              Total: {currency} {item.total}
            </p>
          </div>
          <div
            className="py-4 border-b border-b-gray-200 text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            key={index}
          >
            <div className="md:w-1/2 flex flex-col gap-4">
              {item.products.map((product) => {
                return (
                  <div
                    className="flex items-start gap-6 text-sm"
                    key={product._id}
                  >
                    <img
                      className="w-16 sm:w-20"
                      src={product.product_images[0]}
                      alt=""
                    />
                    <div>
                      <p className="sm:text-base font-medium">{product.name}</p>
                      <div className="flex items-center gap-3 mt-2 text-base text-gray-700">
                        <p>Quantity: {product.quantity}</p>
                        <p>Size: {product.size}</p>
                      </div>
                      {/* <p className="mt-2">
                      {" "}
                      Date :{" "}
                      <span className="text-gray-400 ">31, march, 2025</span>
                    </p> */}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="md:w-1/2 flex justify-between ">
              <div className="flex items-center gap-2">
                <p className="min-w-2 h-2 rounded-full bg-green-500"></p>
                <p className="text-sm md:text-base">{item.order_status}</p>
              </div>
              <Link to={`/order-details/${item.order_id}`} className="border border-gray-200 px-4 py-2 text-sm font-medium rounded-sm">
                Track Order
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Order;
