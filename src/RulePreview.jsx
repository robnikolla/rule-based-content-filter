import { useEffect, useState } from 'react'
import { api } from './api.js'
import { SAMPLE_TEXT } from './constants.js'
import MarkedText from './MarkedText.jsx'

// Shows what the rule being typed would mark. Nothing is saved.
export default function RulePreview({ rule }) {
  const [text, setText] = useState(SAMPLE_TEXT)
  const [pieces, setPieces] = useState(null)

  useEffect(() => {
    // Set when the inputs change, so a slow old answer cannot replace a newer one.
    let outdated = false
    api('POST', '/test', { text, rule })
      .then((result) => !outdated && setPieces(result))
      .catch(() => !outdated && setPieces(null))
    return () => {
      outdated = true
    }
  }, [rule, text])

  return (
    <div className="preview">
      <label htmlFor="preview">Preview</label>
      <textarea id="preview" rows={2} value={text} onChange={(event) => setText(event.target.value)} />
      {pieces ? <MarkedText pieces={pieces} /> : <p className="empty">Fill in the rule to see a preview.</p>}
    </div>
  )
}
