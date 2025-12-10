import React, { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "tailwindcss";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const { cartItems } = useContext(CartContext);
  const { setShowSearch, getCartItems } = useContext(ShopContext);
  const { user, logout } = useContext(AuthContext);

  return (
    <div>
      {/* Main Navbar (Hidden when sidebar is open) */}
      <div
        className={`flex items-center justify-between py-5 px-5 md:px-10 lg:px-20 font-medium w-full transition-all duration-300 ${
          visible ? "hidden" : "flex"
        }`}
      >
        {/* Logo */}
        <Link to="/">
          {" "}
          <img src={assets.logo} className="w-28 md:w-36" alt="Logo" />
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden sm:flex gap-6 md:gap-10 text-sm text-gray-700">
          {["HOME", "COLLECTION", "ABOUT", "CONTACT"].map((item, index) => (
            <NavLink
              key={index}
              to={item === "HOME" ? "/" : `/${item.toLowerCase()}`}
              className="flex flex-col items-center gap-1"
            >
              <p>{item}</p>
              <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
            </NavLink>
          ))}
        </ul>

        {/* Icons */}
        <div className="flex items-center gap-4 md:gap-6">
          <img
            onClick={() => setShowSearch(true)}
            src={assets.search}
            className="w-5 md:w-6 cursor-pointer"
            alt="Search"
          />

          {/* Profile Dropdown */}
          <div className="group relative">
            <div>
              {" "}
              <img
                className="w-5 cursor-pointer"
                src={assets.profile_icon}
                alt="Profile"
              />
            </div>
            <div className="group-hover:block hidden absolute right-0 pt-4">
              <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-500 rounded">
                {user ? (
                  <Link
                    to={"/profile"}
                    className="cursor-pointer hover:text-black"
                  >
                    My Profile
                  </Link>
                ) : (
                  <>
                    <Link
                      to={"/login"}
                      className="cursor-pointer hover:text-black"
                    >
                      Login
                    </Link>
                    <Link
                      to={"/signup"}
                      className="cursor-pointer hover:text-black"
                    >
                      Sign Up
                    </Link>
                  </>
                )}

                <Link
                  to={"/orders"}
                  className="cursor-pointer hover:text-black"
                >
                  Orders
                </Link>
                <button
                  onClick={logout}
                  className="cursor-pointer text-left hover:text-black"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Cart Icon */}
          <Link to="/cart" className="relative">
            <img
              src={assets.cart_icon}
              className="w-5 md:w-6 cursor-pointer"
              alt="Cart"
            />
            <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
              {cartItems.length}
            </p>
          </Link>

          {/* Mobile Menu Button */}
          <img
            onClick={() => setVisible(true)}
            src={assets.menu_icon}
            className="w-5 cursor-pointer sm:hidden"
            alt="Menu"
          />
        </div>
      </div>

      {/* Mobile Sidebar (Only Visible When Open) */}
      {visible && (
        <div className="fixed top-0 right-0 w-full h-screen bg-white flex flex-col items-start text-gray-600 z-50">
          <div
            onClick={() => setVisible(false)}
            className="flex items-center gap-4 p-4 cursor-pointer"
          >
            <img
              className="h-4 rotate-180"
              src={assets.dropdown_icon}
              alt="Back"
            />
            <p>Back</p>
          </div>

          {/* Sidebar Links */}
          {["HOME", "COLLECTION", "ABOUT", "CONTACT"].map((item, index) => (
            <NavLink
              key={index}
              to={`/${item.toLowerCase()}`}
              className="py-4 px-6 text-lg w-full hover:bg-gray-200 border-b"
              onClick={() => setVisible(false)}
            >
              {item}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
};

export default Navbar;
