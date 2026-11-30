export function ArchitectureDiagram({
  selectedNodeId,
  activeFlowStep,
  isPlaying,
  onSelectNode,
  onTogglePlay,
  onStepFlow,
}) {
  const activeNodes = new Set(activeFlowStep ? activeFlowStep.activeNodes : []);
  const activeEdge = activeFlowStep ? activeFlowStep.activeEdge : null;

  function nodeClass(id) {
    const selected = selectedNodeId === id ? 'selected' : '';
    const highlighted = activeNodes.has(id) ? 'highlighted' : '';
    return `arch-node ${selected} ${highlighted}`.trim();
  }

  function boundaryClass(id) {
    const selected = selectedNodeId === id ? 'selected' : '';
    const highlighted = activeNodes.has(id) ? 'highlighted' : '';
    return `ec2-boundary ${selected} ${highlighted}`.trim();
  }

  function edgeClass(id) {
    return `arch-edge ${activeEdge === id ? 'active' : ''}`.trim();
  }

  function handleKey(e, id) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectNode(id);
    }
  }

  return (
    <section className="diagram-panel" aria-label="3-EC2 DevSecOps Architecture Diagram">
      <div className="diagram-header">
        <div>
          <h2>End-to-End 3-EC2 DevSecOps Architecture</h2>
          <p className="panel-subtitle">
            Click any EC2 host or tool to inspect its role, or animate the 10-stage lifecycle across
            all three AWS EC2 servers.
          </p>
        </div>

        <div className="flow-controls">
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => onStepFlow(-1)}
            aria-label="Previous lifecycle step"
          >
            ← Prev
          </button>
          <button
            type="button"
            className={`ctrl-btn primary ${isPlaying ? 'playing' : ''}`}
            onClick={onTogglePlay}
          >
            {isPlaying ? 'Pause Lifecycle' : 'Animate Lifecycle'}
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => onStepFlow(1)}
            aria-label="Next lifecycle step"
          >
            Next →
          </button>
        </div>
      </div>

      <div className="diagram-canvas-wrap">
        <svg
          className="arch-svg"
          viewBox="0 0 1100 540"
          role="img"
          aria-label="DevSecOps 3-EC2 AWS Architecture Diagram"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* EC2 1: DevSecOps Management Server */}
          <g
            className={boundaryClass('ec2-1')}
            onClick={() => onSelectNode('ec2-1')}
            onKeyDown={(e) => handleKey(e, 'ec2-1')}
            tabIndex={0}
            role="button"
            aria-label="EC2 1 DevSecOps Server"
          >
            <rect x="200" y="24" width="540" height="492" rx="18" className="ec2-box ec2-box-1" />
            <rect x="220" y="11" width="286" height="26" rx="8" className="ec2-tag-bg" />
            <text x="234" y="28" className="ec2-tag-text">
              EC2 1 — DEVSECOPS SERVER (MANAGEMENT)
            </text>
          </g>

          {/* EC2 2: Production Server */}
          <g
            className={boundaryClass('ec2-2')}
            onClick={() => onSelectNode('ec2-2')}
            onKeyDown={(e) => handleKey(e, 'ec2-2')}
            tabIndex={0}
            role="button"
            aria-label="EC2 2 Production Server"
          >
            <rect x="785" y="24" width="292" height="236" rx="18" className="ec2-box ec2-box-2" />
            <rect x="805" y="11" width="242" height="26" rx="8" className="ec2-tag-bg" />
            <text x="819" y="28" className="ec2-tag-text ec2-tag-green">
              EC2 2 — PRODUCTION SERVER
            </text>
          </g>

          {/* EC2 3: Security Testing Server */}
          <g
            className={boundaryClass('ec2-3')}
            onClick={() => onSelectNode('ec2-3')}
            onKeyDown={(e) => handleKey(e, 'ec2-3')}
            tabIndex={0}
            role="button"
            aria-label="EC2 3 Security Testing Server"
          >
            <rect x="785" y="294" width="292" height="122" rx="18" className="ec2-box ec2-box-3" />
            <rect x="805" y="281" width="260" height="26" rx="8" className="ec2-tag-bg" />
            <text x="819" y="298" className="ec2-tag-text ec2-tag-amber">
              EC2 3 — SECURITY TESTING SERVER
            </text>
          </g>

          {/* Edges */}
          {/* GitHub -> Jenkins */}
          <g className={edgeClass('edge-github-jenkins')}>
            <path
              d="M 164 114 L 222 114"
              markerEnd={
                activeEdge === 'edge-github-jenkins' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Jenkins -> SonarQube */}
          <g className={edgeClass('edge-jenkins-sast')}>
            <path
              d="M 294 156 L 294 196"
              markerEnd={
                activeEdge === 'edge-jenkins-sast' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Jenkins -> Security Scanners (Gitleaks / DepCheck) */}
          <g className={edgeClass('edge-jenkins-sec')}>
            <path
              d="M 335 156 L 335 300"
              markerEnd={
                activeEdge === 'edge-jenkins-sec' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Jenkins -> Docker Build */}
          <g className={edgeClass('edge-jenkins-build')}>
            <path
              d="M 454 114 L 516 114"
              markerEnd={
                activeEdge === 'edge-jenkins-build' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Docker Build -> Trivy */}
          <g className={edgeClass('edge-build-trivy')}>
            <path
              d="M 616 156 L 616 196"
              markerEnd={
                activeEdge === 'edge-build-trivy' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Trivy -> Nexus */}
          <g className={edgeClass('edge-trivy-nexus')}>
            <path
              d="M 616 274 L 616 312"
              markerEnd={
                activeEdge === 'edge-trivy-nexus' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Nexus -> Production EC2 */}
          <g className={edgeClass('edge-nexus-prod')}>
            <path
              d="M 716 355 L 758 355 L 758 145 L 810 145"
              markerEnd={
                activeEdge === 'edge-nexus-prod' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* OWASP ZAP (EC2 3) -> Production App (EC2 2) */}
          <g className={edgeClass('edge-zap-prod')}>
            <path
              d="M 931 322 L 931 198"
              markerEnd={
                activeEdge === 'edge-zap-prod' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Prod App -> Monitoring */}
          <g className={edgeClass('edge-prod-monitor')}>
            <path
              d="M 980 198 L 980 448"
              markerEnd={
                activeEdge === 'edge-prod-monitor' ? 'url(#arrow-active)' : 'url(#arrow-muted)'
              }
            />
          </g>

          {/* Node: GitHub */}
          <g
            className={nodeClass('github')}
            onClick={() => onSelectNode('github')}
            onKeyDown={(e) => handleKey(e, 'github')}
            tabIndex={0}
            role="button"
            aria-label="GitHub Repository"
          >
            <rect x="20" y="68" width="144" height="92" rx="12" className="node-card" />
            <text x="34" y="94" className="node-kicker">
              DEVELOPER SCM
            </text>
            <text x="34" y="117" className="node-title">
              GitHub
            </text>
            <text x="34" y="137" className="node-sub">
              Git push &amp; PR
            </text>
          </g>

          {/* Node: Jenkins */}
          <g
            className={nodeClass('jenkins')}
            onClick={() => onSelectNode('jenkins')}
            onKeyDown={(e) => handleKey(e, 'jenkins')}
            tabIndex={0}
            role="button"
            aria-label="Jenkins CI/CD"
          >
            <rect x="226" y="68" width="228" height="88" rx="12" className="node-card" />
            <text x="242" y="92" className="node-kicker">
              ORCHESTRATION &amp; GATES
            </text>
            <text x="242" y="115" className="node-title">
              Jenkins CI/CD
            </text>
            <text x="242" y="136" className="node-sub">
              Pipeline · Credentials · Gates
            </text>
          </g>

          {/* Node: SonarQube */}
          <g
            className={nodeClass('sonarqube')}
            onClick={() => onSelectNode('sonarqube')}
            onKeyDown={(e) => handleKey(e, 'sonarqube')}
            tabIndex={0}
            role="button"
            aria-label="SonarQube"
          >
            <rect x="226" y="200" width="228" height="74" rx="12" className="node-card" />
            <text x="242" y="224" className="node-kicker">
              SAST / CODE QUALITY
            </text>
            <text x="242" y="246" className="node-title">
              SonarQube
            </text>
            <text x="242" y="263" className="node-sub">
              Quality Gate &amp; Static Analysis
            </text>
          </g>

          {/* Node: OWASP Dependency-Check */}
          <g
            className={nodeClass('depcheck')}
            onClick={() => onSelectNode('depcheck')}
            onKeyDown={(e) => handleKey(e, 'depcheck')}
            tabIndex={0}
            role="button"
            aria-label="OWASP Dependency-Check"
          >
            <rect x="226" y="304" width="228" height="78" rx="12" className="node-card" />
            <text x="242" y="328" className="node-kicker">
              SCA VULNERABILITIES
            </text>
            <text x="242" y="350" className="node-title">
              Dependency-Check
            </text>
            <text x="242" y="368" className="node-sub">
              Third-party npm CVE scan
            </text>
          </g>

          {/* Node: Gitleaks */}
          <g
            className={nodeClass('gitleaks')}
            onClick={() => onSelectNode('gitleaks')}
            onKeyDown={(e) => handleKey(e, 'gitleaks')}
            tabIndex={0}
            role="button"
            aria-label="Gitleaks"
          >
            <rect x="226" y="406" width="228" height="78" rx="12" className="node-card" />
            <text x="242" y="430" className="node-kicker">
              SECRET DETECTION
            </text>
            <text x="242" y="452" className="node-title">
              Gitleaks
            </text>
            <text x="242" y="470" className="node-sub">
              Commits &amp; Credential Leaks
            </text>
          </g>

          {/* Node: Docker Build */}
          <g
            className={nodeClass('docker-build')}
            onClick={() => onSelectNode('docker-build')}
            onKeyDown={(e) => handleKey(e, 'docker-build')}
            tabIndex={0}
            role="button"
            aria-label="Docker Build"
          >
            <rect x="520" y="68" width="196" height="88" rx="12" className="node-card" />
            <text x="536" y="92" className="node-kicker">
              CONTAINER BUILD
            </text>
            <text x="536" y="115" className="node-title">
              Docker Build
            </text>
            <text x="536" y="136" className="node-sub">
              Image + Metadata
            </text>
          </g>

          {/* Node: Trivy */}
          <g
            className={nodeClass('trivy')}
            onClick={() => onSelectNode('trivy')}
            onKeyDown={(e) => handleKey(e, 'trivy')}
            tabIndex={0}
            role="button"
            aria-label="Trivy Scanner"
          >
            <rect x="520" y="200" width="196" height="74" rx="12" className="node-card" />
            <text x="536" y="224" className="node-kicker">
              IMAGE / FS SCAN
            </text>
            <text x="536" y="246" className="node-title">
              Trivy
            </text>
            <text x="536" y="263" className="node-sub">
              OS &amp; Layer CVEs
            </text>
          </g>

          {/* Node: Nexus Repository */}
          <g
            className={nodeClass('nexus')}
            onClick={() => onSelectNode('nexus')}
            onKeyDown={(e) => handleKey(e, 'nexus')}
            tabIndex={0}
            role="button"
            aria-label="Nexus Repository OSS"
          >
            <rect x="520" y="316" width="196" height="82" rx="12" className="node-card" />
            <text x="536" y="340" className="node-kicker">
              DOCKER REGISTRY
            </text>
            <text x="536" y="362" className="node-title">
              Nexus Repository
            </text>
            <text x="536" y="381" className="node-sub">
              Approved Tagged Images
            </text>
          </g>

          {/* Node: Production App + Nginx */}
          <g
            className={nodeClass('prod-app')}
            onClick={() => onSelectNode('prod-app')}
            onKeyDown={(e) => handleKey(e, 'prod-app')}
            tabIndex={0}
            role="button"
            aria-label="Nginx and React Container"
          >
            <rect x="814" y="68" width="234" height="128" rx="12" className="node-card" />
            <text x="832" y="95" className="node-kicker">
              LIVE APPLICATION RUNTIME
            </text>
            <text x="832" y="121" className="node-title">
              Nginx + React App
            </text>
            <text x="832" y="144" className="node-sub">
              Pull Approved Image · TLS/HTTPS
            </text>
            <text x="832" y="165" className="node-sub">
              Docker Container · App Logs
            </text>
          </g>

          {/* Node: OWASP ZAP (EC2 3) */}
          <g
            className={nodeClass('zap')}
            onClick={() => onSelectNode('zap')}
            onKeyDown={(e) => handleKey(e, 'zap')}
            tabIndex={0}
            role="button"
            aria-label="OWASP ZAP DAST"
          >
            <rect x="814" y="324" width="234" height="74" rx="12" className="node-card" />
            <text x="832" y="348" className="node-kicker">
              DAST / RUNTIME TESTING
            </text>
            <text x="832" y="370" className="node-title">
              OWASP ZAP
            </text>
            <text x="832" y="387" className="node-sub">
              Live HTTP Security Scans
            </text>
          </g>

          {/* Node: Monitoring + Notifications */}
          <g
            className={nodeClass('monitoring')}
            onClick={() => onSelectNode('monitoring')}
            onKeyDown={(e) => handleKey(e, 'monitoring')}
            tabIndex={0}
            role="button"
            aria-label="Prometheus Grafana and Alerts"
          >
            <rect x="785" y="448" width="292" height="68" rx="12" className="node-card" />
            <text x="803" y="471" className="node-kicker">
              OBSERVABILITY &amp; ALERTS
            </text>
            <text x="803" y="493" className="node-title">
              Prometheus · Grafana · Slack
            </text>
          </g>
        </svg>
      </div>

      {activeFlowStep && (
        <div className="flow-banner" aria-live="polite">
          <span className="flow-banner-badge">
            Stage {activeFlowStep.step}/10 · {activeFlowStep.stage}: {activeFlowStep.from} →{' '}
            {activeFlowStep.to}
          </span>
          <div className="flow-banner-text">
            <strong>{activeFlowStep.title}:</strong> {activeFlowStep.description}
          </div>
        </div>
      )}
    </section>
  );
}
