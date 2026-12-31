import { useState } from "react";
import { api } from "../utils/api";

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { token, user } = await api(
        signup ? "signup" : "login",
        "POST",
        Object.fromEntries(new FormData(e.target)),
      );
      localStorage.setItem("token", token);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className="auth">
      <form className="panel stack" onSubmit={submit}>
        <h1>Habit Tracker</h1>
        <p className="muted">
          {signup ? "Create your account" : "Welcome back. Log in to continue."}
        </p>
        {signup && (
          <>
            <input name="name" placeholder="Full name" required />
            <input name="email" type="email" placeholder="Email" required />
          </>
        )}
        <input
          name="username"
          placeholder="Username"
          autoComplete="username"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          minLength="8"
          autoComplete={signup ? "new-password" : "current-password"}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button className="primary">{signup ? "Sign up" : "Log in"}</button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setSignup(!signup);
            setError("");
          }}
        >
          {signup ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </div>
  );
}
