import { useEffect, useState } from 'react';
import { ArchitectureDiagram } from './components/ArchitectureDiagram.jsx';
import { FlowTimeline } from './components/FlowTimeline.jsx';
import { ImplementationGuideView } from './components/ImplementationGuideView.jsx';
import { InfraView } from './components/InfraView.jsx';
import { NodeInspector } from './components/NodeInspector.jsx';
import { RoadmapAndDocsView } from './components/RoadmapAndDocsView.jsx';
import { SecurityGatesView } from './components/SecurityGatesView.jsx';
import { ARCHITECTURE_NODES, LIFECYCLE_STEPS } from './data/architectureData.js';

const NAV_TABS = [
  { id: 'architecture', label: 'Architecture & AWS EC2' },
  { id: 'security', label: 'Security Gates, Demos & Prod' },
  { id: 'guide', label: 'Implementation Guide (Steps 1–35)' },
  { id: 'roadmap', label: 'Tech Stack, Roadmap & Docs' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('architecture');
  const [selectedNodeId, setSelectedNodeId] = useState('jenkins');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeFlowStep = LIFECYCLE_STEPS[activeStepIndex] || LIFECYCLE_STEPS[0];
  const selectedNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedNodeId) || ARCHITECTURE_NODES[0];

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % LIFECYCLE_STEPS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  function handleStepFlow(delta) {
    setIsPlaying(false);
    setActiveStepIndex((prev) => (prev + delta + LIFECYCLE_STEPS.length) % LIFECYCLE_STEPS.length);
  }

  function handleSelectStep(idx) {
    setIsPlaying(false);
    setActiveStepIndex(idx);
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-content">
          <span className="hero-kicker">
            Production-Level DevSecOps Project · End-to-End Implementation
          </span>
          <h1>SecureReact DevSecOps Architecture on AWS EC2</h1>
          <p className="hero-subtitle">
            The main objective is not building a React application—it is building a production-style
            DevSecOps pipeline around an application across three Ubuntu 24.04 LTS EC2 servers
            (DevSecOps, Production, and Security Testing) before converting to IaC later.
          </p>
        </div>

        <nav className="lifecycle-ribbon" aria-label="Complete DevSecOps lifecycle">
          {LIFECYCLE_STEPS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`lifecycle-pill ${idx === activeStepIndex ? 'active' : ''}`}
              onClick={() => {
                handleSelectStep(idx);
                setActiveTab('architecture');
              }}
            >
              <span className="pill-num">{item.step}</span>
              {item.stage}
            </button>
          ))}
        </nav>

        <div className="main-nav" role="tablist" aria-label="Project sections">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`main-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="main-stack" role="tabpanel">
        {activeTab === 'architecture' && (
          <>
            <ArchitectureDiagram
              selectedNodeId={selectedNode.id}
              activeFlowStep={activeFlowStep}
              isPlaying={isPlaying}
              onSelectNode={setSelectedNodeId}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              onStepFlow={handleStepFlow}
            />

            <div className="details-grid">
              <NodeInspector
                nodes={ARCHITECTURE_NODES}
                selectedNode={selectedNode}
                onSelectNode={setSelectedNodeId}
              />
              <FlowTimeline
                steps={LIFECYCLE_STEPS}
                activeStepIndex={activeStepIndex}
                onSelectStep={handleSelectStep}
              />
            </div>

            <InfraView onSelectNode={setSelectedNodeId} />
          </>
        )}

        {activeTab === 'security' && <SecurityGatesView />}
        {activeTab === 'guide' && <ImplementationGuideView />}
        {activeTab === 'roadmap' && <RoadmapAndDocsView />}
      </main>
    </div>
  );
}
