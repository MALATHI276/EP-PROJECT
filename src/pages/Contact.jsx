import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const emptyForm = { name: "", email: "", phone: "", message: "" };

const contactRules = {
  name: rules.required("Name"),
  email: rules.email,
  phone: rules.phone,
  message: rules.minLength("Message", 10),
};

function Contact({ onSend }) {
  const [details, setDetails] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSending, setIsSending] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDetails((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = validate(details, contactRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(form, nextErrors);
      return;
    }

    setIsSending(true);

    try {
      const message = await onSend(details);
      setDetails(emptyForm);
      setStatus({ type: "success", message });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <section className="site-page-heading">
        <p>GET IN TOUCH</p>
        <h1>Contact Us</h1>
        <span>Have a question about Vana Sattvik? We'd love to hear from you.</span>
      </section>

      <section className="contact-page">
        <div className="contact-page-info">
          <h2>Let's stay connected.</h2>
          <div className="contact-details">
            <div className="contact-item">
              <strong>Email</strong>
              <a href="mailto:hello@vanasattvik.com">hello@vanasattvik.com</a>
            </div>
            <div className="contact-item">
              <strong>Phone</strong>
              <span>+91 XXXXX XXXXX</span>
            </div>
          </div>
          <img
            className="contact-page-logo"
            src="/images/logo.jpg"
            alt="Vana Sattvik"
          />
        </div>

        <form className="account-card contact-form" onSubmit={handleSubmit} noValidate>
          <h2>Send us a message</h2>

          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            value={details.name}
            onChange={handleChange}
            placeholder="Enter your name"
            maxLength="100"
            aria-invalid={Boolean(errors.name)}
            aria-describedby="contact-name-error"
          />
          <FieldError id="contact-name-error" message={errors.name} />

          <label htmlFor="contact-email">Email Address</label>
          <input
            id="contact-email"
            type="email"
            name="email"
            value={details.email}
            onChange={handleChange}
            placeholder="Enter your email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby="contact-email-error"
          />
          <FieldError id="contact-email-error" message={errors.email} />

          <label htmlFor="contact-phone">Phone Number</label>
          <input
            id="contact-phone"
            type="tel"
            name="phone"
            value={details.phone}
            onChange={handleChange}
            placeholder="Enter your 10-digit phone number"
            maxLength="10"
            inputMode="numeric"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="contact-phone-error"
          />
          <FieldError id="contact-phone-error" message={errors.phone} />

          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            value={details.message}
            onChange={handleChange}
            placeholder="How can we help you?"
            maxLength="2000"
            aria-invalid={Boolean(errors.message)}
            aria-describedby="contact-message-error"
          />
          <FieldError id="contact-message-error" message={errors.message} />

          {status.message && (
            <p
              className={status.type === "success" ? "account-success" : "auth-error"}
              role="status"
            >
              {status.message}
            </p>
          )}

          <button
            type="submit"
            className="account-primary-button"
            disabled={isSending}
          >
            {isSending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </section>
    </>
  );
}

export default Contact;
