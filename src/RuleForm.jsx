import { useState } from 'react'
import { ACTION_TYPES, MATCH_TYPES } from './constants.js'
import RulePreview from './RulePreview.jsx'

const DEFAULT_COLOUR = '#ef4444'
const NEW_RULE = { keyword: '', matchType: 'contains', actionType: 'highlight', value: DEFAULT_COLOUR, priority: 0, enabled: true, groupName: 'General' }

// rule is the rule being edited, or nothing when adding a new one.
export default function RuleForm({ rule, onSave, onCancel }) {
  const [form, setForm] = useState(rule ?? NEW_RULE)
  const [error, setError] = useState('')
  const draft = { ...form, priority: Number(form.priority) }
  const isHighlight = form.actionType === 'highlight'

  const change = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  function changeAction(event) {
    const actionType = event.target.value
    setForm({ ...form, actionType, value: actionType === 'highlight' ? DEFAULT_COLOUR : '' })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      await onSave(draft)
      if (!rule) setForm(NEW_RULE)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="rule-form" onSubmit={submit}>
      <h3>{rule ? 'Edit rule' : 'Add new rule'}</h3>

      <label htmlFor="keyword">Keyword</label>
      <input id="keyword" value={form.keyword} onChange={change('keyword')} />

      <label htmlFor="matchType">Match type</label>
      <select id="matchType" value={form.matchType} onChange={change('matchType')}>
        {Object.entries(MATCH_TYPES).map(([type, label]) => (
          <option key={type} value={type}>{label}</option>
        ))}
      </select>

      <label htmlFor="actionType">Action</label>
      <select id="actionType" value={form.actionType} onChange={changeAction}>
        {Object.entries(ACTION_TYPES).map(([type, label]) => (
          <option key={type} value={type}>{label}</option>
        ))}
      </select>

      <label htmlFor="value">{isHighlight ? 'Colour' : 'Label'}</label>
      <input id="value" type={isHighlight ? 'color' : 'text'} value={form.value} onChange={change('value')} />

      <label htmlFor="groupName">Group</label>
      <input id="groupName" value={form.groupName} onChange={change('groupName')} />

      <label htmlFor="priority">Priority</label>
      <input id="priority" type="number" value={form.priority} onChange={change('priority')} />

      <RulePreview rule={draft} />

      {error && <p className="error">{error}</p>}
      <div className="form-buttons">
        <button type="submit">Save Rule</button>
        {rule && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
