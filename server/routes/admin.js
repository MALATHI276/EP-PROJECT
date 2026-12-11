import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../auth.js";
import {
  deleteCustomer,
  getAllOrders,
  getOrder,
  getPaymentProof,
  toUser,
} from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError, ORDER_STATUSES } from "../validation.js";

const router = Router();

router.use(requireAdmin);

function findOrderOr404(rawId) {
  const order = getOrder(validate.id(rawId, "Order ID"));

  if (!order) {
    throw new HttpError(404, "Order not found.");
  }

  return order;
}

router.get("/orders", (req, res) => {
  res.json({ orders: getAllOrders() });
});

router.get("/orders/:id/proof", (req, res) => {
  const paymentProof = getPaymentProof(validate.id(req.params.id, "Order ID"));

  if (!paymentProof) {
    throw new HttpError(404, "Order not found.");
  }

  res.json({ paymentProof });
});

router.delete("/orders/:id", (req, res) => {
  const order = findOrderOr404(req.params.id);

  db.transaction(() => {
    db.prepare("DELETE FROM order_items WHERE order_id = ?").run(order.id);
    db.prepare("DELETE FROM orders WHERE id = ?").run(order.id);
  })();

  res.json({ message: "Order deleted." });
});

router.patch("/orders/:id/verify", (req, res) => {
  const order = findOrderOr404(req.params.id);

  if (order.paymentStatus !== "Pending Verification") {
    throw new HttpError(400, "Only pending payments can be verified.");
  }

  db.prepare(
    `UPDATE orders
     SET payment_status = 'Verified', status = 'Order Placed',
         payment_rejection_reason = NULL, verified_at = ?
     WHERE id = ?`
  ).run(new Date().toISOString(), order.id);

  res.json({ order: getOrder(order.id) });
});

router.patch("/orders/:id/reject", (req, res) => {
  const order = findOrderOr404(req.params.id);

  if (order.paymentStatus !== "Pending Verification") {
    throw new HttpError(400, "Only pending payments can be rejected.");
  }

  const reason =
    validate.optionalText(req.body.reason, "Rejection reason", 500) ||
    "Payment could not be verified.";

  db.prepare(
    `UPDATE orders
     SET payment_status = 'Rejected', status = 'Payment Rejected',
         payment_rejection_reason = ?
     WHERE id = ?`
  ).run(reason, order.id);

  res.json({ order: getOrder(order.id) });
});

router.patch("/orders/:id/status", (req, res) => {
  const order = findOrderOr404(req.params.id);

  if (order.paymentStatus !== "Verified") {
    throw new HttpError(400, "Verify the payment before updating the delivery status.");
  }

  if (!ORDER_STATUSES.includes(req.body.status)) {
    throw new HttpError(400, "Select a valid delivery status.");
  }

  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(
    req.body.status,
    order.id
  );

  res.json({ order: getOrder(order.id) });
});

router.get("/messages", (req, res) => {
  const messages = db
    .prepare("SELECT * FROM contact_messages ORDER BY id DESC")
    .all()
    .map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      message: row.message,
      createdAt: row.created_at,
    }));

  res.json({ messages });
});

router.delete("/messages/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM contact_messages WHERE id = ?")
    .run(validate.id(req.params.id, "Message ID"));

  if (result.changes === 0) {
    throw new HttpError(404, "Message not found.");
  }

  res.json({ message: "Message deleted." });
});

router.get("/customers", (req, res) => {
  const customers = db
    .prepare("SELECT * FROM users WHERE role = 'customer' ORDER BY id")
    .all()
    .map(toUser);

  res.json({ customers });
});

router.delete("/customers/:id", (req, res) => {
  const customerId = validate.id(req.params.id, "Customer ID");
  const customer = db
    .prepare("SELECT id FROM users WHERE id = ? AND role = 'customer'")
    .get(customerId);

  if (!customer) {
    throw new HttpError(404, "Customer not found.");
  }

  deleteCustomer(customerId);
  res.json({ message: "Customer deleted." });
});

router.delete("/account", (req, res) => {
  const adminCount = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
    .get().count;

  if (adminCount <= 1) {
    throw new HttpError(400, "Cannot delete the last administrator account.");
  }

  db.prepare("DELETE FROM users WHERE id = ?").run(req.user.id);
  res.json({ message: "Your administrator account has been deleted." });
});

router.get("/admins", (req, res) => {
  const admins = db
    .prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY id")
    .all()
    .map(toUser);

  res.json({ admins });
});

router.delete("/admins/:id", (req, res) => {
  const adminId = validate.id(req.params.id, "Admin ID");

  if (adminId === req.user.id) {
    throw new HttpError(400, "You cannot delete your own administrator account.");
  }

  const admin = db
    .prepare("SELECT id FROM users WHERE id = ? AND role = 'admin'")
    .get(adminId);

  if (!admin) {
    throw new HttpError(404, "Administrator account not found.");
  }

  const adminCount = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
    .get().count;

  if (adminCount <= 1) {
    throw new HttpError(400, "Cannot delete the last administrator account.");
  }

  db.prepare("DELETE FROM users WHERE id = ?").run(adminId);
  res.json({ message: "Administrator account deleted." });
});

export default router;
