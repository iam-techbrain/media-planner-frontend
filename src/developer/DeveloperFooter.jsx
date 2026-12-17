export default function DeveloperFooter({ totalRows, activeTable }) {
  return (
    <footer className="bg-white border-t border-slate-200 px-6 py-2.5 text-xs text-slate-500 flex items-center justify-between shrink-0">
      <span>MediaPlanner Developer Console</span>
      <span>
        Table: <strong className="text-slate-700">{activeTable || "-"}</strong> · {totalRows ?? 0} rows
      </span>
    </footer>
  )
}
