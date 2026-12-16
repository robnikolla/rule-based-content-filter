import { useState } from 'react'
import RuleManager from './RuleManager.jsx'
import RuleTester from './RuleTester.jsx'
import TextProcessor from './TextProcessor.jsx'

const SCREENS = { filter: 'Content Filter', test: 'Test Rules' }

export default function App() {
  const [screen, setScreen] = useState('filter')
  const [text, setText] = useState('')

  return (
    <main className="layout">
      <nav className="tabs">
        {Object.entries(SCREENS).map(([name, label]) => (
          <button key={name} className={name === screen ? '' : 'secondary'} onClick={() => setScreen(name)}>
            {label}
          </button>
        ))}
      </nav>

      {screen === 'filter' ? (
        <>
          <section className="card">
            <h2>Rule Management</h2>
            <RuleManager />
          </section>
          <section className="card">
            <h2>Text Processing</h2>
            <TextProcessor text={text} setText={setText} />
          </section>
        </>
      ) : (
        <section className="card wide">
          <h2>Test Rules</h2>
          <RuleTester text={text} setText={setText} />
        </section>
      )}
    </main>
  )
}
