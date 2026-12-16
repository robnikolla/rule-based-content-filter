function Piece({ piece }) {
  if (piece.rules.length === 0) return piece.text

  const highlight = piece.rules.find((rule) => rule.actionType === 'highlight')
  const tooltips = piece.rules.filter((rule) => rule.actionType === 'tooltip')
  const title = piece.rules.map((rule) => `${rule.matchType} "${rule.keyword}"`).join(', ')

  return (
    // '66' makes the hex colour semi-transparent so dark text stays readable.
    <mark title={title} style={highlight && { background: `${highlight.value}66` }}>
      {piece.text}
      {tooltips.map((rule, index) => (
        <span key={index} className="tag">{rule.value}</span>
      ))}
    </mark>
  )
}

export default function MarkedText({ pieces }) {
  return (
    <div className="output">
      {pieces.map((piece, index) => (
        <Piece key={index} piece={piece} />
      ))}
    </div>
  )
}
