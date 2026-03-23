export default function ContentCard({ title, children, rightContent }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        {rightContent ? <div>{rightContent}</div> : null}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}