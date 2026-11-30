export function NodeInspector({ nodes, selectedNode, onSelectNode }) {
  return (
    <section className="panel" aria-label="Component architecture inspector">
      <div className="panel-header">
        <div>
          <span className="inspector-layer">{selectedNode.server}</span>
          <h2>{selectedNode.name}</h2>
          <p className="panel-subtitle">{selectedNode.category}</p>
        </div>
      </div>

      <div className="node-tabs" role="tablist" aria-label="Architecture components">
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            role="tab"
            aria-selected={node.id === selectedNode.id}
            className={`node-tab ${node.id === selectedNode.id ? 'active' : ''}`}
            onClick={() => onSelectNode(node.id)}
          >
            {node.name}
          </button>
        ))}
      </div>

      <div className="inspector-body" role="tabpanel">
        <p className="inspector-summary">{selectedNode.summary}</p>
        <div className="inspector-block">
          <h3>Key Responsibilities</h3>
          <ul className="resp-list">
            {selectedNode.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
