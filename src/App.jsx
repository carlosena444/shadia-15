import React from "react";
import RegisterGuest from "./components/RegisterGuest";
import Dashboard from "./components/Dashboard";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between py-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold">Gestión Invitados</h1>
            <div className="text-sm text-gray-500">Fiesta 15 años — Organización</div>
          </div>
        </header>

        <main className="space-y-6">
          <RegisterGuest />
          <Dashboard />
        </main>
      </div>
    </div>
  );
}
