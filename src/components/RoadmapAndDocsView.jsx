import { useState } from 'react';
import { TECH_STACK } from '../data/architectureData.js';
import { IMPLEMENTATION_ROADMAP, OFFICIAL_DOCS } from '../data/guideData.js';

const STACK_CATEGORIES = [
  'All',
  'Infrastructure',
  'CI/CD & SCM',
  'Security',
  'Artifacts & Runtime',
  'Observability',
];

export function RoadmapAndDocsView() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredStack =
    selectedCategory === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === selectedCategory);

  return (
    <div className="stack-column">
      <div className="bottom-grid">
        <section className="panel" aria-label="Technology stack">
          <div className="panel-header">
            <div>
              <h2>Technology Stack (14 Tools)</h2>
              <p className="panel-subtitle">
                Complete DevSecOps toolchain spanning AWS EC2, CI/CD, security, containers, and monitoring.
              </p>
            </div>
          </div>

          <div className="node-tabs" role="tablist" aria-label="Technology stack filter">
            {STACK_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`node-tab ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table className="stack-table">
              <thead>
                <tr>
                  <th>Technology</th>
                  <th>Purpose</th>
                  <th>Layer</th>
                </tr>
              </thead>
              <tbody>
                {filteredStack.map((row) => (
                  <tr key={row.technology}>
                    <td className="tech-name">{row.technology}</td>
                    <td>{row.purpose}</td>
                    <td>
                      <span className="layer-pill">{row.category}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel" aria-label="12-phase implementation roadmap">
          <div className="panel-header">
            <div>
              <h2>12-Phase Implementation Roadmap</h2>
              <p className="panel-subtitle">
                Complete and verify each phase sequentially before moving to the next.
              </p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="stack-table">
              <thead>
                <tr>
                  <th>Phase</th>
                  <th>Work</th>
                  <th>Completion Criteria</th>
                </tr>
              </thead>
              <tbody>
                {IMPLEMENTATION_ROADMAP.map((row) => (
                  <tr key={row.phase}>
                    <td className="mono-cell">Phase {row.phase}</td>
                    <td className="tech-name">{row.work}</td>
                    <td>{row.criteria}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel" aria-label="Official documentation references">
        <div className="panel-header">
          <div>
            <h2>Official Documentation References</h2>
            <p className="panel-subtitle">
              Authoritative vendor docs for every tool used in the pipeline.
            </p>
          </div>
        </div>

        <div className="docs-grid">
          {OFFICIAL_DOCS.map((doc) => (
            <a
              key={doc.technology}
              href={doc.url}
              target="_blank"
              rel="noreferrer"
              className="doc-card"
            >
              <span className="doc-tech">{doc.technology}</span>
              <span className="doc-label">{doc.label} ↗</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
