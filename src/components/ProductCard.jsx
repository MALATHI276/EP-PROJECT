
function ProductCard({ product, onViewProduct }) {
  return (
    <div className="shop-product-card">

      <div className="shop-product-image">
        <img
          src={product.image}
          alt={product.name}
        />
      </div>

      <div className="shop-product-info">

        <h3>{product.name}</h3>

        <p>{product.description}</p>

        <h4>₹{product.price}</h4>

        <button
          onClick={() => onViewProduct(product)}
          className="view-product-button"
        >
          Know More →
        </button>

      </div>

    </div>
  );
}

export default ProductCard;
