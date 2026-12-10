import db from "./db.js";

export function toAddress(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
  };
}

export function getAddresses(userId) {
  return db
    .prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY id")
    .all(userId)
    .map(toAddress);
}

export function toUser(row) {
  const user = {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    active: row.active === 1,
    createdAt: row.created_at,
  };

  if (row.role === "customer") {
    user.addresses = getAddresses(row.id);
  }

  return user;
}

// Relative paths would resolve against nested routes like /products/1.
function imagePath(image) {
  if (!image || /^(\/|https?:\/\/|data:)/i.test(image)) return image;
  return `/${image}`;
}

export function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    weight: row.weight,
    image: imagePath(row.image),
  };
}

export function getProduct(id) {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  return row ? toProduct(row) : null;
}

export function getCart(userId) {
  return db
    .prepare(
      `SELECT products.*, cart_items.quantity FROM cart_items
       JOIN products ON products.id = cart_items.product_id
       WHERE cart_items.user_id = ?
       ORDER BY cart_items.added_at, products.id`
    )
    .all(userId)
    .map((row) => ({ ...toProduct(row), quantity: row.quantity }));
}

const ORDER_SELECT = `
  SELECT
    orders.id, orders.user_id, orders.customer_name, orders.customer_deleted,
    orders.billing_full_name, orders.billing_email, orders.billing_phone,
    orders.billing_address, orders.billing_city, orders.billing_state,
    orders.billing_pincode, orders.total, orders.utr_number,
    orders.payment_proof_name, orders.payment_proof_type,
    orders.payment_status, orders.payment_rejection_reason, orders.status,
    orders.verified_at, orders.created_at,
    users.email AS customer_email
  FROM orders
  LEFT JOIN users ON users.id = orders.user_id
`;

function toOrder(row) {
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(row.id)
    .map((item) => ({
      id: item.product_id,
      name: item.name,
      price: item.price,
      weight: item.weight,
      image: imagePath(item.image),
      quantity: item.quantity,
    }));

  return {
    id: row.id,
    customerEmail: row.customer_email || null,
    customerName: row.customer_name,
    customerDeleted: row.customer_deleted === 1,
    billingDetails: {
      fullName: row.billing_full_name,
      email: row.billing_email,
      phone: row.billing_phone,
      address: row.billing_address,
      city: row.billing_city,
      state: row.billing_state,
      pincode: row.billing_pincode,
    },
    items,
    total: row.total,
    utrNumber: row.utr_number,
    paymentProof: {
      name: row.payment_proof_name,
      type: row.payment_proof_type,
    },
    paymentStatus: row.payment_status,
    paymentRejectionReason: row.payment_rejection_reason,
    status: row.status,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
  };
}

export function getOrder(id) {
  const row = db.prepare(`${ORDER_SELECT} WHERE orders.id = ?`).get(id);
  return row ? toOrder(row) : null;
}

export function getPaymentProof(orderId) {
  const row = db
    .prepare(
      `SELECT payment_proof_name, payment_proof_type, payment_proof_data
       FROM orders WHERE id = ?`
    )
    .get(orderId);

  return row
    ? {
        name: row.payment_proof_name,
        type: row.payment_proof_type,
        dataUrl: row.payment_proof_data,
      }
    : null;
}

export function getOrdersForUser(userId) {
  return db
    .prepare(`${ORDER_SELECT} WHERE orders.user_id = ? ORDER BY orders.id`)
    .all(userId)
    .map((row) => toOrder(row));
}

export function getAllOrders() {
  return db
    .prepare(`${ORDER_SELECT} ORDER BY orders.id`)
    .all()
    .map((row) => toOrder(row));
}

export const deleteCustomer = db.transaction((userId) => {
  db.prepare(
    `UPDATE orders
     SET customer_name = 'Deleted customer',
         customer_deleted = 1,
         billing_full_name = 'Deleted customer',
         billing_email = '',
         billing_phone = ''
     WHERE user_id = ?`
  ).run(userId);

  db.prepare("DELETE FROM users WHERE id = ? AND role = 'customer'").run(userId);
});
