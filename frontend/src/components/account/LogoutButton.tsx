"use client";

import { useState } from "react";
import { api, reloadTo } from "@/lib/orders";

export function LogoutButton() {
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        onClick={async () => {
          const result = await api("/auth/logout", {});
          if (result.ok) reloadTo("/");
          else setError(result.error);
        }}
      >
        Keluar
      </button>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
