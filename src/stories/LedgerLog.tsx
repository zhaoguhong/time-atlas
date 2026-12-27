import './ledger-log.css'

interface LedgerRow {
  period: string
  description: string
  amounts: [number, number, number, number, number]
  divider?: boolean
}

/** Keep the whole line tappable. The accessible name repeats units and carries the full account. */
export function LedgerLog({
  label,
  headings,
  rows,
  selected,
  change,
}: {
  label: string
  headings: [string, string, string, string, string, string]
  rows: LedgerRow[]
  selected: number
  change: (period: number) => void
}) {
  return (
    <div className="ledger-log" role="group" aria-label={label}>
      <div aria-hidden="true">
        {headings.map((heading) => (
          <span key={heading}>{heading}</span>
        ))}
      </div>
      {rows.map(({ period, description, amounts, divider }, i) => (
        <button
          type="button"
          key={period}
          data-divider={divider}
          data-outstanding={amounts[4] > 0}
          aria-label={description}
          aria-pressed={selected === i + 1}
          onClick={() => change(i + 1)}
        >
          <span>{period}</span>
          {amounts.map((amount, j) => (
            <span key={headings[j + 1]}>{amount}</span>
          ))}
        </button>
      ))}
    </div>
  )
}
