import "./App.css";
import "./ProfilePages.css";
import "./pages/FlowPages.css";
import { useState, useEffect } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { api, clearToken, getToken, setToken } from "./api";
import "./SitePages.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { RequireAdmin, RequireCustomer } from "./components/RouteGuards";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";
import MyOrders from "./pages/MyOrders";
import DeleteAccount from "./pages/DeleteAccount";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import BillingDetails from "./pages/BillingDetails";
import Payment from "./pages/Payment";
import OrderSubmitted from "./pages/OrderSubmitted";
import AdminDashboard from "./pages/AdminDashboard";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AdminRegister from "./pages/AdminRegister";
import RoleSelection from "./pages/RoleSelection";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Vana Sattvik Moringa Powder",
    description:
      "Pure, natural moringa powder. 100 g pack, carefully prepared for your everyday routine.",
    price: 300,
    image: "/images/moringa-front.jpg",
    weight: "100 g",
  },
];

const PAGE_TITLES = {
  "/": "Pure Moringa Powder",
  "/products": "Our Products",
  "/about": "About Us",
  "/contact": "Contact Us",
  "/faq": "FAQ",
  "/welcome": "Welcome",
  "/login": "Customer Login",
  "/forgot-password": "Reset Password",
  "/admin/forgot-password": "Reset Administrator Password",
  "/register": "Create Account",
  "/admin/login": "Administrator Login",
  "/admin/register": "Administrator Registration",
  "/admin": "Admin Dashboard",
  "/cart": "Shopping Cart",
  "/checkout": "Billing & Delivery",
  "/checkout/payment": "Payment",
  "/order-submitted": "Order Submitted",
  "/orders": "My Orders",
  "/profile": "My Profile",
  "/addresses": "My Addresses",
  "/delete-account": "Delete My Account",
};

function getPageTitle(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (PAGE_TITLES[path]) return PAGE_TITLES[path];
  if (path.startsWith("/products/")) return "Product Details";
  return "Page Not Found";
}

function SiteLayout({ cartCount, loggedInCustomer, onLogout }) {
  return (
    <>
      <Navbar
        cartCount={cartCount}
        loggedInCustomer={loggedInCustomer}
        onLogout={onLogout}
      />
      <main className="site-main">
        <Outlet />
      </main>
      <Footer loggedInCustomer={loggedInCustomer} onLogout={onLogout} />
    </>
  );
}

