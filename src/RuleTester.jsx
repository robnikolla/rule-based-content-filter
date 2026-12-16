import { useEffect, useState } from 'react'
import { api } from './api.js'
import { MATCH_TYPES, SAMPLE_TEXT } from './constants.js'
import MarkedText from './MarkedText.jsx'

export default function RuleTester({ text, setText }) {
  const [rules, setRules] = useState(null)
  const [ruleId, setRuleId] = useState('')
  const [pieces, setPieces] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('GET', '/rules').then(setRules).catch((err) => setError(err.message))
  }, [])

  function chooseRule(event) {
    setRuleId(event.target.value)
    setPieces(null)
  }

  async function testRule(event) {
    event.preventDefault()
    setError('')
    try {
      const rule = rules.find((rule) => rule.id === Number(ruleId))
      setPieces(await api('POST', '/test', { text, rule }))
    } catch (err) {
      setError(err.message)
    }
  }

  if (rules === null) return error ? <p className="error">{error}</p> : <p className="empty">Loading rules...</p>
  if (rules.length === 0) return <p className="empty">No rules yet. Add one in the Content Filter tab.</p>

  const matchCount = pieces?.filter((piece) => piece.rules.length > 0).length

  return (
    <form className="tester" onSubmit={testRule}>
      <label htmlFor="rule">Rule</label>
      <select id="rule" value={ruleId} onChange={chooseRule} required>
        <option value="">Choose a rule</option>
        {rules.map((rule) => (
          <option key={rule.id} value={rule.id}>
            {rule.keyword}, {MATCH_TYPES[rule.matchType]}, {rule.groupName}{rule.enabled ? '' : ' (disabled)'}
          </option>
        ))}
      </select>

      <textarea rows={5} placeholder={SAMPLE_TEXT} value={text} onChange={(event) => setText(event.target.value)} />
      <div className="center">
        <button type="submit">Test Rule</button>
      </div>

      {error && <p className="error">{error}</p>}
      {pieces && (
        <>
          <h3>{matchCount} {matchCount === 1 ? 'match' : 'matches'}</h3>
          <MarkedText pieces={pieces} />
        </>
      )}
    </form>
  )
}
