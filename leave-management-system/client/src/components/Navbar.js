import React from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { token, user } = useAuth(); 

  return (
    <Menu mode="horizontal" theme="dark">
      {/* Unauthenticated links */}
      {!token && (
        <>
          <Menu.Item key="register">
            <Link to="/send-temp-password">Register</Link>
          </Menu.Item>
          <Menu.Item key="login">
            <Link to="/">Login</Link>
          </Menu.Item>
        </>
      )}


      {token && (
  <>
    {user?.role === "manager" ? (
      <Menu.Item key="manager-dashboard">
        <Link to="/manager-dashboard">Dashboard</Link>
      </Menu.Item>
    ) : (
      <Menu.Item key="dashboard">
        <Link to="/dashboard">Dashboard</Link>
      </Menu.Item>
    )}

    <Menu.Item key="apply-leave">
      <Link to="/apply-leave">Apply Leave</Link>
    </Menu.Item>


{/* only for manager */}

    {user?.role === "manager" && (
      <Menu.Item key="approval">
        <Link to="/approvals">Approval</Link>
      </Menu.Item>
    )}

    <Menu.Item key="leave-history">
      <Link to="/leave-history">Leave History</Link>
    </Menu.Item>

    <Menu.Item key="logout">
      <Link to="/logout">Logout</Link>
    </Menu.Item>
  </>
)} 
    </Menu>
  );
};

export default Navbar;
