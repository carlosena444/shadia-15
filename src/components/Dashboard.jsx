import React, { useEffect, useState } from "react";
import api from "../lib/apiClient";
import TableView from "./TableView";
import QRScanner from "./QRScanner";
import GuestsList from "./GuestsList";

export default function Dashboard() {
  const [guests, setGuests] = useState([]);

  useEffect(() => {
    fetchGuests();
    const onUpdated = () => fetchGuests();
    const onArrival = (payload) => console.log("arrival", payload);
    const sock = api.connectSocket(onUpdated, onArrival);
    return () => api.disconnectSocket();
  }, []);

  async function fetchGuests() {
    try {
      const data = await api.getGuests();
      setGuests(data || []);
    } catch (e) {
      console.error(e);
    }
  }

  const total = guests.length;
  const present = guests.filter((g) => g.arrived).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h4 className="font-semibold mb-2">Entradas — Escáner</h4>
          <QRScanner />
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h4 className="font-semibold mb-4">Mesas</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <TableView
                key={i}
                tableNumber={i + 1}
                guests={guests.filter((g) => g.table_number === i + 1)}
              />
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <GuestsList />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h4 className="font-semibold">Resumen</h4>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="col-span-1 text-center p-2 bg-gray-50 rounded">
              <div className="text-xs text-gray-500">Total</div>
              <div className="text-lg font-semibold">{total}</div>
            </div>
            <div className="col-span-1 text-center p-2 bg-green-50 rounded">
              <div className="text-xs text-gray-500">Presentes</div>
              <div className="text-lg font-semibold text-green-700">
                {present}
              </div>
            </div>
            <div className="col-span-1 text-center p-2 bg-red-50 rounded">
              <div className="text-xs text-gray-500">Pendientes</div>
              <div className="text-lg font-semibold text-red-600">
                {total - present}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h4 className="font-semibold">Historial de ingresos</h4>
          <History />
        </div>
      </aside>
    </div>
  );
}

function History() {
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    loadHistory();
  }, []);
  async function loadHistory() {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const data = await fetch(`${API_BASE}/api/history`).then((r) => r.json());
      setLogs(data || []);
    } catch (e) {
      console.error(e);
    }
  }
  return (
    <ul className="text-sm max-h-48 overflow-auto">
      {logs.map((l) => (
        <li key={l.id} className="py-1 border-b last:border-b-0">
          <div className="font-medium">{l.guests?.full_name || "—"}</div>
          <div className="text-xs text-gray-500">
            {new Date(l.created_at).toLocaleString()}
          </div>
        </li>
      ))}
    </ul>
  );
}
