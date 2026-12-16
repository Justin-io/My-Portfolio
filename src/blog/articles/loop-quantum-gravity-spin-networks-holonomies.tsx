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
          'Discrete Area Eigenvalues, Ashtekar-Barbero Connections, and Holonomy Corrections'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-atom'}></i>
          {' Theoretical Formulation'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'In Loop Quantum Gravity, spacetime is not a smooth stage upon which physics occurs; spacetime itself is quantized. Area and volume operators have discrete spectra, and the area of any surface is quantized in integer and half-integer multiples of Planck area.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Canonical General Relativity vs. Loop Quantum Gravity (LQG)'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Feature'}</th>
              <th>{'Classical General Relativity'}</th>
              <th>{'Loop Quantum Gravity (LQG)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Basic Variables'}</td>
              <td>{'Metric tensor $g_{\\mu\\nu}$ and Christoffel symbols'}</td>
              <td>
                {'Ashtekar connection $A_a^i$ and densitized triads $E_i^a$'}
              </td>
            </tr>
            <tr>
              <td>{'Geometry State'}</td>
              <td>{'Smooth, continuous 4-manifold'}</td>
              <td>{'Spin network graph with $SU(2)$ edge labels'}</td>
            </tr>
            <tr>
              <td>{'Area Operator Spectrum'}</td>
              <td>{'Continuous positive real numbers'}</td>
              <td>
                {
                  'Discrete: $A(j) = 8\\pi \\gamma \\ell_P^2 \\sum_i \\sqrt{j_i(j_i+1)}$'
                }
              </td>
            </tr>
            <tr>
              <td>{'Black Hole Core'}</td>
              <td>{'Infinite gravitational singularity'}</td>
              <td>
                {
                  'Singularity avoided via quantum bounce (Maximum density $\\rho_c$)'
                }
              </td>
            </tr>
            <tr>
              <td>{'Background Dependence'}</td>
              <td>{'Background independent by diffeomorphism'}</td>
              <td>{'Strictly background independent; purely relational'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Ashtekar-Barbero Connection Formalism'}</h2>
      {
        '\nLoop Quantum Gravity replaces the metric tensor $g_{\\mu\\nu}$ with canonical conjugate variables: the $SU(2)$ Ashtekar-Barbero gauge connection $A_a^i(x)$ and the conjugate densitized triad $E_i^a(x)$. This reformulation maps the kinematics of gravity directly into a non-Abelian Yang-Mills gauge theory, permitting the rigorous construction of holonomies along closed loops $\\alpha$:\n             $$h_\\alpha[A] = \\mathcal{P} \\exp\\left( \\oint_\\alpha A_a^i \\tau_i dx^a \\right)$$\n             By working with holonomies and flux loops, the theory guarantees exact invariance under 3D spatial diffeomorphisms without referencing a fixed background metric.\n\n'
      }
      <h2>{'2. Spin Networks and the Discreteness of Area'}</h2>
      {
        '\nThe gauge-invariant kinematical Hilbert space $\\mathcal{H}_{kin}$ is spanned by spin network states. A spin network is an oriented graph whose edges $e$ are labeled by irreducible representations $j_e \\in \\{1/2, 1, 3/2, \\dots\\}$ of $SU(2)$, and whose vertices $v$ carry intertwiners that fuse the incoming angular momenta. When the quantum area operator $\\hat{A}_S$ acts on a surface $S$ intersected by spin network edges, it yields:\n             $$\\hat{A}_S |\\psi\\rangle = 8\\pi \\gamma \\ell_P^2 \\sum_{p \\in S \\cap e} \\sqrt{j_p(j_p+1)} |\\psi\\rangle$$\n             where $\\gamma \\approx 0.2375$ is the Barbero-Immirzi parameter calibrated via black hole Bekenstein-Hawking entropy calculations.\n\n'
      }
      <h2>{'3. Holonomy Corrections & Quantum Cosmology'}</h2>
      {
        '\nIn Loop Quantum Cosmology (LQC), standard Friedmann evolution receives quantum holonomy modifications. The effective Hamiltonian replaces connection terms $c$ with periodic functions $\\frac{\\sin(\\bar{\\mu} c)}{\\bar{\\mu}}$, resulting in a modified Friedmann equation:\n             $$H^2 = \\frac{8\\pi G}{3} \\rho \\left( 1 - \\frac{\\rho}{\\rho_c} \\right)$$\n             When matter density $\\rho$ approaches the critical Planck density $\\rho_c = \\frac{\\sqrt{3}}{32\\pi^2 \\gamma^3 G^2 \\hbar} \\approx 0.41 \\rho_P$, the expansion rate vanishes and reverses, turning the Big Bang singularity into a non-singular Quantum Bounce.\n\n'
      }
      <h2>{'4. Spin Foams & Covariant Path Integrals'}</h2>
      {
        '\nThe transition amplitudes between initial and final spin networks are computed via Spin Foam models (such as the EPRL-FK model). Spin foams represent spacetime histories as 2-complexes with faces, edges, and vertices. Computing these vertex amplitudes numerically requires high-performance tensor network contractions over recoupling coefficients (Wigner 6j and 15j symbols), establishing the covariant bridge between canonical LQG and quantum field theory.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#LQG'}</span>
          <span className={'tag-chip'}>{'#Spin Networks'}</span>
          <span className={'tag-chip'}>{'#Quantum Gravity'}</span>
          <span className={'tag-chip'}>{'#Ashtekar'}</span>
          <span className={'tag-chip'}>{'#Physics'}</span>
        </div>
      </div>
    </>
  );
}
