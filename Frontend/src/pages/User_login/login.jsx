import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../../style/User_login/Login.css";

function Login() {

    // ⭐ Step 1: store input values
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    // ⭐ Step 2: Handle form submit
    const handleLogin = async (e) => {
        e.preventDefault(); // stop page refresh

        try {
            const response = await fetch("http://localhost:3000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                // ⭐ Step 3: Save token (important)
                localStorage.setItem("token", data.token);

                // ⭐ Step 4: Redirect to dashboard
                navigate("/dashboard");
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert("Login failed.");
        }
    };

    return (
        <>
            <form className="Login_Form" onSubmit={handleLogin}>
                <div className="Login_inner_Container">
                    <h1 className="Login_heading">Login</h1>
                    <p className="Login_desc">Welcome back!</p>

                    <hr />

                    {/* Username */}
                    <label htmlFor="username"><b>Username</b></label>
                    <input
                        type="text"
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    {/* Password */}
                    <label htmlFor="password"><b>Password</b></label>
                    <input
                        type="password"
                        placeholder="Enter your Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" className="loginbtn">Login</button>
                </div>

                <div className="Register_in">
                    <p>Don't have an Account? <Link to="/register">Register</Link></p>
                </div>
            </form>
        </>
    );
}

export default Login;