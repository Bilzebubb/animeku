import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { refreshSources } from "./services/api/sources";
import { installNativeFeel } from "./nativeFeel";
import "./index.css";

installNativeFeel();

const queryClient = new QueryClient();

// Domain sumber pindah → ambil ulang semua data (termasuk yang gagal karena domain lama).
void refreshSources().then((changed) => {
  if (changed) void queryClient.invalidateQueries();
});

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
