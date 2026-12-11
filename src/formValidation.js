const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;
const PINCODE_PATTERN = /^\d{6}$/;

export const rules = {
  required: (label) => (value) =>
    String(value ?? "").trim() ? "" : `${label} is required.`,
  email: (value) => {
    const text = String(value ?? "").trim();
    if (!text) return "Email address is required.";
    return EMAIL_PATTERN.test(text) ? "" : "Enter a valid email address.";
  },
  phone: (value) => {
    const text = String(value ?? "").trim();
    if (!text) return "Phone number is required.";
    return PHONE_PATTERN.test(text) ? "" : "Enter a valid 10-digit phone number.";
  },
  pincode: (value) => {
    const text = String(value ?? "").trim();
    if (!text) return "PIN code is required.";
    return PINCODE_PATTERN.test(text) ? "" : "Enter a valid 6-digit PIN code.";
  },
  newPassword: (value) => {
    if (!value) return "Password is required.";
    if (value.length < 8) return "Password must contain at least 8 characters.";
    if (new TextEncoder().encode(value).length > 72) {
      return "Password is too long. Use 72 bytes or fewer.";
    }
    if (
      !/[A-Z]/.test(value) ||
      !/[a-z]/.test(value) ||
      !/\d/.test(value) ||
      !/[^A-Za-z0-9]/.test(value)
    ) {
      return "Password must include at least 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character.";
    }
    return "";
  },
  minLength: (label, length) => (value) => {
    const text = String(value ?? "").trim();
    if (!text) return `${label} is required.`;
    return text.length >= length
      ? ""
      : `${label} must contain at least ${length} characters.`;
  },
};

// Runs each field's rule and returns an object of { field: message } for failures.
export function validate(values, fieldRules) {
  const errors = {};

  for (const [field, rule] of Object.entries(fieldRules)) {
    const message = rule(values[field], values);
    if (message) errors[field] = message;
  }

  return errors;
}

export function focusFirstError(form, errors) {
  const firstField = Object.keys(errors)[0];
  if (firstField) form?.elements?.namedItem(firstField)?.focus?.();
}
