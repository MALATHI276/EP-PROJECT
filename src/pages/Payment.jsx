
import { useState } from "react";
import "./FlowPages.css";

function Payment({ cartTotal, onSubmitProof, onBack }) {
  const [paymentProof, setPaymentProof] = useState(null);
  const [utr, setUtr] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setPaymentProof(null);

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG, WEBP or PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setPaymentProof(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!utr.trim()) {
      setError("Please enter your UTR or payment reference number.");
      return;
    }

    if (!paymentProof) {
      setError("Please upload your payment screenshot or PDF.");
      return;
    }

    setIsSubmitting(true);

    const reader = new FileReader();

    reader.onload = async () => {
      try {
        await onSubmitProof({
          utr: utr.trim(),
          file: {
            name: paymentProof.name,
            type: paymentProof.type,
            size: paymentProof.size,
          },
          dataUrl: reader.result,
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    reader.onerror = () => {
      setError("Unable to read the selected file. Please try again.");
      setIsSubmitting(false);
    };

    reader.readAsDataURL(paymentProof);
  };

  return (
    <section className="billing-page payment-page">
      <div className="billing-heading">
        <p>VANA SATTVIK</p>
        <h1>Complete Your Payment</h1>
        <span>Submit your payment details for verification.</span>
      </div>

      <form className="billing-form payment-form" onSubmit={handleSubmit}>
        <div className="payment-total">
          <span>Order amount</span>
          <strong>₹{Number(cartTotal || 0).toLocaleString("en-IN")}</strong>
        </div>

        <div className="payment-instructions">
          <h2>Bank / UPI payment details</h2>
          <p>
            Use the official Vana Sattvik payment details provided by the
            store administrator.
          </p>

          <div className="payment-detail-row">
            <span>UPI ID</span>
            <strong>YOUR-UPI-ID-HERE</strong>
          </div>

          <div className="payment-detail-row">
            <span>Account name</span>
            <strong>YOUR-ACCOUNT-NAME</strong>
          </div>

          <div className="payment-detail-row">
            <span>Account number</span>
            <strong>YOUR-ACCOUNT-NUMBER</strong>
          </div>

          <div className="payment-detail-row">
            <span>IFSC code</span>
            <strong>YOUR-IFSC-CODE</strong>
          </div>

          <p className="payment-note">
            These are placeholders. Replace them with your verified bank
            details before accepting real payments.
          </p>
        </div>

        <label className="flow-label">
          UTR / Payment reference number
          <input
            type="text"
            value={utr}
            onChange={(event) => setUtr(event.target.value)}
            placeholder="Enter the UTR or transaction reference"
            required
          />
        </label>

        <label className="flow-label">
          Upload payment proof
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            required
          />
        </label>

        {paymentProof && (
          <p className="payment-file-name">
            Selected file: <strong>{paymentProof.name}</strong>
          </p>
        )}

        {error && <p className="payment-error">{error}</p>}

        <div className="payment-actions">
          <button
            type="button"
            className="account-secondary-button"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Back
          </button>

          <button
            type="submit"
            className="checkout-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Payment Proof"}
          </button>
        </div>

        <p className="payment-disclaimer">
          Your order will remain pending until the administrator verifies
          your payment.
        </p>
      </form>
    </section>
  );
}

export default Payment;
