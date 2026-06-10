import { io } from "socket.io-client";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

function authHeaders() {
  // Authentication removed — no Authorization header sent.
  return {};
}

export async function getGuests() {
  const res = await fetch(`${API_BASE}/api/guests`, {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
  if (!res.ok) throw new Error("Failed to fetch guests");
  return res.json();
}

export async function getGuest(id) {
  const res = await fetch(`${API_BASE}/api/guests/${id}`, {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch guest");
  return res.json();
}

export async function createGuest(guest) {
  const res = await fetch(`${API_BASE}/api/guests`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(guest),
  });
  if (!res.ok) throw new Error("Failed to create guest");
  return res.json();
}

export async function updateGuest(id, changes) {
  const res = await fetch(`${API_BASE}/api/guests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(changes),
  });
  if (!res.ok) throw new Error("Failed to update guest");
  return res.json();
}

export async function checkin(id) {
  const res = await fetch(`${API_BASE}/api/checkin`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Checkin failed");
  return data;
}

let socket;
export function connectSocket(onGuestsUpdated, onArrival) {
  if (socket) return socket;
  socket = io(API_BASE);
  socket.on("connect", () => console.log("socket connected", socket.id));
  if (onGuestsUpdated) socket.on("guests_updated", onGuestsUpdated);
  if (onArrival) socket.on("arrival", onArrival);
  return socket;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
  socket = null;
}

export default {
  getGuests,
  createGuest,
  updateGuest,
  checkin,
  connectSocket,
  disconnectSocket,
};
