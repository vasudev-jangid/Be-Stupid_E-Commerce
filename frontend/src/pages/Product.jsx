import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import ReletedProduct from "../components/ReletedProduct";
import { ShopContext } from "../context/ShopContext";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { FaRegUser } from "react-icons/fa";
import { IoMdStar, IoMdStarOutline } from "react-icons/io";

const product = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const { products, currency, addToCart } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState("");

  const { user } = useContext(AuthContext);
  const { addItemToCart } = useContext(CartContext);
  const [cart, setCart] = useState([]);
  const [isProductInCart, setIsProductInCart] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [cartError, setCartError] = useState("");

  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);

  const fetchProductData = async () => {
    products.map((product) => {
      if (product.alias === id) {
        setProductData(product);
        setImage(product.product_images[0]);
        fetchReviews(product._id);
        return null;
      }
    });
  };

  useEffect(() => {
    fetchProductData();
  }, [id, products]);

  useEffect(() => {
    if (cart && productData && selectedSize) {
      const productExists = cart.some(
        (item) => item.id === productData._id && item.size === selectedSize
      );
      setIsProductInCart(productExists);
      console.log(productExists);
    }
  }, [cart, productData, selectedSize]);

  const fetchCart = async () => {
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
      console.log("Cart Details: " + response.data.cartItems);
      if (response.data.success) {
        setCart(response.data.cartItems);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const fetchReviews = async (product_id) => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${
          import.meta.env.VITE_APP_API_URL
        }/api/product/get-review/${product_id}`
      );

      if (response.data.success) {
        let reviewsData = response.data.reviews;

        // Fetch user data for all reviews in parallel
        const reviewsWithUserInfo = await Promise.all(
          reviewsData.map(async (review) => {
            try {
              const userinfo = await axios.get(
                `${import.meta.env.VITE_APP_API_URL}/api/user/get-user/${
                  review.user_id
                }`
              );

              if (userinfo.data.success) {
                return {
                  ...review,
                  user_name:
                    userinfo.data.user.first_name +
                    " " +
                    userinfo.data.user.last_name,
                  email: userinfo.data.user.email,
                  phone: userinfo.data.user.phone,
                };
              }
            } catch (err) {
              console.error("Error fetching user info:", err);
              return {
                ...review,
                user_name: "Unknown",
                email: "-",
                phone: "-",
              };
            }
          })
        );
        reviewsData = reviewsWithUserInfo.filter(
          (review) => review.status === "approved"
        );
        setReviews(reviewsData);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchCart();
  }, []);

  const handleAddToCart = async () => {
    if (!user) {
      setCartError("Please login to add items to your cart.");
      return;
    }

    if (!selectedSize) {
      setCartError("Please select a size.");
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/cart/add-to-cart`,
        {
          userId: user._id,
          product_id: productData._id,
          size: selectedSize,
          quantity: quantity,
        }
      );

      if (response.data.success) {
        fetchCart();
        addItemToCart({
          product_id: productData._id,
          size: selectedSize,
          quantity: quantity,
        });
        setIsProductInCart(true);
      } else {
        setCartError("Failed to add product to cart.");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      setCartError("An error occurred while adding to cart.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!productData || isLoading) {
    <LoadingSpinner />;
  }
  return (
    productData && (
      <div className="max-w-[1310px] mx-auto border-t-2 border-t-gray-200 pt-10 transition-opacity ease-in duration-500 opacity-100">
        <div className="flex gap-12 sm:gap-12 flex-col sm:flex-row">
          <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
            <div className="flex flex-col over-flow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full">
              {productData.product_images.map((product, index) => (
                <img
                  onClick={() => setImage(product)}
                  key={index}
                  src={product}
                  alt=""
                  className="w-[24%] sm:w-full sm:mb-3.5 flex-shrink-0 cursor-pointer"
                />
              ))}
            </div>

            <div className="w-full sm:w-[80%]">
              <img className="w-full h-auto" src={image} alt="" />
            </div>
          </div>

          {/* ---------Prduct details */}
          <div className="flex-1">
            <h1 className="font-medium text-2xl mt-2">{productData.name}</h1>
            <div className="flex items-center gap-1 mt-2">
              {[...Array(5)].map((_, index) =>
                index + 1 <= productData.rating ? (
                  <IoMdStar key={index} className="text-[#f1c40f]" />
                ) : (
                  <IoMdStarOutline key={index} className="text-[#ccc]" />
                )
              )}
              <p className="pl-2">({productData.reviews.length})</p>
            </div>
            <p className="mt-5 text-3xl font-medium">
              {currency} {productData.price}
            </p>
            <div className="mt-5 text-gray-500 md:w-4/5">
              <p
                className="prose max-w-full ql-editor"
                dangerouslySetInnerHTML={{
                  __html: productData.information,
                }}
              ></p>
            </div>

            <div className="flex flex-col gap-4 my-8">
              <p>Select Size</p>
              <div className="flex gap-2">
                {productData.sizes.map((size, index) => (
                  <button
                    onClick={() => setSelectedSize(size)}
                    className={`border py-2 px-4 bg-gray-100 rounded-full transition-all duration-300 
        ${
          size === selectedSize
            ? "border-black bg-orange-100"
            : "border-gray-400"
        }`}
                    key={index}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <input
              onChange={(e) => setQuantity(e.target.value)}
              type="number"
              min="1"
              value={quantity}
              className="border border-gray-400 p-3 mr-3 text-sm w-[100px]"
            />
            {isProductInCart ? (
              <button
                onClick={() => navigate("/cart")}
                className="cursor-pointer bg-black text-white px-8 py-3 text-sm active:bg-gray-700"
              >
                GO TO CART
              </button>
            ) : (
              <button
                onClick={() => handleAddToCart()}
                className="cursor-pointer bg-black text-white px-8 py-3 text-sm active:bg-gray-700"
              >
                ADD TO CART
              </button>
            )}

            <p className="text-sm mt-2 text-red-500">{cartError}</p>
            <hr className="mt-8 sm:w-4/5 border-gray-200" />
            <div className="text-sm text-gray-500 mt-5 flex flex-col gap-1"></div>
          </div>
        </div>

        {/* Discription & Review Section */}
        <div className="mt-20">
          <div className="flex ">
            <button
              onClick={() => setActiveTab("description")}
              className="border border-gray-200 px-5 py-3 text-sm cursor-pointer"
            >
              Discription
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className="border border-gray-200 px-5 py-3 text-sm cursor-pointer"
            >
              Reviews (
              {
                productData.reviews.filter((r) => r.status === "approved")
                  .length
              }
              )
            </button>
          </div>
          <div className="flex flex-col gap-4 border border-gray-400 px-6 py-6 text-gray-500">
            {activeTab === "description" && (
              <div
                className="prose max-w-full ql-editor"
                dangerouslySetInnerHTML={{
                  __html: productData.description,
                }}
              ></div>
            )}

            {activeTab === "reviews" && (
              <div className="tab-pro-pane" id="reviews">
                {reviews.length === 0 && (
                  <h4 className="font-quicksand leading-[1.2] tracking-[0.03rem] mb-[5px] text-[16px] font-bold text-[#3d4750]">
                    No Review Found
                  </h4>
                )}
                {reviews.map((review) => (
                  <div
                    className="reviews-bb-box flex my-[12px] max-[575px]:flex-col border border-gray-300 p-3 items-center"
                    key={review._id}
                  >
                    <div className="inner-image mr-[12px] max-[575px]:mr-[0] max-[575px]:m-[12px] w-[45px] h-[45px] border rounded-[50%] flex items-center justify-center ">
                      <FaRegUser />
                    </div>
                    <div className="inner-contact">
                      <h4 className="font-quicksand leading-[1.2] tracking-[0.03rem] mb-[5px] text-[16px] font-bold text-[#3d4750]">
                        {review.user_name}
                      </h4>
                      <div className="bb-pro-rating flex mb-1">
                        {[...Array(5)].map((_, index) =>
                          index < review.rating ? (
                            <IoMdStar key={index} className="text-[#f1c40f]" />
                          ) : (
                            <IoMdStarOutline
                              key={index}
                              className="text-[#ccc]"
                            />
                          )
                        )}
                      </div>
                      <p className="font-quicksand leading-[1.2] tracking-[0.03rem] mb-[5px] text-[14px] text-[#777]">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ReletedProduct
          category={productData.category}
          type={productData.type}
        />
      </div>
    )
  );
};

export default product;
