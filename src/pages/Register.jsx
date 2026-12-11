
import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const registerRules = {
  fullName: rules.required("Full name"),
  email: rules.email,
  phone: rules.phone,
  password: rules.newPassword,
  confirmPassword: (value, values) =>
    !value
      ? "Please confirm your password."
      : value !== values.password
        ? "Passwords do not match. Please enter them again."
        : "",
};

function Register({ onRegister, onGoToLogin }) {
  const [details, setDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setDetails((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(details, registerRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    onRegister(details);
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <button
          type="button"
          className="auth-back-button"
          onClick={onGoToLogin}
        >
          ← Back to Login
        </button>

        <p className="auth-brand">VANA SATTVIK</p>

        <h1>Create Account</h1>

        <p className="auth-subtitle">
          Register to enjoy shopping with Vana Sattvik.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            value={details.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby="register-fullName-error"
          />
          <FieldError id="register-fullName-error" message={errors.fullName} />

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            name="email"
            value={details.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby="register-email-error"
          />
          <FieldError id="register-email-error" message={errors.email} />

          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            type="tel"
            name="phone"
            value={details.phone}
            onChange={handleChange}
            placeholder="Enter your 10-digit phone number"
            pattern="[0-9]{10}"
            maxLength="10"
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="register-phone-error"
          />
          <FieldError id="register-phone-error" message={errors.phone} />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            value={details.password}
            onChange={handleChange}
            placeholder="Create a password"
            minLength="8"
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby="register-password-error register-password-hint"
          />
          <p className="field-hint" id="register-password-hint">
            Must be at least 8 characters and include 1 uppercase letter, 1
            lowercase letter, 1 number and 1 special character.
          </p>
          <FieldError id="register-password-error" message={errors.password} />

          <label htmlFor="confirmPassword">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            value={details.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            required
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby="register-confirmPassword-error"
          />
          <FieldError id="register-confirmPassword-error" message={errors.confirmPassword} />

          <button type="submit" className="auth-submit-button">
            Create Account
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <button type="button" onClick={onGoToLogin}>
            Login
          </button>
        </p>
      </div>
    </section>
  );
}

export default Register;
