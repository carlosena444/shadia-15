import React, { useState } from "react";
import api from "../lib/apiClient";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function signIn() {
    setErrorMsg("");
    if (!email || !password) {
      setErrorMsg("Ingresa email y contraseña");
      return;
    }
    setLoading(true);
    try {
      await api.login(email, password);
      // reload to let App pick up session from localStorage
      window.location.reload();
    } catch (e) {
      setErrorMsg(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-center">
          Ingreso administradora
        </h2>
        <div className="space-y-3">
          <input
            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-200"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="relative">
            <input
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
          <button
            onClick={signIn}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded shadow"
          >
            {loading ? "Cargando..." : "Ingresar"}
          </button>
          {errorMsg && (
            <div className="text-sm text-red-600 mt-2">{errorMsg}</div>
          )}
        </div>
      </div>
    </div>
  );
}
