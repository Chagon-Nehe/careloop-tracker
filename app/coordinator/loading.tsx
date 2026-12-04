export default function CoordinatorQueueLoading() {
    return (
        <main
            aria-busy="true"
            aria-label="Loading coordinator queue"
            className="mx-auto max-w-5xl px-4 py-10"
        >
            {/* Header skeleton */}
            <div className="h-9 w-56 animate-pulse rounded bg-slate-200" />
            <div className="mb-6 mt-2 h-5 w-72 animate-pulse rounded bg-slate-200" />

            {/* Filter tabs skeleton */}
            <div className="mb-6 flex flex-wrap gap-2">
                <div className="h-10 w-28 animate-pulse rounded-md bg-slate-200" />
                <div className="h-10 w-40 animate-pulse rounded-md bg-slate-200" />
                <div className="h-10 w-32 animate-pulse rounded-md bg-slate-200" />
            </div>

            {/* Queue card skeletons */}
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="rounded-lg border border-slate-200 bg-white p-4"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-2">
                                <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
                                <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
                            </div>
                            <div className="h-6 w-24 animate-pulse rounded-full bg-teal-100" />
                        </div>
                        <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-slate-200" />
                    </div>
                ))}
            </div>
        </main>
    );
}