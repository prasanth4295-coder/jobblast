import React from "react";
import ReactDOM from "react-dom/client";
import JobBlastApp from "./App.jsx";

// JobBlast.jsx was originally built for the Claude.ai artifact environment,
// which provides a `window.storage` API for cross-session persistence.
// That API doesn't exist in a normal browser, so we shim it here with
// localStorage using the exact same async {get,set,delete,list} shape —
// meaning App.jsx needed zero changes to work standalone.
if (!window.storage) {
  window.storage = {
    async get(key) {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return { key, value: raw, shared: false };
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      return { key, value, shared: false };
    },
    async delete(key) {
      const existed = localStorage.getItem(key) !== null;
      localStorage.removeItem(key);
      return { key, deleted: existed, shared: false };
    },
    async list(prefix = "") {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith(prefix));
      return { keys, prefix, shared: false };
    },
  };
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <JobBlastApp />
  </React.StrictMode>
);
