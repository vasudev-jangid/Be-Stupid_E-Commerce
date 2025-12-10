import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { AuthContext } from "../context/AuthContext";

const login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);

  const handleChange = (e) => {
    setError("");
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    console.log("Form Data: ", formData);
    if (
      !formData.first_name ||
      !formData.last_name ||
      !formData.email ||
      !formData.phone ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill all the fields");
      return;
    }
    if (formData.phone.length !== 10) {
      console.log(formData.phone.length);
      setError("Please enter a valid phone number");
      return;
    }
    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(
        formData.password
      )
    ) {
      setError("Please enter a strong password");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/user/register`,
        formData
      );
      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        login(response.data.user);
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
    console.log("Form Submitted");
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800"
    >
      <div className="inline-flex gap-2 items-center mb-2 mt-10">
        <p className="prata-regular text-3xl">Sign Up</p>
        <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
      </div>

      <input
        type="text"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="First Name"
        name="first_name"
        value={formData.first_name}
        onChange={handleChange}
      />
      <input
        type="text"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Last Name"
        name="last_name"
        value={formData.last_name}
        onChange={handleChange}
      />

      <input
        type="email"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Email"
        name="email"
        value={formData.email}
        onChange={handleChange}
      />

      <input
        type="number"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Phone Number"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
      />

      <input
        type="Password"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Password"
        name="password"
        value={formData.password}
        onChange={handleChange}
      />

      <input
        type="Password"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Confirm Password"
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
      />

      <div className="w-full flex justify-end text-sm mt-[-8px]">
        <Link to="/login" className="cursor-pointer">
          Login Here
        </Link>
      </div>
      <div>{error && <p className="text-red-500">{error}</p>}</div>
      <button
        type="submit"
        className="cursor-pointer bg-black text-white font-light px-8 py-2 t-4"
      >
        Sign Up
      </button>
    </form>
  );
};

export default login;
