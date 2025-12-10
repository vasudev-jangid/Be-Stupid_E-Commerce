import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import LoadingSpinner from "../components/LoadingSpinner";
import RichTextEditor from "../components/RichTextEditor";
import { addProduct } from "../validation-schema/product-validations";

const AddProduct = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { fetchProducts } = useContext(ShopContext);
  const [productImages, setProductImages] = useState([]);

  const initialValues = {
    name: "",
    alias: "",
    description: "",
    information: "",
    product_images: [],
    price: 0,
    mrp: 0,
    rating: 0,
    category: "",
    type: "",
    tags: [],
    sizes: [],
  };

  const handleRemoveImage = (index, setFieldValue, values) => {
    const updatedPreviews = [...productImages];
    const updatedFiles = [...values.product_images];

    updatedPreviews.splice(index, 1);
    updatedFiles.splice(index, 1);

    setProductImages(updatedPreviews);
    setFieldValue("product_images", updatedFiles);
  };

  const handleProductImageChange = (event, setFieldValue, values) => {
    const files = Array.from(event.target.files);
    const imagePreviews = files.map((file) => URL.createObjectURL(file));

    setProductImages((prev) => [...prev, ...imagePreviews]);
    setFieldValue("product_images", [...values.product_images, ...files]);
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();

    Object.keys(values).forEach((key) => {
      if (key === "product_images") {
        values.product_images.forEach((file) =>
          formData.append("product_images", file)
        );
      } else if (Array.isArray(values[key])) {
        values[key].forEach((item) => formData.append(`${key}[]`, item));
      } else {
        formData.append(key, values[key]);
      }
    });

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/product/add`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Product Added Successfully");
        fetchProducts();
        navigate("/products");
      } else {
        toast.error(response.data.message || "Error adding product");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to add product.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-8 bg-gray-100">
      <div className="mx-auto bg-white shadow-md p-8 rounded-lg">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6">
          Add New Product
        </h1>

        <Formik
          initialValues={initialValues}
          validationSchema={addProduct}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue }) => (
            <Form className="space-y-6" encType="multipart/form-data">
              {/* Product Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium">Product Name</label>
                  <Field
                    type="text"
                    name="name"
                    className="w-full border border-gray-300 p-2"
                  />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="text-red-500 text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <div className="w-1/2">
                    <label className="block font-medium">Price</label>
                    <Field
                      type="number"
                      name="price"
                      className="w-full border border-gray-300 p-2"
                    />
                    <ErrorMessage
                      name="price"
                      component="div"
                      className="text-red-500 text-sm"
                    />
                  </div>
                  <div className="w-1/2">
                    <label className="block font-medium">MRP</label>
                    <Field
                      type="number"
                      name="mrp"
                      className="w-full border border-gray-300 p-2"
                    />
                    <ErrorMessage
                      name="mrp"
                      component="div"
                      className="text-red-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Category and Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium">Category</label>
                  <Field
                    as="select"
                    name="category"
                    className="w-full border border-gray-300 p-2"
                  >
                    <option value="">Select Category</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                    <option value="Accessories">Accessories</option>
                  </Field>
                  <ErrorMessage
                    name="category"
                    component="div"
                    className="text-red-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium">Type</label>
                  <Field
                    as="select"
                    name="type"
                    className="w-full border border-gray-300 p-2"
                  >
                    <option value="">Select Type</option>
                    <option value="Topwear">Topwear</option>
                    <option value="Bottomwear">Bottomwear</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Accessories">Accessories</option>
                  </Field>
                  <ErrorMessage
                    name="type"
                    component="div"
                    className="text-red-500 text-sm"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block font-medium">Tags</label>
                <div className="border p-2 rounded-md">
                  <div className="flex flex-wrap gap-2">
                    {values.tags.map((tag, index) => (
                      <div
                        key={index}
                        className="flex items-center bg-gray-200 px-3 py-1 rounded-full"
                      >
                        <span className="mr-2">{tag}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setFieldValue(
                              "tags",
                              values.tags.filter((_, i) => i !== index)
                            )
                          }
                          className="text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <input
                      type="text"
                      placeholder="Add tag..."
                      onKeyDown={(e) => {
                        if (
                          (e.key === "Enter" || e.key === ",") &&
                          e.target.value.trim()
                        ) {
                          e.preventDefault();
                          const newTag = e.target.value.trim();
                          if (!values.tags.includes(newTag)) {
                            setFieldValue("tags", [...values.tags, newTag]);
                          }
                          e.target.value = "";
                        }
                      }}
                      className="border-none outline-none w-auto"
                    />
                  </div>
                </div>
                <ErrorMessage
                  name="tags"
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>

              {/* Sizes */}
              <div>
                <label className="block font-medium">Sizes</label>
                <div className="flex flex-wrap gap-4">
                  {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                    <label key={size} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        value={size}
                        checked={values.sizes.includes(size)}
                        onChange={() => {
                          if (values.sizes.includes(size)) {
                            setFieldValue(
                              "sizes",
                              values.sizes.filter((s) => s !== size)
                            );
                          } else {
                            setFieldValue("sizes", [...values.sizes, size]);
                          }
                        }}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
                <ErrorMessage
                  name="sizes"
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>

              {/* Images */}
              <div>
                <label className="block font-medium">Product Images</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) =>
                    handleProductImageChange(e, setFieldValue, values)
                  }
                  className="w-full border p-2"
                />
                <div className="flex flex-wrap gap-4 mt-2">
                  {productImages.map((img, index) => (
                    <div key={index} className="relative">
                      <img
                        src={img}
                        alt="Preview"
                        className="w-24 h-24 object-cover border"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveImage(index, setFieldValue, values)
                        }
                        className="absolute top-0 right-0 bg-red-500 text-white px-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <ErrorMessage
                  name="product_images"
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>

              {/* Information */}
              <div className="h-[200px]">
                <label className="block font-medium">Information</label>
                <Field name="information">
                  {({ field, form }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={(value) =>
                        form.setFieldValue("information", value)
                      }
                    />
                  )}
                </Field>
              </div>

              {/* Description */}
              <div className="h-[200px]">
                <label className="block font-medium">Description</label>
                <Field name="description">
                  {({ field, form }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={(value) =>
                        form.setFieldValue("description", value)
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="description"
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>

              {/* Submit */}
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-6 py-3 rounded hover:bg-green-600"
                >
                  Submit
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default AddProduct;
