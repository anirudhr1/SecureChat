import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        identifier: "",
        password: "",
    });

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            const response = await api.post("/auth/login", formData);

            console.log("Login Response:", response.data);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("userId", response.data.user.id);
            localStorage.setItem("userName", response.data.user.name);
            localStorage.setItem("username", response.data.user.username);

            console.log("Stored Token:", localStorage.getItem("token"));
            console.log("Stored User ID:", localStorage.getItem("userId"));

            alert("Login Successful!");

            navigate("/chat");
        } catch (error) {
            console.error(error.response?.data || error.message);

            alert(error.response?.data?.message || "Login Failed");
        }
    }

    return (
        <div>
            <h1>Login</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="identifier"
                    placeholder="Email or Username"
                    value={formData.identifier}
                    onChange={handleChange}
                    required
                />

                <br />
                <br />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <br />
                <br />

                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;