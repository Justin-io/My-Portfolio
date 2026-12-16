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
          'Coulomb Counting, Equivalent Circuit Modeling, and Extended Kalman Filter State-of-Charge Calculation'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-microchip'}></i>
          {' Hardware & Systems Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Measuring battery terminal voltage alone gives an inaccurate estimation of remaining capacity. An automotive Battery Management System (BMS) couples real-time Coulomb counting with an Extended Kalman Filter over a Thevenin equivalent circuit to estimate State-of-Charge within 1% accuracy.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Voltage-Look-Up vs. Coulomb Counting vs. EKF SoC Estimation'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Methodology'}</th>
              <th>{'Open-Circuit Voltage (OCV) Lookup'}</th>
              <th>{'Pure Coulomb Counting (Current Integration)'}</th>
              <th>{'Extended Kalman Filter (EKF) Dual-State'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Operating Requirement'}</td>
              <td>{'Requires battery to rest unloaded for 30+ minutes'}</td>
              <td>{'Continuous current measurement (Shunt resistor)'}</td>
              <td>
                {'Real-time terminal voltage and current sampling under load'}
              </td>
            </tr>
            <tr>
              <td>{'Error Drift'}</td>
              <td>
                {'Severe error under load due to internal impedance drop'}
              </td>
              <td>
                {
                  'Error accumulates indefinitely due to current sensor bias drift'
                }
              </td>
              <td>
                {
                  'Zero long-term drift; filter continuously corrects bias errors'
                }
              </td>
            </tr>
            <tr>
              <td>{'Accuracy'}</td>
              <td>{'± 15% - 25% under dynamic load'}</td>
              <td>{'± 8% - 12% after 2 hours of cycling'}</td>
              <td>
                {'± 0.8% - 1.5% across full temperature and load profile'}
              </td>
            </tr>
            <tr>
              <td>{'Compute Requirement'}</td>
              <td>{'Look-up table; zero compute'}</td>
              <td>{'Simple addition; minimal compute'}</td>
              <td>
                {'Matrix inversion and state prediction on microcontroller'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>
        {'1. Why Battery State-of-Charge (SoC) Cannot Be Directly Measured'}
      </h2>
      {
        '\nIn electric vehicles, drones, and mobile robots, running out of battery unexpectedly leads to catastrophic crashes or stranding. However, unlike fluid volume in a fuel tank, chemical State-of-Charge (SoC) is an internal state that cannot be measured directly with physical probes.\n             Terminal voltage under load $V_{\\text{term}}$ drops significantly due to internal ohmic resistance $R_0$ and electrochemical polarization, rendering simple voltage-to-percent look-up tables inaccurate during acceleration.\n\n'
      }
      <h2>{'2. The Second-Order Thevenin Equivalent Circuit Model'}</h2>
      {
        '\nTo track battery dynamics in real time, the BMS models the Lithium-Ion cell as an Equivalent Circuit Model (ECM):\n             $$V_{\\text{term}}(t) = V_{\\text{OCV}}(\\text{SoC}) - I(t) R_0 - V_{RC,1}(t) - V_{RC,2}(t)$$\n             where:\n             '
      }
      <ul>
        <li>
          {
            '$V_{\\text{OCV}}(\\text{SoC})$ is the non-linear Open Circuit Voltage function.'
          }
        </li>
        <li>
          {
            '$R_0$ represents the instantaneous ohmic internal resistance of the electrolytes and current collectors.'
          }
        </li>
        <li>
          {
            '$R_1, C_1$ model fast charge-transfer polarization kinetics (milliseconds).'
          }
        </li>
        <li>
          {
            '$R_2, C_2$ model slow solid-state diffusion polarization kinetics (seconds to minutes).'
          }
        </li>
      </ul>
      <h2>{'3. Formulating the Extended Kalman Filter for SoC Tracking'}</h2>
      {
        '\nThe state vector is defined as $\\mathbf{x}_k = [\\text{SoC}_k, V_{RC,1,k}, V_{RC,2,k}]^T$. The state transition equation integrates Coulomb counting:\n             $$\\text{SoC}_{k} = \\text{SoC}_{k-1} - \\frac{\\eta \\cdot I_k \\cdot \\Delta t}{Q_n}$$\n             where $\\eta$ is Coulombic efficiency and $Q_n$ is nominal battery capacity in Ampere-seconds.\n             The observation model computes expected terminal voltage and calculates the Jacobian $H_k = \\left[ \\frac{d V_{\\text{OCV}}}{d \\text{SoC}}, -1, -1 \\right]$. The Kalman gain $K_k$ dynamically adjusts the SoC estimate based on the discrepancy between modeled terminal voltage and physical ADC voltage readings.\n\n'
      }
      <h2>{'4. Active Balancing and Thermal Runaway Prevention'}</h2>
      {
        '\nBeyond SoC calculation, the BMS monitors individual cell voltages in multi-cell series packs (e.g., 12S4P lithium-polymer configurations). Passive balancing shunts excess energy from high-voltage cells through power resistors, while active bidirectional flyback converters shuttle charge from high cells to weak cells, extending battery pack cycle life by 35% while mitigating thermal runaway risks.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#BMS'}</span>
          <span className={'tag-chip'}>{'#Battery'}</span>
          <span className={'tag-chip'}>{'#EKF'}</span>
          <span className={'tag-chip'}>{'#Hardware'}</span>
          <span className={'tag-chip'}>{'#Robotics'}</span>
        </div>
      </div>
    </>
  );
}
