"use client";

import { useEffect, useState } from "react";

type HelloResponse = {
  message: string;
  lang: string;
  runtime: string;
  os: string;
  arch: string;
  pid: number;
  time: string;
};

type EchoResponse = {
  lang: string;
  runtime: string;
  received: Record<string, unknown>;
};

type ItemResponse = {
  id: string;
  lang: string;
  runtime: string;
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export function GoDemo() {
  const [name, setName] = useState("world");
  const [hello, setHello] = useState<HelloResponse | null>(null);
  const [helloMs, setHelloMs] = useState<number | null>(null);
  const [avgMs, setAvgMs] = useState<number | null>(null);
  const [bench, setBench] = useState<string | null>(null);
  const [echo, setEcho] = useState<EchoResponse | null>(null);
  const [itemId, setItemId] = useState("42");
  const [item, setItem] = useState<ItemResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const helloUrl = `/api/hello?name=${encodeURIComponent(name || "world")}`;

  async function pingHello(): Promise<number | null> {
    const start = performance.now();
    try {
      const data = await fetchJson<HelloResponse>(helloUrl);
      const ms = performance.now() - start;
      setHello(data);
      setHelloMs(ms);
      setError(null);
      return ms;
    } catch (e) {
      setError(String(e));
      return null;
    }
  }

  useEffect(() => {
    let live = true;
    void fetchJson<HelloResponse>("/api/hello")
      .then((data) => live && setHello(data))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  async function benchmark() {
    const rounds = 20;
    setBench(`running… 0/${rounds}`);
    let total = 0;
    let done = 0;
    for (let i = 0; i < rounds; i++) {
      const ms = await pingHello();
      if (ms !== null) {
        total += ms;
        done++;
      }
      setBench(`running… ${i + 1}/${rounds}`);
    }
    if (done) setAvgMs(total / done);
    setBench(null);
  }

  async function postEcho() {
    try {
      const data = await fetchJson<EchoResponse>("/api/echo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hello: "go", from: "nextjs homepage" }),
      });
      setEcho(data);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  async function fetchItem() {
    try {
      const data = await fetchJson<ItemResponse>(
        `/api/items/${encodeURIComponent(itemId || "42")}`,
      );
      setItem(data);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  const btn =
    "flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium";
  const btnDark = `${btn} bg-black text-white dark:bg-zinc-50 dark:text-black`;
  const btnLight = `${btn} border border-black/[.12] text-black dark:border-white/[.18] dark:text-zinc-50`;

  return (
    <section className="flex w-full max-w-2xl flex-col gap-4">
      <div className="text-center sm:text-left">
        <h2 className="text-xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Every API route here is Go
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          There is no <code className="font-mono">route.ts</code> in this app.
          All three endpoints below are <code className="font-mono">route.go</code>{" "}
          files, compiled into one native Go executable by{" "}
          <code className="font-mono">next build</code>. When the runtime says{" "}
          <code className="font-mono">go1.x</code>, that response really came from
          Go — locally and on Vercel.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-4 text-left dark:border-white/[.12] dark:bg-zinc-900">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-black dark:text-zinc-50">
            GET /api/hello
          </h3>
          <code className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            app/api/hello/route.go
          </code>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="your name"
            className="h-10 rounded-full border border-black/[.12] bg-transparent px-4 text-sm text-black outline-none dark:border-white/[.18] dark:text-zinc-50"
          />
          <button type="button" onClick={() => void pingHello()} className={btnDark}>
            Ping Go
          </button>
          <button
            type="button"
            disabled={bench !== null}
            onClick={() => void benchmark()}
            className={`${btnLight} disabled:opacity-50`}
          >
            {bench ?? "Benchmark ×20"}
          </button>
        </div>
        {hello ? (
          <>
            <p className="mt-3 font-mono text-sm text-black dark:text-zinc-50">
              {hello.runtime} · pid {hello.pid} · {hello.os}/{hello.arch}
              {helloMs !== null && <> · {helloMs.toFixed(1)} ms</>}
              {avgMs !== null && <> · avg {avgMs.toFixed(2)} ms</>}
            </p>
            <pre className="mt-2 overflow-x-auto font-mono text-xs leading-5 text-zinc-700 dark:text-zinc-300">
              {JSON.stringify(hello, null, 2)}
            </pre>
          </>
        ) : (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">loading…</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-4 text-left dark:border-white/[.12] dark:bg-zinc-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold text-black dark:text-zinc-50">
              POST /api/echo
            </h3>
            <code className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              app/api/echo/route.go
            </code>
          </div>
          <button
            type="button"
            onClick={() => void postEcho()}
            className={`${btnDark} mt-3`}
          >
            Send JSON
          </button>
          {echo && (
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-5 text-zinc-700 dark:text-zinc-300">
              {JSON.stringify(echo, null, 2)}
            </pre>
          )}
        </div>

        <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-4 text-left dark:border-white/[.12] dark:bg-zinc-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold text-black dark:text-zinc-50">
              GET /api/items/[id]
            </h3>
            <code className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              app/api/items/[id]/route.go
            </code>
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="h-10 w-24 rounded-full border border-black/[.12] bg-transparent px-4 text-sm text-black outline-none dark:border-white/[.18] dark:text-zinc-50"
            />
            <button type="button" onClick={() => void fetchItem()} className={btnDark}>
              Fetch item
            </button>
          </div>
          {item && (
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-5 text-zinc-700 dark:text-zinc-300">
              {JSON.stringify(item, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