function ProductDetailsRoute({ products, productsLoaded, onAddToCart }) {
  const { id } = useParams();
  const product = products.find((item) => String(item.id) === id);

  if (!productsLoaded) return null;

  if (!product) {
    return (
      <NotFound
        title="Product not available"
        message="This product is no longer available. Please explore our other products."
      />
    );
  }

  return (
    <ProductDetails
      key={product.id}
      product={product}
      onAddToCart={onAddToCart}
    />
  );
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cartItems, setCartItems] = useState([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [messages, setMessages] = useState([]);

  const [billingDetails, setBillingDetails] = useState(null);
  const [orders, setOrders] = useState([]);
  const [currentOrderId, setCurrentOrderId] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);

  const [loggedInCustomer, setLoggedInCustomer] = useState(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const [sessionChecked, setSessionChecked] = useState(() => !getToken());

  useEffect(() => {
    document.title = `Vana Sattvik | ${getPageTitle(location.pathname)}`;
  }, [location.pathname]);

  useEffect(() => {
    if (!sessionChecked) return;

    if (location.hash) {
      const timer = setTimeout(() => {
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);

      return () => clearTimeout(timer);
    }

    window.scrollTo(0, 0);
  }, [location.pathname, location.hash, location.key, sessionChecked]);

  const loadCustomerData = async () => {
    const [cart, customerOrderList] = await Promise.all([
      api.getCart(),
      api.getOrders(),
    ]);

    setCartItems(cart);
    setOrders(customerOrderList);
  };

  const loadAdminData = async () => {
    const [allOrders, allCustomers, allProducts, allMessages, allAdmins] =
      await Promise.all([
        api.admin.getOrders(),
        api.admin.getCustomers(),
        api.getProducts(),
        api.admin.getMessages(),
        api.admin.getAdmins(),
      ]);

    setOrders(allOrders);
    setCustomers(allCustomers);
    setProducts(allProducts);
    setMessages(allMessages);
    setAdmins(allAdmins);
  };

  const resetSessionState = () => {
    clearToken();
    setLoggedInCustomer(null);
    setIsAdminLoggedIn(false);
    setCartItems([]);
    setOrders([]);
    setCustomers([]);
    setAdmins([]);
    setMessages([]);
    setBillingDetails(null);
    setCurrentOrderId(null);
  };

  // LOAD PRODUCTS AND RESTORE SAVED LOGIN
  useEffect(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch((error) => console.error(error))
      .finally(() => setProductsLoaded(true));

    if (!getToken()) return;

    const restoreSession = async () => {
      try {
        const user = await api.me();

        if (user.role === "admin") {
          await loadAdminData();
          setIsAdminLoggedIn(true);
        } else {
          await loadCustomerData();
          setLoggedInCustomer(user);
        }
      } catch (error) {
        console.error(error);
        resetSessionState();
      } finally {
        setSessionChecked(true);
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    // The server clears the cart when the order is created. Clear the local
    // cart only after /order-submitted commits — doing it earlier would make
    // the checkout guards see an empty cart and redirect away first.
    if (location.pathname !== "/order-submitted") return;

    const timer = setTimeout(() => setCartItems([]), 0);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const moringaProduct =
    products.find((product) => product.id === 1) ||
    products[0] ||
    INITIAL_PRODUCTS[0];

  // CUSTOMER REGISTRATION
  const handleRegister = async (details) => {
    try {
      const result = await api.register(details);
      alert(result.message);
      navigate("/login", { state: location.state });
    } catch (error) {
      alert(error.message);
    }
  };

  // CUSTOMER LOGIN
  const handleCustomerLogin = async (details) => {
    try {
      const { token, user } = await api.login(details);
      resetSessionState();
      setToken(token);
      await loadCustomerData();
      setLoggedInCustomer(user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (error) {
      clearToken();
      alert(error.message);
    }
  };

  // CUSTOMER PROFILE UPDATE
  const handleProfileSave = async (updatedDetails) => {
    try {
      const updatedCustomer = await api.updateProfile(updatedDetails);
      setLoggedInCustomer(updatedCustomer);
      setOrders(await api.getOrders());

      alert("Profile updated successfully.");
      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  const setCustomerAddresses = (addresses) => {
    setLoggedInCustomer((previous) => ({ ...previous, addresses }));
  };

  // SAVE CUSTOMER ADDRESS
  const handleSaveAddress = async (address) => {
    const addressExists = (loggedInCustomer.addresses || []).some(
      (item) => item.id === address.id
    );

    try {
      setCustomerAddresses(
        addressExists
          ? await api.updateAddress(address.id, address)
          : await api.addAddress(address)
      );
      alert("Address saved successfully.");
      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  // DELETE CUSTOMER ADDRESS
  const handleDeleteAddress = async (addressId) => {
    try {
      setCustomerAddresses(await api.deleteAddress(addressId));
    } catch (error) {
      alert(error.message);
    }
  };

  // CUSTOMER ACCOUNT DELETION
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Delete your customer account? Your profile and saved addresses will be removed. Order and payment records will be retained without your customer contact details."
    );

    if (!confirmed) return;

    try {
      await api.deleteAccount();
    } catch (error) {
      alert(error.message);
      return;
    }

    resetSessionState();

    alert("Your customer account has been deleted.");
    navigate("/welcome");
  };

  // ADMIN REGISTRATION
  const handleAdminRegister = async (details) => {
    try {
      const result = await api.adminRegister(details);
      alert(result.message);
      navigate("/admin/login");
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN LOGIN
  const handleAdminLogin = async (details) => {
    try {
      const { token } = await api.adminLogin(details);
      resetSessionState();
      setToken(token);
      await loadAdminData();
      setIsAdminLoggedIn(true);
      navigate("/admin");
    } catch (error) {
      clearToken();
      alert(error.message);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    api.logout().catch(() => {});
    resetSessionState();

    navigate("/welcome");
  };

  // VIEW PRODUCT
  const handleViewProduct = (product) => {
    navigate(`/products/${product.id}`);
  };

  // ADD PRODUCT TO CART
  const handleAddToCart = async (product, quantity) => {
    if (!loggedInCustomer) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    try {
      setCartItems(await api.addToCart(product.id, quantity));
      navigate("/cart");
    } catch (error) {
      alert(error.message);
    }
  };

  // UPDATE CART QUANTITY
  const handleUpdateQuantity = async (id, quantity) => {
    if (quantity < 1) return;

    try {
      setCartItems(await api.updateCartItem(id, quantity));
    } catch (error) {
      alert(error.message);
    }
  };

  // REMOVE CART ITEM
  const handleRemoveItem = async (id) => {
    try {
      setCartItems(await api.removeCartItem(id));
    } catch (error) {
      alert(error.message);
    }
  };

  // BILLING
  const handleBillingContinue = async (details) => {
    setBillingDetails(details);

    const existingAddresses = loggedInCustomer.addresses || [];

    const sameAddress = existingAddresses.some(
      (item) =>
        item.address.trim().toLowerCase() ===
          details.address.trim().toLowerCase() &&
        item.city.trim().toLowerCase() ===
          details.city.trim().toLowerCase() &&
        item.state.trim().toLowerCase() ===
          details.state.trim().toLowerCase() &&
        item.pincode === details.pincode
    );

    if (!sameAddress) {
      try {
        setCustomerAddresses(
          await api.addAddress({
            fullName: details.fullName,
            phone: details.phone,
            address: details.address,
            city: details.city,
            state: details.state,
            pincode: details.pincode,
          })
        );
      } catch (error) {
        alert(error.message);
        return;
      }
    }

    navigate("/checkout/payment");
  };

  // PAYMENT SUBMISSION
  const handlePaymentSubmit = async (paymentDetails) => {
    const proof = paymentDetails.file || paymentDetails;

    try {
      const newOrder = await api.createOrder({
        billingDetails,
        utrNumber: paymentDetails.utr || "",
        expectedTotal: cartTotal,
        paymentProof: {
          name: proof.name || "Payment proof",
          type: proof.type || "",
          dataUrl: paymentDetails.dataUrl || proof.dataUrl || null,
        },
      });

      setOrders((previousOrders) => [...previousOrders, newOrder]);
      setCurrentOrderId(newOrder.id);

      navigate("/order-submitted");
    } catch (error) {
      alert(error.message);
    }
  };

  const replaceOrder = (updatedOrder) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === updatedOrder.id ? updatedOrder : order
      )
    );
  };

  // ADMIN: LOAD PAYMENT PROOF
  const handleLoadPaymentProof = async (orderId) => {
    try {
      return await api.admin.getPaymentProof(orderId);
    } catch (error) {
      alert(error.message);
      return null;
    }
  };

  // CONTACT FORM
  const handleSendContactMessage = async (details) => {
    const result = await api.sendContactMessage(details);
    return result.message;
  };

  // ADMIN: DELETE CONTACT MESSAGE
  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message?")) return;

    try {
      await api.admin.deleteMessage(messageId);
      setMessages((previous) =>
        previous.filter((message) => message.id !== messageId)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: VERIFY PAYMENT
  const handleVerifyPayment = async (orderId) => {
    try {
      replaceOrder(await api.admin.verifyPayment(orderId));
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: REJECT PAYMENT
  const handleRejectPayment = async (orderId, reason = "") => {
    try {
      replaceOrder(await api.admin.rejectPayment(orderId, reason));
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: UPDATE ORDER STATUS
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      replaceOrder(await api.admin.updateOrderStatus(orderId, newStatus));
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: DELETE ORDER
  const handleAdminDeleteOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      await api.admin.deleteOrder(orderId);
      setOrders((previous) =>
        previous.filter((order) => order.id !== orderId)
      );
      setCurrentOrderId((previous) =>
        previous === orderId ? null : previous
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: DELETE CUSTOMER
  const handleAdminDeleteCustomer = async (customerId) => {
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) return;

    const confirmed = window.confirm(
      `Delete the customer account for ${customer.fullName}? Existing order records will be retained.`
    );

    if (!confirmed) return;

    try {
      await api.admin.deleteCustomer(customerId);

      const [allOrders, allCustomers] = await Promise.all([
        api.admin.getOrders(),
        api.admin.getCustomers(),
      ]);

      setOrders(allOrders);
      setCustomers(allCustomers);
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: DELETE ADMIN ACCOUNT
  const handleAdminDeleteAdmin = async (adminId) => {
    const admin = admins.find((item) => item.id === adminId);
    if (!admin) return;

    const confirmed = window.confirm(
      `Delete the administrator account for ${admin.fullName}? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.admin.deleteAdmin(adminId);
      setAdmins((previous) =>
        previous.filter((item) => item.id !== adminId)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // ADMIN: DELETE OWN ACCOUNT
  const handleAdminDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Delete your administrator account? You will be logged out and will no longer be able to access the admin dashboard."
    );

    if (!confirmed) return;

    try {
      await api.admin.deleteOwnAccount();
    } catch (error) {
      alert(error.message);
      return;
    }

    resetSessionState();

    alert("Your administrator account has been deleted.");
    navigate("/welcome");
  };

  // ADMIN: ADD PRODUCT
  const handleAddProduct = async (productDetails) => {
    try {
      const newProduct = await api.admin.createProduct(productDetails);
      setProducts((previous) => [...previous, newProduct]);
      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  // ADMIN: UPDATE PRODUCT
  const handleUpdateProduct = async (productDetails) => {
    try {
      const updatedProduct = await api.admin.updateProduct(productDetails);

      setProducts((previous) =>
        previous.map((product) =>
          product.id === updatedProduct.id ? updatedProduct : product
        )
      );

      setCartItems((previous) =>
        previous.map((item) =>
          item.id === updatedProduct.id
            ? { ...updatedProduct, quantity: item.quantity }
            : item
        )
      );

      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  // ADMIN: DELETE PRODUCT
  const handleDeleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product from the catalogue?"
    );

    if (!confirmed) return;

    try {
      await api.admin.deleteProduct(productId);
    } catch (error) {
      alert(error.message);
      return;
    }

    setProducts((previous) =>
      previous.filter((product) => product.id !== productId)
    );

    setCartItems((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const customerOrders = orders.filter(
    (order) =>
      order.customerEmail?.toLowerCase() ===
      loggedInCustomer?.email?.toLowerCase()
  );

  if (!sessionChecked) {
    return null;
  }

  const requireCustomer = (element) => (
    <RequireCustomer customer={loggedInCustomer}>{element}</RequireCustomer>
  );

  return (
    <Routes>
      <Route
        path="/welcome"
        element={
          <RoleSelection
            onSelectCustomer={() => navigate("/login")}
            onSelectAdmin={() => navigate("/admin/login")}
          />
        }
      />

      <Route
        path="/register"
        element={
          loggedInCustomer ? (
            <Navigate to="/" replace />
          ) : (
            <Register
              onRegister={handleRegister}
              onGoToLogin={() => navigate("/login", { state: location.state })}
            />
          )
        }
      />

      <Route
        path="/login"
        element={
          loggedInCustomer ? (
            <Navigate to={location.state?.from || "/"} replace />
          ) : (
            <Login
              notice={
                location.state?.from
                  ? "Please login to continue."
                  : ""
              }
              onLogin={handleCustomerLogin}
              onGoToRegister={() =>
                navigate("/register", { state: location.state })
              }
              onBack={() => navigate("/welcome")}
            />
          )
        }
      />

      <Route
        path="/forgot-password"
        element={
          <ForgotPassword
            role="customer"
            onBack={() => navigate("/login")}
          />
        }
      />

      <Route
        path="/admin/forgot-password"
        element={
          <ForgotPassword
            role="admin"
            onBack={() => navigate("/admin/login")}
          />
        }
      />

      <Route
        path="/admin/login"
        element={
          isAdminLoggedIn ? (
            <Navigate to="/admin" replace />
          ) : (
            <AdminLogin
              onLogin={handleAdminLogin}
              onBack={() => navigate("/welcome")}
              onGoToRegister={() => navigate("/admin/register")}
            />
          )
        }
      />

      <Route
        path="/admin/register"
        element={
          <AdminRegister
            onRegister={handleAdminRegister}
            onGoToLogin={() => navigate("/admin/login")}
            onBack={() => navigate("/welcome")}
          />
        }
      />

      <Route
        path="/admin"
        element={
          <RequireAdmin isAdmin={isAdminLoggedIn}>
            <AdminDashboard
              orders={orders}
              customers={customers}
              admins={admins}
              products={products}
              messages={messages}
              onVerifyPayment={handleVerifyPayment}
              onLoadPaymentProof={handleLoadPaymentProof}
              onRejectPayment={handleRejectPayment}
              onUpdateStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleAdminDeleteOrder}
              onDeleteCustomer={handleAdminDeleteCustomer}
              onDeleteAdmin={handleAdminDeleteAdmin}
              onDeleteAccount={handleAdminDeleteAccount}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onDeleteMessage={handleDeleteMessage}
              onLogout={handleLogout}
            />
          </RequireAdmin>
        }
      />

      <Route
        element={
          <SiteLayout
            cartCount={cartCount}
            loggedInCustomer={loggedInCustomer}
            onLogout={handleLogout}
          />
        }
      >
        <Route
          index
          element={
            <Home product={moringaProduct} onViewProduct={handleViewProduct} />
          }
        />
        <Route
          path="/products"
          element={
            <Products products={products} onViewProduct={handleViewProduct} />
          }
        />
        <Route
          path="/products/:id"
          element={
            <ProductDetailsRoute
              products={products}
              productsLoaded={productsLoaded}
              onAddToCart={handleAddToCart}
            />
          }
        />
        <Route path="/about" element={<About />} />
        <Route
          path="/contact"
          element={<Contact onSend={handleSendContactMessage} />}
        />
        <Route path="/faq" element={<FAQ />} />

        <Route
          path="/cart"
          element={requireCustomer(
            <Cart
              cartItems={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onContinueShopping={() => navigate("/products")}
              onCheckout={() => navigate("/checkout")}
            />
          )}
        />
        <Route
          path="/checkout"
          element={requireCustomer(
            cartItems.length === 0 ? (
              <Navigate to="/cart" replace />
            ) : (
              <BillingDetails
                cartTotal={cartTotal}
                customer={loggedInCustomer}
                addresses={loggedInCustomer?.addresses || []}
                onContinue={handleBillingContinue}
              />
            )
          )}
        />
        <Route
          path="/checkout/payment"
          element={requireCustomer(
            !billingDetails || cartItems.length === 0 ? (
              <Navigate to="/checkout" replace />
            ) : (
              <Payment
                cartTotal={cartTotal}
                onSubmitProof={handlePaymentSubmit}
                onBack={() => navigate("/checkout")}
              />
            )
          )}
        />
        <Route
          path="/order-submitted"
          element={requireCustomer(
            currentOrderId ? (
              <OrderSubmitted
                orderId={currentOrderId}
                onViewOrders={() => navigate("/orders")}
                onGoHome={() => navigate("/")}
              />
            ) : (
              <Navigate to="/orders" replace />
            )
          )}
        />
        <Route
          path="/orders"
          element={requireCustomer(<MyOrders customerOrders={customerOrders} />)}
        />
        <Route
          path="/profile"
          element={requireCustomer(
            <Profile
              key={loggedInCustomer?.email}
              customer={loggedInCustomer}
              onSave={handleProfileSave}
            />
          )}
        />
        <Route
          path="/addresses"
          element={requireCustomer(
            <Addresses
              addresses={loggedInCustomer?.addresses || []}
              onSave={handleSaveAddress}
              onDelete={handleDeleteAddress}
            />
          )}
        />
        <Route
          path="/delete-account"
          element={requireCustomer(
            <DeleteAccount onDelete={handleDeleteAccount} />
          )}
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
