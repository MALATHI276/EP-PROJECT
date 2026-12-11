import { useNavigate } from "react-router-dom";

function DeleteAccount({ onDelete }) {
  const navigate = useNavigate();

  return (
    <section className="account-page">
      <div className="account-heading">
        <p>VANA SATTVIK</p>
        <h1>Delete My Account</h1>
        <span>Review this action before continuing.</span>
      </div>
      <div className="account-card delete-account-card">
        <h2>Are you sure you want to delete your account?</h2>
        <p>
          Your customer profile and saved addresses will be
          deleted. Order and payment records will be retained
          without your customer contact details.
        </p>
        <p>This action cannot be undone.</p>
        <button
          className="account-danger-button"
          onClick={onDelete}
        >
          Yes, Delete My Account
        </button>
        <button
          className="account-secondary-button"
          onClick={() => navigate("/profile")}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

export default DeleteAccount;
