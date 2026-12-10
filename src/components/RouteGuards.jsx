import { Navigate, useLocation } from "react-router-dom";

export function RequireCustomer({ customer, children }) {
  const location = useLocation();

  if (!customer) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return children;
}

export function RequireAdmin({ isAdmin, children }) {
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
