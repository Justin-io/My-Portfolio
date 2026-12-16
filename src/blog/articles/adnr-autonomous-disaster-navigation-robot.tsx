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
          'Indoor SLAM, 2D LiDAR Odometry, and Extended Kalman Filter Sensor Fusion for Search-and-Rescue'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-microchip'}></i>
          {' Hardware & Systems Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'In GPS-denied disaster rubble, conventional mobile robots become blinded. The ADNR platform fuses 360-degree 2D LiDAR scans, wheel encoder odometry, and an 9-axis IMU through an Extended Kalman Filter (EKF) to construct real-time 2D occupancy grid maps.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Sensor Fusion Modalities in the ADNR Disaster Platform'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Sensor Modality'}</th>
              <th>{'Update Frequency'}</th>
              <th>{'Measurement Contribution'}</th>
              <th>{'Noise / Error Characterization'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'RPLiDAR A2 (Laser Scanner)'}</td>
              <td>{'10 Hz (8,000 samples/sec)'}</td>
              <td>{'Range-bearing scans up to 12 meters'}</td>
              <td>
                {
                  'Gaussian beam noise $\\sigma_r \\approx 0.5$ cm; failure on mirrors/smoke'
                }
              </td>
            </tr>
            <tr>
              <td>{'Optical Wheel Encoders'}</td>
              <td>{'50 Hz (Hardware interrupts)'}</td>
              <td>{'Differential drive linear/angular velocity'}</td>
              <td>{'Accumulates unbounded systematic wheel slippage drift'}</td>
            </tr>
            <tr>
              <td>{'BNO055 9-DOF IMU'}</td>
              <td>{'100 Hz (I2C interface)'}</td>
              <td>{'Angular rate (gyro) and linear acceleration'}</td>
              <td>
                {'Gyro zero-bias drift; magnetic distortion from rebar debris'}
              </td>
            </tr>
            <tr>
              <td>{'Fused EKF State Vector'}</td>
              <td>{'50 Hz real-time output'}</td>
              <td>{'Estimates $[x, y, \\theta, v, \\omega]^T$'}</td>
              <td>
                {'Bounded covariance ellipse; sub-2cm localization drift'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. Navigation in GPS-Denied Hostile Environments'}</h2>
      {
        '\nDuring structural collapses, natural earthquakes, and industrial hazmat incidents, human first responders cannot safely enter damaged interiors. The Autonomous Disaster Navigation Robot (ADNR) is engineered for autonomous reconnaissance in rubble-strewn, dark, GPS-denied environments.\n             The chassis utilizes a ruggedized tracked suspension with high-torque planetary DC gearmotors, providing traction over loose concrete fragments, stairs, and uneven terrain.\n\n'
      }
      <h2>
        {'2. The Extended Kalman Filter (EKF) Sensor Fusion Architecture'}
      </h2>
      {
        '\nWheel encoders provide high-frequency velocity measurements but suffer from severe drift due to wheel slip over debris. Conversely, LiDAR scan-matching (Hector SLAM / Cartographer) provides absolute spatial fixes but operates at a lower update rate (10 Hz).\n             We couple these streams via an Extended Kalman Filter. The non-linear robot kinematic model is linearized via the Jacobian matrix $F_k$:\n             $$\\mathbf{x}_k = f(\\mathbf{x}_{k-1}, \\mathbf{u}_k) + \\mathbf{w}_k, \\quad \\mathbf{z}_k = h(\\mathbf{x}_k) + \\mathbf{v}_k$$\n             $$P_k^- = F_k P_{k-1} F_k^T + Q_k$$\n             $$K_k = P_k^- H_k^T (H_k P_k^- H_k^T + R_k)^{-1}$$\n             The EKF innovation update continuously corrects the heading orientation $\\theta$ using IMU gyro integration, preventing map warping during fast turns.\n\n'
      }
      <h2>{'3. ROS2 Nav2 Autonomous Path Planning & Obstacle Costmaps'}</h2>
      {
        '\nOnboard computation is driven by a Raspberry Pi 5 running Ubuntu 24.04 and ROS2 Jazzy Jalisco.\n             The Navigation 2 (Nav2) stack maintains two distinct costmaps:\n             '
      }
      <ul>
        <li>
          <strong>{'Global Costmap:'}</strong>
          {
            ' Ray-traces 2D occupancy grids (0 = Free space, 100 = Lethal obstacle, -1 = Unknown). Plans optimal trajectories using Smac Planner (Hybrid-A*).'
          }
        </li>
        <li>
          <strong>{'Local Costmap:'}</strong>
          {
            ' 3x3 meter rolling window. Computes dynamic collision avoidance trajectories at 20 Hz using Model Predictive Path Integral (MPPI) control.'
          }
        </li>
      </ul>
      <h2>{'4. Thermal Imaging & Survivor Detection Payload'}</h2>
      {
        '\nIn addition to SLAM navigation, ADNR carries a FLIR Lepton 3.5 thermal radiometry camera and a non-dispersive infrared (NDIR) CO2 sensor. A lightweight edge computer running MobileNet-SSD detects human heat signatures (36°C - 38°C) through smoke and darkness, transmitting geo-referenced GPS/SLAM coordinates back to rescue command stations via long-range 915 MHz LoRa mesh radio telemetry.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Robotics'}</span>
          <span className={'tag-chip'}>{'#SLAM'}</span>
          <span className={'tag-chip'}>{'#LiDAR'}</span>
          <span className={'tag-chip'}>{'#ROS2'}</span>
          <span className={'tag-chip'}>{'#Embedded'}</span>
        </div>
      </div>
    </>
  );
}
