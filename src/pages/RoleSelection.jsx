import { BagIcon, SettingsIcon } from "../components/Icons";
function RoleSelection({ onSelectCustomer, onSelectAdmin }) {
  return (
    <section className="role-selection-page">
      <div className="role-selection-card">
        <p className="role-brand">VANA SATTVIK</p>

        <h1>Welcome</h1>
        <p className="role-subtitle">
          Please choose how you would like to continue.
        </p>

        <div className="role-options">
          <button
            className="role-option customer-option"
            onClick={onSelectCustomer}
          >
            <span className="role-icon"><BagIcon /></span>
            <span className="role-option-title">Customer</span>
            <span className="role-option-description">
              Browse products and place your orders.
            </span>
            <span className="role-continue">Continue →</span>
          </button>

          <button
            className="role-option admin-option"
            onClick={onSelectAdmin}
          >
            <span className="role-icon"><SettingsIcon /></span>
            <span className="role-option-title">Administrator</span>
            <span className="role-option-description">
              Manage orders and verify customer payments.
            </span>
            <span className="role-continue">Continue →</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default RoleSelection;