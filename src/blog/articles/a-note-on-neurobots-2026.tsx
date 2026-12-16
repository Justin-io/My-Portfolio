export default function ArticleBody() {
  return (
    <>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-terminal'}></i>
          {' Live Incident Response Reflection'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            '"The traits that sometimes make you seem stubborn in peacetime—demanding system reliability, calling out brittle architecture, refusing to handwave flaws—are precisely the traits people rely on when everything breaks down. Build the thing anyway."'
          }
        </p>
      </div>
      <p>
        {
          'Aug 7–8, 2026. Over 24 hours at IES College of Engineering for NEUROBOTS 2026, Anjaleena and I built AEGIS-X. It’s an autonomous multi-agent Security Operations Center designed to handle enterprise threat triage without human bottlenecking. Under the hood, it runs a cascading inference router—stepping from fast deterministic rules down through a quantized local model (Qwen3-0.6B via llama.cpp), Groq Llama 3.3 70B, and Gemini 2.5 Pro—with conformal-gated edge triage. The core investigation pipeline uses LangGraph with log-odds Bayesian fusion and a dissent-gated approval mechanism, alongside a Chronon damped-wave equation to model and forecast lateral movement across the network graph. Anjaleena owned the experience layer and frontend architecture; I built the intelligence core and backend inference router. The full build is live at '
        }
        <a
          href={'https://soc-rust.vercel.app'}
          target={'_blank'}
          style={{ color: 'var(--accent)' }}
        >
          {'soc-rust.vercel.app'}
        </a>
        {', and the code is open on '}
        <a
          href={'https://github.com/Justin-io/AEGIS-X'}
          target={'_blank'}
          style={{ color: 'var(--accent)' }}
        >
          {'GitHub'}
        </a>
        {'.'}
      </p>
      <p>
        {
          'On event day, reality interrupted. As the hackathon kicked off, the event infrastructure buckled under load in a DDoS-style platform collapse. The room devolved into quiet chaos, the judging schedule slipped by nearly three hours, and attendees were left waiting while servers burned. Seeing the operational gridlock, I stepped in alongside the organizing team to help triage the live infrastructure incident. When an engine is overheating right in front of you, sitting on your hands feels worse than rolling up your sleeves. It was simply the right thing to do in the moment.'
        }
      </p>
      <p>
        {
          "By the time the judges finally reached our desk, the timeline was severely compressed. Our demo was rushed through in a fraction of the time needed to properly demonstrate a multi-agent system with conformal edge triage and sub-500ms p95 latency. The work didn't get the full evaluation we had spent weeks preparing for. That part stings—I am not going to pretend it didn't hurt to watch a production-grade system get skimmed over in ninety seconds. But the system works, the code is public, and the live incident response was as real as it gets."
        }
      </p>
      <p>
        {
          'There is a distinct weight to watching the work you poured your heart into get swallowed by circumstances completely outside your control. You sit there with chai in hand, feeling a bit battered by the noise. Yet, stepping back, a familiar pattern emerges. The very traits that sometimes make you seem stubborn in peacetime—demanding system reliability, calling out brittle architecture, refusing to handwave flaws—are precisely the traits people rely on when everything breaks down.'
        }
      </p>
      <p>
        {
          "The effort wasn't wasted. The code is committed, the math stands, and the architecture runs end-to-end. Someone reading the repo down the line will find the Bayesian fusion logic or the wave-equation forecasting and build something even better on top of it. The lesson here isn't bitter or complicated: build the thing anyway. The noise of an event fades within days, but solid code outlasts the room it was written in."
        }
      </p>
      <p>
        {
          'To the organizers: thanks for the invitation, and for pulling me into the trenches when the servers choked. On to the next build.'
        }
      </p>

      <div className={'related-projects'}>
        <h3
          style={{
            marginTop: '0',
            color: 'var(--text-primary)',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '1.3rem',
          }}
        >
          {'Related Projects'}
        </h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '15px',
            marginTop: '15px',
          }}
        >
          <div>
            <h4
              style={{
                margin: '0',
                color: 'var(--text-primary)',
                fontSize: '1.15rem',
              }}
            >
              {'AEGIS-X'}
            </h4>
            <p
              style={{
                margin: '4px 0 0 0',
                color: 'var(--text-tertiary)',
                fontSize: '0.9rem',
              }}
            >
              {
                'Autonomous Multi-Agent SOC with Physics-Inspired Threat Forecasting'
              }
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a
              href={'https://soc-rust.vercel.app'}
              target={'_blank'}
              style={{
                color: 'var(--accent)',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '0.9rem',
              }}
            >
              {'\n                                Live Demo '}
              <i className={'fas fa-external-link-alt'}></i>
              {'\n'}
            </a>
            <a
              href={'https://github.com/Justin-io/AEGIS-X'}
              target={'_blank'}
              style={{
                color: 'var(--accent)',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '0.9rem',
              }}
            >
              {'\n                                View Source '}
              <i className={'fas fa-arrow-right'}></i>
              {'\n'}
            </a>
            <a
              href={'/projects'}
              style={{
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '0.9rem',
              }}
            >
              {'\n                                Portfolio Card '}
              <i className={'fas fa-layer-group'}></i>
              {'\n'}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
