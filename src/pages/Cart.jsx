
function Cart({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onContinueShopping,
  onCheckout,
}) {
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <section className="cart-page">
      <div className="cart-heading">
        <p>VANA SATTVIK</p>
        <h1>Your Shopping Cart</h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty!</h2>
          <p>Discover the natural goodness of Vana Sattvik.</p>

          <button onClick={onContinueShopping}>
            Explore Products
          </button>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>{item.weight}</p>
                  <strong>₹{item.price}</strong>

                  <div className="cart-quantity">
                    <button
                      onClick={() =>
                        onUpdateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        onUpdateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-cart-item"
                    onClick={() => onRemoveItem(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <strong className="cart-item-total">
                  ₹{item.price * item.quantity}
                </strong>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <strong>₹{cartTotal}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <span>To be calculated</span>
            </div>

            <hr />

            <div className="cart-summary-row">
              <strong>Total</strong>
              <strong>₹{cartTotal}</strong>
            </div>

            <button
              className="checkout-button"
              onClick={onCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Cart;
