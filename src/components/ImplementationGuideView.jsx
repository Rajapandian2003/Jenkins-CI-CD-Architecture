import { useState } from 'react';
import {
  GUIDE_PHASES,
  JENKINS_CREDENTIALS,
  JENKINS_PLUGINS,
} from '../data/guideData.js';

export function ImplementationGuideView() {
  const [activePhaseId, setActivePhaseId] = useState(GUIDE_PHASES[0].id);
  const [copiedStep, setCopiedStep] = useState(null);

  const activePhase = GUIDE_PHASES.find((p) => p.id === activePhaseId) || GUIDE_PHASES[0];

  async function handleCopy(stepNum, code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedStep(stepNum);
      setTimeout(() => setCopiedStep((prev) => (prev === stepNum ? null : prev)), 1800);
    } catch {
      setCopiedStep(null);
    }
  }

  return (
    <div className="stack-column">
      <section className="panel" aria-label="Manual implementation steps 1 to 35">
        <div className="panel-header">
          <div>
            <h2>End-to-End Manual Implementation Guide (Steps 1–35)</h2>
            <p className="panel-subtitle">{activePhase.summary}</p>
          </div>
        </div>

        <div className="node-tabs" role="tablist" aria-label="Implementation phases">
          {GUIDE_PHASES.map((phase) => (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={phase.id === activePhase.id}
              className={`node-tab ${phase.id === activePhase.id ? 'active' : ''}`}
              onClick={() => setActivePhaseId(phase.id)}
            >
              {phase.label}
            </button>
          ))}
        </div>

        <div className="guide-steps" role="tabpanel">
          {activePhase.steps.map((item) => (
            <article key={item.step} className="guide-step-card">
              <div className="guide-step-head">
                <span className="step-pill">Step {item.step}</span>
                <h3>{item.title}</h3>
              </div>
              <p className="guide-desc">{item.description}</p>
              {item.code && (
                <div className="code-block-wrap">
                  <div className="code-toolbar">
                    <span>Command / Config</span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => handleCopy(item.step, item.code)}
                    >
                      {copiedStep === item.step ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <pre className="code-block">
                    <code>{item.code}</code>
                  </pre>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <div className="bottom-grid">
        <section className="panel" aria-label="Required Jenkins plugins">
          <div className="panel-header">
            <div>
              <h2>Jenkins Plugins Required (Step 11)</h2>
              <p className="panel-subtitle">Install via Manage Jenkins → Plugins → Available plugins.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="stack-table">
              <thead>
                <tr>
                  <th>Plugin</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {JENKINS_PLUGINS.map((row) => (
                  <tr key={row.plugin}>
                    <td className="tech-name">{row.plugin}</td>
                    <td>{row.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel" aria-label="Required Jenkins credentials">
          <div className="panel-header">
            <div>
              <h2>Jenkins Credentials Matrix (Section 14)</h2>
              <p className="panel-subtitle">
                Never commit secrets into Jenkinsfile, Dockerfile, GitHub, or Docker layers.
              </p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="stack-table">
              <thead>
                <tr>
                  <th>Credential ID</th>
                  <th>Type</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {JENKINS_CREDENTIALS.map((row) => (
                  <tr key={row.id}>
                    <td className="mono-cell">{row.id}</td>
                    <td>{row.type}</td>
                    <td>{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
