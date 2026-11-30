export const LIFECYCLE_STEPS = [
  {
    step: 1,
    id: 'code',
    stage: 'Code',
    title: 'Developer Commit & Pull Request',
    from: 'Developer',
    to: 'GitHub',
    activeNodes: ['github'],
    activeEdge: 'edge-github-jenkins',
    description:
      'Developers push React (SecureReact) code or open pull requests on GitHub. Pull requests gate production releases rather than direct main pushes.',
    outcome: 'GitHub triggers Jenkins pipeline execution with commit SHA traceability.',
  },
  {
    step: 2,
    id: 'analyze',
    stage: 'Analyze',
    title: 'Code Quality & SAST (SonarQube)',
    from: 'Jenkins (EC2 1)',
    to: 'SonarQube (EC2 1)',
    activeNodes: ['ec2-1', 'jenkins', 'sonarqube'],
    activeEdge: 'edge-jenkins-sast',
    description:
      'Jenkins runs SonarQube static analysis on src/ to detect bugs, code smells, security hotspots, duplications, and lcov test coverage.',
    outcome: 'Quality Gate enforces 0 new vulnerabilities, 0 new bugs, 100% hotspots reviewed.',
  },
  {
    step: 3,
    id: 'test',
    stage: 'Test',
    title: 'Automated Unit & Build Tests',
    from: 'Jenkins Workspace',
    to: 'Vitest / npm test',
    activeNodes: ['ec2-1', 'jenkins'],
    activeEdge: 'edge-jenkins-sast',
    description:
      'Jenkins runs npm ci and unit tests before packaging, verifying React components and generating test coverage metrics.',
    outcome: 'Broken logic or regressions stop before security scanning and containerization.',
  },
  {
    step: 4,
    id: 'secure',
    stage: 'Secure',
    title: 'Secret & Dependency Scanning',
    from: 'Jenkins (EC2 1)',
    to: 'Gitleaks + Dependency-Check',
    activeNodes: ['ec2-1', 'jenkins', 'gitleaks', 'depcheck'],
    activeEdge: 'edge-jenkins-sec',
    description:
      'Gitleaks scans Git commits for exposed keys/tokens while npm audit and OWASP Dependency-Check audit third-party packages against NVD CVEs.',
    outcome: 'Leaked secrets or high-severity npm vulnerabilities abort the pipeline.',
  },
  {
    step: 5,
    id: 'build',
    stage: 'Build',
    title: 'Multi-Stage Docker Build & Metadata',
    from: 'Jenkins (EC2 1)',
    to: 'Docker Engine (EC2 1)',
    activeNodes: ['ec2-1', 'jenkins', 'docker-build'],
    activeEdge: 'edge-jenkins-build',
    description:
      'Multi-stage Dockerfile compiles Vite dist/ in node:22-alpine and packages only static assets + hardened nginx.conf into nginx:alpine.',
    outcome: 'Immutable, versioned Docker image (${BUILD_NUMBER}) created without Node/devDependencies.',
  },
  {
    step: 6,
    id: 'scan',
    stage: 'Scan',
    title: 'Container & Filesystem Scan (Trivy)',
    from: 'Docker Build',
    to: 'Trivy Scanner (EC2 1)',
    activeNodes: ['ec2-1', 'docker-build', 'trivy'],
    activeEdge: 'edge-build-trivy',
    description:
      'Trivy scans image layers and OS packages for HIGH/CRITICAL CVEs and generates a CycloneDX SBOM (sbom.json).',
    outcome: 'Vulnerable container images are blocked prior to Nexus registry upload.',
  },
  {
    step: 7,
    id: 'store',
    stage: 'Store',
    title: 'Publish Approved Image to Nexus',
    from: 'Trivy Gate',
    to: 'Nexus Repository (EC2 1)',
    activeNodes: ['ec2-1', 'trivy', 'nexus'],
    activeEdge: 'edge-trivy-nexus',
    description:
      'Approved versioned images are pushed to Nexus Repository OSS (secure-react-docker hosted registry on port 8082 behind TLS).',
    outcome: 'Immutable release tags stored in Nexus for controlled promotion and rollback.',
  },
  {
    step: 8,
    id: 'deploy',
    stage: 'Deploy',
    title: 'Pull & Blue/Green Deploy on Production EC2',
    from: 'Nexus (EC2 1)',
    to: 'Production EC2 (EC2 2)',
    activeNodes: ['ec2-1', 'nexus', 'ec2-2', 'prod-app'],
    activeEdge: 'edge-nexus-prod',
    description:
      'Production EC2 pulls the approved tag using a read-only Nexus credential, verifies container /health, and switches Nginx upstream traffic.',
    outcome: 'Zero-downtime deployment behind Nginx TLS/HTTPS with previous container kept for rollback.',
  },
  {
    step: 9,
    id: 'verify',
    stage: 'Verify',
    title: 'Health Checks & OWASP ZAP DAST',
    from: 'Security Testing Server (EC2 3)',
    to: 'Production EC2 (EC2 2)',
    activeNodes: ['ec2-3', 'zap', 'ec2-2', 'prod-app'],
    activeEdge: 'edge-zap-prod',
    description:
      'External /health verification runs first, followed by OWASP ZAP passive baseline (and authorized active staging scans) from the DAST server.',
    outcome: 'Security headers, TLS, XSS risks, and runtime endpoints are verified.',
  },
  {
    step: 10,
    id: 'monitor',
    stage: 'Monitor',
    title: 'Prometheus, Grafana, Logs & Alerts',
    from: 'Production EC2 (EC2 2)',
    to: 'Prometheus + Grafana + Slack/Email',
    activeNodes: ['ec2-2', 'prod-app', 'monitoring'],
    activeEdge: 'edge-prod-monitor',
    description:
      'Prometheus collects Node Exporter & cAdvisor metrics for Grafana dashboards; audit logs are retained and Slack/Email report pipeline status.',
    outcome: 'Continuous CPU, memory, container, HTTP availability, and response-time visibility.',
  },
];

