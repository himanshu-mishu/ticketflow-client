import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingScreen } from "./ui/spinner";

export default function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen label="Checking authentication..." />;
  }

  if (user) {
    const from = location.state?.from;

    return (
      <Navigate
        to={typeof from === "string" && from.startsWith("/") ? from : "/dashboard"}
        replace
      />
    );
  }

  return children;
}
