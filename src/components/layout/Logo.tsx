interface LogoProps {
  compact?: boolean
  mark?: boolean
}

export function Logo({ compact = false, mark = false }: LogoProps) {
  if (mark) {
    return (
      <div className="select-none font-word text-[26px] font-semibold leading-none tracking-tight text-paper-ink">
        W<span className="text-paper-muted">.</span>
      </div>
    )
  }

  return (
    <div className="select-none">
      <div
        className={`font-word font-semibold uppercase tracking-[0.16em] text-paper-ink ${compact ? 'text-lg' : 'text-[22px]'}`}
      >
        Wordcard
      </div>
      {!compact && <div className="mt-0.5 font-word text-[11px] italic tracking-wide text-paper-muted">A little card. A lasting word.</div>}
    </div>
  )
}
