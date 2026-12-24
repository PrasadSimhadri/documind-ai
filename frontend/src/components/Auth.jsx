
import { useState } from "react";
import { supabase } from "../lib/supabase";

function Auth() {
    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            if (mode === "signup") {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                });

                if (error) throw error;

                if (data.session) {
                    setMessage("Account created successfully!");
                } else {
                    setMessage(
                        "Account created. Please check your email to confirm your account."
                    );
                }
            } else {
                const { error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password,
                    });

                if (error) throw error;
            }
        } catch (err) {
            setError(err.message || "Authentication failed.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-brand">
                    <span className="brand-icon">D</span>
                    <span>DocuMind</span>
                </div>

                <div className="auth-heading">
                    <p className="eyebrow">YOUR DOCUMENT WORKSPACE</p>

                    <h1>
                        {mode === "login"
                            ? "Welcome back."
                            : "A better way to read."}
                    </h1>

                    <p>
                        {mode === "login"
                            ? "Sign in to continue exploring your documents."
                            : "Create an account and make more of your documents."}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <label htmlFor="email">Email address</label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        required
                    />

                    <label htmlFor="password">Password</label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 6 characters"
                        minLength={6}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : mode === "login"
                                ? "Sign in"
                                : "Create account"}
                    </button>
                </form>

                {error && (
                    <div className="error-message">{error}</div>
                )}

                {message && (
                    <div className="success-message">{message}</div>
                )}

                <div className="auth-switch">
                    {mode === "login"
                        ? "New to DocuMind?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                            setMode(mode === "login" ? "signup" : "login");
                            setError("");
                            setMessage("");
                        }}
                    >
                        {mode === "login" ? "Create an account" : "Sign in"}
                    </button>
                </div>

                <p className="auth-note">
                    Your documents belong to you. Always.
                </p>
            </section>
        </main>
    );
}

export default Auth;
