const TOKENS = [
  ['--color-ink', 'Ink'],
  ['--color-club', 'Club navy'],
  ['--color-accent-hover', 'Accent hover'],
  ['--color-canvas', 'Canvas'],
  ['--color-paper', 'Paper'],
  ['--color-white', 'White (on dark)'],
  ['--color-paper-soft', 'Paper soft'],
  ['--color-text', 'Text'],
  ['--color-text-muted', 'Text muted'],
  ['--color-faint', 'Faint'],
  ['--color-rule', 'Rule'],
  ['--color-rule-soft', 'Rule soft'],
  ['--color-input-border', 'Input border'],
  ['--color-border-hover', 'Border hover'],
  ['--color-danger', 'Danger'],
  ['--color-success', 'Success'],
  ['--color-warning', 'Warning'],
]

export default function Swatches() {
  return (
    <div className="sg__swatches">
      {TOKENS.map(([token, label]) => (
        <div key={token} className="sg__swatch">
          <span className="sg__swatch-chip" style={{ background: `var(${token})` }} />
          <span className="sg__swatch-label">{label}</span>
          <code className="sg__swatch-token">{token}</code>
        </div>
      ))}
      <div className="sg__swatch">
        <span className="sg__swatch-chip" style={{ background: 'var(--gradient-brand)' }} />
        <span className="sg__swatch-label">Brand gradient</span>
        <code className="sg__swatch-token">--gradient-brand</code>
      </div>
      <div className="sg__swatch">
        <span className="sg__swatch-chip" style={{ background: 'var(--gradient-band)' }} />
        <span className="sg__swatch-label">Band gradient</span>
        <code className="sg__swatch-token">--gradient-band</code>
      </div>
    </div>
  )
}
