import React from "react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const nav = useNavigate();
  return (
    <div style={{ padding: 20 }}>
      <h2>Unauthorized</h2>
      <p>You don't have permission to access this page.</p>
      <button onClick={() => nav("/login")}>Back to Login</button>
    </div>
  );
}
