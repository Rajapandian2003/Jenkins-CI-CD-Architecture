import { EC2_INSTANCE_SPECS, SECURITY_GROUPS } from '../data/architectureData.js';

export function InfraView({ onSelectNode }) {
  return (
    <div className="stack-column">
      <section className="panel" aria-label="AWS 3-EC2 instance configuration">
        <div className="panel-header">
          <div>
            <h2>AWS Infrastructure &amp; EC2 Sizing (ap-south-1 Mumbai)</h2>
            <p className="panel-subtitle">
              Three isolated Ubuntu 24.04 LTS instances separate CI/CD tooling, production runtime,
              and active DAST scanning. Click a server to inspect it.
            </p>
          </div>
          <span className="region-pill">Region: ap-south-1</span>
        </div>

        <div className="ec2-grid">
          {EC2_INSTANCE_SPECS.map((srv) => (
            <button
              key={srv.id}
              type="button"
              className="ec2-card"
              onClick={() => onSelectNode(srv.id)}
            >
              <div className="ec2-card-top">
                <span className="ec2-code" style={{ color: srv.accent }}>
                  {srv.name} · {srv.role}
                </span>
                <span className="os-tag">{srv.instanceType}</span>
              </div>
              <h3>{srv.hostname}</h3>
              <div className="spec-grid">
                <span>{srv.os}</span>
                <span>{srv.vcpu}</span>
                <span>{srv.ram} RAM</span>
                <span>{srv.disk}</span>
                <span>Public IP: {srv.publicIp}</span>
              </div>
              <div className="service-chips">
                {srv.tools.map((tool) => (
                  <span key={tool} className="service-chip">
                    {tool}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>

        <div className="callout-strip">
          <strong>Cost-Saving Option:</strong> Start with DevSecOps EC2 and Production EC2 by
          running OWASP ZAP in Docker on DevSecOps EC2 initially, then split out the dedicated DAST
          EC2 when stronger runtime isolation is needed.
        </div>
      </section>

      <section className="panel" aria-label="AWS Security Groups">
        <div className="panel-header">
          <div>
            <h2>AWS Security Groups &amp; Network Boundaries</h2>
            <p className="panel-subtitle">
              Never expose Docker daemon port 2375, public Jenkins admin, or unauthenticated Nexus.
              Prefer SSH restricted to your IP or AWS SSM Session Manager.
            </p>
          </div>
        </div>

        <div className="sg-grid">
          {SECURITY_GROUPS.map((sg) => (
            <div key={sg.group} className="sg-card">
              <h3>{sg.group}</h3>
              <table className="stack-table">
                <thead>
                  <tr>
                    <th>Port</th>
                    <th>Service</th>
                    <th>Allowed Source</th>
                  </tr>
                </thead>
                <tbody>
                  {sg.rules.map((rule) => (
                    <tr key={`${sg.group}-${rule.port}`}>
                      <td className="mono-cell">{rule.port}</td>
                      <td>{rule.service}</td>
                      <td>{rule.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