export const ARCHITECTURE_NODES = [
  {
    id: 'github',
    name: 'GitHub Repository',
    server: 'External SCM (secure-react-devsecops)',
    category: 'Source Control',
    summary:
      'Hosts SecureReact source code, pull requests, and branch protection. Releases go through Pull Requests rather than direct main pushes.',
    responsibilities: [
      'Stores React + Vite source, Dockerfile, nginx.conf, and Jenkinsfile',
      'Enforces PR reviews before production pipeline triggers',
      'Provides commit history scanned by Gitleaks',
    ],
  },
  {
    id: 'ec2-1',
    name: 'EC2 1 — devsecops-server',
    server: 'ap-south-1 (Mumbai) · t3.xlarge (4 vCPU, 16 GB RAM, 100 GB gp3)',
    category: 'Management Server (Ubuntu 24.04 LTS)',
    summary:
      'Central DevSecOps management host running Jenkins, SonarQube, Nexus Repository, Docker, Trivy, Gitleaks, and OWASP Dependency-Check.',
    responsibilities: [
      'Restricted security group (devsecops-sg): ports 22, 8080, 9000, 8081 from your IP only; 8082 private/approved',
      'Binds SonarQube (9000) and Nexus (8081) to 127.0.0.1 for SSH tunnel or authenticated HTTPS reverse proxy',
      'Never exposes Docker daemon port 2375',
    ],
  },
  {
    id: 'jenkins',
    name: 'Jenkins LTS (Java 21)',
    server: 'EC2 1 — devsecops-server (:8080)',
    category: 'CI/CD Orchestrator & Security Gates',
    summary:
      'The brain of the DevSecOps pipeline. Runs Checkout, Gitleaks, Unit Tests, SonarQube, Dependency-Check, Docker Build, Trivy, Nexus Push, Deploy, and ZAP.',
    responsibilities: [
      'Stores encrypted credentials (github-token, sonar-token, nexus-credentials, production-ssh-key, zap-api-key)',
      'Archives SBOM, Dependency-Check HTML, npm-audit.json, and ZAP reports',
      'Sends Slack/Email notifications with failed stage and build status',
    ],
  },
  {
    id: 'sonarqube',
    name: 'SonarQube LTS Community',
    server: 'EC2 1 — devsecops-server (127.0.0.1:9000)',
    category: 'SAST & Code Quality',
    summary:
      'Performs static code analysis on SecureReact to identify bugs, vulnerabilities, security hotspots, code smells, and duplication.',
    responsibilities: [
      'Linux sysctl tuned: vm.max_map_count=524288 and fs.file-max=131072',
      'Enforces Quality Gate: 0 new vulnerabilities, 0 new bugs, 100% hotspots reviewed, 80% target coverage, <3% duplication',
      'Uses PostgreSQL + persistent storage before production promotion',
    ],
  },
  {
    id: 'gitleaks',
    name: 'Gitleaks',
    server: 'EC2 1 — devsecops-server',
    category: 'Secret Detection',
    summary:
      'Scans the Git repository and commit history using a pinned release binary to catch leaked API keys, tokens, and passwords.',
    responsibilities: [
      'Runs gitleaks detect --source . --redact --exit-code 1 early in pipeline',
      'Immediately blocks builds if credentials are committed',
    ],
  },
  {
    id: 'depcheck',
    name: 'OWASP Dependency-Check + npm audit',
    server: 'EC2 1 — devsecops-server',
    category: 'Dependency Vulnerability Scanning (SCA)',
    summary:
      'Audits npm dependencies against NVD vulnerability feeds and npm advisories, generating HTML and JSON audit reports.',
    responsibilities: [
      'Runs both npm audit --audit-level=high and dependency-check.sh',
      'Archives reports/dependency-check and reports/npm-audit.json in Jenkins',
    ],
  },
  {
    id: 'docker-build',
    name: 'Docker Build (Multi-Stage)',
    server: 'EC2 1 — devsecops-server',
    category: 'Container Packaging',
    summary:
      'Compiles SecureReact in node:22-alpine and produces a minimal nginx:alpine image with /health endpoint and .dockerignore exclusions.',
    responsibilities: [
      'Excludes node_modules, .git, .env*, and coverage via .dockerignore',
      'Tags immutable build artifacts (e.g. secure-react:26) rather than relying on latest',
    ],
  },
  {
    id: 'trivy',
    name: 'Trivy Scanner',
    server: 'EC2 1 — devsecops-server',
    category: 'Container, FS & SBOM Scanner',
    summary:
      'Inspects the built Docker image for HIGH/CRITICAL CVEs (--exit-code 1) and generates a CycloneDX SBOM (sbom.json).',
    responsibilities: [
      'Scans OS packages (Alpine/Nginx) and bundled application dependencies',
      'Generates CycloneDX SBOM for supply-chain visibility before Nexus upload',
    ],
  },
  {
    id: 'nexus',
    name: 'Nexus Repository OSS',
    server: 'EC2 1 — devsecops-server (8081 UI / 8082 Docker)',
    category: 'Artifact & Docker Image Registry',
    summary:
      'Stores approved Docker images in the secure-react-docker hosted repository with separate push and read-only deploy credentials.',
    responsibilities: [
      'Hosted Docker connector on port 8082 behind TLS hostname (registry.example.com)',
      'Dedicated read-only secure-react-deployer user for Production EC2',
      'Maintains version history for fast rollback',
    ],
  },
  {
    id: 'ec2-2',
    name: 'EC2 2 — secure-react-production',
    server: 'ap-south-1 (Mumbai) · t3.small (2 vCPU, 2 GB RAM, 30 GB gp3)',
    category: 'Production Server (Ubuntu 24.04 LTS)',
    summary:
      'Isolated application host running Docker Engine, hardened Nginx reverse proxy (HTTP/HTTPS), the SecureReact container, and logs.',
    responsibilities: [
      'production-sg allows SSH (22) only from DevSecOps SG, plus HTTP (80) and HTTPS (443)',
      'Dedicated deployer account pulls approved images from Nexus via pinned known_hosts SSH',
      'No source code or CI build tools installed on production',
    ],
  },
  {
    id: 'prod-app',
    name: 'Nginx + SecureReact Container',
    server: 'EC2 2 — secure-react-production (:80 / :443)',
    category: 'Blue/Green Live Runtime',
    summary:
      'Serves SecureReact static assets with security headers (nosniff, DENY, Referrer-Policy), /health check, and blue/green zero-downtime switching.',
    responsibilities: [
      'Switches Nginx upstream between secure-react-blue and secure-react-green after /health passes',
      'Retains previous working container/image for instant rollback',
    ],
  },
  {
    id: 'ec2-3',
    name: 'EC2 3 — Security Testing Server',
    server: 'ap-south-1 (Mumbai) · t3.medium (2 vCPU, 4 GB RAM, 30 GB gp3)',
    category: 'DAST Testing Server (Ubuntu 24.04 LTS)',
    summary:
      'Dedicated security testing server running OWASP ZAP DAST scans externally so heavy security scans never impact CI or production stability.',
    responsibilities: [
      'Cost-saving option: initially run ZAP container on EC2 1, then move to EC2 3 for isolation',
      'Executes passive baseline scans on production and active scans on authorized staging',
    ],
  },
  {
    id: 'zap',
    name: 'OWASP ZAP (DAST)',
    server: 'EC2 3 — Security Testing Server',
    category: 'Dynamic Application Security Testing',
    summary:
      'Tests the live HTTP/HTTPS application for missing security headers, XSS indicators, insecure cookies, and runtime misconfigurations.',
    responsibilities: [
      'Runs ghcr.io/zaproxy/zaproxy:stable zap-baseline.py generating HTML & JSON reports',
      'Active scans restricted to authorized staging windows, never unrestricted on live production',
    ],
  },
  {
    id: 'monitoring',
    name: 'Prometheus + Grafana & Alerts',
    server: 'Observability & Notifications',
    category: 'Monitoring & Audit Logs',
    summary:
      'Collects Linux metrics (Node Exporter) and Docker container metrics (cAdvisor) into Prometheus + Grafana, with Slack/Email alerts.',
    responsibilities: [
      'Monitors EC2 CPU, memory, disk, container health, HTTP availability, and response time',
      'Delivers Slack/Email failure/success reports identifying exact failed stage and build number',
    ],
  },
];

