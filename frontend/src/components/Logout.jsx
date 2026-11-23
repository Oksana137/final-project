import { useNavigate } from "react-router-dom";
import { deleteToken } from "../units/storage";
import { AuthContext } from "../contexts/AuthContext";
import { useContext } from "react";

const Logout = () => {
  const navigate = useNavigate();
  const { setIsAuth } = useContext(AuthContext);

  const handleLogout = () => {
    deleteToken();
    setIsAuth(false);
    navigate("/login");
  };

  return (
    <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm w-full justify-start rounded-lg">
      Log out
    </button>
  );
};

export default Logout;
