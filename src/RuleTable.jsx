import { ACTION_TYPES, MATCH_TYPES } from './constants.js'

export default function RuleTable({ rules, onEdit, onDelete, onToggleRule, onToggleGroup }) {
  const groups = Object.groupBy(rules, (rule) => rule.groupName)

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Keyword</th>
            <th>Match type</th>
            <th>Action</th>
            <th>Colour / tag</th>
            <th>Priority</th>
            <th>Enabled</th>
            <th></th>
          </tr>
        </thead>
        {Object.entries(groups).map(([name, groupRules]) => (
          <tbody key={name}>
            <tr className="group-row">
              <th colSpan={5}>{name}</th>
              <th>
                <input
                  type="checkbox"
                  aria-label={`Enable group ${name}`}
                  checked={groupRules.every((rule) => rule.enabled)}
                  onChange={(event) => onToggleGroup(name, event.target.checked)}
                />
              </th>
              <th></th>
            </tr>
            {groupRules.map((rule) => (
              <tr key={rule.id}>
                <td><strong>{rule.keyword}</strong></td>
                <td>{MATCH_TYPES[rule.matchType]}</td>
                <td>{ACTION_TYPES[rule.actionType]}</td>
                <td>
                  {rule.actionType === 'highlight' ? (
                    <span className="swatch" style={{ background: rule.value }} />
                  ) : (
                    <span className="tag">{rule.value}</span>
                  )}
                </td>
                <td>{rule.priority}</td>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Enable ${rule.keyword}`}
                    checked={Boolean(rule.enabled)}
                    onChange={() => onToggleRule(rule)}
                  />
                </td>
                <td className="row-buttons">
                  <button className="secondary" onClick={() => onEdit(rule)}>Edit</button>
                  <button className="secondary" onClick={() => onDelete(rule)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}
