import React from "react";
import { Routes, Route } from "react-router-dom";
import Homes from "./pages/Homes";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Collection from "./pages/Collection";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Order from "./pages/Order";
import Navebar from "./components/Navebar";
import Footer from "./components/Footer";
import SearchBar from "./components/SearchBar";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import PlaceOrder from "./pages/PlaceOrder";
import OrderDetails from "./pages/OrderDetails";

const App = () => {
  return (
    <div className="px-4 sm:px[5vm] md:px-[7vm] lg:px-[9vm]">
      <ToastContainer />
      <Navebar />
      <SearchBar />
      <Routes>
        <Route path="/" element={<Homes />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Order />} />
        <Route path="/place-order" element={<PlaceOrder />} />
        <Route path="/order-details/:id" element={<OrderDetails />} />
      </Routes>
      <Footer />
    </div>
  );
};

export default App;
