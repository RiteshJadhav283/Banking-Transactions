import React, { useState } from "react";
import "../../style/User_login/Register.css";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:3000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                alert("Registration Successful!");
                navigate("/login"); // redirect to login page
            } else {
                alert(data.message || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        }
    };

    return (
        <>
            <form className="Register_Form" onSubmit={handleRegister}>
                <div className="Register_inner_Container">
                    <h1 className="Register_heading">Register</h1>
                    <p className="Create_accoutn">Create an account.</p>

                    <hr />

                    <label htmlFor="username" className="userName"><b>Username</b></label>
                    <input 
                        type="text" 
                        placeholder="Enter your username" 
                        name="username" 
                        id="username" 
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label htmlFor="password" className="password"><b>Password</b></label>
                    <input 
                        type="password" 
                        placeholder="Enter your Password" 
                        name="password" 
                        id="password" 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button type="submit" className="registerbtn">Register</button>
                </div>

                <div className="Login_in">
                    <p>Already have an Account? <Link to="/login">Login</Link></p>
                </div>
            </form>
        </>
    );
}

export default Register;