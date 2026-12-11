import { Link } from "react-router-dom";

const FAQS = [
  {
    question: "What is Vana Sattvik Moringa Powder?",
    answer:
      "Pure, natural moringa powder in a 100 g pack, carefully prepared for your everyday routine. You can see the current price and details on the Products page.",
  },
  {
    question: "Do I need an account to browse the products?",
    answer:
      "No. Anyone can browse the Home, Products, About Us, Contact Us and FAQ pages. You need a customer account to add items to your cart, check out and view your orders.",
  },
  {
    question: "How do I place an order?",
    answer:
      "Log in, open a product and choose Add to Cart. From your cart, select Proceed to Checkout, enter your billing and delivery details, then complete the payment and submit your payment proof.",
  },
  {
    question: "How do I pay for my order?",
    answer:
      "Pay the order total using the UPI details shown on the payment page. Then enter your UTR or payment reference number and upload a screenshot or PDF of the payment (JPG, PNG, WEBP or PDF, up to 5 MB).",
  },
  {
    question: "When is my order confirmed?",
    answer:
      "Your order shows Pending Verification until our administrator reviews your payment proof. The order is confirmed after the payment has been verified.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Open My Orders from the profile menu. It shows the payment status and the delivery status of each order: Order Placed, Processing, Shipped, In Transit, Out for Delivery or Delivered.",
  },
  {
    question: "What happens if my payment cannot be verified?",
    answer:
      "The order is marked as Rejected in My Orders, together with the reason. Please contact us if you have any questions about it.",
  },
  {
    question: "Can I save more than one delivery address?",
    answer:
      "Yes. Addresses entered at checkout are saved automatically, and you can add, edit or delete addresses from My Addresses.",
  },
  {
    question: "Can I delete my account?",
    answer:
      "Yes. Choose Delete My Account from the profile menu. Your profile and saved addresses are removed. Order and payment records are kept without your contact details.",
  },
];

function FAQ() {
  return (
    <>
      <section className="site-page-heading">
        <p>VANA SATTVIK</p>
        <h1>Frequently Asked Questions</h1>
        <span>Answers to common questions about shopping with Vana Sattvik.</span>
      </section>

      <section className="faq-page">
        {FAQS.map((item) => (
          <details className="faq-item" key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}

        <div className="faq-more">
          <h2>Still have a question?</h2>
          <p>We'd love to hear from you.</p>
          <Link className="shop-button" to="/contact">
            Contact Us
          </Link>
        </div>
      </section>
    </>
  );
}

export default FAQ;
