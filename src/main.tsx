import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// PWA: in Vite this virtual import is provided by vite-plugin-pwa
import { registerSW } from "virtual:pwa-register";
registerSW();
const updateSW = registerSW({
  onNeedRefresh() {
    // show a simple in-app toast / button
    const ok = confirm("A new version is available. Update now?");
    if (ok) updateSW(true); // reloads to activate the new SW
  },
  onOfflineReady() {
    console.log("App ready to work offline");
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
