import React, { useState } from "react";
import api from "../lib/apiClient";
import QRCode from "qrcode";

export default function RegisterGuest() {
  const [name, setName] = useState("");
  const [tableNum, setTableNum] = useState(1);
  const [saving, setSaving] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    setSaving(true);
    const id = crypto.randomUUID();
    const frontendBase = import.meta.env.VITE_APP_URL || window.location.origin;
    const qrText = `${frontendBase.replace(/\/$/, "")}/guest/${id}`;
    const qrData = await QRCode.toDataURL(qrText);
    try {
      await api.createGuest({
        id,
        full_name: name,
        table_number: tableNum,
        qr_code: qrText,
      });
    } catch (err) {
      console.error(err);
    }
    setName("");
    setTableNum(1);
    setSaving(false);
  }

  return (
    <section className="bg-white p-4 rounded-lg shadow">
      <h3 className="font-semibold mb-3">Registrar invitado</h3>
      <form
        onSubmit={handleRegister}
        className="flex gap-3 flex-col sm:flex-row items-center"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre completo"
          className="flex-1 p-3 border rounded focus:outline-none focus:ring-2 focus:ring-green-100"
        />
        <select
          value={tableNum}
          onChange={(e) => setTableNum(Number(e.target.value))}
          className="p-3 border rounded"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <option key={i} value={i + 1}>
              Mesa {i + 1}
            </option>
          ))}
        </select>
        <button
          disabled={saving}
          className="bg-green-600 text-white px-4 py-2 rounded shadow-sm"
        >
          {saving ? "Guardando..." : "Registrar"}
        </button>
      </form>
      <p className="mt-2 text-xs text-gray-500">
        Capacidad por mesa: 8 personas. QR generado automáticamente.
      </p>
    </section>
  );
}
