export const GUIDE_PHASES = [
  {
    id: 'ec2-setup',
    label: 'EC2 & Hardening (Steps 1–4)',
    summary: 'Launch devsecops-server in AWS Mumbai (ap-south-1), lock down Security Groups, connect via PowerShell SSH, and harden Ubuntu 24.04.',
    steps: [
      {
        step: 1,
        title: 'Create the DevSecOps EC2 Instance',
        description:
          'AWS EC2 Console (ap-south-1 Mumbai) → Launch instance: Name devsecops-server, Ubuntu Server 24.04 LTS, t3.xlarge (100 GB gp3), create devsecops-key.pem, enable Public IP.',
      },
      {
        step: 2,
        title: 'Configure devsecops-sg Security Group',
        description:
          'Restrict 22 (SSH), 8080 (Jenkins), 9000 (SonarQube), and 8081 (Nexus) to your public IP only; 8082 to private network/approved clients; 443 to approved range. Never expose Docker daemon port 2375.',
      },
      {
        step: 3,
        title: 'Connect via PowerShell SSH',
        description: 'Restrict .pem key permissions on Windows and connect as ubuntu.',
        code: `cd Downloads
icacls.exe devsecops-key.pem /inheritance:r
icacls.exe devsecops-key.pem /grant:r "$($env:USERNAME):(R)"
ssh -i devsecops-key.pem ubuntu@YOUR_EC2_PUBLIC_IP`,
      },
      {
        step: 4,
        title: 'Initial Linux Server Hardening & UFW',
        description: 'Update Ubuntu 24.04, install core utilities, and allow SSH from your IP before enabling UFW.',
        code: `sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git unzip zip vim htop net-tools jq gnupg ca-certificates lsb-release software-properties-common ufw
sudo ufw allow from YOUR_PUBLIC_IP to any port 22 proto tcp
sudo ufw status`,
      },
    ],
  },
  {
    id: 'react-github',
    label: 'SecureReact & GitHub (Steps 5–7)',
    summary: 'Create the SecureReact demo application with Vite, verify npm run build, and push to GitHub using PR-gated releases.',
    steps: [
      {
        step: 5,
        title: 'Scaffold SecureReact Locally',
        description: 'Initialize Vite + React locally and test on http://localhost:5173.',
        code: `npm create vite@latest secure-react -- --template react
cd secure-react
npm install
npm run dev`,
      },
      {
        step: 6,
        title: 'Build Static Bundle',
        description: 'Verify production build output generates dist/index.html and assets/.',
        code: `npm run build`,
      },
      {
        step: 7,
        title: 'Push Source to secure-react-devsecops',
        description: 'Commit and push to GitHub. Use pull requests for production releases rather than direct pushes to main.',
        code: `git init
git add .
git commit -m "Initial React application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/secure-react-devsecops.git
git push -u origin main`,
      },
    ],
  },
  {
    id: 'docker-jenkins',
    label: 'Docker & Jenkins (Steps 8–12)',
    summary: 'Install Docker Engine from the official Docker apt repo, install Java 21 + Jenkins LTS, install plugins, and configure Docker access.',
    steps: [
      {
        step: 8,
        title: 'Install Docker Engine on Ubuntu 24.04',
        description: 'Configure Docker GPG key & repository and install docker-ce, buildx, and compose plugins.',
        code: `sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo \${UBUNTU_CODENAME:-$VERSION_CODENAME}) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo docker run hello-world`,
      },
      {
        step: 9,
        title: 'Install Java 21 (Required for Jenkins LTS)',
        description: 'Install OpenJDK 21 JRE on devsecops-server.',
        code: `sudo apt update && sudo apt install -y fontconfig openjdk-21-jre
java -version`,
      },
      {
        step: 10,
        title: 'Install & Unlock Jenkins LTS',
        description: 'Add Jenkins keyring, install Jenkins, start service, and unlock at http://DEVSECOPS_PUBLIC_IP:8080.',
        code: `sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key
echo "deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt update && sudo apt install -y jenkins
sudo systemctl enable --now jenkins
sudo cat /var/lib/jenkins/secrets/initialAdminPassword`,
      },
      {
        step: 11,
        title: 'Install Core Jenkins Plugins',
        description:
          'Manage Jenkins → Plugins: Pipeline, Git, GitHub, Credentials Binding, SonarQube Scanner, SSH Agent, HTML Publisher, OWASP Dependency-Check, Warnings Next Generation.',
      },
      {
        step: 12,
        title: 'Grant Jenkins Docker Access (Lab Note)',
        description:
          'Add jenkins to docker group for lab builds. Production note: prefer isolated build agents rather than unrestricted Docker socket access.',
        code: `sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
sudo -u jenkins -H bash -c 'docker version'`,
      },
    ],
  },
  {
    id: 'sonar-nexus',
    label: 'SonarQube & Nexus (Steps 13–18)',
    summary: 'Tune kernel limits for SonarQube, launch SonarQube & Nexus bound to localhost, configure Quality Gate & Docker hosted repository.',
    steps: [
      {
        step: 13,
        title: 'Configure Linux Kernel Parameters for SonarQube',
        description: 'Persist vm.max_map_count=524288 and fs.file-max=131072 for Elasticsearch.',
        code: `echo "vm.max_map_count=524288" | sudo tee /etc/sysctl.d/99-sonarqube.conf
echo "fs.file-max=131072" | sudo tee -a /etc/sysctl.d/99-sonarqube.conf
sudo sysctl --system`,
      },
      {
        step: 14,
        title: 'Start SonarQube Bound to 127.0.0.1:9000',
        description: 'Launch sonarqube:lts-community with 4g memory limit and access via SSH tunnel.',
        code: `# ~/devsecops/sonarqube/docker-compose.yml
services:
  sonarqube:
    image: sonarqube:lts-community
    container_name: sonarqube
    restart: unless-stopped
    ports:
      - "127.0.0.1:9000:9000"
    environment:
      SONAR_ES_BOOTSTRAP_CHECKS_DISABLE: "false"
    volumes:
      - sonarqube_data:/opt/sonarqube/data
      - sonarqube_extensions:/opt/sonarqube/extensions
      - sonarqube_logs:/opt/sonarqube/logs
    mem_limit: 4g
volumes:
  sonarqube_data:
  sonarqube_extensions:
  sonarqube_logs:`,
      },
      {
        step: 15,
        title: 'Configure SonarQube Project & Quality Gate',
        description:
          'Create project key secure-react, generate token, and set Quality Gate: 0 new vulnerabilities, 0 new bugs, 100% hotspots reviewed, 80% coverage target, <3% duplication.',
      },
      {
        step: 16,
        title: 'Connect SonarQube with Jenkins',
        description:
          'Store sonar-token Secret text in Jenkins, register SonarQube Server (http://127.0.0.1:9000), and configure webhook https://YOUR_JENKINS_DOMAIN/sonarqube-webhook/.',
      },
      {
        step: 17,
        title: 'Start Nexus Repository OSS on 127.0.0.1:8081',
        description: 'Launch sonatype/nexus3:latest and retrieve the initial admin password.',
        code: `sudo docker exec nexus cat /nexus-data/admin.password
ssh -i devsecops-key.pem -L 8081:127.0.0.1:8081 ubuntu@YOUR_EC2_PUBLIC_IP`,
      },
      {
        step: 18,
        title: 'Create Docker Hosted Repository (Port 8082)',
        description:
          'Create docker (hosted) repo secure-react-docker on HTTP connector port 8082, fronted in production by TLS hostname registry.example.com and immutable tags.',
      },
    ],
  },
  {
    id: 'scanners-container',
    label: 'Scanners & Containerize (Steps 19–25)',
    summary: 'Install Trivy, Gitleaks, and OWASP Dependency-Check, then package SecureReact using a hardened multi-stage Dockerfile and Nginx config.',
    steps: [
      {
        step: 19,
        title: 'Install Trivy & Generate CycloneDX SBOM',
        description: 'Install Trivy from Aqua Security apt repo and verify image scanning + SBOM output.',
        code: `wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo gpg --dearmor -o /usr/share/keyrings/trivy.gpg
echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list
sudo apt-get update && sudo apt-get install -y trivy
trivy image --format cyclonedx --output sbom.json nginx:latest`,
      },
      {
        step: 20,
        title: 'Configure Pinned Gitleaks Secret Detection',
        description: 'Pin a verified Gitleaks binary and fail builds on leaked credentials.',
        code: `gitleaks detect --source . --redact --exit-code 1`,
      },
      {
        step: 21,
        title: 'Configure OWASP Dependency-Check + npm audit',
        description: 'Run both NVD dependency-check.sh and npm audit --audit-level=high for layered coverage.',
        code: `npm audit --audit-level=high
dependency-check.sh --project "SecureReact" --scan . --format HTML --out reports/dependency-check`,
      },
      {
        step: 22,
        title: 'Multi-Stage Dockerfile with Healthcheck',
        description: 'Compile static assets in node:22-alpine and serve via nginx:alpine with /health.',
        code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN echo "healthy" > /usr/share/nginx/html/health
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget -qO- http://127.0.0.1/health || exit 1
CMD ["nginx", "-g", "daemon off;"]`,
      },
      {
        step: 23,
        title: 'Hardened nginx.conf with Security Headers',
        description: 'Disable server_tokens, add nosniff/DENY/Referrer-Policy headers, SPA fallback, and /health endpoint.',
        code: `server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;
    server_tokens off;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location / { try_files $uri $uri/ /index.html; }
    location = /health { access_log off; default_type text/plain; return 200 "healthy\\n"; }
    location ~ /\\. { deny all; }
}`,
      },
      {
        step: 24,
        title: 'Exclude Secrets & Dev Files (.dockerignore)',
        description: 'Never copy .git, node_modules, or .env* files into Docker build context.',
        code: `node_modules
dist
.git
.github
.env
.env.*
coverage
npm-debug.log`,
      },
      {
        step: 25,
        title: 'Verify Container & Health Endpoint Locally',
        description: 'Build secure-react:v1, test /health on port 8085, and clean up.',
        code: `docker build -t secure-react:v1 .
docker run -d --name secure-react -p 8085:80 secure-react:v1
curl http://localhost:8085/health
docker stop secure-react && docker rm secure-react`,
      },
    ],
  },
  {
    id: 'prod-pipeline-zap-monitor',
    label: 'Prod EC2, Jenkinsfile, ZAP & Monitoring (Steps 26–35)',
    summary: 'Provision secure-react-production, configure Jenkins credentials & full 13-stage Jenkinsfile, run OWASP ZAP DAST, and monitor with Prometheus + Grafana.',
    steps: [
      {
        step: 26,
        title: 'Launch Production EC2 (secure-react-production)',
        description: 't3.small Ubuntu 24.04 (30 GB gp3) with production-sg: SSH (22) only from devsecops-sg, HTTP (80) & HTTPS (443) public.',
      },
      {
        step: 27,
        title: 'Install Docker Engine & App Directory on Production',
        description: 'Install Docker Engine and create /opt/secure-react.',
        code: `sudo systemctl enable --now docker
sudo mkdir -p /opt/secure-react && sudo chown ubuntu:ubuntu /opt/secure-react`,
      },
      {
        step: 28,
        title: 'Create Dedicated deployer Account & SSH Key',
        description: 'Avoid using admin SSH keys in Jenkins. Create deployer user with pinned known_hosts.',
        code: `sudo adduser deployer`,
      },
      {
        step: 29,
        title: 'Configure Read-Only Nexus Access on Production',
        description: 'Create Nexus user secure-react-deployer with read-only access to secure-react-docker and authenticate to registry.example.com.',
        code: `docker login registry.example.com`,
      },
      {
        step: 30,
        title: 'Configure Jenkins Tools & Credentials',
        description:
          'Tools: JDK (Java 21), NodeJS (Node22), SonarQube Scanner, OWASP Dependency-Check. Credentials: github-token, sonar-token, nexus-credentials, production-ssh-key, zap-api-key.',
      },
      {
        step: 31,
        title: 'Full DevSecOps Jenkinsfile Baseline',
        description:
          'Teaching baseline automating Checkout → Gitleaks → npm ci → Tests → SonarQube → Quality Gate → Dependency-Check → Build → Docker → Trivy + SBOM → Nexus → Deploy → Health Check → OWASP ZAP.',
        code: `pipeline {
    agent any
    tools { nodejs 'Node22' }
    environment {
        APP_NAME        = 'secure-react'
        NEXUS_REGISTRY  = 'registry.example.com'
        IMAGE_NAME      = 'registry.example.com/secure-react-docker/secure-react'
        PRODUCTION_HOST = 'YOUR_PRODUCTION_PRIVATE_IP'
        PRODUCTION_USER = 'deployer'
        SONAR_PROJECT   = 'secure-react'
    }
    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }
    stages {
        stage('Checkout')            { steps { checkout scm; sh 'git rev-parse HEAD' } }
        stage('Secret Scanning')     { steps { sh 'gitleaks detect --source . --redact --exit-code 1' } }
        stage('Install Dependencies'){ steps { sh 'npm ci' } }
        stage('Unit Tests')          { steps { sh 'npm test -- --run' } }
        stage('SonarQube Analysis')  {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh 'sonar-scanner -Dsonar.projectKey=\${SONAR_PROJECT} -Dsonar.sources=src -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info'
                }
            }
        }
        stage('Quality Gate')        { steps { timeout(time: 5, unit: 'MINUTES') { waitForQualityGate abortPipeline: true } } }
        stage('Dependency Scanning') {
            steps {
                sh '''
                    mkdir -p reports
                    npm audit --audit-level=high --json > reports/npm-audit.json
                    dependency-check.sh --project "SecureReact" --scan . --format HTML --out reports/dependency-check
                '''
            }
        }
        stage('Build React')         { steps { sh 'npm run build' } }
        stage('Build Docker Image')  {
            steps {
                script { env.IMAGE_TAG = "\${BUILD_NUMBER}" }
                sh 'docker build -t \${IMAGE_NAME}:\${IMAGE_TAG} -t \${IMAGE_NAME}:latest .'
            }
        }
        stage('Trivy Image Scan')    {
            steps {
                sh 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 \${IMAGE_NAME}:\${IMAGE_TAG}'
                sh 'trivy image --format cyclonedx --output reports/sbom.json \${IMAGE_NAME}:\${IMAGE_TAG}'
            }
        }
        stage('Push to Nexus')       { /* docker login --password-stdin & push \${IMAGE_TAG} */ }
        stage('Deploy to Production'){ /* SSH deployer -> Blue/Green deploy & health check */ }
        stage('Health Check')        { steps { sh 'curl --fail --retry 10 --retry-delay 5 http://YOUR_PRODUCTION_DOMAIN/health' } }
        stage('OWASP ZAP Baseline')  { /* zap-baseline.py against target URL */ }
    }
    post { always { archiveArtifacts artifacts: 'reports/**/*', allowEmptyArchive: true } }
}`,
      },
      {
        step: 32,
        title: 'Run OWASP ZAP Baseline DAST Scan',
        description:
          'Passive baseline scan via Docker. Never run unrestricted active vulnerability scans against live production without an approved window.',
        code: `mkdir -p ~/zap-reports
