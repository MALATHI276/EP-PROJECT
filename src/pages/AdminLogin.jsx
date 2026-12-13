import { useState } from "react";
import { Link } from "react-router-dom";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const loginRules = {
  email: rules.email,
  password: (value) => (value ? "" : "Password is required."),
};

function AdminLogin({ onLogin, onBack, onGoToRegister }) {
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
        <button type="button" className="auth-back-button" onClick={onBack}>
          ← Back
        </button>

        <p className="auth-eyebrow">VANA SATTVIK ADMINISTRATION</p>
        <h1>Administrator Login</h1>
        <p>Sign in to manage your store.</p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="admin-login-email">Email Address</label>
          <input
            id="admin-login-email"
            type="email"
            name="email"
            placeholder="Enter administrator email"
            onChange={clearError}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="admin-login-email-error"
          />
          <FieldError id="admin-login-email-error" message={errors.email} />

          <label htmlFor="admin-login-password">Password</label>
          <input
            id="admin-login-password"
            type="password"
            name="password"
            placeholder="Enter password"
            onChange={clearError}
            aria-invalid={Boolean(errors.password)}
            aria-describedby="admin-login-password-error"
          />
          <FieldError
            id="admin-login-password-error"
            message={errors.password}
          />

          <button type="submit" className="auth-submit-button">
            Login
          </button>

          <p className="auth-switch">
            <Link to="/admin/forgot-password">Forgot password?</Link>
          </p>
        </form>

        <p className="auth-switch">
          Don't have an administrator account?{" "}
          <button type="button" onClick={onGoToRegister}>
            Register
          </button>
        </p>
      </div>
    </section>
  );
}

export default AdminLogin;
