
import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const adminRegisterRules = {
  fullName: rules.required("Full name"),
  email: rules.email,
  phone: rules.phone,
  password: rules.newPassword,
  confirmPassword: (value, values) =>
    !value
      ? "Please confirm your password."
      : value !== values.password
        ? "Passwords do not match."
        : "",
  adminCode: rules.required("Admin invitation code"),
};

function AdminRegister({ onRegister, onGoToLogin, onBack }) {
  const [details, setDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    adminCode: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    setDetails({
      ...details,
      [event.target.name]: event.target.value,
    });
    setErrors((previous) => ({ ...previous, [event.target.name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(details, adminRegisterRules);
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
          onClick={onBack}
        >
          ← Back
        </button>

        <p className="auth-eyebrow">
          VANA SATTVIK ADMINISTRATION
        </p>

        <h1>Admin Registration</h1>

        <p>Create your administrator account.</p>

        <form onSubmit={handleSubmit} noValidate>

          <label>Full Name</label>
          <input
            name="fullName"
            type="text"
            value={details.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby="admin-register-fullName-error"
          />
          <FieldError id="admin-register-fullName-error" message={errors.fullName} />

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            value={details.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby="admin-register-email-error"
          />
          <FieldError id="admin-register-email-error" message={errors.email} />

          <label>Phone Number</label>
          <input
            name="phone"
            type="tel"
            value={details.phone}
            onChange={handleChange}
            placeholder="Enter 10-digit phone number"
            pattern="[0-9]{10}"
            maxLength="10"
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="admin-register-phone-error"
          />
          <FieldError id="admin-register-phone-error" message={errors.phone} />

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={details.password}
            onChange={handleChange}
            placeholder="Create a password"
            minLength="8"
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby="admin-register-password-error admin-register-password-hint"
          />
          <p className="field-hint" id="admin-register-password-hint">
            Must be at least 8 characters and include 1 uppercase letter, 1
            lowercase letter, 1 number and 1 special character.
          </p>
          <FieldError id="admin-register-password-error" message={errors.password} />

          <label>Confirm Password</label>
          <input
            name="confirmPassword"
            type="password"
            value={details.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            required
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby="admin-register-confirmPassword-error"
          />
          <FieldError id="admin-register-confirmPassword-error" message={errors.confirmPassword} />

          <label>Admin Invitation Code</label>
          <input
            name="adminCode"
            type="password"
            value={details.adminCode}
            onChange={handleChange}
            placeholder="Enter admin invitation code"
            required
            aria-invalid={Boolean(errors.adminCode)}
            aria-describedby="admin-register-adminCode-error"
          />
          <FieldError id="admin-register-adminCode-error" message={errors.adminCode} />

          <button
            type="submit"
            className="auth-submit-button"
          >
            Register as Administrator
          </button>

        </form>

        <p className="auth-switch">
          Already have an administrator account?{" "}
          <button
            type="button"
            onClick={onGoToLogin}
          >
            Login
          </button>
        </p>

      </div>
    </section>
  );
}

export default AdminRegister;
