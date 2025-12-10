import * as Yup from "yup";

export const addProduct = Yup.object().shape({
  name: Yup.string()
    .min(2, "Product name must be at least 2 characters")
    .required("Product name is required"),

  price: Yup.number()
    .typeError("Price must be a number")
    .min(1, "Price must be at least 1")
    .required("Price is required"),

  mrp: Yup.number()
    .typeError("MRP must be a number")
    .min(1, "MRP must be at least 1")
    .required("MRP is required"),

  category: Yup.string().required("Category is required"),

  type: Yup.string().required("Type is required"),

  tags: Yup.array()
    .of(Yup.string().min(1, "Tags must not be empty"))
    .min(1, "At least one tag is required"),

  sizes: Yup.array()
    .of(Yup.string().oneOf(["XS", "S", "M", "L", "XL", "XXL"]))
    .min(1, "At least one size must be selected"),

  product_images: Yup.array()
    .min(1, "At least one product image is required")
    .required("Product images are required"),

  description: Yup.string().required("Description is required"),
});
