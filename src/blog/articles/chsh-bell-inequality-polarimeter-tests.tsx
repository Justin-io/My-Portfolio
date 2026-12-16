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
          'Experimental Verification of Quantum Non-Locality and Entangled Photon Coincidence Counting'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-atom'}></i>
          {' Theoretical Formulation'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Bell’s theorem proved that no local hidden variable theory can reproduce all predictions of quantum mechanics. The Clauser-Horne-Shimony-Holt (CHSH) inequality bounds classical correlations to $|S| \\le 2$, while quantum entangled states achieve the Tsirelson bound of $2\\sqrt{2} \\approx 2.828$.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Classical Realism vs. Quantum Entanglement under CHSH Tests'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Parameter'}</th>
              <th>{'Local Realism (Hidden Variables)'}</th>
              <th>{'Quantum Mechanics (Entangled State |Ψ+⟩)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Correlation Bound'}</td>
              <td>
                {"$|S| = |E(a,b) - E(a,b') + E(a',b) + E(a',b')| \\le 2$"}
              </td>
              <td>{'Tsirelson Bound: $|S| = 2\\sqrt{2} \\approx 2.8284$'}</td>
            </tr>
            <tr>
              <td>{'Measurement Independence'}</td>
              <td>{'Particles carry pre-determined states'}</td>
              <td>{'State collapses into definite state upon observation'}</td>
            </tr>
            <tr>
              <td>{'Einstein-Podolsky-Rosen (EPR)'}</td>
              <td>{'Spooky action at a distance rejected'}</td>
              <td>{'Non-local state collapse experimentally verified'}</td>
            </tr>
            <tr>
              <td>{'Loophole Mitigation'}</td>
              <td>{'Subject to detection and locality loopholes'}</td>
              <td>
                {
                  'All major loopholes closed simultaneously (Delft, NIST, Vienna 2015)'
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. Einstein’s Objection: EPR and Local Realism'}</h2>
      {
        '\nIn 1935, Einstein, Podolsky, and Rosen (EPR) argued that if measurement of one particle in an entangled pair instantaneously predicts the outcome of its separated partner, either (1) quantum mechanics is incomplete and hidden variables exist, or (2) physical reality allows faster-than-light action at a distance. For thirty years, this was considered untestable philosophy until John Stewart Bell formulated an experimental inequality in 1964.\n\n'
      }
      <h2>{'2. The Clauser-Horne-Shimony-Holt (CHSH) Formulation'}</h2>
      {
        "\nThe CHSH inequality operationalizes Bell’s theorem for polarization optics. Alice measures photon A along angles $a$ or $a'$; Bob measures photon B along angles $b$ or $b'$. The correlation coefficient $E(a,b)$ is derived from coincidence counts:\n             $$E(a,b) = \\frac{N_{++} + N_{--} - N_{+-} - N_{-+}}{N_{++} + N_{--} + N_{+-} + N_{-+}}$$\n             Local hidden variable theories dictate:\n             $$S = E(a,b) - E(a,b') + E(a',b) + E(a',b') \\implies |S| \\le 2$$\n             For polarization-entangled Bell states $|\\Phi^+\\rangle = \\frac{1}{\\sqrt{2}}(|HH\\rangle + |VV\\rangle)$ measured at angles $a=0^\\circ, a'=45^\\circ, b=22.5^\\circ, b'=67.5^\\circ$:\n             $$E(a,b) = \\cos(2(a-b)) \\implies S = \\frac{1}{\\sqrt{2}} - \\left(-\\frac{1}{\\sqrt{2}}\\right) + \\frac{1}{\\sqrt{2}} + \\frac{1}{\\sqrt{2}} = 2\\sqrt{2} \\approx 2.828$$\n\n"
      }
      <h2>
        {'3. Experimental Apparatus: Spontaneous Parametric Down-Conversion'}
      </h2>
      {
        '\nIn contemporary optics laboratories, entangled photon pairs are generated via Spontaneous Parametric Down-Conversion (SPDC). A UV pump laser ($405$ nm) irradiates a non-linear $\\beta$-Barium Borate (BBO) crystal, splitting single pump photons into signal and idler photons ($810$ nm) with orthogonal polarization states.\n             Fast Pockels cells randomly rotate polarizer analyzer bases in nanoseconds before the photon arrives, closing the locality loophole by ensuring the choice of measurement angle is spacelike separated from the photon pair creation event.\n\n'
      }
      <h2>{'4. Loophole-Free Tests & Device-Independent QKD'}</h2>
      {
        '\nIn 2015, landmark experiments in Delft, Vienna, and NIST simultaneously closed both the locality loophole (using fast random number generators separated by kilometers) and the detection loophole (using high-efficiency superconducting nanowire single-photon detectors). Beyond fundamental ontology, CHSH violations are now used in Device-Independent Quantum Key Distribution (DI-QKD), guaranteeing cryptographic security without trusting hardware manufacturers.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Bell Theorem'}</span>
          <span className={'tag-chip'}>{'#CHSH'}</span>
          <span className={'tag-chip'}>{'#Entanglement'}</span>
          <span className={'tag-chip'}>{'#Non-Locality'}</span>
          <span className={'tag-chip'}>{'#Optics'}</span>
        </div>
      </div>
    </>
  );
}
