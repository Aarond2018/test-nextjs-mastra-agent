"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { User } from "firebase/auth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const userRef = useRef<User | null>(null);

  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [fetching, setFetching] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const handleSubmit = async () => {
    if (!message.trim() || !userRef.current) return;

    setFetching(true);
    setResponse("");

    const token = await userRef.current.getIdToken(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message }),
    });

    if (res.status === 403) {
      setForbidden(true);
      setFetching(false);
      return;
    }

    const data = await res.json();
    setResponse(data.response ?? data.error);
    setFetching(false);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (loading || !user) return null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 gap-6">
      <div className="w-full max-w-lg flex justify-between items-center">
        <h1 className="text-2xl font-bold">Weather Agent</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user.email}</span>
          <button
            onClick={handleSignOut}
            className="text-sm text-red-500 hover:underline"
          >
            Sign out
          </button>
        </div>
      </div>

      {forbidden && (
        <div className="w-full max-w-lg border border-red-300 rounded p-4 bg-red-50 text-sm text-red-700">
          You do not have access to this agent. Please contact the
          administrator.
        </div>
      )}

      <textarea
        className="w-full max-w-lg border rounded p-3 text-sm"
        rows={3}
        placeholder="Ask about the weather anywhere..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={fetching}
        className="bg-blue-600 text-white px-6 py-2 rounded disabled:opacity-50"
      >
        {fetching ? "Thinking..." : "Send"}
      </button>

      {response && (
        <div className="w-full max-w-lg border rounded p-4 bg-gray-50 text-sm">
          {response}
        </div>
      )}
    </main>
  );
}