export const EC2_INSTANCE_SPECS = [
  {
    id: 'ec2-1',
    name: 'DevSecOps EC2',
    hostname: 'devsecops-server',
    role: 'Management Server',
    os: 'Ubuntu 24.04 LTS',
    instanceType: 't3.xlarge',
    vcpu: '4 vCPU',
    ram: '16 GB',
    disk: '100 GB gp3',
    publicIp: 'Yes, restricted',
    accent: '#38bdf8',
    tools: [
      'Jenkins',
      'SonarQube',
      'Nexus Repository',
      'Docker',
      'Trivy',
      'Gitleaks',
      'OWASP Dependency-Check',
    ],
  },
  {
    id: 'ec2-2',
    name: 'Production EC2',
    hostname: 'secure-react-production',
    role: 'Application Server',
    os: 'Ubuntu 24.04 LTS',
    instanceType: 't3.small',
    vcpu: '2 vCPU',
    ram: '2 GB',
    disk: '30 GB gp3',
    publicIp: 'Yes',
    accent: '#34d399',
    tools: ['Docker Engine', 'Nginx (Reverse Proxy + TLS)', 'SecureReact Container', 'Application Logs'],
  },
  {
    id: 'ec2-3',
    name: 'DAST EC2',
    hostname: 'security-testing-server',
    role: 'Security Testing Server',
    os: 'Ubuntu 24.04 LTS',
    instanceType: 't3.medium',
    vcpu: '2 vCPU',
    ram: '4 GB',
    disk: '30 GB gp3',
    publicIp: 'Optional',
    accent: '#f59e0b',
    tools: ['OWASP ZAP', 'DAST Baseline & Active Scans', 'Security Reports'],
  },
];

