export default function WorkspaceLoading() {
  return (
    <div role="status" className="mx-auto mt-6 flex max-w-7xl items-center gap-3 px-4 py-6 text-sm font-semibold text-slate-700 sm:px-8">
      <span aria-hidden="true" className="size-4 rounded-full border-2 border-blue-200 border-t-blue-700 motion-safe:animate-spin" />
      Loading page…
    </div>
  );
}
