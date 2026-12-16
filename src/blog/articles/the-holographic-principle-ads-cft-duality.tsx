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
          'Bulk Gravity Mapped to Boundary Conformal Field Theories and Black Hole Horizon Thermodynamics'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-atom'}></i>
          {' Theoretical Formulation'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'The Holographic Principle dictates that the maximum information content of a spatial volume scales not with its volume, but with its bounding surface area: $S_{BH} = \\frac{A}{4 G \\hbar}$. AdS/CFT realizes this mathematically by mapping a 5D gravitational bulk to a 4D boundary gauge theory.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {'Empirical Architecture Comparison: AdS/CFT Correspondence Dictionary'}
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Bulk Property (AdS_5 x S^5 Gravity)'}</th>
              <th>{'Boundary Property (4D N=4 Super Yang-Mills)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'String coupling constant $g_s$'}</td>
              <td>{'Gauge coupling $g_{YM}^2 = 4\\pi g_s$'}</td>
            </tr>
            <tr>
              <td>{'AdS radius in string units $R / \\ell_s$'}</td>
              <td>
                {'’t Hooft coupling $\\lambda = g_{YM}^2 N = (R/\\ell_s)^4$'}
              </td>
            </tr>
            <tr>
              <td>{'Bulk classical gravity ($R \\gg \\ell_s$)'}</td>
              <td>{'Planar large-$N$ strongly coupled gauge theory'}</td>
            </tr>
            <tr>
              <td>{'Black hole horizon in bulk'}</td>
              <td>{'Thermal plasma equilibrium at temperature $T_H$'}</td>
            </tr>
            <tr>
              <td>{'Ryu-Takayanagi minimal surface area'}</td>
              <td>
                {'Von Neumann entanglement entropy of boundary subregion'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. Maldacena’s Conjecture: Duality Across Dimensions'}</h2>
      {
        '\nProposed by Juan Maldacena in 1997, the Anti-de Sitter / Conformal Field Theory (AdS/CFT) correspondence establishes an exact mathematical equivalence between type IIB string theory in an asymptotically $AdS_5 \\times S^5$ curved spacetime and $\\mathcal{N}=4$ Super Yang-Mills theory on the 4D conformal boundary $\\mathbb{R} \\times S^3$. The generating functional relation (GKPW dictionary) equates bulk partition functions with boundary correlation functions:\n             $$Z_{\\text{bulk}}[\\phi|_{\\partial \\text{AdS}} = \\phi_0] = \\left\\langle \\exp\\left( \\int d^4x \\, \\phi_0(x) \\mathcal{O}(x) \\right) \\right\\rangle_{\\text{CFT}}$$\n\n'
      }
      <h2>{'2. Ryu-Takayanagi Formula: Spacetime Built from Entanglement'}</h2>
      {
        '\nIn 2006, Shinsei Ryu and Tadashi Takayanagi proved that the geometric area of an extremal bulk surface computes boundary quantum entanglement entropy:\n             $$S_A = \\frac{\\text{Area}(\\gamma_A)}{4 G_N}$$\n             where $\\gamma_A$ is the static minimal-area surface in the bulk whose boundary anchors to the edge of the subregion $A$. This profound relationship suggests that classical gravitational spacetime is an emergent phenomenon woven together by quantum entanglement—summarized in Mark Van Raamsdonk’s phrase: "Building spacetime out of quantum entanglement."\n\n'
      }
      <h2>{'3. Resolving the Information Paradox & The Page Curve'}</h2>
      {
        '\nRecent calculations using the Quantum Extremal Surface (QES) prescription have successfully reproduced the unitary Page curve for evaporating black holes in holographic models:\n             $$S_{\\text{island}}(R) = \\min \\text{ext} \\left[ \\frac{\\text{Area}(\\partial I)}{4G_N} + S_{\\text{semi-classical}}(R \\cup I) \\right]$$\n             After the Page time, quantum islands $I$ inside the black hole interior detach from the black hole and become encoded in the external Hawking radiation, rigorously preserving information conservation without violating unitarity.\n\n'
      }
      <h2>{'4. Applications: Quark-Gluon Plasma to Quantum Matter'}</h2>
      {
        '\nBeyond high-energy physics, AdS/CFT provides powerful tools for strongly correlated condensed matter systems where perturbative Feynman diagrams fail. By calculating the ratio of shear viscosity $\\eta$ to entropy density $s$ in strongly coupled holographic plasmas, string theorists derived the universal Kovtun-Dan-Son-Starinets (KSS) bound:\n             $$\\frac{\\eta}{s} \\ge \\frac{\\hbar}{4\\pi k_B}$$\n             Relativistic heavy-ion collisions at RHIC and CERN LHC confirmed that the Quark-Gluon Plasma behaves as an almost perfect fluid matching this holographic prediction.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Holography'}</span>
          <span className={'tag-chip'}>{'#AdS/CFT'}</span>
          <span className={'tag-chip'}>{'#String Theory'}</span>
          <span className={'tag-chip'}>{'#Entanglement'}</span>
          <span className={'tag-chip'}>{'#Black Holes'}</span>
        </div>
      </div>
    </>
  );
}
