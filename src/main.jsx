import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import GuestView from "./pages/GuestView";
import "./styles/index.css";
import ErrorBoundary from "./components/ErrorBoundary";

const pathname = window.location.pathname;

function renderApp() {
  const match = pathname.match(/^\/guest\/(.+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    createRoot(document.getElementById("root")).render(
      <React.StrictMode>
        <ErrorBoundary>
          <GuestView id={id} />
        </ErrorBoundary>
      </React.StrictMode>,
    );
    return;
  }

  createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>,
  );
}

renderApp();
