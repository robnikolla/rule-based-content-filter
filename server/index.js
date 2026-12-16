import express from 'express'
import { db } from './db.js'
import { processText } from './processText.js'

const MATCH_TYPES = ['contains', 'startsWith', 'exact']
const ACTION_TYPES = ['highlight', 'tooltip']

// Returns an error message, or nothing when the rule is valid.
function validateRule(rule) {
  if (typeof rule.keyword !== 'string' || !/^[\p{L}\p{N}]+$/u.test(rule.keyword)) {
    return 'Keyword must be a single word of letters and digits'
  }
  if (!MATCH_TYPES.includes(rule.matchType)) return 'Unknown match type'
  if (!ACTION_TYPES.includes(rule.actionType)) return 'Unknown action type'
  if (typeof rule.value !== 'string' || !rule.value.trim()) return 'Colour or label is required'
  if (rule.actionType === 'highlight' && !/^#[0-9a-f]{6}$/i.test(rule.value)) {
    return 'Colour must look like #ef4444'
  }
  if (!Number.isInteger(rule.priority)) return 'Priority must be a whole number'
  if (typeof rule.groupName !== 'string' || !rule.groupName.trim()) return 'Group is required'
}

async function getRules() {
  const [rules] = await db.execute('SELECT * FROM rules ORDER BY priority DESC, id DESC')
  return rules
}

const ruleValues = (rule) => [rule.keyword, rule.matchType, rule.actionType, rule.value, rule.priority, rule.enabled, rule.groupName.trim()]

const app = express()
app.use(express.json({ limit: '1mb' }))

app.get('/api/rules', async (req, res) => {
  res.json(await getRules())
})

app.post('/api/rules', async (req, res) => {
  const error = validateRule(req.body)
  if (error) return res.status(400).json({ error })

  const [result] = await db.execute(
    'INSERT INTO rules (keyword, matchType, actionType, value, priority, enabled, groupName) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ruleValues(req.body),
  )
  res.status(201).json({ id: result.insertId })
})

app.put('/api/rules/:id', async (req, res) => {
  const error = validateRule(req.body)
  if (error) return res.status(400).json({ error })

  const id = Number(req.params.id)
  const [result] = await db.execute(
    'UPDATE rules SET keyword = ?, matchType = ?, actionType = ?, value = ?, priority = ?, enabled = ?, groupName = ? WHERE id = ?',
    [...ruleValues(req.body), id],
  )
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Rule not found' })
  res.json({ id })
})

app.delete('/api/rules/:id', async (req, res) => {
  const id = Number(req.params.id)
  await db.execute('DELETE FROM rules WHERE id = ?', [id])
  res.json({ id })
})

app.put('/api/groups/:name', async (req, res) => {
  await db.execute('UPDATE rules SET enabled = ? WHERE groupName = ?', [req.body.enabled, req.params.name])
  res.json({ name: req.params.name })
})

app.post('/api/process', async (req, res) => {
  if (typeof req.body.text !== 'string') return res.status(400).json({ error: 'Text is required' })

  const rules = await getRules()
  const enabledRules = rules.filter((rule) => rule.enabled)
  res.json(processText(req.body.text, enabledRules))
})

app.post('/api/test', (req, res) => {
  const { text, rule } = req.body
  const error = typeof text !== 'string' ? 'Text is required' : validateRule(rule ?? {})
  if (error) return res.status(400).json({ error })

  res.json(processText(text, [rule]))
})

app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ error: err.message })
})

app.listen(3001, () => console.log('API listening on http://localhost:3001'))
