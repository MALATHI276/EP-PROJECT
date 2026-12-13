import { useState } from "react";
import { Link } from "react-router-dom";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const loginRules = {
  email: rules.email,
  password: (value) => (value ? "" : "Password is required."),
};

function Login({ onLogin, onGoToRegister, onBack, notice = "" }) {
  const [errors, setErrors] = useState({});

  const clearError = (event) => {
    const { name } = event.target;
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const credentials = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };
    const nextErrors = validate(credentials, loginRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    onLogin(credentials);
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <button
          type="button"
          className="auth-back-button"
          onClick={onBack}
        >
          ← Choose account type
        </button>

        <p className="auth-brand">VANA SATTVIK</p>
        <h1>Customer Login</h1>
        <p className="auth-subtitle">
          Welcome back! Please login to continue.
        </p>

        {notice && <p className="auth-notice">{notice}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="Enter your email"
            onChange={clearError}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="login-email-error"
          />
          <FieldError id="login-email-error" message={errors.email} />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            name="password"
            placeholder="Enter your password"
            onChange={clearError}
            aria-invalid={Boolean(errors.password)}
            aria-describedby="login-password-error"
          />
          <FieldError id="login-password-error" message={errors.password} />

          <button type="submit" className="auth-submit-button">
            Login
          </button>

          <p className="auth-switch">
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onGoToRegister}
          >
            Register Now
          </button>
        </p>
      </div>
    </section>
  );
}

export default Login;
