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
          'Vehicle OBD-II Telemetry Sniffing, CAN ID Arbitration, Frame Injection, and ECU Spoofing'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-microchip'}></i>
          {' Hardware & Systems Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Controller Area Network (CAN) is the nervous system of modern automobiles. Designed in the 1980s for fault tolerance, CAN bus lacks authentication and encryption: any device connected to the OBD-II port can read vehicle telemetry and inject spoofed steering or braking packets.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: CAN Bus Protocol Architecture vs. Traditional Serial Networks'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Protocol Attribute'}</th>
              <th>{'Standard UART / RS-232'}</th>
              <th>{'Controller Area Network (CAN 2.0B)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Signaling Medium'}</td>
              <td>{'Single-ended voltage (Sensitive to noise)'}</td>
              <td>
                {
                  'Differential balanced pair (CAN_High & CAN_Low; immune to EM noise)'
                }
              </td>
            </tr>
            <tr>
              <td>{'Addressing Scheme'}</td>
              <td>{'Point-to-point / Master-Slave device addresses'}</td>
              <td>
                {
                  'Message-based arbitration IDs (No device addresses; broadcast network)'
                }
              </td>
            </tr>
            <tr>
              <td>{'Bus Contention'}</td>
              <td>{'Collisions corrupt transmissions'}</td>
              <td>
                {
                  'Non-destructive bitwise arbitration (Dominant 0 overwrites Recessive 1)'
                }
              </td>
            </tr>
            <tr>
              <td>{'Error Handling'}</td>
              <td>{'Manual parity checking'}</td>
              <td>
                {
                  'Hardware bit-stuffing, 15-bit CRC, frame check, and automatic fault confinement'
                }
              </td>
            </tr>
            <tr>
              <td>{'Security'}</td>
              <td>{'Unencrypted point-to-point'}</td>
              <td>
                {
                  'Broadcast medium; zero authentication, zero encryption on standard bus'
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Physical and Data Link Layers of CAN'}</h2>
      {
        '\nVehicular electronic control units (ECUs)—governing everything from the engine and transmission to ABS and power steering—communicate over a two-wire twisted pair: CAN High and CAN Low.\n             Logical values are differential voltages:\n             '
      }
      <ul>
        <li>
          <strong>{'Recessive Bit (Logical 1):'}</strong>
          {' Both wires sit at $2.5$V (Differential voltage $\\Delta V = 0$V).'}
        </li>
        <li>
          <strong>{'Dominant Bit (Logical 0):'}</strong>
          {
            ' CAN_H rises to $3.5$V and CAN_L drops to $1.5$V (Differential voltage $\\Delta V = 2.0$V).'
          }
        </li>
      </ul>
      {
        '\n             Because dominant bits electrically override recessive bits on the bus wire, nodes with lower numerical Arbitration IDs (e.g., $0x001$ Emergency Brake vs. $0x3F2$ Air Conditioning) win bus arbitration without packet collision.\n\n'
      }
      <h2>{'2. Sniffing Vehicle Traffic with SocketCAN and Cangaroo'}</h2>
      {
        '\nAccessing vehicular network telemetry requires tapping into the internal High-Speed CAN bus (500 kbps) via the under-dash OBD-II diagnostic port (Pins 6 and 14).\n             Using a USB-CAN adapter (such as a Canable running candlelight firmware), Linux exposes the bus as a standard network interface:\n             '
      }
      <pre>
        <code>
          {
            '# Setting up SocketCAN interface in Linux\nsudo ip link set can0 type can bitrate 500000\nsudo ip link set up can0\n\n# Dumping live vehicular telemetry frames\ncandump can0\n\n# Example output stream:\n# can0  0C9   [8]  20 00 1A 4F 00 00 18 90\n# can0  1A4   [4]  FF 02 12 00\n# can0  280   [8]  10 24 10 24 00 00 00 00'
          }
        </code>
      </pre>
      <h2>
        {
          '3. Reverse Engineering Proprietary Payloads via Differential Analysis'
        }
      </h2>
      {
        '\nBecause manufacturers keep CAN DBC (Database CAN) matrices strictly confidential, reverse engineering requires differential packet analysis:\n             '
      }
      <ol>
        <li>
          <strong>{'Idle Baseline:'}</strong>
          {' Record 60 seconds of traffic with vehicle engine idling in park.'}
        </li>
        <li>
          <strong>{'Action Capture:'}</strong>
          {' Press the accelerator pedal to 50% while capturing packets.'}
        </li>
        <li>
          <strong>{'Delta Isolation:'}</strong>
          {
            ' Tools like `cansniffer` highlight bytes that change dynamically with pedal movement. A 2-byte integer in CAN ID `0x1DC` scaling from `0x0000` to `0x7FFF` isolates the accelerator pedal position sensor.'
          }
        </li>
      </ol>
      <h2>{'4. Packet Injection Attacks & Modern SecOC Defenses'}</h2>
      {
        '\nBecause CAN bus does not authenticate sender identity, an attacker injecting spoofed CAN frames at higher frequencies ($100$ Hz) than legitimate ECUs can override vehicular controls (e.g., injecting speedometer spoofing or lane-keep steering nudges).\n             Modern automotive security combats this via AUTOSAR SecOC (Secure Onboard Communication), which appends an 8-byte Message Authentication Code (MAC) and freshness sequence counter to every frame, ensuring unauthorized frames are discarded at the transceiver.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#CAN Bus'}</span>
          <span className={'tag-chip'}>{'#Automotive'}</span>
          <span className={'tag-chip'}>{'#Reverse Engineering'}</span>
          <span className={'tag-chip'}>{'#Car Hacking'}</span>
          <span className={'tag-chip'}>{'#Hardware'}</span>
        </div>
      </div>
    </>
  );
}
