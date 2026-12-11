export function AuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-[400px]" aria-busy="true" aria-label="Loading your account">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-full bg-line" />
          <div className="h-6 w-40 animate-pulse rounded-control bg-line" />
        </div>
        <div className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-6">
          <div className="h-10 w-full animate-pulse rounded-control bg-line" />
          <div className="h-10 w-full animate-pulse rounded-control bg-line" />
          <div className="h-10 w-full animate-pulse rounded-control bg-line" />
        </div>
      </div>
    </main>
  );
}
