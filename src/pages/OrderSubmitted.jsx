
function OrderSubmitted({ onViewOrders, onGoHome }) {
  return (
    <section className="billing-page">
      <div className="billing-form order-submitted">
        <div className="success-icon">
          ✓
        </div>

        <p className="billing-label">VANA SATTVIK</p>

        <h1>Payment Proof Submitted!</h1>

        <p>
          Thank you for your order. We have received your
          payment proof.
        </p>

        <div className="order-status-pending">
          <h3>Payment Verification Pending</h3>

          <p>
            Our administrator will review your payment
            proof. Your order will be confirmed after
            successful verification.
          </p>
        </div>

        <p>
          You will be able to track your order once
          the payment has been verified.
        </p>

        <button
          className="checkout-button"
          onClick={onViewOrders}
        >
          View My Orders
        </button>

        <button
          className="remove-cart-item"
          onClick={onGoHome}
        >
          Back to Home
        </button>
      </div>
    </section>
  );
}

export default OrderSubmitted;