export const SECURITY_GROUPS = [
  {
    group: 'devsecops-sg (EC2 1)',
    rules: [
      { port: '22', service: 'SSH', source: 'Your public IP only' },
      { port: '8080', service: 'Jenkins', source: 'Your public IP only' },
      { port: '9000', service: 'SonarQube', source: 'Your public IP only (or localhost + SSH tunnel)' },
      { port: '8081', service: 'Nexus UI', source: 'Your public IP only (or localhost + SSH tunnel)' },
      { port: '8082', service: 'Nexus Docker Registry', source: 'Private network / approved clients' },
      { port: '443', service: 'HTTPS', source: 'Your approved access range' },
    ],
  },
  {
    group: 'production-sg (EC2 2)',
    rules: [
      { port: '22', service: 'SSH', source: 'DevSecOps server security group (devsecops-sg)' },
      { port: '80', service: 'HTTP', source: 'Public (initial testing / redirect to HTTPS)' },
      { port: '443', service: 'HTTPS', source: 'Public (TLS-terminated Nginx)' },
    ],
  },
];

export const SECURITY_GATES_TABLE = [
  { stage: '1. Checkout', tool: 'Git', detects: 'Source code retrieval & commit SHA' },
  { stage: '2. Secret scanning', tool: 'Gitleaks', detects: 'API keys, passwords, tokens' },
  { stage: '3. SAST', tool: 'SonarQube', detects: 'Code vulnerabilities, hotspots, bugs' },
  { stage: '4. Dependency scan', tool: 'OWASP Dependency-Check', detects: 'Vulnerable npm packages (NVD)' },
  { stage: '5. Build', tool: 'Docker', detects: 'Multi-stage React application image' },
  { stage: '6. Image scanning', tool: 'Trivy', detects: 'OS and library vulnerabilities + SBOM' },
  { stage: '7. Publish', tool: 'Nexus', detects: 'Versioned Docker image storage' },
  { stage: '8. Deploy', tool: 'Docker + SSH', detects: 'Controlled production deployment' },
  { stage: '9. DAST', tool: 'OWASP ZAP', detects: 'Runtime web security vulnerabilities' },
  { stage: '10. Monitoring', tool: 'Prometheus / Grafana', detects: 'Application and infrastructure health' },
];

