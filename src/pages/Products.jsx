
import ProductCard from "../components/ProductCard";

function Products({ products = [], onViewProduct }) {
  return (
    <section className="shop-products-page">
      <div className="shop-products-heading">
        <p>VANA SATTVIK COLLECTION</p>
        <h1>Our Products</h1>
        <span>Explore our thoughtfully prepared products.</span>
      </div>

      {products.length === 0 ? (
        <div className="shop-empty">
          <h2>No products available</h2>
          <p>Please check back later.</p>
        </div>
      ) : (
        <div className="shop-products-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={onViewProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Products;
