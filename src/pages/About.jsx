import { Link } from "react-router-dom";

const DIFFERENCES = [
  {
    title: "Pure & Natural",
    text: "A simple way to bring the goodness of moringa into your daily routine.",
  },
  {
    title: "Carefully Prepared",
    text: "Made with attention to quality, simplicity and everyday use.",
  },
  {
    title: "Moringa Goodness",
    text: "Enjoy the natural qualities of moringa in a convenient form.",
  },
  {
    title: "Made for Everyday Life",
    text: "Easy to include as part of your everyday food and wellness routine.",
  },
];

function About() {
  return (
    <>
      <section className="site-page-heading">
        <p>VANA SATTVIK</p>
        <h1>About Us</h1>
        <span>Rooted in nature. Made for you.</span>
      </section>

      <section className="about-section">
        <div className="about-content">
          <p className="about-label">OUR STORY</p>
          <h2>
            Rooted in nature.
            <br />
            Made for you.
          </h2>
          <p>
            At Vana Sattvik, we believe that nature offers simple ingredients
            with incredible potential.
          </p>
          <p>
            Our aim is to bring the goodness of moringa into everyday life
            through products that are simple and easy to enjoy.
          </p>
        </div>
        <div className="about-logo">
          <img src="/images/logo.jpg" alt="Vana Sattvik logo" />
        </div>
      </section>

      <section className="why-section">
        <div className="section-heading">
          <p>THE VANA SATTVIK DIFFERENCE</p>
          <h2>Simple. Natural. Thoughtful.</h2>
          <div className="heading-line"></div>
        </div>
        <div className="benefits-grid">
          {DIFFERENCES.map((item) => (
            <div className="benefit-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="site-cta">
        <h2>Discover Vana Sattvik Moringa</h2>
        <p>
          Discover the goodness of moringa with Vana Sattvik — thoughtfully
          presented for your everyday routine.
        </p>
        <div className="site-cta-actions">
          <Link className="shop-button" to="/products">
            Explore Product
          </Link>
          <Link className="learn-button" to="/contact">
            Contact Us →
          </Link>
        </div>
      </section>
    </>
  );
}

export default About;
