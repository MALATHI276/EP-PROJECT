import { useState } from "react";
import { api } from "../api";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const PASSWORD_HINT =
  "Must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character.";

function ForgotPassword({ role = "customer", onBack }) {
  const isAdmin = role === "admin";
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const clearError = (name) =>
    setErrors((previous) => ({ ...previous, [name]: "" }));

  const handleRequestCode = async (event) => {
    event.preventDefault();
    const value = email.trim();

    const nextErrors = validate({ email: value }, { email: rules.email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.forgotPassword({ email: value, role });
      setEmail(value);
      setNotice(
        result.devOtp
          ? `${result.message} (Development mode — your code is ${result.devOtp}.)`
          : result.message
      );
      setStep("reset");
    } catch (error) {
      setErrors({ email: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const details = {
      email,
      role,
      otp: String(formData.get("otp") || "").trim(),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };

    const nextErrors = validate(details, {
      otp: (value) =>
        value ? "" : "Please enter the reset code sent to your email.",
      password: rules.newPassword,
      confirmPassword: (value, values) =>
        !value
          ? "Please confirm your password."
          : value !== values.password
            ? "Passwords do not match. Please enter them again."
            : "",
    });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.resetPassword(details);
      setNotice(result.message);
      setStep("done");
    } catch (error) {
      setErrors({ otp: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <button type="button" className="auth-back-button" onClick={onBack}>
          ← Back to Login
        </button>

        <p className="auth-brand">
          {isAdmin ? "VANA SATTVIK ADMINISTRATION" : "VANA SATTVIK"}
        </p>
        <h1>Reset Password</h1>
        <p className="auth-subtitle">
          {step === "email" &&
            "Enter your email address and we will send you a reset code."}
          {step === "reset" &&
            "Enter the reset code sent to your email and choose a new password."}
          {step === "done" && "Your password has been updated."}
        </p>

        {notice && step !== "email" && (
          <p className="auth-notice">{notice}</p>
        )}

        {step === "email" && (
          <form onSubmit={handleRequestCode} noValidate>
            <label htmlFor="reset-email">Email Address</label>
            <input
              id="reset-email"
              type="email"
              name="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              placeholder="Enter your email"
              required
              aria-invalid={Boolean(errors.email)}
              aria-describedby="reset-email-error"
            />
            <FieldError id="reset-email-error" message={errors.email} />

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} noValidate>
            <label htmlFor="reset-otp">Reset Code</label>
            <input
              id="reset-otp"
              type="text"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter the 6-digit code"
              maxLength="6"
              required
              aria-invalid={Boolean(errors.otp)}
              aria-describedby="reset-otp-error"
            />
            <FieldError id="reset-otp-error" message={errors.otp} />

            <label htmlFor="reset-password">New Password</label>
            <input
              id="reset-password"
              type="password"
              name="password"
              placeholder="Create a new password"
              minLength="8"
              required
              aria-invalid={Boolean(errors.password)}
              aria-describedby="reset-password-error reset-password-hint"
            />
            <p className="field-hint" id="reset-password-hint">
              {PASSWORD_HINT}
            </p>
            <FieldError
              id="reset-password-error"
              message={errors.password}
            />

            <label htmlFor="reset-confirm">Confirm New Password</label>
            <input
              id="reset-confirm"
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your new password"
              required
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby="reset-confirmPassword-error"
            />
            <FieldError
              id="reset-confirmPassword-error"
              message={errors.confirmPassword}
            />

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <button
            type="button"
            className="auth-submit-button"
            onClick={onBack}
          >
            Back to Login
          </button>
        )}
      </div>
    </section>
  );
}

export default ForgotPassword;
