
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword
} from "firebase/auth";

import { auth } from "../firebase";
import { useState } from "react";
import './LoginPage.css';

function Auth() {
    const [isLogin, setIsLogin] = useState(true);

    async function handleAuth(event) {
        event.preventDefault();

        const email = event.target.email.value;
        const password = event.target.password.value;

        try {
            if (isLogin) {
                // Log in existing user
                await signInWithEmailAndPassword(auth, email, password);

            } else {
                // Check confirm password
                const confirmPassword = event.target.confirmPassword.value;

                if (password !== confirmPassword) {
                    alert("Passwords do not match!");
                    return;
                }

                // Create new account
                await createUserWithEmailAndPassword(auth, email, password);
            }

            // App.jsx will automatically detect the login or signup

        } catch (error) {
            console.log("Authentication error:", error);

            if (error.code === "auth/invalid-credential") {
                alert("Incorrect email or password. Please try again!");
            } else if (error.code === "auth/email-already-in-use") {
                alert("An account with this email already exists!");
            } else if (error.code === "auth/weak-password") {
                alert("Password must be at least 6 characters!");
            } else {
                alert("Something went wrong. Please try again!");
            }
        }
    }

    return (
        <div className="auth-container">
            <h1>{isLogin ? "Log In" : "Sign Up"}</h1>

            <form onSubmit={handleAuth}>
                <label>Email</label>
                <input type="email" name="email" required />

                <label>Password</label>
                <input type="password" name="password" required />

                {!isLogin && (
                    <>
                        <label>Confirm Password</label>
                        <input type="password" name="confirmPassword" required />
                    </>
                )}

                <button type="submit">
                    {isLogin ? "Log In" : "Sign Up"}
                </button>
            </form>

            <p>
                {isLogin
                    ? "Don't have an account yet?"
                    : "Already have an account?"}

                <a
                    href="#"
                    onClick={(event) => {
                        event.preventDefault();
                        setIsLogin(!isLogin);
                    }}
                >
                    {isLogin ? " Sign Up" : " Log In"}
                </a>
            </p>
        </div>
    );
}

export default Auth;
