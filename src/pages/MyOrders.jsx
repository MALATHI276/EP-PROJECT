import { useNavigate } from "react-router-dom";

function MyOrders({ customerOrders = [] }) {
  const navigate = useNavigate();

  return (
    <section className="billing-page">
      <div className="billing-heading">
        <p>VANA SATVIK</p>
        <h1>My Orders</h1>
        <span>View your order and payment status.</span>
      </div>

      {customerOrders.length === 0 ? (
        <div className="billing-form">
          <p>You haven't placed any orders yet.</p>
          <button
            className="checkout-button"
            onClick={() => navigate("/products")}
          >
            Explore Products
          </button>
        </div>
      ) : (
        customerOrders.map((order) => (
          <div className="billing-form order-history-card" key={order.id}>
            <h2>Order #{order.id}</h2>
            <p>
              <strong>Order Total:</strong> ₹{order.total}
            </p>
            <p>
              <strong>Payment:</strong> {order.paymentStatus}
            </p>
            <p>
              <strong>Delivery Status:</strong> {order.status}
            </p>
            <p>
              <strong>Placed:</strong> {order.createdAt}
            </p>
            {order.utrNumber && (
              <p>
                <strong>UTR / Reference:</strong> {order.utrNumber}
              </p>
            )}
            {order.paymentRejectionReason && (
              <p>
                <strong>Reason:</strong>{" "}
                {order.paymentRejectionReason}
              </p>
            )}
            {order.items.map((item, index) => (
              <p key={`${item.id}-${index}`}>
                {item.name} × {item.quantity}
              </p>
            ))}
            {order.billingDetails && (
              <p>
                <strong>Delivery Address:</strong>{" "}
                {order.billingDetails.address},{" "}
                {order.billingDetails.city},{" "}
                {order.billingDetails.state} -{" "}
                {order.billingDetails.pincode}
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
}

export default MyOrders;
