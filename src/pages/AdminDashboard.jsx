
import { useState } from "react";

const ORDER_STATUSES = [
  "Order Placed",
  "Processing",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

function AdminDashboard({
  orders = [],
  customers = [],
  admins = [],
  products = [],
  onVerifyPayment,
  onRejectPayment,
  onUpdateStatus,
  onDeleteOrder,
  onDeleteCustomer,
  onDeleteAdmin,
  onDeleteAccount,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onLoadPaymentProof,
  messages = [],
  onDeleteMessage,
  onLogout,
}) {
  const [paymentProofs, setPaymentProofs] = useState({});
  const [loadingProofId, setLoadingProofId] = useState(null);

  const handleViewProof = async (orderId) => {
    setLoadingProofId(orderId);
    const proof = await onLoadPaymentProof(orderId);
    setLoadingProofId(null);

    if (proof) {
      setPaymentProofs((previous) => ({ ...previous, [orderId]: proof }));
    }
  };

  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    weight: "",
    image: "/images/moringa-front.jpg",
  });

  const pendingPayments = orders.filter(
    (order) => order.paymentStatus === "Pending Verification"
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  );

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === "Verified")
    .reduce((total, order) => total + Number(order.total || 0), 0);

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();

    return (
      String(order.id).includes(search) ||
      (order.customerName || "").toLowerCase().includes(search) ||
      (order.customerEmail || "").toLowerCase().includes(search) ||
      (order.utrNumber || "").toLowerCase().includes(search)
    );
  });

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.toLowerCase();

    return (
      customer.fullName.toLowerCase().includes(search) ||
      customer.email.toLowerCase().includes(search) ||
      customer.phone.includes(search)
    );
  });

  const resetProductForm = () => {
    setProductForm({
      name: "",
      description: "",
      price: "",
      weight: "",
      image: "/images/moringa-front.jpg",
    });
    setEditingProduct(null);
    setShowProductForm(false);
  };

  const startEditProduct = (product) => {
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      weight: product.weight || "",
      image: product.image || "/images/moringa-front.jpg",
    });
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();

    if (
      !productForm.name.trim() ||
      !productForm.description.trim() ||
      !productForm.price ||
      Number(productForm.price) <= 0
    ) {
      alert("Please enter a product name, description and valid price.");
      return;
    }

    const saved = editingProduct
      ? await onUpdateProduct({
          ...editingProduct,
          ...productForm,
          price: Number(productForm.price),
        })
      : await onAddProduct({
          ...productForm,
          price: Number(productForm.price),
        });

    if (saved) resetProductForm();
  };

  const handleReject = (orderId) => {
    const reason = window.prompt(
      "Enter the reason for rejecting this payment:"
    );

    if (reason === null) return;

    onRejectPayment(orderId, reason.trim());
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">VANA SATTVIK MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
          <p>Manage your store, customers, orders and payments.</p>
        </div>

        <div className="admin-header-actions">
          <button
            className="admin-delete-button"
            onClick={onDeleteAccount}
          >
            Delete my account
          </button>
          <button className="admin-logout" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        {[
          ["overview", "Overview"],
          ["orders", "Orders"],
          ["payments", "Payments"],
          ["customers", "Customers"],
          ["admins", "Admins"],
          ["products", "Products"],
          ["messages", `Messages (${messages.length})`],
        ].map(([tab, label]) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => {
              setActiveTab(tab);
              setSearchTerm("");
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <section className="admin-content">
          <div className="admin-welcome">
            <div>
              <h2>Welcome back, Administrator</h2>
              <p>Here's what's happening in your store.</p>
            </div>
            <span>{new Date().toLocaleDateString()}</span>
          </div>

          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
              <small>All customer orders</small>
            </div>
            <div className="admin-stat-card">
              <span>Pending Payments</span>
              <strong>{pendingPayments.length}</strong>
              <small>Waiting for verification</small>
            </div>
            <div className="admin-stat-card">
              <span>Customers</span>
              <strong>{customers.length}</strong>
              <small>Registered accounts</small>
            </div>
            <div className="admin-stat-card">
              <span>Products</span>
              <strong>{products.length}</strong>
              <small>Active catalogue items</small>
            </div>
            <div className="admin-stat-card">
              <span>Delivered</span>
              <strong>{deliveredOrders.length}</strong>
              <small>Completed deliveries</small>
            </div>
            <div className="admin-stat-card">
              <span>Verified Revenue</span>
              <strong>₹{totalRevenue.toLocaleString("en-IN")}</strong>
              <small>Orders with verified payments</small>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Orders</h2>
                <p>The latest orders placed by customers.</p>
              </div>
              <button onClick={() => setActiveTab("orders")}>
                View all orders
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="admin-empty">No orders have been placed yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...orders].slice(-5).reverse().map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{order.customerName || "Customer"}</td>
                        <td>₹{order.total}</td>
                        <td>{order.paymentStatus}</td>
                        <td>{order.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === "orders" && (
        <section className="admin-content">
          <div className="admin-section-title">
            <h2>Order Management</h2>
            <p>Review orders and update delivery progress.</p>
          </div>

          <input
            className="admin-search"
            type="search"
            placeholder="Search by order ID or customer..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {filteredOrders.length === 0 ? (
            <p className="admin-empty">No matching orders found.</p>
          ) : (
            <div className="admin-order-list">
              {[...filteredOrders].reverse().map((order) => (
                <article className="admin-order-card" key={order.id}>
                  <div className="admin-order-top">
                    <div>
                      <span className="admin-order-label">ORDER</span>
                      <h3>#{order.id}</h3>
                      <p>{order.createdAt}</p>
                    </div>
                    <strong className="admin-order-total">
                      ₹{order.total}
                    </strong>
                  </div>

                  <div className="admin-order-details">
                    <p>
                      <strong>Customer:</strong>{" "}
                      {order.customerName || "Customer"}
                    </p>
                    <p>
                      <strong>Email:</strong>{" "}
                      {order.customerEmail || "Account deleted"}
                    </p>
                    <p>
                      <strong>Payment:</strong> {order.paymentStatus}
                    </p>
                    <p>
                      <strong>UTR:</strong> {order.utrNumber || "Not supplied"}
                    </p>
                    <p>
                      <strong>Delivery:</strong> {order.status}
                    </p>
                  </div>

                  <div className="admin-order-items">
                    <strong>Items</strong>
                    {order.items?.map((item, index) => (
                      <p key={`${item.id}-${index}`}>
                        {item.name} × {item.quantity} — ₹
                        {item.price * item.quantity}
                      </p>
                    ))}
                  </div>

                  {order.billingDetails && (
                    <div className="admin-order-items">
                      <strong>Delivery address</strong>
                      <p>
                        {order.billingDetails.fullName},{" "}
                        {order.billingDetails.address},{" "}
                        {order.billingDetails.city},{" "}
                        {order.billingDetails.state} -{" "}
                        {order.billingDetails.pincode}
                      </p>
                    </div>
                  )}

                  <div className="admin-order-actions">
                    <label>
                      Update delivery status
                      <select
                        value={order.status}
                        onChange={(event) =>
                          onUpdateStatus(order.id, event.target.value)
                        }
                        disabled={order.paymentStatus !== "Verified"}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                        {order.status === "Payment Verification Pending" && (
                          <option value="Payment Verification Pending">
                            Payment Verification Pending
                          </option>
                        )}
                        {order.status === "Payment Rejected" && (
                          <option value="Payment Rejected">
                            Payment Rejected
                          </option>
                        )}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="admin-delete-button"
                      onClick={() => onDeleteOrder(order.id)}
                    >
                      Delete order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "payments" && (
        <section className="admin-content">
          <div className="admin-section-title">
            <h2>Payment Verification</h2>
            <p>Check UTR details and uploaded payment proofs.</p>
          </div>

          {orders.filter(
            (order) => order.paymentStatus === "Pending Verification"
          ).length === 0 ? (
            <p className="admin-empty">
              There are no payments waiting for verification.
            </p>
          ) : (
            <div className="admin-order-list">
              {orders
                .filter(
                  (order) => order.paymentStatus === "Pending Verification"
                )
                .map((order) => (
                  <article className="admin-order-card" key={order.id}>
                    <div className="admin-order-top">
                      <div>
                        <span className="admin-order-label">
                          PAYMENT REVIEW
                        </span>
                        <h3>Order #{order.id}</h3>
                        <p>{order.createdAt}</p>
                      </div>
                      <strong className="admin-order-total">
                        ₹{order.total}
                      </strong>
                    </div>

                    <div className="admin-order-details">
                      <p>
                        <strong>Customer:</strong>{" "}
                        {order.customerName || "Customer"}
                      </p>
                      <p>
                        <strong>Customer email:</strong>{" "}
                        {order.customerEmail || "Account deleted"}
                      </p>
                      <p>
                        <strong>UTR / Reference number:</strong>{" "}
                        {order.utrNumber || "Not supplied"}
                      </p>
                      <p>
                        <strong>Proof file:</strong>{" "}
                        {order.paymentProof?.name || "No file information"}
                      </p>
                    </div>

                    {paymentProofs[order.id]?.dataUrl ? (
                      <div className="admin-proof-preview">
                        <strong>Uploaded proof</strong>
                        {paymentProofs[order.id].type?.startsWith("image/") ? (
                          <a
                            href={paymentProofs[order.id].dataUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              src={paymentProofs[order.id].dataUrl}
                              alt="Customer payment proof"
                            />
                          </a>
                        ) : (
                          <a
                            href={paymentProofs[order.id].dataUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open uploaded PDF
                          </a>
                        )}
                      </div>
                    ) : (
                      order.paymentProof?.name && (
                        <button
                          type="button"
                          className="admin-view-proof-button"
                          onClick={() => handleViewProof(order.id)}
                          disabled={loadingProofId === order.id}
                        >
                          {loadingProofId === order.id
                            ? "Loading proof..."
                            : "View uploaded proof"}
                        </button>
                      )
                    )}

                    <div className="admin-payment-actions">
                      <button
                        className="admin-approve-button"
                        onClick={() => onVerifyPayment(order.id)}
                      >
                        Verify payment
                      </button>
                      <button
                        className="admin-reject-button"
                        onClick={() => handleReject(order.id)}
                      >
                        Reject payment
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          )}

          <div className="admin-panel">
            <h3>Previously reviewed payments</h3>
            {orders.filter(
              (order) =>
                order.paymentStatus === "Verified" ||
                order.paymentStatus === "Rejected"
            ).length === 0 ? (
              <p className="admin-empty">No reviewed payments yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>UTR</th>
                      <th>Amount</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders
                      .filter(
                        (order) =>
                          order.paymentStatus === "Verified" ||
                          order.paymentStatus === "Rejected"
                      )
                      .map((order) => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>{order.customerName || "Customer"}</td>
                          <td>{order.utrNumber || "—"}</td>
                          <td>₹{order.total}</td>
                          <td>{order.paymentStatus}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === "customers" && (
        <section className="admin-content">
          <div className="admin-section-title">
            <h2>Customer Management</h2>
            <p>View registered customer accounts.</p>
          </div>

          <input
            className="admin-search"
            type="search"
            placeholder="Search customers by name, email or phone..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {filteredCustomers.length === 0 ? (
            <p className="admin-empty">No customers found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Saved addresses</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.fullName}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.addresses?.length || 0}</td>
                      <td>
                        <button
                          className="admin-delete-button"
                          onClick={() => onDeleteCustomer(customer.id)}
                        >
                          Delete account
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "admins" && (
        <section className="admin-content">
          <div className="admin-section-title">
            <h2>Administrator Accounts</h2>
            <p>Manage administrator access to this dashboard.</p>
          </div>

          {admins.length === 0 ? (
            <p className="admin-empty">No administrator accounts found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id}>
                      <td>{admin.fullName}</td>
                      <td>{admin.email}</td>
                      <td>{admin.phone || "—"}</td>
                      <td>
                        <button
                          className="admin-delete-button"
                          onClick={() => onDeleteAdmin(admin.id)}
                        >
                          Delete account
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "messages" && (
        <section className="admin-content">
          <div className="admin-section-title">
            <h2>Contact Messages</h2>
            <p>Messages sent from the Contact Us page.</p>
          </div>

          {messages.length === 0 ? (
            <p className="admin-empty">No messages yet.</p>
          ) : (
            <div className="admin-message-list">
              {messages.map((message) => (
                <article className="admin-order-card" key={message.id}>
                  <div className="admin-message-header">
                    <div>
                      <h3>{message.name}</h3>
                      <p>
                        <a href={`mailto:${encodeURIComponent(message.email)}`}>{message.email}</a>
                        {" · "}
                        {message.phone}
                      </p>
                    </div>
                    <span>{new Date(message.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="admin-message-body">{message.message}</p>
                  <button
                    className="admin-delete-button"
                    onClick={() => onDeleteMessage(message.id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "products" && (
        <section className="admin-content">
          <div className="admin-panel-heading">
            <div className="admin-section-title">
              <h2>Product Management</h2>
              <p>Add, edit or remove products from the store catalogue.</p>
            </div>
            <button
              className="admin-add-button"
              onClick={() => {
                resetProductForm();
                setShowProductForm(true);
              }}
            >
              + Add product
            </button>
          </div>

          {showProductForm && (
            <form className="admin-product-form" onSubmit={handleProductSubmit}>
              <h3>{editingProduct ? "Edit product" : "Add a new product"}</h3>

              <label>
                Product name
                <input
                  value={productForm.name}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      name: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={productForm.description}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      description: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <div className="admin-form-row">
                <label>
                  Price (₹)
                  <input
                    type="number"
                    min="1"
                    value={productForm.price}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        price: event.target.value,
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Weight / size
                  <input
                    value={productForm.weight}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        weight: event.target.value,
                      })
                    }
                    placeholder="e.g. 100 g"
                  />
                </label>
              </div>

              <label>
                Product image path
                <input
                  value={productForm.image}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      image: event.target.value,
                    })
                  }
                  placeholder="/images/product.jpg"
                />
              </label>

              <div className="admin-payment-actions">
                <button className="admin-approve-button" type="submit">
                  {editingProduct ? "Save changes" : "Add product"}
                </button>
                <button
                  className="admin-cancel-button"
                  type="button"
                  onClick={resetProductForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {products.length === 0 ? (
            <p className="admin-empty">No products in the catalogue.</p>
          ) : (
            <div className="admin-products-grid">
              {products.map((product) => (
                <article className="admin-product-card" key={product.id}>
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <strong>₹{product.price}</strong>
                    <small>{product.weight}</small>
                  </div>
                  <div className="admin-product-actions">
                    <button onClick={() => startEditProduct(product)}>
                      Edit
                    </button>
                    <button
                      className="admin-delete-button"
                      onClick={() => onDeleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="admin-footer">
        <span>Vana Sattvik Admin Panel</span>
        <span>Store management</span>
      </footer>
    </div>
  );
}

export default AdminDashboard;
