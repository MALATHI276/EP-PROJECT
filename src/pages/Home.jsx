import { Link, useNavigate } from "react-router-dom";

function Home({ product, onViewProduct }) {
  const navigate = useNavigate();

  return (
    <>
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-tagline">PURE • NATURAL • SATTVIK</p>
          <h1>
            Pure Moringa.
            <br />
            Pure Goodness.
          </h1>
          <p className="hero-description">
            Discover the natural goodness of moringa, carefully
            prepared for your everyday routine.
          </p>
          <div className="hero-buttons">
            <button
              className="shop-button"
              onClick={() => navigate("/products")}
            >
              Explore Product
            </button>
            <Link to="/#our-story" className="learn-button">
              Our Story →
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="/images/moringa-front.jpg"
            alt="Vana Sattvik Moringa Product"
          />
        </div>
      </section>

      <section className="why-section" id="benefits">
        <div className="section-heading">
          <p>THE VANA SATTVIK DIFFERENCE</p>
          <h2>Simple. Natural. Thoughtful.</h2>
          <div className="heading-line"></div>
        </div>
        <div className="benefits-grid">
          <div className="benefit-card">
            <h3>Pure &amp; Natural</h3>
            <p>
              A simple way to bring the goodness of moringa into
              your daily routine.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Carefully Prepared</h3>
            <p>
              Made with attention to quality, simplicity and
              everyday use.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Moringa Goodness</h3>
            <p>
              Enjoy the natural qualities of moringa in a
              convenient form.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Made for Everyday Life</h3>
            <p>
              Easy to include as part of your everyday food and
              wellness routine.
            </p>
          </div>
        </div>
      </section>

      <section className="product-section" id="product">
        <div className="product-gallery">
          <div className="product-photo">
            <img
              src="/images/moringa-front.jpg"
              alt="Vana Sattvik product front"
            />
          </div>
          <div className="product-photo">
            <img
              src="/images/moringa-back.jpg"
              alt="Vana Sattvik product back"
            />
          </div>
        </div>
        <div className="product-info">
          <p className="product-label">OUR PRODUCT</p>
          <h2>
            Vana Sattvik
            <br />
            Moringa
          </h2>
          <p className="product-description">
            Discover the goodness of moringa with Vana Sattvik —
            thoughtfully presented for your everyday routine.
          </p>
          <div className="product-details">
            <div>
              <strong>Pure</strong>
              <span>Moringa</span>
            </div>
            <div>
              <strong>Natural</strong>
              <span>Goodness</span>
            </div>
            <div>
              <strong>Everyday</strong>
              <span>Wellness</span>
            </div>
          </div>
          <button
            className="product-button"
            onClick={() => onViewProduct(product)}
          >
            Know More →
          </button>
        </div>
      </section>

      <section
        className="nutrition-section"
        id="nutritional-benefits"
      >
        <div className="nutrition-image">
          <img
            src="/images/nutrition.jpg"
            alt="Vana Sattvik nutritional information"
          />
        </div>
        <div className="nutrition-content">
          <p className="nutrition-label">NUTRITIONAL BENEFITS</p>
          <h2>
            Know what's
            <br />
            in your product.
          </h2>
          <p>
            We believe in keeping things clear and transparent.
            Explore the nutritional information of our Vana
            Sattvik product.
          </p>
          <button
            className="nutrition-button"
            onClick={() => navigate("/products")}
          >
            Know More →
          </button>
        </div>
      </section>

      <section className="about-section" id="our-story">
        <div className="about-content">
          <p className="about-label">OUR STORY</p>
          <h2>
            Rooted in nature.
            <br />
            Made for you.
          </h2>
          <p>
            At Vana Sattvik, we believe that nature offers simple
            ingredients with incredible potential.
          </p>
          <p>
            Our aim is to bring the goodness of moringa into
            everyday life through products that are simple and
            easy to enjoy.
          </p>
        </div>
        <div className="about-logo">
          <img src="/images/logo.jpg" alt="Vana Sattvik logo" />
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-content">
          <p className="contact-label">GET IN TOUCH</p>
          <h2>Let's stay connected.</h2>
          <p>
            Have a question about Vana Sattvik? We'd love to hear
            from you.
          </p>
          <div className="contact-details">
            <div className="contact-item">
              <strong>Email</strong>
              <span>hello@vanasattvik.com</span>
            </div>
            <div className="contact-item">
              <strong>Phone</strong>
              <span>+91 XXXXX XXXXX</span>
            </div>
          </div>
        </div>
        <div className="contact-logo">
          <img src="/images/logo.jpg" alt="Vana Sattvik" />
        </div>
      </section>
    </>
  );
}

export default Home;
