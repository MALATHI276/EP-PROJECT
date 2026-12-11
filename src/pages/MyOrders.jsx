import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DELIVERY_STEPS = [
  "Order Placed",
  "Processing",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

function paymentBadgeClass(value) {
  if (value === "Verified") return "status-badge status-success";
  if (value === "Rejected") return "status-badge status-danger";
  return "status-badge status-warning";
}

function deliveryBadgeClass(value) {
  if (value === "Delivered") return "status-badge status-success";
  if (value === "Payment Rejected") return "status-badge status-danger";
  return "status-badge status-info";
}

function StatusBadge({ kind, value }) {
  const className =
    kind === "payment" ? paymentBadgeClass(value) : deliveryBadgeClass(value);
  return <span className={className}>{value}</span>;
}

function itemCountLabel(order) {
  const count = (order.items || []).reduce(
    (total, item) => total + item.quantity,
    0
  );
  return `${count} item${count === 1 ? "" : "s"}`;
}

function OrderStatusSection({ order }) {
  const currentStep = DELIVERY_STEPS.indexOf(order.status);
  const paymentVerified = order.paymentStatus === "Verified";
  const paymentRejected = order.paymentStatus === "Rejected";

  return (
    <section className="order-section order-status-section">
      <h2>Order Status</h2>

      <div className="order-status-payment">
        <span className="order-status-label">Payment</span>
        <StatusBadge kind="payment" value={order.paymentStatus} />
        {paymentVerified && order.verifiedAt && (
          <span className="order-status-note">
            Verified on {order.verifiedAt}
          </span>
        )}
        {paymentRejected && order.paymentRejectionReason && (
          <span className="order-status-note order-status-note-danger">
            {order.paymentRejectionReason}
          </span>
        )}
      </div>

      {paymentVerified || currentStep >= 0 ? (
        <ol className="delivery-stepper">
          {DELIVERY_STEPS.map((step, index) => {
            const state =
              currentStep === -1 || index > currentStep
                ? "upcoming"
                : index < currentStep
                  ? "completed"
                  : "current";

            return (
              <li
                key={step}
                className={`delivery-step delivery-step-${state}`}
              >
                <span className="delivery-step-dot" aria-hidden="true">
                  {state === "completed" ? "✓" : index + 1}
                </span>
                <span className="delivery-step-label">{step}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="order-muted">
          {paymentRejected
            ? "Delivery has not started because the payment was rejected."
            : "Delivery updates will appear here once your payment is verified."}
        </p>
      )}
    </section>
  );
}

function OrderItemsSection({ order }) {
  return (
    <section className="order-section">
      <h2>Items</h2>
      <div className="order-items">
        {(order.items || []).map((item, index) => (
          <div className="order-item-row" key={`${item.id}-${index}`}>
            {item.image && (
              <img
                className="order-item-thumb"
                src={item.image}
                alt={item.name}
              />
            )}
            <div className="order-item-info">
              <strong>{item.name}</strong>
              {item.weight && <span>{item.weight}</span>}
              <span>
                ₹{item.price} × {item.quantity}
              </span>
            </div>
            <strong className="order-item-total">
              ₹{item.price * item.quantity}
            </strong>
          </div>
        ))}
      </div>

      <div className="order-price-summary">
        <div className="order-detail-row">
          <span>Items ({itemCountLabel(order)})</span>
          <strong>₹{order.total}</strong>
        </div>
        <div className="order-detail-row order-grand-total">
          <span>Order total</span>
          <strong>₹{order.total}</strong>
        </div>
      </div>
    </section>
  );
}

function OrderDeliverySection({ order }) {
  const billing = order.billingDetails || {};

  return (
    <section className="order-section">
      <h2>Delivery</h2>
      <div className="order-detail-row">
        <span>Status</span>
        <StatusBadge kind="delivery" value={order.status} />
      </div>
      {billing.address ? (
        <address className="delivery-address-block">
          <strong>{billing.fullName}</strong>
          <span>{billing.address}</span>
          <span>
            {billing.city}, {billing.state} - {billing.pincode}
          </span>
          <span>{billing.phone}</span>
        </address>
      ) : (
        <p className="order-muted">No delivery address recorded.</p>
      )}
    </section>
  );
}

function OrderPaymentSection({ order }) {
  return (
    <section className="order-section">
      <h2>Payment</h2>
      <div className="order-detail-row">
        <span>Status</span>
        <StatusBadge kind="payment" value={order.paymentStatus} />
      </div>
      {order.utrNumber && (
        <div className="order-detail-row">
          <span>UTR / Reference</span>
          <strong className="order-utr">{order.utrNumber}</strong>
        </div>
      )}
      {order.paymentProof?.name && (
        <div className="order-detail-row">
          <span>Proof file</span>
          <strong className="order-proof-name">{order.paymentProof.name}</strong>
        </div>
      )}
      {order.paymentRejectionReason && (
        <div className="order-detail-row">
          <span>Rejection reason</span>
          <strong>{order.paymentRejectionReason}</strong>
        </div>
      )}
    </section>
  );
}

function OrderDetail({ order, onBack }) {
  return (
    <section className="account-page orders-page order-detail-page">
      <div className="order-detail-header">
        <button
          type="button"
          className="order-detail-back"
          onClick={onBack}
        >
          ← Back to My Orders
        </button>
        <div className="order-detail-heading">
          <div>
            <span className="order-card-label">ORDER</span>
            <h1>#{order.id}</h1>
          </div>
          <div className="order-detail-meta">
            <span>Placed on {order.createdAt}</span>
            <strong className="order-detail-total">₹{order.total}</strong>
          </div>
        </div>
      </div>

      <div className="order-detail-body">
        <OrderStatusSection order={order} />
        <OrderItemsSection order={order} />
        <div className="order-detail-columns">
          <OrderDeliverySection order={order} />
          <OrderPaymentSection order={order} />
        </div>
      </div>
    </section>
  );
}

function OrderListCard({ order, onView }) {
  const firstItem = (order.items || [])[0];

  return (
    <article className="order-card">
      <div className="order-card-top">
        <div className="order-card-id">
          {firstItem?.image && (
            <img
              className="order-card-thumb"
              src={firstItem.image}
              alt={firstItem.name}
            />
          )}
          <div>
            <span className="order-card-label">ORDER</span>
            <h2>#{order.id}</h2>
            <span className="order-card-date">{order.createdAt}</span>
          </div>
        </div>
        <strong className="order-card-total">₹{order.total}</strong>
      </div>

      <div className="order-card-badges">
        <StatusBadge kind="delivery" value={order.status} />
        <StatusBadge kind="payment" value={order.paymentStatus} />
      </div>

      <p className="order-card-items">
        {firstItem ? `${firstItem.name} × ${firstItem.quantity}` : "No items"}
        {(order.items || []).length > 1 && (
          <span className="order-card-count">
            {" "}
            + {(order.items || []).length - 1} more · {itemCountLabel(order)}
          </span>
        )}
        {(order.items || []).length <= 1 && (
          <span className="order-card-count"> · {itemCountLabel(order)}</span>
        )}
      </p>

      <button
        type="button"
        className="order-view-button"
        onClick={onView}
      >
        View order →
      </button>
    </article>
  );
}

function MyOrders({ customerOrders = [] }) {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);

  const orders = [...customerOrders].sort((a, b) => b.id - a.id);
  const selected = orders.find((order) => order.id === selectedId);

  if (selected) {
    return <OrderDetail order={selected} onBack={() => setSelectedId(null)} />;
  }

  return (
    <section className="account-page orders-page">
      <div className="account-heading">
        <p>VANA SATTVIK</p>
        <h1>My Orders</h1>
        <span>View your order and payment status.</span>
      </div>

      {orders.length === 0 ? (
        <div className="account-card orders-empty">
          <h2>No orders yet</h2>
          <p>When you place an order, it will appear here.</p>
          <button
            className="account-primary-button"
            onClick={() => navigate("/products")}
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <OrderListCard
              key={order.id}
              order={order}
              onView={() => setSelectedId(order.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyOrders;