sudo docker run --rm -v ~/zap-reports:/zap/wrk:rw \\
  ghcr.io/zaproxy/zaproxy:stable \\
  zap-baseline.py -t http://YOUR_PRODUCTION_DOMAIN \\
  -r zap-report.html -J zap-report.json`,
      },
      {
        step: 33,
        title: 'Install Prometheus Metrics Collection',
        description: 'Collect EC2 CPU, memory, disk utilization, container health, and HTTP availability.',
      },
      {
        step: 34,
        title: 'Add Node Exporter, cAdvisor & Grafana Dashboards',
        description: 'Visualize Linux host metrics (Node Exporter), Docker container stats (cAdvisor), and HTTP response times in Grafana.',
      },
      {
        step: 35,
        title: 'Configure Slack / Email Pipeline Notifications',
        description: 'Alert immediately with failed stage, reason, build number, and deployment block status.',
        code: `Application: SecureReact | Build: #25 | Status: FAILED
Failed Stage: Trivy Image Scan | Reason: Critical vulnerability detected
Deployment: BLOCKED`,
      },
    ],
  },
];

export const JENKINS_CREDENTIALS = [
  { id: 'github-token', type: 'Secret text', purpose: 'Private GitHub repository' },
  { id: 'sonar-token', type: 'Secret text', purpose: 'SonarQube analysis' },
  { id: 'nexus-credentials', type: 'Username / password', purpose: 'Push Docker images to Nexus' },
  { id: 'production-ssh-key', type: 'SSH private key', purpose: 'Deploy to Production EC2' },
  { id: 'zap-api-key', type: 'Secret text', purpose: 'Optional ZAP API authentication' },
];

export const JENKINS_PLUGINS = [
  { plugin: 'Pipeline', why: 'Jenkinsfile pipelines' },
  { plugin: 'Git', why: 'GitHub checkout' },
  { plugin: 'GitHub', why: 'GitHub integration' },
  { plugin: 'Credentials Binding', why: 'Secure credentials' },
  { plugin: 'SonarQube Scanner', why: 'Sonar integration' },
  { plugin: 'SSH Agent', why: 'Secure SSH deployment' },
  { plugin: 'HTML Publisher', why: 'Publish security reports' },
  { plugin: 'OWASP Dependency-Check', why: 'Dependency scan integration' },
  { plugin: 'Warnings Next Generation', why: 'Static analysis reports' },
];

export const PRODUCTION_REQUIREMENTS = [
  { area: 'Source control', requirement: 'Protected branches and PR approvals' },
  { area: 'Jenkins', requirement: 'RBAC, MFA where supported, restricted agents' },
  { area: 'Credentials', requirement: 'AWS Secrets Manager / HashiCorp Vault' },
  { area: 'Code quality', requirement: 'SonarQube quality gate enforcement' },
  { area: 'Secrets', requirement: 'Gitleaks scanning and secret rotation' },
  { area: 'Dependencies', requirement: 'npm audit + OWASP Dependency-Check' },
  { area: 'Container', requirement: 'Minimal base images and Trivy scanning' },
  { area: 'Registry', requirement: 'Nexus authentication and TLS' },
  { area: 'Image integrity', requirement: 'Image signing and verification' },
  { area: 'Infrastructure', requirement: 'Security Groups and private subnets' },
  { area: 'Deployment', requirement: 'Dedicated deployment identity' },
  { area: 'Application', requirement: 'HTTPS and HTTP security headers' },
  { area: 'DAST', requirement: 'OWASP ZAP staging scan' },
  { area: 'Monitoring', requirement: 'Prometheus and Grafana' },
  { area: 'Recovery', requirement: 'Versioned releases and rollback' },
  { area: 'Audit', requirement: 'Centralized logs and retained reports' },
];

export const PRODUCTION_CORRECTIONS = [
  {
    title: '1. SonarQube Database',
    detail: 'Use PostgreSQL with persistent storage, backups, and monitoring in production—never the embedded evaluation DB.',
  },
  {
    title: '2. Nexus Docker Registry TLS',
    detail: 'Expose Docker connector on port 8082 only to private-network clients and enforce TLS (e.g. registry.example.com:8082/secure-react:26).',
  },
  {
    title: '3. Atomic Blue/Green Deployment',
    detail: 'Never stop the active container before verifying the new image. Use blue/green containers behind Nginx with /health checks and rollback.',
  },
  {
    title: '4. Build Agent Isolation',
    detail: 'Separate Jenkins agents for source builds, security scans, Docker builds, and production deploys; keep prod credentials off PR builds.',
  },
  {
    title: '5. Immutable Artifacts (No latest)',
    detail: 'Deploy immutable tags (secure-react:26, :27, :28), record image digests, and verify signatures prior to deployment.',
  },
];

export const ADVANCED_TOOLS = [
  { tool: 'Checkov', purpose: 'IaC security scanning', when: 'When introducing Terraform' },
  { tool: 'Semgrep', purpose: 'Additional SAST', when: 'Advanced code analysis' },
  { tool: 'Cosign', purpose: 'Container image signing', when: 'Before release promotion' },
  { tool: 'Syft', purpose: 'SBOM generation', when: 'Supply-chain security' },
  { tool: 'Dependency-Track', purpose: 'SBOM vulnerability monitoring', when: 'Advanced dependency management' },
  { tool: 'Falco', purpose: 'Runtime threat detection', when: 'Container runtime security' },
  { tool: 'Wazuh', purpose: 'Host security monitoring', when: 'Server-level security' },
  { tool: 'AWS Inspector', purpose: 'AWS vulnerability assessment', when: 'AWS infrastructure security' },
  { tool: 'AWS GuardDuty', purpose: 'Threat detection', when: 'Production AWS security' },
  { tool: 'CloudTrail', purpose: 'AWS API auditing', when: 'Production audit trail' },
];

export const IMPLEMENTATION_ROADMAP = [
  { phase: 1, work: 'AWS EC2 and networking', criteria: 'Servers accessible securely' },
  { phase: 2, work: 'Docker installation', criteria: 'Containers running' },
  { phase: 3, work: 'Jenkins', criteria: 'Jenkins UI and pipeline operational' },
  { phase: 4, work: 'SonarQube', criteria: 'Quality gate working' },
  { phase: 5, work: 'Nexus', criteria: 'Docker image push/pull working' },
  { phase: 6, work: 'Gitleaks + Dependency-Check', criteria: 'Source security reports' },
  { phase: 7, work: 'Trivy', criteria: 'Image scan blocks vulnerable images' },
  { phase: 8, work: 'Docker + React', criteria: 'Production image generated' },
  { phase: 9, work: 'Deployment', criteria: 'Jenkins deploys to EC2' },
  { phase: 10, work: 'OWASP ZAP', criteria: 'DAST report generated' },
  { phase: 11, work: 'Monitoring', criteria: 'Grafana dashboards' },
  { phase: 12, work: 'Hardening', criteria: 'Rollback, TLS, access control, backups' },
];

export const OFFICIAL_DOCS = [
  { technology: 'AWS EC2', label: 'AWS EC2 User Guide', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html' },
  { technology: 'Docker', label: 'Docker Ubuntu Installation', url: 'https://docs.docker.com/engine/install/ubuntu/' },
  { technology: 'Jenkins', label: 'Jenkins Linux Installation', url: 'https://www.jenkins.io/doc/book/installing/linux/' },
  { technology: 'SonarQube', label: 'SonarQube Server Docs', url: 'https://docs.sonarsource.com/sonarqube-server/' },
  { technology: 'Nexus', label: 'Sonatype Nexus Repository', url: 'https://help.sonatype.com/en/sonatype-nexus-repository.html' },
  { technology: 'Trivy', label: 'Trivy Documentation', url: 'https://trivy.dev/docs/latest/' },
  { technology: 'OWASP ZAP', label: 'OWASP ZAP Docs', url: 'https://www.zaproxy.org/docs/' },
  { technology: 'Gitleaks', label: 'Gitleaks GitHub Repository', url: 'https://github.com/gitleaks/gitleaks' },
  { technology: 'Dependency-Check', label: 'OWASP Dependency-Check', url: 'https://owasp.org/www-project-dependency-check/' },
  { technology: 'Prometheus', label: 'Prometheus Overview', url: 'https://prometheus.io/docs/introduction/overview/' },
];
