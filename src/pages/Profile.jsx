
import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const profileRules = {
  fullName: rules.required("Full name"),
  email: rules.email,
  phone: rules.phone,
};

function Profile({ customer, onSave }) {
  const [details, setDetails] = useState({
    fullName: customer.fullName || "",
    email: customer.email || "",
    phone: customer.phone || "",
  });

  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setDetails((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate(details, profileRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    const saved = await onSave(details);

    if (saved) {
      setMessage("Your profile has been updated.");
    }
  };

  return (
    <section className="account-page">
      <div className="account-heading">
        <p>VANA SATTVIK</p>
        <h1>My Profile</h1>
        <span>View and update your personal information.</span>
      </div>

      <form className="account-card" onSubmit={handleSubmit} noValidate>
        <label>Full Name</label>
        <input
          name="fullName"
          value={details.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby="profile-fullName-error"
        />
        <FieldError id="profile-fullName-error" message={errors.fullName} />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={details.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
          aria-invalid={Boolean(errors.email)}
          aria-describedby="profile-email-error"
        />
        <FieldError id="profile-email-error" message={errors.email} />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={details.phone}
          onChange={handleChange}
          pattern="[0-9]{10}"
          placeholder="10-digit phone number"
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby="profile-phone-error"
        />
        <FieldError id="profile-phone-error" message={errors.phone} />

        {message && (
          <p className="account-success">{message}</p>
        )}

        <button type="submit" className="account-primary-button">
          Save Changes
        </button>
      </form>
    </section>
  );
}

export default Profile;
