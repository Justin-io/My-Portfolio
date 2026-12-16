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
          'Non-Abelian Anyonic Braiding and Hardware-Level Fault Tolerance with Majorana Zero Modes'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-atom'}></i>
          {' Theoretical Formulation'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Unlike conventional qubits that require active error correction to fight local dephasing noise, topological qubits store quantum information non-locally in the braid trajectories of non-Abelian anyons, making them intrinsically immune to local environmental perturbations.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Conventional Qubits vs. Topological Majorana Qubits'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Conventional Qubits (Transmons / Ions)'}</th>
              <th>{'Topological Qubits (Majorana Zero Modes)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Information Storage'}</td>
              <td>{'Local physical state (charges, spins, photon states)'}</td>
              <td>
                {'Non-local topological braiding state of separated anyons'}
              </td>
            </tr>
            <tr>
              <td>{'Error Mechanism'}</td>
              <td>{'Local magnetic/electric fluctuations cause dephasing'}</td>
              <td>
                {
                  'Requires macroscopic topological defect or thermal quasiparticle'
                }
              </td>
            </tr>
            <tr>
              <td>{'Error Correction'}</td>
              <td>
                {
                  'Active surface code requiring continuous syndrome measurement'
                }
              </td>
              <td>
                {'Intrinsically protected at the physical hardware layer'}
              </td>
            </tr>
            <tr>
              <td>{'Quantum Logic Gate'}</td>
              <td>
                {'Microwave/laser pulses tuned to precise duration and phase'}
              </td>
              <td>{'Physical spatial braiding of anyon world-lines'}</td>
            </tr>
            <tr>
              <td>{'Material Platform'}</td>
              <td>{'Al/AlOx Josephson junctions or trapped ions'}</td>
              <td>
                {
                  'InAs/InSb semiconductor nanowires coupled to s-wave superconductors'
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. Beyond Bosons and Fermions: The Physics of 2D Anyons'}</h2>
      {
        '\nIn 3D space, exchanging two identical particles twice is topologically equivalent to the identity ($SO(3)$ fundamental group is $\\mathbb{Z}_2$), constraining all particles to fermions ($\\psi \\to -\\psi$) or bosons ($\\psi \\to +\\psi$). In two dimensions, particle exchange world-lines form knots and braids classified by the braid group $\\mathcal{B}_n$.\n             Non-Abelian anyons carry degenerate ground state manifolds. Exchanging two anyons applies a unitary matrix rotation $\\rho(\\sigma_i)$ onto this degenerate space:\n             $$\\psi_a \\to \\sum_b [R_{12}]_a^b \\psi_b$$\n             Because the outcome depends solely on the topological winding knot of the braid, infinitesimal noise perturbations along the trajectory cannot alter the final quantum state.\n\n'
      }
      <h2>{'2. Majorana Zero Modes in Hybrid Semiconductor Nanowires'}</h2>
      {
        '\nThe most promising realization of non-Abelian anyons is the Majorana Zero Mode (MZM). Proposed by Alexei Kitaev, MZMs emerge at the ends of 1D topological superconducting wires:\n             $$\\gamma_1 = \\gamma_1^\\dagger, \\quad \\gamma_2 = \\gamma_2^\\dagger, \\quad \\{\\gamma_i, \\gamma_j\\} = 2\\delta_{ij}$$\n             A single standard Dirac fermion operator is split into two spatially separated halves: $c = \\frac{1}{2}(\\gamma_1 + i\\gamma_2)$. By placing a high spin-orbit coupling InAs nanowire in proximity to an s-wave superconductor under an external Zeeman magnetic field $B > B_c = \\sqrt{\\Delta^2 + \\mu^2}$, the wire undergoes a topological phase transition into a p-wave topological superconductor hosting isolated MZMs at its wire tips.\n\n'
      }
      <h2>{'3. Braiding Protocols in Nanowire T-Junctions'}</h2>
      {
        '\nTo execute non-Abelian braiding operations, MZMs must be swapped in physical space without colliding. Alice and Bob cannot simply pass through each other in 1D; they require T-junction network geometries.\n             By tuning electrostatic gate voltages beneath the junction arms, researchers adiabatically shuttle MZMs around corners. Braiding two Majorana modes generates a Clifford group phase gate:\n             $$U_{12} = \\exp\\left( \\frac{\\pi}{4} \\gamma_1 \\gamma_2 \\right) = \\frac{1}{\\sqrt{2}}(1 + \\gamma_1 \\gamma_2)$$\n             Repeated braiding sequences synthesize Clifford gates, while non-Clifford operations (like the $T$-gate $\\pi/8$) are injected via magic state distillation.\n\n'
      }
      <h2>
        {
          '4. Experimental Milestones: Conductance Quantization & Parity Readout'
        }
      </h2>
      {
        '\nThe key experimental signature of MZMs is the zero-bias conductance peak (ZBCP) of height $2e^2/h$ in tunneling spectroscopy. Recent breakthroughs using ultra-clean epitaxially grown Al-InAs nanowires demonstrate topological gap opening and parity measurement via dispersively coupled quantum dots, moving topological computing from theoretical curiosity to experimental reality.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Topological'}</span>
          <span className={'tag-chip'}>{'#Majorana'}</span>
          <span className={'tag-chip'}>{'#Anyons'}</span>
          <span className={'tag-chip'}>{'#Quantum Hardware'}</span>
          <span className={'tag-chip'}>{'#Braid Group'}</span>
        </div>
      </div>
    </>
  );
}
