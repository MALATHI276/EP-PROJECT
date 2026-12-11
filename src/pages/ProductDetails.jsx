import { CartIcon } from "../components/Icons";
import { useState } from "react";

function ProductDetails({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return <p>Product not found.</p>;
  }

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  return (
    <section className="product-details-page">

      <div className="details-image">
        <img
          src={product.image}
          alt={product.name}
        />
      </div>

      <div className="details-content">

        <p className="details-label">
          VANA SATTVIK COLLECTION
        </p>

        <h1>{product.name}</h1>

        <p className="details-weight">
          {product.weight}
        </p>

        <h2 className="details-price">
          ₹{product.price}
        </h2>

        <p className="details-description">
          {product.description}
        </p>

        <div className="quantity-section">

          <span>Quantity</span>

          <div className="quantity-selector">

            <button onClick={decreaseQuantity}>
              −
            </button>

            <span>{quantity}</span>

            <button onClick={increaseQuantity}>
              +
            </button>

          </div>

        </div>

        <p className="details-total">
          Total: ₹{product.price * quantity}
        </p>

        <button
          className="add-to-cart-button"
          onClick={() => onAddToCart(product, quantity)}
        >
          Add to Cart <CartIcon width={18} height={18} />
        </button>

        <div className="product-highlights">
          <p>✓ Convenient 100 g pack</p>
          <p>✓ Natural moringa goodness</p>
          <p>✓ Carefully presented product</p>
        </div>

      </div>

    </section>
  );
}

export default ProductDetails;
