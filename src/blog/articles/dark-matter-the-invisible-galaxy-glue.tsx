export default function ArticleBody() {
  return (
    <>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-shield-alt'}></i>
          {' Architectural Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Over 85% of cosmic matter is non-baryonic. Galactic rotation curves and gravitational lensing confirm its gravitational signature, but particle detectors continue the search.'
          }
        </p>
      </div>
      <h2>{'1. Galactic Rotation Anomalies and Vera Rubin’s Proof'}</h2>
      <p>
        {
          "Look at a\n                    spiral galaxy. Based on the visible stars and gas, it should be flinging itself apart. The rotation\n                    speed at the edges is too fast. There isn't enough gravity to hold it together. Unless there is\n                    something else there."
        }
      </p>
      <p>
        {
          "We call it Dark Matter not because it's shadowy, but because it doesn't interact with light. It\n                    doesn't emit, absorb, or reflect photons. We only know it exists because of its gravitational pull."
        }
      </p>
      <h2>{'2. Gravitational Lensing and the Bullet Cluster Evidence'}</h2>
      <p>
        {
          "The leading candidate has long been the WIMP (Weakly Interacting Massive Particle). These heavy\n                    particles would drift through the universe, clumping around galaxies. But despite decades of\n                    underground experiments like XENON1T, we haven't found a single WIMP."
        }
      </p>
      <p>
        {
          'This silence puts the WIMP theory in crisis. Physicists are pivoting to the Axion a theoretical\n                    particle that is much lighter and wave-like. Searching for axions involves using powerful magnetic\n                    fields to convert them into detectable photons.'
        }
      </p>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Comparative Empirical Analysis: Leading Dark Matter Candidates & Detection Approaches'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Candidate'}</th>
              <th>{'Theoretical Mass Scale'}</th>
              <th>{'Detection Methodology'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'WIMPs (Weakly Interacting Particles)'}</td>
              <td>{'10 GeV - 10 TeV'}</td>
              <td>{'Liquid Xenon direct detection (LZ, XENONnT)'}</td>
            </tr>
            <tr>
              <td>{'Axions'}</td>
              <td>{'Micro-electronvolts (µeV)'}</td>
              <td>{'Resonant microwave haloscopes (ADMX)'}</td>
            </tr>
            <tr>
              <td>{'Primordial Black Holes'}</td>
              <td>{'10^17 g - 10^22 g'}</td>
              <td>{'Gravitational microlensing surveys (Subaru-HSC)'}</td>
            </tr>
            <tr>
              <td>{'MOND (Modified Newtonian Dynamics)'}</td>
              <td>{'Non-particle hypothesis'}</td>
              <td>{'Precise galactic kinematics and CMB power spectrum'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'3. WIMPs vs. Axions: The Direct Detection Race'}</h2>
      <p>
        {
          'Another possibility is that we are simply wrong about gravity. MOND (Modified Newtonian Dynamics)\n                    suggests that at low accelerations (like the edge of a galaxy), gravity behaves differently than\n                    Newton or Einstein predicted.'
        }
      </p>
      <p>
        {
          'MOND explains galaxy rotation curves perfectly without invisible matter. However, it fails\n                    spectacularly to explain the Cosmic Microwave Background (CMB) or the bullet cluster collision,\n                    where Dark Matter works perfectly.'
        }
      </p>
      <h2>{'4. Modified Gravity Alternatives: Strengths and Limitations'}</h2>
      <p>
        {
          'Primordial Black Holes are another dark horse candidate. What if the dark matter is just swarm of\n                    tiny black holes formed in the first seconds of the Big Bang? Gravitational wave detectors like LIGO\n                    are putting limits on this theory.'
        }
      </p>
      <p>
        {
          "The existence of Dark Matter is also crucial for structure formation. Without its extra gravity, gas\n                    clouds in the early universe would never have collapsed to form the first stars. We wouldn't be\n                    here."
        }
      </p>
      <p>
        {
          'We are mapping Dark Matter using Gravitational Lensing. The invisible mass bends light from distant\n                    galaxies, acting like a giant lens. This allows us to create 3D maps of the invisible scaffolding of\n                    the cosmos.'
        }
      </p>
      <p>
        {
          "The search gets more desperate and more creative every year. We are building detectors to look for\n                    'Dark Sectors' entire families of particles that only interact with themselves."
        }
      </p>
      <p>
        {
          'Solving this mystery is the most pressing problem in cosmology. We are clueless about the major\n                    constituent of our own reality.'
        }
      </p>
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Space'}</span>
          <span className={'tag-chip'}>{'#Dark Matter'}</span>
          <span className={'tag-chip'}>{'#Astrophysics'}</span>
          <span className={'tag-chip'}>{'#Cosmology'}</span>
        </div>
      </div>
    </>
  );
}
