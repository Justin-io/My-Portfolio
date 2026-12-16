export default function ArticleBody() {
  return (
    <>
      <p
        className={'article-lead'}
        style={{
          fontSize: '1.25rem',
          color: '#f1f5f9',
          lineHeight: '1.8',
          marginBottom: '35px',
        }}
      >
        {
          'Sub-Second Anomaly Response, Bayesian Fusion, and Physics-Inspired Lateral Movement Forecasting'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-shield-alt'}></i>
          {' Security Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'AEGIS-X eliminates the human alert triage bottleneck by combining conformal-gated edge inference with an autonomous multi-agent graph router, achieving a sub-500ms P95 response latency across enterprise telemetry streams.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Threat & Architecture Analysis: Traditional Tier-1 Human SOC vs. AEGIS-X Autonomous Architecture'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Traditional SOC Tier-1 Operator'}</th>
              <th>{'AEGIS-X Autonomous Engine'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Mean Time to Triage (MTTT)'}</td>
              <td>{'15 - 45 minutes per alert'}</td>
              <td>{'< 420 milliseconds (P95)'}</td>
            </tr>
            <tr>
              <td>{'Alert Fatigue Drop Rate'}</td>
              <td>{'30% - 50% alerts ignored or closed'}</td>
              <td>{'0% dropped; 100% evaluated with conformal guarantees'}</td>
            </tr>
            <tr>
              <td>{'Inference Routing'}</td>
              <td>{'Single manual analyst review'}</td>
              <td>
                {'Cascading router: Local Qwen3-0.6B -> Groq 70B -> Gemini Pro'}
              </td>
            </tr>
            <tr>
              <td>{'Forecasting Model'}</td>
              <td>{'Static heuristic IOC correlation'}</td>
              <td>{'Damped wave equation modeling lateral graph traversal'}</td>
            </tr>
            <tr>
              <td>{'Action Execution'}</td>
              <td>{'Manual ticketing and ticket handoffs'}</td>
              <td>
                {'Automated containment via eBPF network socket teardowns'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Architecture of Multi-Agent Incident Triage'}</h2>
      {
        '\nModern enterprise networks generate upwards of 100,000 security alerts daily. Tier-1 human analysts quickly succumb to cognitive fatigue, dropping critical low-signal anomalies that conceal advanced persistent threats (APTs).\n             AEGIS-X solves this via a hierarchical multi-agent state machine built on LangGraph. Incoming alerts enter an ingestion buffer where deterministic signature rules immediately filter known noise. Borderline anomalies are routed through a cascading inference pipeline:\n             '
      }
      <pre>
        <code>
          {
            '// Rust router pipeline excerpt\npub async fn route_threat_telemetry(event: &SecurityEvent) -> TriageDecision {\n    if let Some(rule_hit) = fast_deterministic_filter(event) {\n        return rule_hit;\n    }\n    // Conformal edge evaluation\n    let (confidence, edge_pred) = local_quantized_qwen_evaluate(event).await;\n    if confidence >= CONFORMAL_EPSILON_THRESHOLD {\n        return edge_pred;\n    }\n    // High-ambiguity escalation to deep reasoning swarm\n    orchestrate_deep_swarm_analysis(event).await\n}'
          }
        </code>
      </pre>
      <h2>{'2. Log-Odds Bayesian Fusion & Dissent-Gated Consensus'}</h2>
      {
        '\nWhen multiple detection agents analyze an unfolding incident (network telemetry, host process tree, cloud IAM audit), their findings are fused using log-odds Bayesian belief updating:\n             $$L(T | E_{1\\dots n}) = L_0(T) + \\sum_{i=1}^n \\ln\\left( \\frac{P(E_i | T)}{P(E_i | \\neg T)} \\right)$$\n             To prevent hallucinations from precipitating premature host shutdowns, AEGIS-X enforces a strict Dissent-Gated Consensus protocol: destructive containment actions (such as isolating domain controllers) require non-zero consensus across at least three decoupled evaluators.\n\n'
      }
      <h2>{'3. Modeling Lateral Movement via Wave Equations'}</h2>
      {
        '\nLateral movement across enterprise Active Directory graphs mirrors energy propagation across physical lattices. AEGIS-X models attacker traversal using a damped wave equation applied to graph Laplacian operators $\\mathcal{L}$:\n             $$\\frac{\\partial^2 \\Phi}{\\partial t^2} + \\gamma \\frac{\\partial \\Phi}{\\partial t} + c^2 \\mathcal{L} \\Phi = S(t)$$\n             where $\\Phi_i(t)$ represents the predicted compromise probability of asset node $i$. By calculating wave fronts across the credential adjacency graph, the system dynamically isolates high-value targets (Crown Jewels) before the attacker completes privilege escalation.\n\n'
      }
      <h2>{'4. Live Production Validation & Open Source Ecosystem'}</h2>
      {
        '\nDuring live deployment at NEUROBOTS 2026, AEGIS-X demonstrated real-time telemetry processing under platform DDoS pressure, autonomously tracing credential stuffing patterns while simultaneously keeping operational latency under 500ms. The production system is accessible at '
      }
      <a
        href={'https://soc-rust.vercel.app'}
        target={'_blank'}
        style={{ color: 'var(--accent)' }}
      >
        {'soc-rust.vercel.app'}
      </a>
      {' and GitHub.\n\n\n\n                '}
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#AEGIS-X'}</span>
          <span className={'tag-chip'}>{'#SOC'}</span>
          <span className={'tag-chip'}>{'#Incident Response'}</span>
          <span className={'tag-chip'}>{'#AI Security'}</span>
          <span className={'tag-chip'}>{'#Autonomous'}</span>
        </div>
      </div>
    </>
  );
}
