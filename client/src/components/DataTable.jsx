export const DataTable = ({ columns, rows, empty = "No records found" }) => (
  <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-stone-200 text-left text-sm dark:divide-zinc-800">
        <thead className="bg-stone-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-bold">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
          {rows.length === 0 && (
            <tr>
              <td className="px-4 py-8 text-center text-zinc-500" colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row._id || row.id} className="hover:bg-stone-50 dark:hover:bg-zinc-900">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-zinc-700 dark:text-zinc-200">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
