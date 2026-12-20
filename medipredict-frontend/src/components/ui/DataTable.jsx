// Simple responsive table. On phones each row becomes a stacked card and every
// cell shows its column label (see .rtable in index.css).
// columns: [{ key, label, render(row), width, end, hideLabel }]
export default function DataTable({ columns, rows, rowKey = 'id', caption }) {
  return (
    <div className="overflow-x-auto">
      <table className="rtable">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.end ? 'end' : ''} style={c.width ? { width: c.width } : undefined}>
                {c.label ? c.label : <span className="sr-only">{c.srLabel}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row[rowKey] ?? i}>
              {columns.map((c) => (
                <td key={c.key} className={c.end ? 'end' : ''} data-label={c.hideLabel || !c.label ? undefined : c.label}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
