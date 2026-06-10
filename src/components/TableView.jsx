import React from "react";

export default function TableView({ tableNumber, guests }) {
  const arrivedCount = guests.filter((g) => g.arrived).length;
  const full = arrivedCount >= 8;
  const occupancy = Math.min(8, guests.length);
  return (
    <div className="p-3 border rounded bg-white shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-semibold">Mesa {tableNumber}</div>
          <div className="text-xs text-gray-500">
            {guests.length} asignados · Capacidad 8
          </div>
        </div>
        <div className="text-sm font-medium">
          {full ? (
            <span className="text-green-600">Mesa completa</span>
          ) : (
            <span className="text-gray-700">{arrivedCount}/8</span>
          )}
        </div>
      </div>

      <div className="mb-3">
        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-500 h-2"
            style={{ width: `${(arrivedCount / 8) * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {guests.map((g) => (
          <div
            key={g.id}
            className={`p-2 rounded flex items-center justify-between ${g.arrived ? "bg-green-50 border border-green-100" : "bg-red-50 border border-red-100"}`}
          >
            <div className="text-sm truncate">{g.full_name}</div>
            <div
              className={`text-xs font-medium ${g.arrived ? "text-green-700" : "text-red-600"}`}
            >
              {g.arrived ? "Presente" : "Pendiente"}
            </div>
          </div>
        ))}
        {guests.length === 0 && (
          <div className="text-xs text-gray-400">Sin invitados asignados</div>
        )}
      </div>
    </div>
  );
}
