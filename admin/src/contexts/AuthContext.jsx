import { Navigate } from "react-router-dom";

const withAuth = (Component) => {
  return (props) => {
    const token = localStorage.getItem("token");
    return token ? <Component {...props} /> : <Navigate to="/" />;
  };
};

export default withAuth;
