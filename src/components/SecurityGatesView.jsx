import {
  DEMO_SCENARIOS,
  GATE_SCENARIOS,
  SECURITY_GATES_TABLE,
} from '../data/architectureData.js';
import {
  ADVANCED_TOOLS,
  PRODUCTION_CORRECTIONS,
  PRODUCTION_REQUIREMENTS,
} from '../data/guideData.js';

export function SecurityGatesView() {
  return (
    <div className="stack-column">
      {/* Complementary 10-Stage Security Gates */}
      <section className="panel" aria-label="10-stage DevSecOps security gates">
        <div className="panel-header">
          <div>
            <h2>DevSecOps Security Gates &amp; Artifacts</h2>
            <p className="panel-subtitle">
              SonarQube, Trivy, Gitleaks, OWASP Dependency-Check, and OWASP ZAP are complementary,
              not interchangeable. Each build also archives SBOM, vulnerability reports, image
              metadata, build logs, and deployment history.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="stack-table">
            <thead>
              <tr>
                <th>Stage</th>
                <th>Tool</th>
                <th>What We Detect</th>
              </tr>
            </thead>
            <tbody>
              {SECURITY_GATES_TABLE.map((row) => (
                <tr key={row.stage}>
                  <td className="tech-name">{row.stage}</td>
                  <td>
                    <span className="layer-pill">{row.tool}</span>
                  </td>
                  <td>{row.detects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="scenarios-grid">
          {GATE_SCENARIOS.map((sc) => (
            <article key={sc.status} className="scenario-card">
              <span className="status-badge" style={{ color: sc.accent, borderColor: sc.accent }}>
                {sc.status}
              </span>
              <h3>{sc.title}</h3>
              <p>{sc.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Blue/Green Zero-Downtime Deployment */}
      <section className="panel" aria-label="Blue green deployment strategy">
        <div className="panel-header">
          <div>
            <h2>Blue / Green Deployment &amp; Rollback Strategy</h2>
            <p className="panel-subtitle">
              Zero-downtime container switching behind Nginx—never stop the live container before
              verifying the new release.
            </p>
          </div>
        </div>

        <div className="bg-flow">
          <div className="bg-node">
            <span className="bg-tag">Active</span>
            <h3>secure-react-blue</h3>
            <p>Continues serving live production traffic during deployment.</p>
          </div>
          <div className="bg-arrow">→</div>
          <div className="bg-node">
            <span className="bg-tag green">New Release</span>
            <h3>secure-react-green</h3>
            <p>Pull versioned tag from Nexus, boot on spare local port, verify /health.</p>
          </div>
          <div className="bg-arrow">→</div>
          <div className="bg-node">
            <span className="bg-tag cyan">Nginx Proxy</span>
            <h3>Upstream Switch &amp; Rollback</h3>
            <p>Reload Nginx upstream only after health passes; restore blue immediately if checks fail.</p>
          </div>
        </div>
      </section>

      {/* 6 End-to-End Practical Demo Scenarios */}
      <section className="panel" aria-label="End-to-end demonstration scenarios">
        <div className="panel-header">
          <div>
            <h2>6 Practical End-to-End Demonstration Scenarios</h2>
            <p className="panel-subtitle">
              Real failure, block, review, and rollback scenarios proving the security gates work.
            </p>
          </div>
        </div>

        <div className="demos-grid">
          {DEMO_SCENARIOS.map((demo) => (
            <article key={demo.id} className="demo-card">
              <div className="demo-top">
                <span className="demo-id">{demo.id}</span>
                <span className="status-badge" style={{ color: demo.accent, borderColor: demo.accent }}>
                  {demo.expected}
                </span>
              </div>
              <h3>{demo.title}</h3>
              <p>{demo.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5 Production Corrections + 16 Security Requirements */}
      <div className="bottom-grid">
        <section className="panel" aria-label="Critical production corrections">
          <div className="panel-header">
            <div>
              <h2>5 Critical Production Corrections</h2>
              <p className="panel-subtitle">
                Required upgrades between a working lab demo and true production readiness.
              </p>
            </div>
          </div>

          <div className="corrections-list">
            {PRODUCTION_CORRECTIONS.map((item) => (
              <div key={item.title} className="correction-item">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel" aria-label="Production security requirements">
          <div className="panel-header">
            <div>
              <h2>Production Security Controls (16 Areas)</h2>
              <p className="panel-subtitle">
                Hardening standards across source, CI, secrets, images, runtime, and auditability.
              </p>
            </div>
          </div>

          <div className="req-grid">
            {PRODUCTION_REQUIREMENTS.map((row) => (
              <div key={row.area} className="req-item">
                <span className="req-area">{row.area}</span>
                <p>{row.requirement}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Advanced Phase 2 Tools */}
      <section className="panel" aria-label="Advanced phase 2 security tools">
        <div className="panel-header">
          <div>
            <h2>Phase-2 Advanced Security Tools</h2>
            <p className="panel-subtitle">
              Add progressively after the core pipeline is stable and integrated into gate decisions.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="stack-table">
            <thead>
              <tr>
                <th>Tool</th>
                <th>Purpose</th>
                <th>When to Add</th>
              </tr>
            </thead>
            <tbody>
              {ADVANCED_TOOLS.map((row) => (
                <tr key={row.tool}>
                  <td className="tech-name">{row.tool}</td>
                  <td>{row.purpose}</td>
                  <td>{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
