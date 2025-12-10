import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Title from "../components/Title";

import { AuthContext } from "../context/AuthContext";
import { ShopContext } from "../context/ShopContext";

import { FaStar } from "react-icons/fa";
import { toast } from "react-toastify";
import LoadingSpinner from "../components/LoadingSpinner";

import { assets } from "../assets/assets";
import product from "./Product";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const [order, setOrder] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const [openReview, setOpenReview] = useState(null);
  const [reviews, setReviews] = useState({});

  const { user } = useContext(AuthContext);
  const { currency } = useContext(ShopContext);

  const notifyError = (message) => toast.error(message);
  const notifySuccess = (message) => toast.success(message);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_APP_API_URL}/api/order/single-by-order-id/${id}`
      );
      setOrder(response.data.order);
      console.log("Order Details : ", response.data.order);
      setSelectedStatus(response.data.order.order_status);
      console.log(response.data.order.status_history);

      const productDetails = await Promise.all(
        response.data.order.products.map(async (productItem) => {
          try {
            const productResponse = await axios.get(
              `${import.meta.env.VITE_APP_API_URL}/api/product/single/${
                productItem.product_id
              }`
            );

            const reviewResponse = await axios.get(
              `${import.meta.env.VITE_APP_API_URL}/api/product/get-review/${
                productItem.product_id
              }/${user._id}`
            );

            if (reviewResponse.data.found === true) {
              setReviews({
                ...reviews,
                [productItem.product_id]: {
                  ...reviews[id],
                  comment: reviewResponse.data.review.comment,
                  rating: reviewResponse.data.review.rating,
                },
              });
            }

            return {
              ...productResponse.data.product,
              size: productItem.size,
              quantity: productItem.quantity,
              price: productItem.price,
              userReview: reviewResponse.data.review || null, // Store user review
            };
          } catch (productError) {
            console.error(
              `Error fetching product ${productItem.product_id}:`,
              productError
            );
            return {
              _id: productItem.product_id,
              name: "Product Not Found",
              quantity: productItem.quantity,
              userReview: null,
            };
          }
        })
      );

      console.log("Product details", productDetails);
      setProducts(productDetails);
    } catch (error) {
      console.error("Error fetching order details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      notifyError("Please login to view order details.");
      navigate("/login");
    }
    fetchOrder();
  }, []);

  const toggleReview = (id) => {
    setOpenReview(openReview === id ? null : id);
  };

  const handleReviewChange = (id, field, value) => {
    setReviews({
      ...reviews,
      [id]: { ...reviews[id], [field]: value },
    });
  };

  const handleReviewSubmit = (id) => {
    console.log("Review Submitted for Product ID:", id, reviews[id]);
    try {
      setIsLoading(true);
      const response = axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/product/add-review/${id}`,
        {
          user_id: user._id,
          rating: reviews[id].rating,
          comment: reviews[id].comment,
        }
      );
      console.log(response);
      notifySuccess("Review submitted successfully!");
      fetchOrder();
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setIsLoading(false);
    }
    setOpenReview(null);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-[1310px] mx-auto border-t pt-14 px-4 pb-10 relative">
      <Title text1="ORDER" text2="DETAILS" />

      <div className="flex gap-4 items-center border border-gray-200 rounded-lg p-4 shadow-sm mt-8">
        <div>
          <h3 className="font-semibold text-lg">Order ID: {order.order_id}</h3>
          <p className="text-gray-600 text-sm">Status : {order.order_status}</p>
          <p className="text-gray-800 font-semibold">
            Total : {currency} {order.total}
          </p>
          <p className="text-xs text-gray-400">
            Order Date: {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg py-6 px-4 mt-6 relative">
        <div className="pl-6 space-y-6 relative">
          {order.status_history &&
            order.status_history.map((update, index) => (
              <div key={index} className="relative">
                <div className="absolute -left-[30px] top-0 flex flex-col items-center">
                  <div className="w-5 h-5 bg-green-600 rounded-full text-white flex items-center justify-center text-xs">
                    ✓
                  </div>
                  {index !== order.status_history.length - 1 && (
                    <div className="w-1 h-10 bg-green-600"></div>
                  )}
                </div>
                <p className="text-sm font-medium">{update.status}</p>
                <p className="text-xs text-gray-500">
                  {new Date(update.changed_at).toLocaleDateString()}
                </p>
              </div>
            ))}
        </div>
      </div>

      {products.map((product) => (
        <div className="border border-gray-200 rounded-lg p-4 shadow-sm mt-8">
          <div className="flex gap-4 items-center">
            <img
              key={product._id}
              src={product.product_images[0]}
              alt={product.name}
              className="w-24 h-24 object-cover rounded-md border border-gray-200"
            />
            <div>
              <h3 className="font-semibold text-lg">{product.name}</h3>
              <p className="text-gray-600 text-sm">Size : {product.size}</p>
              <p className="text-gray-600">Quantity : {product.quantity}</p>
              <p className="text-gray-800 font-semibold">
                Price : {currency} {product.price}
              </p>
            </div>
            {/* Review Section */}
            {product.userReview ? (
              <div className="mt-4 mx-7 md:mt-0 md:ml-auto">
                <button
                  onClick={() => toggleReview(product._id)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm md:text-base font-medium py-2 px-4 rounded-lg"
                >
                  See Review
                </button>
              </div>
            ) : (
              // <div className="mt-4 bg-white border border-gray-300 p-4 rounded-lg shadow">
              //   <h3 className="text-gray-700 font-semibold text-lg mb-2">
              //     Your Review for {product.name}
              //   </h3>
              //   <div className="flex space-x-1 mt-1">
              //     {[1, 2, 3, 4, 5].map((star) => (
              //       <FaStar
              //         key={star}
              //         className={`text-2xl ${
              //           product.userReview.rating >= star
              //             ? "text-yellow-500"
              //             : "text-gray-300"
              //         }`}
              //       />
              //     ))}
              //   </div>
              //   <p className="text-gray-600 mt-2">
              //     {product.userReview.comment}
              //   </p>
              // </div>
              <div className="mt-4 mx-7 md:mt-0 md:ml-auto">
                <button
                  onClick={() => toggleReview(product._id)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm md:text-base font-medium py-2 px-4 rounded-lg"
                >
                  Write Review
                </button>
              </div>
            )}
          </div>
          <div className="">
            {/* Review Input (Dropdown Type) */}
            {openReview === product._id && !product.userReview ? (
              <div className="mt-4 bg-white border border-gray-200 p-4 rounded-lg shadow">
                <h3 className="text-gray-700 font-semibold text-lg mb-2">
                  Write a Review for {product.name}
                </h3>

                {/* Clickable Star Rating */}
                <label className="text-sm font-medium text-gray-600">
                  Rating
                </label>
                <div className="flex space-x-1 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      className={`cursor-pointer text-2xl ${
                        reviews[product._id]?.rating >= star
                          ? "text-yellow-500"
                          : "text-gray-300"
                      }`}
                      onClick={() =>
                        handleReviewChange(product._id, "rating", star)
                      }
                    />
                  ))}
                </div>

                {/* Review Text */}
                <label className="text-sm font-medium text-gray-600 mt-3 block">
                  Your Review
                </label>
                <textarea
                  className="w-full border border-gray-200 rounded-md p-2 mt-1 h-24 resize-none"
                  placeholder="Write your experience..."
                  value={reviews[product._id]?.comment || ""}
                  onChange={(e) =>
                    handleReviewChange(product._id, "comment", e.target.value)
                  }
                ></textarea>

                {/* Buttons */}
                <div className="flex justify-end mt-3 space-x-3">
                  <button
                    onClick={() => toggleReview(product._id)}
                    className="px-4 py-2 bg-gray-400 text-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleReviewSubmit(product._id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ) : openReview === product._id && product.userReview ? (
              <div className="mt-4 bg-white border border-gray-200 p-4 rounded-lg shadow">
                <h3 className="text-gray-700 font-semibold text-lg mb-2">
                  Your Review for {product.name}
                </h3>
                <div className="flex space-x-1 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      className={`text-2xl ${
                        product.userReview.rating >= star
                          ? "text-yellow-500"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 mt-2">
                  {product.userReview.comment}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderDetails;
