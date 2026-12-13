import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

process.env.DB_PATH = ":memory:";

const { default: app } = await import("./app.js");
const { lastSentOtp } = await import("./otpDelivery.js");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

async function request(method, path, { token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  return { status: response.status, data: await response.json() };
}

const customer = {
  fullName: "Test Customer",
  email: "Customer@Example.com",
  phone: "9876543210",
  password: "Password1!",
  confirmPassword: "Password1!",
};

const billingDetails = {
  fullName: "Test Customer",
  email: "customer@example.com",
  phone: "9876543210",
  address: "12 Green Street",
  city: "Hyderabad",
  state: "Telangana",
  pincode: "500001",
};

const paymentProof = {
  name: "proof.png",
  type: "image/png",
  dataUrl: `data:image/png;base64,${Buffer.from("fake image").toString("base64")}`,
};

describe("Vana Sattvik API", () => {
  let customerToken;
  let adminToken;
  let orderId;

  test("lists the seeded product and gets it by id", async () => {
    const list = await request("GET", "/products");
    assert.equal(list.status, 200);
    assert.equal(list.data.products.length, 1);
    assert.equal(list.data.products[0].name, "Vana Sattvik Moringa Powder");
    assert.equal(list.data.products[0].price, 300);

    const single = await request("GET", "/products/1");
    assert.equal(single.status, 200);
    assert.equal(single.data.product.id, 1);

    assert.equal((await request("GET", "/products/999")).status, 404);
    assert.equal((await request("GET", "/products/abc")).status, 400);
  });

  test("validates registration and rejects duplicates", async () => {
    const invalid = await request("POST", "/auth/register", {
      body: { ...customer, phone: "123" },
    });
    assert.equal(invalid.status, 400);

    const shortPassword = await request("POST", "/auth/register", {
      body: { ...customer, password: "short", confirmPassword: "short" },
    });
    assert.equal(shortPassword.status, 400);

    const longPassword = "é".repeat(40);
    const tooLong = await request("POST", "/auth/register", {
      body: { ...customer, password: longPassword, confirmPassword: longPassword },
    });
    assert.equal(tooLong.status, 400);

    const created = await request("POST", "/auth/register", { body: customer });
    assert.equal(created.status, 201);

    const duplicate = await request("POST", "/auth/register", {
      body: { ...customer, email: "customer@example.com" },
    });
    assert.equal(duplicate.status, 409);
  });

  test("logs in with a hashed password and restores the session", async () => {
    const wrong = await request("POST", "/auth/login", {
      body: { email: customer.email, password: "WrongPass1" },
    });
    assert.equal(wrong.status, 401);

    const login = await request("POST", "/auth/login", {
      body: { email: "customer@example.com", password: customer.password },
    });
    assert.equal(login.status, 200);
    assert.ok(login.data.token);
    assert.equal(login.data.user.email, "customer@example.com");
    assert.equal(login.data.user.password, undefined);
    assert.equal(login.data.user.password_hash, undefined);
    customerToken = login.data.token;

    const me = await request("GET", "/auth/me", { token: customerToken });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.role, "customer");
  });

  test("requires login for the cart", async () => {
    assert.equal((await request("GET", "/cart")).status, 401);
  });

  test("adds, updates and removes cart items", async () => {
    let result = await request("POST", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 2 },
    });
    assert.equal(result.status, 201);
    assert.equal(result.data.items[0].quantity, 2);

    result = await request("POST", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 1 },
    });
    assert.equal(result.data.items[0].quantity, 3);

    result = await request("PUT", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 5 },
    });
    assert.equal(result.data.items[0].quantity, 5);

    result = await request("PUT", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 0 },
    });
    assert.equal(result.status, 400);

    result = await request("DELETE", "/cart", {
      token: customerToken,
      body: { productId: 1 },
    });
    assert.deepEqual(result.data.items, []);

    result = await request("POST", "/cart", {
      token: customerToken,
      body: { productId: 999 },
    });
    assert.equal(result.status, 404);
  });

  test("creates an order from the server-side cart", async () => {
    const empty = await request("POST", "/orders", {
      token: customerToken,
      body: { billingDetails, utrNumber: "UTR1", paymentProof },
    });
    assert.equal(empty.status, 400);

    await request("POST", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 2 },
    });

    const badProof = await request("POST", "/orders", {
      token: customerToken,
      body: {
        billingDetails,
        utrNumber: "UTR1",
        paymentProof: { ...paymentProof, type: "text/plain" },
      },
    });
    assert.equal(badProof.status, 400);

    const badPin = await request("POST", "/orders", {
      token: customerToken,
      body: {
        billingDetails: { ...billingDetails, pincode: "12" },
        utrNumber: "UTR1",
        paymentProof,
      },
    });
    assert.equal(badPin.status, 400);

    const staleTotal = await request("POST", "/orders", {
      token: customerToken,
      body: { billingDetails, utrNumber: "UTR1", paymentProof, expectedTotal: 300 },
    });
    assert.equal(staleTotal.status, 409);

    const created = await request("POST", "/orders", {
      token: customerToken,
      body: { billingDetails, utrNumber: "UTR123", paymentProof, expectedTotal: 600 },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.order.total, 600);
    assert.equal(created.data.order.paymentStatus, "Pending Verification");
    orderId = created.data.order.id;

    const cart = await request("GET", "/cart", { token: customerToken });
    assert.deepEqual(cart.data.items, []);

    const orders = await request("GET", "/orders", { token: customerToken });
    assert.equal(orders.data.orders.length, 1);
    assert.equal(orders.data.orders[0].items[0].quantity, 2);
  });

  test("manages profile and addresses", async () => {
    let result = await request("POST", "/account/addresses", {
      token: customerToken,
      body: billingDetails,
    });
    assert.equal(result.status, 201);
    const addressId = result.data.addresses[0].id;

    result = await request("PUT", `/account/addresses/${addressId}`, {
      token: customerToken,
      body: { ...billingDetails, city: "Warangal" },
    });
    assert.equal(result.data.addresses[0].city, "Warangal");

    result = await request("PUT", "/account/profile", {
      token: customerToken,
      body: { fullName: "Updated Name", email: "updated@example.com", phone: "9123456789" },
    });
    assert.equal(result.status, 200);
    assert.equal(result.data.user.fullName, "Updated Name");
    assert.equal(result.data.user.addresses.length, 1);

    result = await request("DELETE", `/account/addresses/${addressId}`, {
      token: customerToken,
    });
    assert.deepEqual(result.data.addresses, []);
  });

  test("protects admin routes and lets the admin manage the store", async () => {
    assert.equal(
      (await request("GET", "/admin/orders", { token: customerToken })).status,
      403
    );

    const badCode = await request("POST", "/auth/admin/register", {
      body: { ...customer, email: "admin2@example.com", adminCode: "WRONG" },
    });
    assert.equal(badCode.status, 403);

    const login = await request("POST", "/auth/admin/login", {
      body: { email: "admin@vanasattvik.com", password: "Admin123!" },
    });
    assert.equal(login.status, 200);
    adminToken = login.data.token;

    const orders = await request("GET", "/admin/orders", { token: adminToken });
    assert.equal(orders.data.orders.length, 1);
    assert.equal(orders.data.orders[0].customerEmail, "updated@example.com");
    assert.equal(orders.data.orders[0].customerName, "Updated Name");
    assert.equal(orders.data.orders[0].paymentProof.dataUrl, undefined);
    assert.equal(orders.data.orders[0].paymentProof.name, paymentProof.name);

    const proof = await request("GET", `/admin/orders/${orderId}/proof`, {
      token: adminToken,
    });
    assert.equal(proof.status, 200);
    assert.equal(proof.data.paymentProof.dataUrl, paymentProof.dataUrl);
    assert.equal(
      (await request("GET", `/admin/orders/${orderId}/proof`, { token: customerToken }))
        .status,
      403
    );
    assert.equal(
      (await request("GET", "/admin/orders/9999/proof", { token: adminToken })).status,
      404
    );

    const early = await request("PATCH", `/admin/orders/${orderId}/status`, {
      token: adminToken,
      body: { status: "Shipped" },
    });
    assert.equal(early.status, 400);

    const verified = await request("PATCH", `/admin/orders/${orderId}/verify`, {
      token: adminToken,
    });
    assert.equal(verified.data.order.paymentStatus, "Verified");
    assert.equal(verified.data.order.status, "Order Placed");

    const shipped = await request("PATCH", `/admin/orders/${orderId}/status`, {
      token: adminToken,
      body: { status: "Shipped" },
    });
    assert.equal(shipped.data.order.status, "Shipped");

    const product = await request("POST", "/products", {
      token: adminToken,
      body: { name: "New", description: "Desc", price: "150", weight: "50 g" },
    });
    assert.equal(product.status, 201);
    assert.equal(product.data.product.price, 150);

    const customerCreate = await request("POST", "/products", {
      token: customerToken,
      body: { name: "New", description: "Desc", price: 150 },
    });
    assert.equal(customerCreate.status, 403);

    const updated = await request("PUT", `/products/${product.data.product.id}`, {
      token: adminToken,
      body: { ...product.data.product, price: 175 },
    });
    assert.equal(updated.data.product.price, 175);

    const removed = await request("DELETE", `/products/${product.data.product.id}`, {
      token: adminToken,
    });
    assert.equal(removed.status, 200);

    const customers = await request("GET", "/admin/customers", { token: adminToken });
    assert.equal(customers.data.customers.length, 1);

    const admins = await request("GET", "/admin/admins", { token: adminToken });
    assert.equal(admins.data.admins.length, 1);

    const selfDelete = await request(
      "DELETE",
      `/admin/admins/${admins.data.admins[0].id}`,
      { token: adminToken }
    );
    assert.equal(selfDelete.status, 400);

    const missingAdmin = await request("DELETE", "/admin/admins/9999", {
      token: adminToken,
    });
    assert.equal(missingAdmin.status, 404);

    const selfService = await request("DELETE", "/admin/account", {
      token: adminToken,
    });
    assert.equal(selfService.status, 400);

    await request("POST", "/cart", {
      token: customerToken,
      body: { productId: 1, quantity: 1 },
    });
    const second = await request("POST", "/orders", {
      token: customerToken,
      body: {
        billingDetails,
        utrNumber: "UTRDEL",
        paymentProof,
        expectedTotal: 300,
      },
    });
    assert.equal(second.status, 201);
    const deleteTarget = second.data.order.id;

    assert.equal(
      (await request("DELETE", `/admin/orders/${deleteTarget}`, { token: customerToken }))
        .status,
      403
    );
    assert.equal(
      (await request("DELETE", `/orders/${deleteTarget}`, { token: customerToken }))
        .status,
      404
    );
    assert.equal(
      (await request("DELETE", `/admin/orders/${deleteTarget}`)).status,
      401
    );

    assert.equal(
      (await request("DELETE", `/admin/orders/${deleteTarget}`, { token: adminToken }))
        .status,
      200
    );

    const remaining = await request("GET", "/admin/orders", { token: adminToken });
    assert.ok(!remaining.data.orders.some((order) => order.id === deleteTarget));
    assert.equal(remaining.data.orders.length, 1);

    assert.equal(
      (await request("DELETE", `/admin/orders/${deleteTarget}`, { token: adminToken }))
        .status,
      404
    );
  });

  test("deletes a customer account but keeps anonymised orders", async () => {
    const deleted = await request("DELETE", "/account", { token: customerToken });
    assert.equal(deleted.status, 200);

    assert.equal((await request("GET", "/auth/me", { token: customerToken })).status, 401);

    const orders = await request("GET", "/admin/orders", { token: adminToken });
    assert.equal(orders.data.orders[0].customerEmail, null);
    assert.equal(orders.data.orders[0].customerName, "Deleted customer");
    assert.equal(orders.data.orders[0].billingDetails.phone, "");
  });

  test("logs out by revoking the session", async () => {
    await request("POST", "/auth/logout", { token: adminToken });
    assert.equal((await request("GET", "/auth/me", { token: adminToken })).status, 401);
  });

  test("accepts contact messages and lists them for the admin", async () => {
    const invalid = await request("POST", "/contact", {
      body: { name: "Asha", email: "bad", phone: "9876543210", message: "Hello there!" },
    });
    assert.equal(invalid.status, 400);

    const tooShort = await request("POST", "/contact", {
      body: { name: "Asha", email: "asha@example.com", phone: "9876543210", message: "Hi" },
    });
    assert.equal(tooShort.status, 400);

    const sent = await request("POST", "/contact", {
      body: {
        name: "Asha",
        email: "asha@example.com",
        phone: "9876543210",
        message: "Is the moringa powder available?",
      },
    });
    assert.equal(sent.status, 201);

    const adminLogin = await request("POST", "/auth/admin/login", {
      body: { email: "admin@vanasattvik.com", password: "Admin123!" },
    });
    const token = adminLogin.data.token;

    assert.equal((await request("GET", "/admin/messages")).status, 401);
    const messages = await request("GET", "/admin/messages", { token });
    assert.equal(messages.data.messages.length, 1);
    assert.equal(messages.data.messages[0].email, "asha@example.com");

    const removed = await request(
      "DELETE",
      `/admin/messages/${messages.data.messages[0].id}`,
      { token }
    );
    assert.equal(removed.status, 200);
    assert.equal((await request("GET", "/admin/messages", { token })).data.messages.length, 0);

    const message = {
      name: "Asha",
      email: "asha@example.com",
      phone: "9876543210",
      message: "Another question about delivery.",
    };
    for (let sentCount = 1; sentCount < 5; sentCount += 1) {
      assert.equal((await request("POST", "/contact", { body: message })).status, 201);
    }
    assert.equal((await request("POST", "/contact", { body: message })).status, 429);
  });

  test("resets a password with an emailed OTP code", async () => {
    const resetUser = {
      fullName: "Reset User",
      email: "reset@example.com",
      phone: "9000000099",
      password: "OldPass1!",
      confirmPassword: "OldPass1!",
    };
    assert.equal(
      (await request("POST", "/auth/register", { body: resetUser })).status,
      201
    );

    const unknown = await request("POST", "/auth/forgot-password", {
      body: { email: "nobody@example.com", role: "customer" },
    });
    assert.equal(unknown.status, 200);

    const requested = await request("POST", "/auth/forgot-password", {
      body: { email: "reset@example.com", role: "customer" },
    });
    assert.equal(requested.status, 200);
    assert.equal(lastSentOtp.email, "reset@example.com");
    assert.match(lastSentOtp.otp, /^\d{6}$/);

    const wrongCode = await request("POST", "/auth/reset-password", {
      body: {
        email: "reset@example.com",
        role: "customer",
        otp: "000000" === lastSentOtp.otp ? "000001" : "000000",
        password: "NewPass1!",
        confirmPassword: "NewPass1!",
      },
    });
    assert.equal(wrongCode.status, 400);

    const weakPassword = await request("POST", "/auth/reset-password", {
      body: {
        email: "reset@example.com",
        role: "customer",
        otp: lastSentOtp.otp,
        password: "weak",
        confirmPassword: "weak",
      },
    });
    assert.equal(weakPassword.status, 400);

    const mismatch = await request("POST", "/auth/reset-password", {
      body: {
        email: "reset@example.com",
        role: "customer",
        otp: lastSentOtp.otp,
        password: "NewPass1!",
        confirmPassword: "Different1!",
      },
    });
    assert.equal(mismatch.status, 400);

    const reset = await request("POST", "/auth/reset-password", {
      body: {
        email: "reset@example.com",
        role: "customer",
        otp: lastSentOtp.otp,
        password: "NewPass1!",
        confirmPassword: "NewPass1!",
      },
    });
    assert.equal(reset.status, 200);

    assert.equal(
      (
        await request("POST", "/auth/login", {
          body: { email: "reset@example.com", password: "OldPass1!" },
        })
      ).status,
      401
    );

    const login = await request("POST", "/auth/login", {
      body: { email: "reset@example.com", password: "NewPass1!" },
    });
    assert.equal(login.status, 200);

    const reused = await request("POST", "/auth/reset-password", {
      body: {
        email: "reset@example.com",
        role: "customer",
        otp: lastSentOtp.otp,
        password: "Another1!",
        confirmPassword: "Another1!",
      },
    });
    assert.equal(reused.status, 400);
  });

  test("rate limits repeated failed logins", async () => {
    const statuses = [];

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const response = await request("POST", "/auth/admin/login", {
        body: { email: "admin@vanasattvik.com", password: "WrongPass1" },
      });
      statuses.push(response.status);
    }

    assert.ok(statuses.includes(401));
    assert.equal(statuses.at(-1), 429);

    const blocked = await request("POST", "/auth/admin/login", {
      body: { email: "admin@vanasattvik.com", password: "Admin123!" },
    });
    assert.equal(blocked.status, 429);
  });
});
