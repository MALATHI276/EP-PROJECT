import { Link } from "react-router-dom";

function NotFound({
  title = "Page not found",
  message = "The page you are looking for doesn't exist or has been moved.",
}) {
  return (
    <section className="site-page-heading not-found-page">
      <p>VANA SATTVIK</p>
      <h1>{title}</h1>
      <span>{message}</span>
      <div className="site-cta-actions">
        <Link className="shop-button" to="/">
          Back to Home
        </Link>
        <Link className="learn-button" to="/products">
          Explore Products →
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
