import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen grid place-items-center bg-zinc-50 dark:bg-black">
      <main className="w-full max-w-md rounded-xl bg-white dark:bg-zinc-900 p-8 shadow">
        <div className="mb-6 flex items-center justify-center">
          <Image className="dark:invert" src="/next.svg" alt="Logo" width={96} height={20} />
        </div>
        <h1 className="text-2xl font-semibold text-center text-zinc-900 dark:text-zinc-100">Online Learning</h1>
        <p className="mt-2 text-center text-zinc-600 dark:text-zinc-400">Welcome. Choose an option to continue.</p>
        <div className="mt-8 grid grid-cols-1 gap-3">
          <a href="/login" className="w-full rounded-md bg-zinc-900 text-white px-4 py-2 text-center hover:bg-zinc-800">Login</a>
          <a href="/register" className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-center hover:bg-zinc-100 dark:hover:bg-zinc-800">Register</a>
          <a href="/dashboard" className="w-full rounded-md border border-transparent px-4 py-2 text-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-400">Go to Dashboard</a>
        </div>
      </main>
    </div>
  );
}

