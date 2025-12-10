import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div className="max-w-[1310px] mx-auto">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        <div>
          <img src={assets.logo} className="mb-5 w-32" alt="" />
          <p className="w-full md:w-2/3 text-gray-600">
            Be-Stupid isn’t just a brand—it’s a movement. Dare to be different,
            break the rules of ordinary fashion, and make every outfit a
            statement of fearless self-expression!
          </p>
        </div>

        <div>
          <p className="text-xl font-medium mb-5">COMPANY</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li>Home</li>
            <li>About us</li>
            <li>Delivery</li>
            <li>Privacy policy</li>
          </ul>
        </div>

        <div>
          <p className="text-xl font-medium mb-5">GET IN TOUCH</p>

          <ul className="flex flex-col gap-1 text-gray-600">
            <li>+91 9725657036</li>
            <li>vasudevj89@gmail.com</li>
          </ul>
        </div>
      </div>

      <div>
        <hr className="text-gray-200" />
        <p className="py-5 text-sm text-center">
          Copyright 2025@ Be-Stupid.com - All Right Reserved
        </p>
      </div>
    </div>
  );
};

export default Footer;
