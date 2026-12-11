import { useState } from "react";
import FieldError from "../components/FieldError";
import { focusFirstError, rules, validate } from "../formValidation";
import "./FlowPages.css";

const STATE_CITIES = {
  "Andhra Pradesh": ["Amaravati", "Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kurnool", "Rajahmundry", "Kakinada"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Tawang", "Pasighat", "Ziro"],
  Assam: ["Dispur", "Guwahati", "Dibrugarh", "Silchar", "Jorhat", "Tezpur"],
  Bihar: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"],
  Chhattisgarh: ["Raipur", "Bilaspur", "Durg", "Bhilai", "Korba", "Jagdalpur"],
  Goa: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  Gujarat: ["Gandhinagar", "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"],
  Haryana: ["Chandigarh", "Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar", "Karnal"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Manali", "Solan", "Mandi", "Kullu"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar", "Hazaribagh"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Dharwad", "Belagavi", "Shivamogga", "Davangere", "Tumakuru", "Udupi", "Ballari", "Kalaburagi"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Alappuzha", "Kottayam"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Rewa"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Navi Mumbai", "Kolhapur", "Aurangabad", "Solapur"],
  Manipur: ["Imphal", "Thoubal", "Churachandpur", "Bishnupur"],
  Meghalaya: ["Shillong", "Tura", "Jowai", "Nongpoh"],
  Mizoram: ["Aizawl", "Lunglei", "Champhai", "Kolasib"],
  Nagaland: ["Kohima", "Dimapur", "Mokokchung", "Wokha"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Puri", "Sambalpur", "Berhampur"],
  Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar"],
  Sikkim: ["Gangtok", "Namchi", "Geyzing", "Mangan"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Tiruppur"],
  Telangana: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Nalgonda"],
  Tripura: ["Agartala", "Udaipur", "Dharmanagar", "Kailashahar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Ghaziabad", "Agra", "Varanasi", "Prayagraj", "Meerut", "Gorakhpur", "Bareilly"],
  Uttarakhand: ["Dehradun", "Haridwar", "Rishikesh", "Haldwani", "Roorkee", "Nainital"],
  "West Bengal": ["Kolkata", "Howrah", "Siliguri", "Durgapur", "Asansol", "Darjeeling"],
  "Andaman and Nicobar Islands": ["Port Blair", "Diglipur", "Car Nicobar"],
  Chandigarh: ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  Delhi: ["New Delhi", "Delhi", "Dwarka", "Rohini", "Saket"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti", "Agatti", "Andrott"],
  Puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
};

const STATES = Object.keys(STATE_CITIES).sort();

const billingRules = {
  fullName: rules.required("Full name"),
  email: rules.email,
  phone: rules.phone,
  address: rules.required("Address"),
  state: rules.required("State"),
  city: rules.required("City"),
  pincode: rules.pincode,
};

function BillingDetails({ onContinue, cartTotal, customer, addresses = [] }) {
  const [details, setDetails] = useState({
    fullName: customer?.fullName || "",
    email: customer?.email || "",
    phone: customer?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [isOtherCity, setIsOtherCity] = useState(false);
  const [errors, setErrors] = useState({});

  const clearErrors = (...fields) =>
    setErrors((previous) => {
      const next = { ...previous };
      fields.forEach((field) => delete next[field]);
      return next;
    });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDetails((previous) => ({ ...previous, [name]: value }));
    clearErrors(name);
  };

  const handleStateChange = (event) => {
    const state = event.target.value;

    setDetails((previous) => ({
      ...previous,
      state,
      city: "",
    }));

    setIsOtherCity(false);
    clearErrors("state", "city");
  };

  const handleCityChange = (event) => {
    clearErrors("city");

    if (event.target.value === "__other__") {
      setDetails((previous) => ({ ...previous, city: "" }));
      setIsOtherCity(true);
      return;
    }

    setIsOtherCity(false);

    setDetails((previous) => ({
      ...previous,
      city: event.target.value,
    }));
  };

  const handleAddressSelect = (event) => {
    const id = event.target.value;
    setSelectedAddressId(id);

    const selected = addresses.find(
      (item) => String(item.id) === id
    );

    if (selected) {
      setDetails((previous) => ({
        ...previous,
        fullName: selected.fullName || customer?.fullName || "",
        phone: selected.phone || customer?.phone || "",
        address: selected.address || "",
        city: selected.city || "",
        state: selected.state || "",
        pincode: selected.pincode || "",
      }));

      setIsOtherCity(false);
      setErrors({});
    } else {
      setDetails((previous) => ({
        ...previous,
        fullName: customer?.fullName || "",
        phone: customer?.phone || "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      }));

      setIsOtherCity(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(details, billingRules);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    onContinue(details);
  };

  const standardCities = STATE_CITIES[details.state] || [];

  const savedCityIsCustom =
    details.city &&
    !standardCities.includes(details.city) &&
    !isOtherCity;

  return (
    <section className="billing-page">
      <div className="billing-heading">
        <p>VANA SATTVIK</p>
        <h1>Billing &amp; Delivery Details</h1>
        <span>Please enter your details for delivery.</span>
      </div>

      <form
        className="billing-form billing-form-enhanced"
        onSubmit={handleSubmit}
        noValidate
      >
        {addresses.length > 0 && (
          <div className="billing-field full-width-field">
            <label htmlFor="savedAddress">Choose a Saved Address</label>

            <select
              id="savedAddress"
              value={selectedAddressId}
              onChange={handleAddressSelect}
            >
              <option value="">Enter a new address</option>

              {addresses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.address}, {item.city} - {item.pincode}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="billing-field">
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            name="fullName"
            value={details.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby="billing-fullName-error"
          />
          <FieldError id="billing-fullName-error" message={errors.fullName} />
        </div>

        <div className="billing-field">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            name="email"
            value={details.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby="billing-email-error"
          />
          <FieldError id="billing-email-error" message={errors.email} />
        </div>

        <div className="billing-field full-width-field">
          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            type="tel"
            name="phone"
            value={details.phone}
            onChange={handleChange}
            placeholder="Enter your 10-digit phone number"
            pattern="[0-9]{10}"
            maxLength="10"
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="billing-phone-error"
          />
          <FieldError id="billing-phone-error" message={errors.phone} />
        </div>

        <div className="billing-field full-width-field">
          <label htmlFor="address">House / Flat Number and Street</label>
          <textarea
            id="address"
            name="address"
            value={details.address}
            onChange={handleChange}
            placeholder="Enter your complete delivery address"
            required
            aria-invalid={Boolean(errors.address)}
            aria-describedby="billing-address-error"
          />
          <FieldError id="billing-address-error" message={errors.address} />
        </div>

        <div className="billing-field">
          <label htmlFor="state">State / Union Territory</label>
          <select
            id="state"
            name="state"
            value={details.state}
            onChange={handleStateChange}
            required
            aria-invalid={Boolean(errors.state)}
            aria-describedby="billing-state-error"
          >
            <option value="">Select your state</option>

            {STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}

            {details.state && !STATES.includes(details.state) && (
              <option value={details.state}>{details.state}</option>
            )}
          </select>
          <FieldError id="billing-state-error" message={errors.state} />
        </div>

        <div className="billing-field">
          <label htmlFor="city">City</label>
          <select
            id="city"
            name="city"
            value={isOtherCity ? "__other__" : details.city}
            onChange={handleCityChange}
            disabled={!details.state}
            required={!isOtherCity}
            aria-invalid={Boolean(errors.city)}
            aria-describedby="billing-city-error"
          >
            <option value="">
              {details.state ? "Select your city" : "Select state first"}
            </option>

            {standardCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}

            {savedCityIsCustom && (
              <option value={details.city}>{details.city}</option>
            )}

            <option value="__other__">
              Other — enter city manually
            </option>
          </select>

          {isOtherCity && (
            <input
              className="other-city-input"
              name="city"
              value={details.city}
              onChange={handleChange}
              placeholder="Type your city name"
              required
              autoFocus
            />
          )}
          <FieldError id="billing-city-error" message={errors.city} />
        </div>

        <div className="billing-field full-width-field">
          <label htmlFor="pincode">PIN Code</label>
          <input
            id="pincode"
            name="pincode"
            value={details.pincode}
            onChange={handleChange}
            placeholder="Enter your 6-digit PIN code"
            pattern="[0-9]{6}"
            maxLength="6"
            required
            aria-invalid={Boolean(errors.pincode)}
            aria-describedby="billing-pincode-error"
          />
          <FieldError id="billing-pincode-error" message={errors.pincode} />
        </div>

        <div className="billing-total full-width-field">
          <span>Order Total</span>
          <strong>₹{cartTotal}</strong>
        </div>

        <button
          type="submit"
          className="checkout-button full-width-field"
        >
          Continue to Payment
        </button>
      </form>
    </section>
  );
}

export default BillingDetails;