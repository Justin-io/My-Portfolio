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
          'Extracting AES-256 Secret Keys from Physical Power Traces and Electromagnetic Field Leakage'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-shield-alt'}></i>
          {' Security Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'A cryptographic algorithm may be mathematically unbreakable, but its physical implementation in silicon leaks information. Differential Power Analysis (DPA) correlates microscopic fluctuations in power consumption to recover secret AES keys in minutes.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Threat & Architecture Analysis: Mathematical Security vs. Physical Side-Channel Leakage'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Cryptographic Mathematical Security'}</th>
              <th>{'Side-Channel Physical Security'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Attack Surface'}</td>
              <td>{'Ciphertext and plaintext mathematical mappings'}</td>
              <td>{'Power consumption traces, EM emissions, timing jitter'}</td>
            </tr>
            <tr>
              <td>{'Key Space Resistance'}</td>
              <td>
                {
                  'AES-256 requires $2^{256}$ operations (Brute force impossible)'
                }
              </td>
              <td>
                {'DPA breaks key byte-by-byte ($16 \\times 256$ operations)'}
              </td>
            </tr>
            <tr>
              <td>{'Required Access'}</td>
              <td>{'Only encrypted messages'}</td>
              <td>{'Physical access with high-speed digital oscilloscope'}</td>
            </tr>
            <tr>
              <td>{'Countermeasure Method'}</td>
              <td>{'Increasing key length (e.g., AES-128 to AES-256)'}</td>
              <td>
                {'Hardware masking, shuffling, and power shunt balancing'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Physics of Side-Channel Leakage in CMOS Logic'}</h2>
      {
        '\nIn CMOS integrated circuits, power consumption is dominated by dynamic switching current when charging and discharging parasitic gate capacitances:\n             $$I_{\\text{dynamic}} = C_L V_{DD} f \\cdot \\alpha$$\n             where $\\alpha$ is the switching activity factor. Crucially, transitioning a bit from 0 to 1 consumes significantly more electrical energy than leaving it unchanged. The total power consumed during a clock cycle is directly proportional to the Hamming Distance (HD) between subsequent data states, or the Hamming Weight (HW) of the processed byte:\n             $$P(t) = a \\cdot \\text{HW}(S) + b + N(t)$$\n             where $N(t)$ represents ambient electronic noise.\n\n'
      }
      <h2>{'2. Correlation Power Analysis (CPA) Attack Methodology'}</h2>
      {
        '\nCorrelation Power Analysis (CPA) targets the first round of AES-128/256 at the SubBytes operation. The intermediate state is computed as:\n             $$V(k) = \\text{SBox}(p \\oplus k)$$\n             where $p$ is known plaintext and $k$ is a subkey hypothesis ($0 \\dots 255$).\n             The attacker calculates the Pearson correlation coefficient $r$ between theoretical power models $H$ and measured physical power traces $T$ across thousands of encryptions:\n             $$r_{i,j} = \\frac{\\sum_{n=1}^N (T_{n,i} - \\bar{T}_i)(H_{n,j} - \\bar{H}_j)}{\\sqrt{\\sum_{n=1}^N (T_{n,i} - \\bar{T}_i)^2 \\sum_{n=1}^N (H_{n,j} - \\bar{H}_j)^2}}$$\n             The correct key hypothesis produces a distinct correlation spike approaching $r \\approx 0.8$, immediately isolating each key byte independently.\n\n'
      }
      <h2>{'3. Python Implementation of Correlation Engine'}</h2>
      {
        '\nBelow is an optimized Python routine computing CPA correlations across raw oscilloscope power traces:\n             '
      }
      <pre>
        <code>
          {
            'import numpy as np\n\ndef run_cpa_attack(traces, plaintexts, sbox):\n    """\n    Computes Pearson correlation for all 256 key guesses on Byte 0.\n    traces: N x S matrix (N traces, S sample points)\n    plaintexts: N array of byte 0 plaintexts\n    """\n    num_traces, num_samples = traces.shape\n    max_corr = np.zeros(256)\n    \n    for k_guess in range(256):\n        # Hypothetical intermediate value\n        hypothetical = np.array([sbox[p ^ k_guess] for p in plaintexts])\n        # Hamming weight model\n        hw = np.array([bin(v).count(\'1\') for v in hypothetical])\n        \n        # Correlate HW against each time point\n        hw_mean = np.mean(hw)\n        hw_diff = hw - hw_mean\n        hw_sq = np.sum(hw_diff ** 2)\n        \n        corrs = np.zeros(num_samples)\n        for s in range(num_samples):\n            t_col = traces[:, s]\n            t_diff = t_col - np.mean(t_col)\n            corrs[s] = np.sum(hw_diff * t_diff) / np.sqrt(hw_sq * np.sum(t_diff ** 2))\n            \n        max_corr[k_guess] = np.max(np.abs(corrs))\n        \n    recovered_key = np.argmax(max_corr)\n    return recovered_key, max_corr'
          }
        </code>
      </pre>
      <h2>{'4. Hardware Countermeasures: Masking & Noise Injection'}</h2>
      {
        "\nDefending cryptographic accelerators requires Boolean masking: every intermediate cryptographic value is split into randomized shares ($x = x' \\oplus m$). Because power leaks only correlate with masked shares containing uniform random noise, first-order DPA is completely defeated. Hardware engineers also deploy dual-rail precharge logic (Sense Amplifier Based Logic - SABL), ensuring power consumption remains identical regardless of whether a bit switches from 0 or 1.\n\n\n\n                "
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Side-Channel'}</span>
          <span className={'tag-chip'}>{'#DPA'}</span>
          <span className={'tag-chip'}>{'#CPA'}</span>
          <span className={'tag-chip'}>{'#Cryptography'}</span>
          <span className={'tag-chip'}>{'#Hardware Security'}</span>
        </div>
      </div>
    </>
  );
}
