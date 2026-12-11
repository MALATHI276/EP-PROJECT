
import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";

const addressRules = {
  fullName: rules.required("Full name"),
  phone: rules.phone,
  address: rules.required("Address"),
  city: rules.required("City"),
  state: rules.required("State"),
  pincode: rules.pincode,
};

const emptyAddress = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

function Addresses({ addresses = [], onSave, onDelete }) {
  const [details, setDetails] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setDetails((previous) => ({
      ...previous,
      [name]: value,
    }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setErrors({});
    setDetails({
      fullName: item.fullName || "",
      phone: item.phone || "",
      address: item.address || "",
      city: item.city || "",
      state: item.state || "",
      pincode: item.pincode || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate(details, addressRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    const saved = await onSave({
      ...details,
      id: editingId || Date.now(),
    });

    if (!saved) return;

    setDetails(emptyAddress);
    setEditingId(null);
  };

  const cancelEdit = () => {
    setDetails(emptyAddress);
    setEditingId(null);
    setErrors({});
  };

  return (
    <section className="account-page">
      <div className="account-heading">
        <p>VANA SATTVIK</p>
        <h1>My Addresses</h1>
        <span>Manage your delivery addresses.</span>
      </div>

      <form className="account-card" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? "Edit Address" : "Add a New Address"}</h2>

        <label>Full Name</label>
        <input
          name="fullName"
          value={details.fullName}
          onChange={handleChange}
          placeholder="Enter full name"
          required
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby="address-fullName-error"
        />
        <FieldError id="address-fullName-error" message={errors.fullName} />

        <label>Phone Number</label>
        <input
          name="phone"
          type="tel"
          value={details.phone}
          onChange={handleChange}
          pattern="[0-9]{10}"
          placeholder="10-digit phone number"
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby="address-phone-error"
        />
        <FieldError id="address-phone-error" message={errors.phone} />

        <label>House / Flat Number and Street</label>
        <textarea
          name="address"
          value={details.address}
          onChange={handleChange}
          placeholder="Enter complete delivery address"
          required
          aria-invalid={Boolean(errors.address)}
          aria-describedby="address-address-error"
        />
        <FieldError id="address-address-error" message={errors.address} />

        <label>City</label>
        <input
          name="city"
          value={details.city}
          onChange={handleChange}
          placeholder="Enter city"
          required
          aria-invalid={Boolean(errors.city)}
          aria-describedby="address-city-error"
        />
        <FieldError id="address-city-error" message={errors.city} />

        <label>State</label>
        <input
          name="state"
          value={details.state}
          onChange={handleChange}
          placeholder="Enter state"
          required
          aria-invalid={Boolean(errors.state)}
          aria-describedby="address-state-error"
        />
        <FieldError id="address-state-error" message={errors.state} />

        <label>PIN Code</label>
        <input
          name="pincode"
          value={details.pincode}
          onChange={handleChange}
          pattern="[0-9]{6}"
          placeholder="6-digit PIN code"
          required
          aria-invalid={Boolean(errors.pincode)}
          aria-describedby="address-pincode-error"
        />
        <FieldError id="address-pincode-error" message={errors.pincode} />

        <button type="submit" className="account-primary-button">
          {editingId ? "Update Address" : "Save Address"}
        </button>

        {editingId && (
          <button
            type="button"
            className="account-secondary-button"
            onClick={cancelEdit}
          >
            Cancel Editing
          </button>
        )}
      </form>

      <div className="saved-addresses">
        <h2>Saved Addresses</h2>

        {addresses.length === 0 ? (
          <div className="account-card">
            <p>You haven't saved any addresses yet.</p>
          </div>
        ) : (
          addresses.map((item) => (
            <div className="account-card saved-address-card" key={item.id}>
              <h3>{item.fullName}</h3>
              <p>{item.phone}</p>
              <p>{item.address}</p>
              <p>
                {item.city}, {item.state} - {item.pincode}
              </p>

              <div className="address-actions">
                <button
                  type="button"
                  className="account-secondary-button"
                  onClick={() => handleEdit(item)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="account-danger-button"
                  onClick={() => {
                    if (window.confirm("Delete this saved address?")) {
                      onDelete(item.id);

                      if (editingId === item.id) {
                        cancelEdit();
                      }
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Addresses;
