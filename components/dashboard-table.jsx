export function DashboardTable({ title, rows, columns, emptyMessage }) {
    return (<section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-4 text-lg font-bold text-slate-800">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
              {columns.map((column) => (<th key={column.key} className="px-3 py-3 font-semibold">
                  {column.title}
                </th>))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (<tr>
                <td colSpan={columns.length} className="px-3 py-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>) : (rows.map((row, index) => (<tr key={index} className="border-b border-slate-50 last:border-none">
                  {columns.map((column) => (<td key={column.key} className="px-3 py-3 text-slate-700">
                      {column.render(row)}
                    </td>))}
                </tr>)))}
          </tbody>
        </table>
      </div>
    </section>);
}
