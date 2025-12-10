import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login } = useContext(AuthContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const onSubmitHandler = async (event) => {
    event.preventDefault();
    console.log("Form Data: ", formData);
    if (!formData.email || !formData.password) {
      setError("Please fill all the fields");
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_APP_API_URL}/api/user/login`,
        formData
      );

      const { success, token, user } = response.data;
      if (success) {
        localStorage.setItem("token", token);
        login(user);
        navigate("/");
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      console.error("Error logging in:", error);
      setError("Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800"
    >
      <div className="inline-flex gap-2 items-center mb-2 mt-10">
        <p className="prata-regular text-3xl">Login</p>
        <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
      </div>
      <input
        type="email"
        className="w-full px-3 py-2 border border-gray-800 "
        placeholder="Email"
        name="email"
        value={formData.email}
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
      <div className="w-full flex justify-between text-sm mt-[-8px]">
        <p className="cursor-pointer">Forgot your Password?</p>
        <Link to={"/signup"} className="cursor-pointer">
          Create account
        </Link>
      </div>
      <div>{error && <p className="text-red-500">{error}</p>}</div>
      <button
        type="submit"
        className="cursor-pointer bg-black text-white font-light px-8 py-2 t-4"
      >
        Login
      </button>
    </form>
  );
};

export default login;
