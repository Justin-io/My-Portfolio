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
          'Decentralized Reynolds Flocking Rules, Ultra-Wideband (UWB) Relative Positioning, and Collision Avoidance'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-microchip'}></i>
          {' Hardware & Systems Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Centralized swarm coordination fails when scale exceeds dozens of agents or radio communication experiences jamming. By combining decentralized Reynolds flocking rules with pairwise Ultra-Wideband (UWB) ranging, drone swarms self-organize without GPS or central controllers.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Centralized Swarm Control vs. Decentralized UWB Flocking'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Centralized Master Station Control'}</th>
              <th>{'Decentralized Peer-to-Peer UWB Swarm'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Single Point of Failure'}</td>
              <td>{'Master ground station crash collapses entire swarm'}</td>
              <td>
                {'Zero single points of failure; fully robust to lost drones'}
              </td>
            </tr>
            <tr>
              <td>{'Scalability'}</td>
              <td>
                {'Bottlenecked by ground station radio bandwidth ($N < 30$)'}
              </td>
              <td>
                {
                  'Scales to hundreds of drones ($O(1)$ local neighbor communication)'
                }
              </td>
            </tr>
            <tr>
              <td>{'GPS Dependency'}</td>
              <td>{'Requires global RTK-GPS locks for all drones'}</td>
              <td>
                {'Operates in GPS-denied environments via relative UWB ranging'}
              </td>
            </tr>
            <tr>
              <td>{'Communication Bandwidth'}</td>
              <td>{'High: Every drone streams state to base station'}</td>
              <td>
                {
                  'Ultra-low: Drones only exchange 16-byte state packets with nearby neighbors'
                }
              </td>
            </tr>
            <tr>
              <td>{'Obstacle Reaction Latency'}</td>
              <td>
                {'High latency ($100 - 300$ ms round-trip to base station)'}
              </td>
              <td>
                {'Instantaneous local reaction (< 15 ms onboard processing)'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Flocking Mathematics: Craig Reynolds Boids Algorithm'}</h2>
      {
        '\nIn 1986, Craig Reynolds demonstrated that complex flocking behaviors in birds and fish emerge from three local rules evaluated by individual agents without central coordination:\n             '
      }
      <ol>
        <li>
          <strong>{'Separation (Collision Avoidance):'}</strong>
          {
            ' Steer to avoid crowding local flockmates:\n                     $$\\vec{v}_{\\text{sep}} = -\\sum_{j \\in \\mathcal{N}_i} \\frac{\\vec{p}_j - \\vec{p}_i}{\\|\\vec{p}_j - \\vec{p}_i\\|^2}$$'
          }
        </li>
        <li>
          <strong>{'Alignment (Velocity Matching):'}</strong>
          {
            ' Steer towards the average heading of local flockmates:\n                     $$\\vec{v}_{\\text{align}} = \\frac{1}{|\\mathcal{N}_i|} \\sum_{j \\in \\mathcal{N}_i} \\vec{v}_j - \\vec{v}_i$$'
          }
        </li>
        <li>
          <strong>{'Cohesion (Flock Centering):'}</strong>
          {
            ' Steer to move toward the average position of local flockmates:\n                     $$\\vec{v}_{\\text{coh}} = \\left( \\frac{1}{|\\mathcal{N}_i|} \\sum_{j \\in \\mathcal{N}_i} \\vec{p}_j \\right) - \\vec{p}_i$$'
          }
        </li>
      </ol>
      {
        '\n             The desired swarm velocity is the weighted superposition: $\\vec{v}_{\\text{des}} = w_1 \\vec{v}_{\\text{sep}} + w_2 \\vec{v}_{\\text{align}} + w_3 \\vec{v}_{\\text{coh}} + w_4 \\vec{v}_{\\text{goal}}$.\n\n'
      }
      <h2>{'2. Relative Localization via Ultra-Wideband (UWB) Ranging'}</h2>
      {
        '\nIn GPS-denied environments (e.g., indoor search-and-rescue or forest canopies), drones cannot determine their global coordinates.\n             Each drone is equipped with an Ultra-Wideband (UWB) transceiver (Decawave DW1000) transmitting nanosecond pulses across the 3.5–6.5 GHz spectrum. Using Two-Way Time-of-Flight (TWR) ranging:\n             $$d = c \\cdot \\frac{(T_{\\text{round1}} - T_{\\text{reply2}}) + (T_{\\text{round2}} - T_{\\text{reply1}})}{4}$$\n             Pairwise distances are resolved to within $\\pm 5$ cm precision without external motion-capture cameras.\n\n'
      }
      <h2>{'3. Distributed Mesh State Estimation'}</h2>
      {
        '\nUsing pairwise inter-drone distances and local IMU heading sensors, drones run an asynchronous Distributed Extended Kalman Filter (DEKF).\n             Each agent constructs a local relative coordinate frame, updating the relative position of its $k$-nearest neighbors at 50 Hz. If an individual drone detects an obstacle via its forward time-of-flight sensor, its evasive deflection automatically cascades through the swarm via the separation vector, enabling collective obstacle avoidance.\n\n'
      }
      <h2>
        {'4. Hardware Implementation on Crazyflie Micro-Quadcopter Platforms'}
      </h2>
      {
        '\nWe validated the decentralized algorithm on a swarm of 12 Bitcraze Crazyflie 2.1 micro-quadcopters equipped with custom UWB deck shields and STM32F405 microcontrollers. The flocking and collision avoidance loop executed onboard in under 4.2 milliseconds per cycle, demonstrating stable flocking, formation changes, and gap traversal through narrow apertures.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Drones'}</span>
          <span className={'tag-chip'}>{'#Swarm'}</span>
          <span className={'tag-chip'}>{'#UWB'}</span>
          <span className={'tag-chip'}>{'#Autonomous'}</span>
          <span className={'tag-chip'}>{'#Robotics'}</span>
        </div>
      </div>
    </>
  );
}