export const GATE_SCENARIOS = [
  {
    status: 'PASS',
    title: 'Scenario 1: Clean Code',
    detail:
      'SonarQube passes, no exposed secrets, dependency scan passes, and Trivy finds no vulnerabilities above threshold. Image is promoted to Nexus and deployed.',
    accent: '#34d399',
  },
  {
    status: 'FAIL',
    title: 'Scenario 2: Critical Vulnerability',
    detail:
      'Trivy detects a CRITICAL vulnerability in the Docker image. Jenkins stops the pipeline immediately—the image is never pushed to Nexus or production.',
    accent: '#fb7185',
  },
  {
    status: 'REVIEW',
    title: 'Scenario 3: OWASP ZAP Finds an Issue',
    detail:
      'ZAP reports a missing security header or potential XSS. Pipeline archives the report; based on severity/confidence, deployment is blocked or sent for review.',
    accent: '#f59e0b',
  },
];

export const DEMO_SCENARIOS = [
  {
    id: 'Demo 1',
    title: 'Successful Deployment',
    expected: 'PASS',
    accent: '#34d399',
    description:
      'Developer pushes React code. Jenkins executes all scans, builds the Docker image, pushes it to Nexus, and deploys cleanly.',
  },
  {
    id: 'Demo 2',
    title: 'Secret Detection',
    expected: 'BLOCKED',
    accent: '#fb7185',
    description:
      'Intentionally introduce a dummy API key in a test branch. Gitleaks detects it and halts the pipeline before build.',
  },
  {
    id: 'Demo 3',
    title: 'Vulnerable Dependency',
    expected: 'BLOCKED',
    accent: '#fb7185',
    description:
      'Add a deliberately vulnerable dependency on a test branch. npm audit or OWASP Dependency-Check flags the CVE and stops promotion.',
  },
  {
    id: 'Demo 4',
    title: 'Docker Image Vulnerability',
    expected: 'BLOCKED',
    accent: '#fb7185',
    description:
      'Build an intentionally vulnerable test image. Trivy detects HIGH/CRITICAL CVEs and blocks Nexus publication.',
  },
  {
    id: 'Demo 5',
    title: 'Application Security Testing',
    expected: 'FINDINGS REVIEWED',
    accent: '#f59e0b',
    description:
      'Run OWASP ZAP against the deployed test app and inspect HTML/JSON security reports for headers and runtime issues.',
  },
  {
    id: 'Demo 6',
    title: 'Production Rollback',
    expected: 'RECOVERED',
    accent: '#38bdf8',
    description:
      'Deploy a test release that fails its /health check. Blue/Green Nginx upstream automatically restores the previously working release.',
  },
];

export const TECH_STACK = [
  { technology: 'AWS EC2', purpose: 'Infrastructure (ap-south-1 Mumbai)', category: 'Infrastructure' },
  { technology: 'Ubuntu 24.04 LTS', purpose: 'Operating system', category: 'Infrastructure' },
  { technology: 'Git + GitHub', purpose: 'Source control & PR workflows', category: 'CI/CD & SCM' },
  { technology: 'Jenkins', purpose: 'CI/CD automation & security gates', category: 'CI/CD & SCM' },
  { technology: 'SonarQube', purpose: 'Static code analysis (SAST)', category: 'Security' },
  { technology: 'OWASP Dependency-Check', purpose: 'Dependency vulnerability scanning', category: 'Security' },
  { technology: 'Gitleaks', purpose: 'Secret detection', category: 'Security' },
  { technology: 'Trivy', purpose: 'Container and filesystem vulnerability scanning', category: 'Security' },
  { technology: 'OWASP ZAP', purpose: 'Dynamic application security testing (DAST)', category: 'Security' },
  { technology: 'Docker', purpose: 'Containerization & multi-stage builds', category: 'Artifacts & Runtime' },
  { technology: 'Nexus Repository OSS', purpose: 'Artifact and Docker image storage', category: 'Artifacts & Runtime' },
  { technology: 'Nginx', purpose: 'Reverse proxy & Blue/Green upstream', category: 'Artifacts & Runtime' },
  { technology: 'Prometheus + Grafana', purpose: 'Monitoring (with Node Exporter & cAdvisor)', category: 'Observability' },
  { technology: 'Slack / Email', purpose: 'Pipeline notifications', category: 'Observability' },
];
