import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import ShopContextProvider from "./context/ShopContext.jsx";
import { CartContextProvider } from "./context/CartContext.jsx";
import { AuthContextProvider } from "./context/AuthContext.jsx";
import "./assets/css/vendor/quill.snow.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ShopContextProvider>
      <CartContextProvider>
        <AuthContextProvider>
          <App />
        </AuthContextProvider>
      </CartContextProvider>
    </ShopContextProvider>
  </BrowserRouter>
);
