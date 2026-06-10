import React, { useEffect, useState } from "react";
import api from "../lib/apiClient";

export default function GuestView({ id }) {
  const [guest, setGuest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [msg, setMsg] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const g = await api.getGuest(id);
        if (!mounted) return;
        if (!g) return (setError("Invitado no encontrado"), setLoading(false));
        setGuest(g);
        setLoading(false);
        // Auto-checkin: if not arrived, mark as arrived
        if (!g.arrived) {
          setChecking(true);
          try {
            await api.checkin(id);
            const refreshed = await api.getGuest(id);
            setGuest(refreshed);
          } catch (err) {
            // ignore checkin errors, show message
            console.error(err);
          } finally {
            setChecking(false);
          }
        }
      } catch (e) {
        setError(String(e));
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <div className="p-6">Cargando invitado...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded shadow max-w-md w-full">
        <h2 className="text-xl font-semibold mb-2">Información de invitado</h2>
        <div className="text-sm text-gray-600 mb-4">
          Nombre: <strong>{guest.full_name}</strong>
        </div>
        <div className="text-sm text-gray-600 mb-4">
          Mesa: <strong>{guest.table_number}</strong>
        </div>
        <div className="mb-4">
          Status:{" "}
          {guest.arrived ? (
            <span className="text-green-600 font-semibold">Ha llegado</span>
          ) : checking ? (
            "Marcando llegada..."
          ) : (
            "No ha llegado"
          )}
        </div>
        {!guest.arrived && !checking && (
          <div className="mb-3">
            <button
              onClick={async () => {
                if (!confirm("Confirmar: marcar llegada de este invitado?"))
                  return;
                setMsg(null);
                setChecking(true);
                try {
                  await api.checkin(id);
                  const refreshed = await api.getGuest(id);
                  setGuest(refreshed);
                  setMsg("Llegada registrada correctamente.");
                } catch (e) {
                  setMsg(e.message || "Error al marcar llegada");
                } finally {
                  setChecking(false);
                }
              }}
              className="bg-blue-600 text-white px-3 py-1 rounded shadow-sm"
            >
              Marcar llegada
            </button>
          </div>
        )}
        {msg && <div className="text-sm text-gray-700 mb-2">{msg}</div>}
        {guest.arrival_time && (
          <div className="text-xs text-gray-500">
            Llegada: {new Date(guest.arrival_time).toLocaleString()}
          </div>
        )}
        <div className="mt-4">
          <a className="text-sm text-blue-600" href="/">
            Volver al sitio
          </a>
        </div>
      </div>
    </div>
  );
}
