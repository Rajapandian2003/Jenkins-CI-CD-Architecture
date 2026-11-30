export function FlowTimeline({ steps, activeStepIndex, onSelectStep }) {
  return (
    <section className="panel" aria-label="10-stage DevSecOps lifecycle flow">
      <div className="panel-header">
        <div>
          <h2>10-Stage DevSecOps Delivery Flow</h2>
          <p className="panel-subtitle">
            Select any lifecycle stage to highlight its path across GitHub and the 3 AWS EC2 hosts.
          </p>
        </div>
      </div>

      <div className="timeline-list">
        {steps.map((item, idx) => {
          const isActive = idx === activeStepIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`timeline-item ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
            >
              <div className="timeline-num">{item.step}</div>
              <div className="timeline-content">
                <div className="timeline-top">
                  <h3>
                    <span className="stage-tag">{item.stage}</span> {item.title}
                  </h3>
                  <span className="timeline-route">
                    {item.from} → {item.to}
                  </span>
                </div>
                <p>{item.description}</p>
                <span className="timeline-outcome">Outcome: {item.outcome}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
