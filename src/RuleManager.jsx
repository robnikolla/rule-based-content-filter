import { useEffect, useState } from 'react'
import { api } from './api.js'
import RuleForm from './RuleForm.jsx'
import RuleTable from './RuleTable.jsx'

export default function RuleManager() {
  const [rules, setRules] = useState([])
  const [editingId, setEditingId] = useState(null)
  const editing = rules.find((rule) => rule.id === editingId)

  const loadRules = async () => setRules(await api('GET', '/rules'))

  useEffect(() => {
    loadRules()
  }, [])

  async function saveRule(rule) {
    // Keep the table's current enabled value, in case it was toggled while the form was open.
    if (editing) await api('PUT', `/rules/${editing.id}`, { ...rule, enabled: editing.enabled })
    else await api('POST', '/rules', rule)
    setEditingId(null)
    loadRules()
  }

  async function toggleRule(rule) {
    await api('PUT', `/rules/${rule.id}`, { ...rule, enabled: !rule.enabled })
    loadRules()
  }

  async function toggleGroup(name, enabled) {
    await api('PUT', `/groups/${encodeURIComponent(name)}`, { enabled })
    loadRules()
  }

  async function deleteRule(rule) {
    await api('DELETE', `/rules/${rule.id}`)
    loadRules()
  }

  return (
    <>
      {rules.length === 0 ? (
        <p className="empty">No rules yet. Add one below.</p>
      ) : (
        <RuleTable
          rules={rules}
          onEdit={(rule) => setEditingId(rule.id)}
          onDelete={deleteRule}
          onToggleRule={toggleRule}
          onToggleGroup={toggleGroup}
        />
      )}

      <RuleForm key={editing?.id ?? 'new'} rule={editing} onSave={saveRule} onCancel={() => setEditingId(null)} />
    </>
  )
}
