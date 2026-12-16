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
          'Controlled Impedance, Differential Pairs, Microstrip Equations, and 4-Layer Ground Return Topologies'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-microchip'}></i>
          {' Hardware & Systems Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'At frequencies above 100 MHz, PCB traces are no longer simple wires; they are distributed electromagnetic waveguides. Maintaining controlled impedance and continuous reference return planes is the difference between working hardware and intermittent EMI failures.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Low-Frequency Digital Traces vs. High-Speed Transmission Lines'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Design Parameter'}</th>
              <th>{'Low-Speed Digital (e.g., I2C, SPI < 10 MHz)'}</th>
              <th>
                {'High-Speed RF / Digital (e.g., USB 2.0/3.0, PCIe, DDR)'}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Trace Model'}</td>
              <td>{'Lumped capacitive circuit model'}</td>
              <td>{'Distributed transmission line ($Z_0 = \\sqrt{L/C}$)'}</td>
            </tr>
            <tr>
              <td>{'Signal Reflection'}</td>
              <td>
                {'Negligible (Trace length $\\ll$ signal rise-time wavelength)'}
              </td>
              <td>
                {
                  'Severe reflections if trace impedance mismatches driver/receiver'
                }
              </td>
            </tr>
            <tr>
              <td>{'Return Path'}</td>
              <td>{'Current follows path of least electrical resistance'}</td>
              <td>
                {
                  'High-frequency current follows path of least inductance directly under trace'
                }
              </td>
            </tr>
            <tr>
              <td>{'Termination Need'}</td>
              <td>{'Open circuit or high impedance'}</td>
              <td>
                {
                  'Series source termination or parallel differential termination ($90\\,\\Omega / 100\\,\\Omega$)'
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. When Does a PCB Trace Become a Transmission Line?'}</h2>
      {
        '\nA common misconception in printed circuit board design is that high-speed effects depend solely on clock frequency. In reality, transmission line behavior is dictated by the signal rise time $t_r$.\n             A trace must be analyzed as a transmission line whenever the trace physical length $L$ exceeds:\n             $$L > \\frac{t_r}{6 \\times t_{\\text{prop}}}$$\n             where $t_{\\text{prop}} \\approx 6.5\\text{ ps/mm}$ in standard FR-4 dielectric substrates. For modern microcontrollers with 1 ns edge transitions, any trace longer than 25 mm behaves as an RF transmission line subject to reflection, ringing, and crosstalk.\n\n'
      }
      <h2>{'2. Controlled Impedance Microstrip & Stripline Formulations'}</h2>
      {
        '\nTo prevent reflections that cause false digital triggering, traces are engineered to match target characteristic impedances (typically $50\\,\\Omega$ single-ended, $90\\,\\Omega$ differential for USB, $100\\,\\Omega$ for Ethernet/PCIe).\n             The single-ended microstrip characteristic impedance formula is given by:\n             $$Z_0 = \\frac{87}{\\sqrt{\\varepsilon_r + 1.41}} \\ln\\left( \\frac{5.98 h}{0.8 w + t} \\right)$$\n             where $w$ is trace width, $h$ is dielectric height above reference plane, $t$ is copper foil thickness (1 oz = $35\\,\\mu$m), and $\\varepsilon_r \\approx 4.4$ is the FR-4 relative permittivity.\n\n'
      }
      <h2>{'3. The 4-Layer Stackup and The Ground Return Path'}</h2>
      {
        '\nCheap 2-layer PCBs lack continuous ground reference planes, forcing high-frequency return currents to wander through tortuous ground loops, turning the board into an unintended dipole antenna.\n             Professional designs mandate a minimum 4-layer controlled impedance stackup:\n             '
      }
      <ul>
        <li>
          <strong>{'Layer 1 (Top Signal):'}</strong>
          {' High-speed differential pairs and critical component routing.'}
        </li>
        <li>
          <strong>{'Layer 2 (Solid Ground Plane):'}</strong>
          {
            ' Unbroken solid copper plane. Provides immediate return current path and EMI shielding.'
          }
        </li>
        <li>
          <strong>{'Layer 3 (Power Plane):'}</strong>
          {' Dedicated power planes and auxiliary low-speed traces.'}
        </li>
        <li>
          <strong>{'Layer 4 (Bottom Signal):'}</strong>
          {' Ground pour and secondary non-critical routing.'}
        </li>
      </ul>
      {
        '\n             Traces must never cross a split in the underlying reference ground plane, as discontinuities force return currents around the gap, creating massive loop inductance.\n\n'
      }
      <h2>{'4. Differential Pair Routing & Skew Length Matching'}</h2>
      {
        '\nDifferential pairs (such as USB D+/D- or CAN H/L) reject common-mode noise because receivers measure the differential voltage difference $V_{\\text{diff}} = V_+ - V_-$.\n             To maintain common-mode rejection, intra-pair trace lengths must be matched to within $\\Delta L < 0.15\\text{ mm}$ using serpentine delay tuning. Tight intra-pair spacing ($S \\approx 2W$) ensures that external noise couples equally into both conductors and is eliminated at the differential receiver.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#PCB Design'}</span>
          <span className={'tag-chip'}>{'#Hardware'}</span>
          <span className={'tag-chip'}>{'#Signal Integrity'}</span>
          <span className={'tag-chip'}>{'#KiCad'}</span>
          <span className={'tag-chip'}>{'#High Speed'}</span>
        </div>
      </div>
    </>
  );
}
