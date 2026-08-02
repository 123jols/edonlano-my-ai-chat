"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RoleToggle({ userId, currentRole }: { userId: string; currentRole: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggleRole() {
    setLoading(true);
    const newRole = currentRole === "admin" ? "user" : "admin";

    await fetch("/api/admin/set-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: newRole }),
    });

    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={toggleRole}
      disabled={loading}
      className="text-xs font-medium text-secondary hover:underline disabled:opacity-50"
    >
      {loading ? "..." : currentRole === "admin" ? "Remove admin" : "Make admin"}
    </button>
  );
}