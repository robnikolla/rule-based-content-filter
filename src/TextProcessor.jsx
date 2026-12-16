import { useState } from 'react'
import { api } from './api.js'
import { SAMPLE_TEXT } from './constants.js'
import MarkedText from './MarkedText.jsx'

export default function TextProcessor({ text, setText }) {
  const [pieces, setPieces] = useState([])
  const [error, setError] = useState('')

  async function processText() {
    setError('')
    try {
      setPieces(await api('POST', '/process', { text }))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <textarea rows={5} placeholder={SAMPLE_TEXT} value={text} onChange={(event) => setText(event.target.value)} />
      <div className="center">
        <button onClick={processText}>Process Text</button>
      </div>

      <h3>Processed Output</h3>
      {error && <p className="error">{error}</p>}
      <MarkedText pieces={pieces} />
    </>
  )
}
