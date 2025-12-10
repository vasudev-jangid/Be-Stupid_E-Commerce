import { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import LoadingSpinner from "../components/LoadingSpinner";
import RichTextEditor from "../components/RichTextEditor";
import { addProduct } from "../validation-schema/product-validations";

import { IoCloudUploadOutline } from "react-icons/io5";

const EditProduct = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [productImages, setProductImages] = useState([]);
  const [newProductImages, setNewProductImages] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);

  const { fetchProducts } = useContext(ShopContext);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_APP_API_URL}/api/product/single/${id}`
        );
        const data = response.data.product;
        setProduct(data);
        setProductImages(data.product_images);
        setTags(data.tags);
        setSelectedSizes(data.sizes);
      } catch (error) {
        toast.error("Failed to load product data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleProductImageChange = (e) => {
    const files = Array.from(e.target.files);
    const readers = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((images) => {
      setProductImages((prev) => [...prev, ...images]);
      setNewProductImages((prev) => [...prev, ...files]);
    });
  };

  const removeProductImage = (index) => {
    const updatedImages = [...productImages];
    updatedImages.splice(index, 1);
    setProductImages(updatedImages);
  };

  const handleTagKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === ",") && e.target.value.trim()) {
      e.preventDefault();
      const newTag = e.target.value.trim();
      if (!tags.includes(newTag)) setTags((prev) => [...prev, newTag]);
      e.target.value = "";
    }
  };

  const removeTag = (index) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleSizeChange = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();

    productImages.forEach((img) =>
      formData.append("existingProductImages", img)
    );
    newProductImages.forEach((file) => formData.append("product_images", file));

    formData.append("name", values.name);
    formData.append("alias", values.alias);
    formData.append("description", values.description);
    formData.append("information", values.information);
    formData.append("price", values.price);
    formData.append("mrp", values.mrp);
    formData.append("rating", values.rating);
    formData.append("category", values.category);
    formData.append("type", values.type);

    tags.forEach((tag) => formData.append("tags[]", tag));
    selectedSizes.forEach((size) => formData.append("sizes[]", size));

    try {
      setIsLoading(true);
      const response = await axios.put(
        `${import.meta.env.VITE_APP_API_URL}/api/product/edit/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Product updated successfully!");
        fetchProducts();
        navigate("/products");
      } else {
        toast.error(response.data.message || "Error updating product.");
      }
    } catch (error) {
      toast.error("Failed to update product.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !product) return <LoadingSpinner />;

  return (
    <div className="p-8 bg-gray-100">
      <div className="mx-auto bg-white shadow-md p-8 rounded-lg">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6">
          Edit Product
        </h1>

        <Formik
          initialValues={{
            name: product.name,
            alias: product.alias,
            description: product.description,
            information: product.information,
            price: product.price,
            mrp: product.mrp,
            rating: product.rating || 0,
            product_images: [],
            category: product.category,
            type: product.type,
          }}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue }) => (
            <Form className="space-y-6" encType="multipart/form-data">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium">Product Name</label>
                  <Field
                    name="name"
                    className="w-full border border-gray-300 p-2"
                  />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="text-red-500 text-sm"
                  />
                </div>
                <div>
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
                <div>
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

              {/* Category and Type Select */}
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

              {/* Tags Input */}
              <div>
                <label className="block font-medium">Tags</label>
                <div className="border p-2 rounded-md">
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <div
                        key={index}
                        className="flex items-center bg-gray-200 px-3 py-1 rounded-full"
                      >
                        <span className="mr-2">{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          className="text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <input
                      type="text"
                      placeholder="Add tag..."
                      onKeyDown={handleTagKeyDown}
                      className="border-none outline-none w-auto"
                    />
                  </div>
                </div>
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
                        checked={selectedSizes.includes(size)}
                        onChange={() => handleSizeChange(size)}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Product Images */}
              <label className="block text-gray-600 font-medium">
                Product Images
              </label>
              <div className="flex flex-wrap gap-4 mt-2">
                <label
                  htmlFor="productImages"
                  className="w-24 h-24 border flex items-center justify-center cursor-pointer"
                >
                  <input
                    type="file"
                    id="productImages"
                    onChange={handleProductImageChange}
                    accept="image/*"
                    multiple
                    hidden
                  />
                  <IoCloudUploadOutline className="w-8 h-8 text-black-600" />
                </label>
                {productImages.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt="Product Preview"
                      className="w-24 h-24 object-cover border"
                    />
                    <button
                      type="button"
                      onClick={() => removeProductImage(index)}
                      className="absolute top-1 right-1 bg-red-400 text-white text-xs px-2 py-1 rounded-full"
                    >
                      X
                    </button>
                  </div>
                ))}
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

              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-6 py-3 rounded"
                >
                  Update Product
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default EditProduct;
