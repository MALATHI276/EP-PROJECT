export const TOKEN_KEY = "vanaSattvikToken";

// Tokens live in sessionStorage so each browser tab keeps its own
// independent login session. A one-time migration moves any token saved
// by the previous localStorage implementation into this tab.
const LEGACY_TOKEN_KEY = "vanaSattvikToken.localStorage";

if (
  typeof window !== "undefined" &&
  !sessionStorage.getItem(TOKEN_KEY) &&
  localStorage.getItem(TOKEN_KEY)
) {
  sessionStorage.setItem(TOKEN_KEY, localStorage.getItem(TOKEN_KEY));
  localStorage.setItem(LEGACY_TOKEN_KEY, localStorage.getItem(TOKEN_KEY));
  localStorage.removeItem(TOKEN_KEY);
}

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();

  let response;

  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Unable to reach the Vana Sattvik server. Please check your connection and try again."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong. Please try again.");
    error.status = response.status;
    throw error;
  }

  return data;
}

const formatDate = (value) => (value ? new Date(value).toLocaleString() : value);

const normalizeOrder = (order) => ({
  ...order,
  createdAt: formatDate(order.createdAt),
  verifiedAt: formatDate(order.verifiedAt),
});

const normalizeUser = (user) => ({
  ...user,
  createdAt: formatDate(user.createdAt),
});

export const api = {
  register: (details) =>
    request("/auth/register", { method: "POST", body: details }),
  login: async (details) => {
    const data = await request("/auth/login", { method: "POST", body: details });
    return { token: data.token, user: normalizeUser(data.user) };
  },
  adminRegister: (details) =>
    request("/auth/admin/register", { method: "POST", body: details }),
  adminLogin: async (details) => {
    const data = await request("/auth/admin/login", {
      method: "POST",
      body: details,
    });
    return { token: data.token, user: normalizeUser(data.user) };
  },
  me: async () => normalizeUser((await request("/auth/me")).user),
  logout: () => request("/auth/logout", { method: "POST" }),
  forgotPassword: (details) =>
    request("/auth/forgot-password", { method: "POST", body: details }),
  resetPassword: (details) =>
    request("/auth/reset-password", { method: "POST", body: details }),

  getProducts: async () => (await request("/products")).products,
  getProduct: async (id) => (await request(`/products/${id}`)).product,

  getCart: async () => (await request("/cart")).items,
  addToCart: async (productId, quantity) =>
    (await request("/cart", { method: "POST", body: { productId, quantity } }))
      .items,
  updateCartItem: async (productId, quantity) =>
    (await request("/cart", { method: "PUT", body: { productId, quantity } }))
      .items,
  removeCartItem: async (productId) =>
    (await request("/cart", { method: "DELETE", body: { productId } })).items,

  getOrders: async () => (await request("/orders")).orders.map(normalizeOrder),
  createOrder: async (details) =>
    normalizeOrder(
      (await request("/orders", { method: "POST", body: details })).order
    ),

  updateProfile: async (details) =>
    normalizeUser(
      (await request("/account/profile", { method: "PUT", body: details })).user
    ),
  deleteAccount: () => request("/account", { method: "DELETE" }),
  addAddress: async (address) =>
    (await request("/account/addresses", { method: "POST", body: address }))
      .addresses,
  updateAddress: async (id, address) =>
    (
      await request(`/account/addresses/${id}`, {
        method: "PUT",
        body: address,
      })
    ).addresses,
  deleteAddress: async (id) =>
    (await request(`/account/addresses/${id}`, { method: "DELETE" })).addresses,

  sendContactMessage: (details) =>
    request("/contact", { method: "POST", body: details }),

  admin: {
    getMessages: async () => (await request("/admin/messages")).messages,
    deleteMessage: (messageId) =>
      request(`/admin/messages/${messageId}`, { method: "DELETE" }),
    getOrders: async () =>
      (await request("/admin/orders")).orders.map(normalizeOrder),
    deleteOrder: (orderId) =>
      request(`/admin/orders/${orderId}`, { method: "DELETE" }),
    getPaymentProof: async (orderId) =>
      (await request(`/admin/orders/${orderId}/proof`)).paymentProof,
    verifyPayment: async (orderId) =>
      normalizeOrder(
        (await request(`/admin/orders/${orderId}/verify`, { method: "PATCH" }))
          .order
      ),
    rejectPayment: async (orderId, reason) =>
      normalizeOrder(
        (
          await request(`/admin/orders/${orderId}/reject`, {
            method: "PATCH",
            body: { reason },
          })
        ).order
      ),
    updateOrderStatus: async (orderId, status) =>
      normalizeOrder(
        (
          await request(`/admin/orders/${orderId}/status`, {
            method: "PATCH",
            body: { status },
          })
        ).order
      ),
    getCustomers: async () =>
      (await request("/admin/customers")).customers.map(normalizeUser),
    deleteCustomer: (customerId) =>
      request(`/admin/customers/${customerId}`, { method: "DELETE" }),
    getAdmins: async () =>
      (await request("/admin/admins")).admins.map(normalizeUser),
    deleteAdmin: (adminId) =>
      request(`/admin/admins/${adminId}`, { method: "DELETE" }),
    deleteOwnAccount: () => request("/admin/account", { method: "DELETE" }),
    createProduct: async (product) =>
      (await request("/products", { method: "POST", body: product })).product,
    updateProduct: async (product) =>
      (
        await request(`/products/${product.id}`, {
          method: "PUT",
          body: product,
        })
      ).product,
    deleteProduct: (productId) =>
      request(`/products/${productId}`, { method: "DELETE" }),
  },
};
