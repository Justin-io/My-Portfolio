import { useEffect, useRef } from 'react';

function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Characters for the Matrix rain (Latin, Numbers, Symbols)
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#@%&*<>+-=/\\|';
    const charArray = chars.split('');

    const fontSize = 16;
    const columns = canvas.width / fontSize;

    // Array to track the y position of the drop for each column
    const drops: number[] = [];
    for (let x = 0; x < columns; x++) {
      // Initialize drops at random positions above the screen
      drops[x] = Math.floor((Math.random() * -canvas.height) / fontSize);
    }

    const draw = () => {
      // Semi-transparent dark red overlay to create fading trail effect
      ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px 'Share Tech Mono'`;
      ctx.textBaseline = 'top';

      for (let i = 0; i < drops.length; i++) {
        const char = charArray[Math.floor(Math.random() * charArray.length)];
        const x = i * fontSize;

        // Set color: Head is brighter, trail fades to darker red
        const y = drops[i] * fontSize;
        if (y > 0) {
          // Calculate opacity based on position (head brighter)
          const headOpacity = 1;
          const trailOpacity = Math.max(0, 0.3 - Math.random() * 0.2);

          // Draw head character (brighter)
          ctx.fillStyle = `rgba(255, 51, 51, ${headOpacity})`; // Bright Red
          ctx.fillText(char, x, y);

          // Draw trail characters (darker)
          for (let j = 1; j < 10; j++) {
            // Draw 10 trail characters
            const trailY = y - j * fontSize;
            if (trailY > 0) {
              const opacity = Math.max(0, trailOpacity - j * 0.03);
              ctx.fillStyle = `rgba(179, 0, 0, ${opacity})`; // Darker Red
              const trailChar =
                charArray[Math.floor(Math.random() * charArray.length)];
              ctx.fillText(trailChar, x, trailY);
            }
          }
        }

        // Move drop down, reset if it goes off screen
        drops[i]++;
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = Math.floor(Math.random() * -20);
        }
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drops.length = Math.ceil(canvas.width / fontSize);
      for (let i = 0; i < drops.length; i++) drops[i] ??= 0;
    };
    window.addEventListener('resize', resize);
    const timer = window.setInterval(draw, 33);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas id="matrix-rain" ref={ref} />;
}

export default function CyberSecurity() {
  useEffect(() => {
    document.title = 'Cybersecurity Portfolio | Hari Nandan K';
    if (location.hash === '#projects')
      document.getElementById('projects')?.scrollIntoView();
  }, []);
  return (
    <>
      <MatrixRain />

      <div className="floating"></div>
      <div className="floating"></div>
      <div className="floating"></div>
      <div className="floating"></div>

      <main className="cyber-section">
        <div className="container">
          <div className="hero">
            <div className="hero-content">
              <div className="hero-image-container">
                <img src="/images/clrme.webp" alt="Justin Alexia Andrew" />
              </div>

              <h1>Hari Nandan K</h1>
              <p>Justin Alexia Andrew · <a href="/about" rel="author">About Hari</a></p>
              <p className="tagline">
                Cybersecurity Specialist | Ethical Hacker | Red Team Operator |
                IoT Security Researcher
              </p>
              <p className="contact-info">
                <i className="bx bx-map"></i> Kozhikode, Kerala, India |
                <i className="bx bx-calendar"></i> 7 Apr 2005 |
                <i className="bx bx-phone"></i>{' '}
                <a href="tel:+917510155646">+91 75101 55646</a> |
                <i className="bx bx-envelope"></i>{' '}
                <a href="mailto:harinandankofficial@tuta.io">
                  harinandankofficial@tuta.io
                </a>
              </p>
              <p>
                I am a cybersecurity professional and ethical hacker dedicated
                to protecting digital assets, uncovering vulnerabilities, and
                building robust security solutions. My work focuses on offensive
                security, penetration testing, and securing the Internet of
                Things landscape.
              </p>
              <p>
                <strong>My Mission:</strong> Secure. Test. Defend.
              </p>

              <div className="skills-chips">
                <span className="chip">Penetration Testing</span>
                <span className="chip">Ethical Hacking</span>
                <span className="chip">Red Teaming</span>
                <span className="chip">IoT Security</span>
                <span className="chip">Linux/Parrot OS</span>
                <span className="chip">Python</span>
                <span className="chip">Network Security</span>
                <span className="chip">Vulnerability Assessment</span>
                <span className="chip">Threat Response</span>
                <span className="chip">Privacy Tools</span>
                <span className="chip">Incident Response</span>
                <span className="chip">Malware Analysis</span>
                <span className="chip">SOC Operations</span>
                <span className="chip">Cloud Security</span>
              </div>

              <a href="#projects" className="cta-button pulse">
                See My Security Work
              </a>
            </div>
          </div>

          <div className="services-grid">
            <div className="service-box offensive">
              <div className="icon">
                <i className="bx bx-shield-quarter"></i>
              </div>
              <h3>Ethical Hacking & Penetration Testing</h3>
              <p>
                I conduct authorized security assessments to identify
                vulnerabilities and weaknesses in networks, systems, and
                applications before malicious actors can exploit them.
              </p>
              <ul>
                <li>
                  <strong>Technologies:</strong> Parrot OS, Kali Linux, Nmap,
                  Metasploit, Burp Suite, SQLMap, Wireshark, Nessus, OpenVAS.
                </li>
                <li>
                  <strong>Capabilities:</strong> Network scanning & enumeration,
                  Web application testing (OWASP Top 10), Exploitation,
                  Post-exploitation, Reporting & Remediation advice, Social
                  Engineering Assessments.
                </li>
                <li>
                  <strong>Reference Projects:</strong> TexidoMeg Training Portal
                  Security Audit, Keltron Internship Network Assessment,
                  Corporate Network Penetration Test.
                </li>
              </ul>
            </div>

            <div className="service-box offensive">
              <div className="icon">
                <i className="bx bxs-virus"></i>
              </div>
              <h3>Red Teaming & Adversary Simulation</h3>
              <p>
                I simulate real-world, advanced persistent threat (APT) attacks
                to test an organization's defensive capabilities and incident
                response procedures.
              </p>
              <ul>
                <li>
                  <strong>Focus Areas:</strong> Advanced Exploitation
                  Techniques, Social Engineering, Physical Security Testing,
                  Custom Tool Development (Python), Evasion and Persistence.
                </li>
                <li>
                  <strong>Capabilities:</strong> Full-spectrum attack
                  simulation, Stealth operations, Lateral movement, Persistence,
                  Comprehensive reporting with strategic recommendations,
                  Post-Engagement Hardening.
                </li>
                <li>
                  <strong>Experience:</strong> Hands-on experience with
                  offensive tools and tactics in controlled environments, CTF
                  competitions, Bug Bounty participation.
                </li>
              </ul>
            </div>

            <div className="service-box research">
              <div className="icon">
                <i className="bx bx-devices"></i>
              </div>
              <h3>IoT Security & Threat Response</h3>
              <p>
                I analyze and secure the expanding landscape of Internet of
                Things devices, focusing on identifying vulnerabilities and
                developing robust threat response strategies.
              </p>
              <ul>
                <li>
                  <strong>Technologies:</strong> Embedded systems analysis,
                  Network protocol dissectors, Firmware analysis tools, Python
                  for automation, Shodan, IoT Penetration Testing Frameworks.
                </li>
                <li>
                  <strong>Capabilities:</strong> Device fingerprinting,
                  Communication protocol security assessment, Firmware reverse
                  engineering basics, Secure IoT architecture design, Threat
                  Modeling for IoT.
                </li>
                <li>
                  <strong>Initiatives:</strong> HOPE Summer IoT Camp (Security
                  Focus), Resource sharing for Termux/Linux tools, Research on
                  Botnet Mitigation in Smart Devices.
                </li>
              </ul>
            </div>

            <div className="service-box research">
              <div className="icon">
                <i className="bx bx-search-alt"></i>
              </div>
              <h3>Cybersecurity R&D</h3>
              <p>
                I explore emerging threats, research novel attack vectors, and
                develop innovative defensive strategies to stay ahead in the
                ever-evolving cybersecurity landscape.
              </p>
              <ul>
                <li>
                  <strong>Focus Areas:</strong> Emerging Threat Intelligence,
                  AI/ML in Cybersecurity, Privacy-preserving technologies,
                  Blockchain security concepts, Zero Trust Architecture.
                </li>
                <li>
                  <strong>Capabilities:</strong> Literature review, Conceptual
                  innovation, Proof-of-concept development, Integration of
                  security into new technologies (AI, IoT), Threat Hunting.
                </li>
                <li>
                  <strong>Future Goals:</strong> Diving deeper into smart
                  systems powered by AI and exploring the security implications
                  of decentralized technologies, contributing to open-source
                  security tools.
                </li>
              </ul>
            </div>
          </div>

          <h2 id="projects" className="section-title">
            Featured Security Projects & Initiatives
          </h2>
          <div className="project-cards">
            <div className="project-card">
              <h3>TexidoMeg (Training Portal)</h3>
              <p className="type">
                Educational Platform / Co-Founder (with HOPE)
              </p>
              <p className="desc">
                I co-founded this open-learning platform focused on
                cybersecurity and programming education. It provides mentorship,
                training modules, and practical labs for aspiring security
                professionals.
              </p>
              <p className="tech">
                <strong>Technologies/Concepts:</strong> Web Security
                Fundamentals, Linux/Parrot OS Training, Python Scripting,
                Mentorship Frameworks, Capture The Flag (CTF) Labs.
              </p>
              <p className="features">
                <strong>Features:</strong> Structured cybersecurity curriculum,
                Hands-on labs, Community mentorship, Resource repository,
                Vulnerable Application Sandbox.
              </p>
            </div>

            <div className="project-card">
              <h3>Python Library Integration & Training (Internship)</h3>
              <p className="type">Internship Project / Keltron</p>
              <p className="desc">
                During my internship, I focused on integrating Python automation
                libraries into workflows. I conducted peer training sessions on
                libraries and developed automation scripts for data
                verification, email, and IoT applications.
              </p>
              <p className="tech">
                <strong>Technologies:</strong> Python, Automation Libraries
                (e.g., Requests, Selenium, Paramiko, Scapy), Scripting, Peer
                Training, Network Automation.
              </p>
              <p className="features">
                <strong>Features:</strong> Workflow automation scripts, Peer-led
                training sessions, Practical application of Python in tech
                workflows, Security Script Development.
              </p>
            </div>

            <div className="project-card">
              <h3>Termux/Linux Tools & AWT MODS (Resource Sharing)</h3>
              <p className="type">Resource Sharing Initiative / Toolkit</p>
              <p className="desc">
                (Upcoming/Pre-bookable) I am curating this collection and
                sharing platform for essential Termux and Linux tools, along
                with custom modifications (AWT MODS) for penetration testing and
                security research on mobile/desktop platforms.
              </p>
              <p className="tech">
                <strong>Technologies:</strong> Termux, Linux (Parrot OS/Kali),
                Shell Scripting, Mobile Security Tools, Custom Payload
                Generators.
              </p>
              <p className="features">
                <strong>Features:</strong> Centralized tool repository, Custom
                tool modifications, Installation guides, Community-driven
                updates, Mobile Forensics Kit.
              </p>
            </div>

            <div className="project-card">
              <h3>Automated Vulnerability Scanner</h3>
              <p className="type">Open Source Tool / Personal Project</p>
              <p className="desc">
                I developed a Python-based automated vulnerability scanner that
                integrates with Nmap and other security tools to perform
                comprehensive network and web application scans.
              </p>
              <p className="tech">
                <strong>Technologies:</strong> Python, Nmap, BeautifulSoup,
                Requests, SQLite, Flask API.
              </p>
              <p className="features">
                <strong>Features:</strong> Multi-threaded scanning, Web
                dashboard for results, Report generation, Plugin architecture
                for new checks, Scheduled scans.
              </p>
            </div>

            <div className="project-card">
              <h3>IoT Botnet Detection Research</h3>
              <p className="type">Research Project / Academic Collaboration</p>
              <p className="desc">
                I conducted research on detecting and mitigating IoT botnets
                using machine learning techniques on network traffic data.
              </p>
              <p className="tech">
                <strong>Technologies:</strong> Python, Scikit-learn, Pandas,
                Wireshark, MQTT Simulation, Jupyter Notebook.
              </p>
              <p className="features">
                <strong>Features:</strong> Traffic analysis algorithms, Anomaly
                detection models, Simulation of botnet behavior, Performance
                evaluation metrics.
              </p>
            </div>
          </div>

          <h2 className="section-title">
            Cybersecurity & Technical Skills Proficiency
          </h2>
          <div className="skills-container">
            <div className="skill">
              <p>
                Ethical Hacking & Penetration Testing{' '}
                <span className="percentage">95%</span>
              </p>
              <div className="progress-bar">
                <div className="bar offensive" style={{ width: '95%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Linux System Administration (Parrot OS/Kali){' '}
                <span className="percentage">90%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Privacy & Anonymity Tools{' '}
                <span className="percentage">85%</span>
              </p>
              <div className="progress-bar">
                <div className="bar research" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                IoT Security Assessment <span className="percentage">80%</span>
              </p>
              <div className="progress-bar">
                <div className="bar research" style={{ width: '80%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Red Teaming & Adversary Simulation{' '}
                <span className="percentage">85%</span>
              </p>
              <div className="progress-bar">
                <div className="bar offensive" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Cybersecurity R&D & Emerging Threats{' '}
                <span className="percentage">80%</span>
              </p>
              <div className="progress-bar">
                <div className="bar research" style={{ width: '80%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Python Scripting for Security{' '}
                <span className="percentage">90%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Network Security & Analysis (Nmap, Wireshark){' '}
                <span className="percentage">90%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Vulnerability Assessment <span className="percentage">90%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Incident Response & Forensics{' '}
                <span className="percentage">75%</span>
              </p>
              <div className="progress-bar">
                <div className="bar offensive" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Web Application Security (OWASP){' '}
                <span className="percentage">85%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Cloud Security (AWS, Azure){' '}
                <span className="percentage">70%</span>
              </p>
              <div className="progress-bar">
                <div className="bar research" style={{ width: '70%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Cryptography & Encryption{' '}
                <span className="percentage">75%</span>
              </p>
              <div className="progress-bar">
                <div className="bar" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="skill">
              <p>
                Social Engineering & Phishing{' '}
                <span className="percentage">80%</span>
              </p>
              <div className="progress-bar">
                <div className="bar offensive" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>

          <div className="tools-section">
            <h2 className="section-title">Security Tools & Technologies</h2>
            <div className="tools-grid">
              <div className="tool-card">
                <i className="bx bxl-linux"></i>
                <span>Parrot OS</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-terminal"></i>
                <span>Terminal</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-network-chart"></i>
                <span>Nmap</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-wifi"></i>
                <span>Wireshark</span>
              </div>
              <div className="tool-card">
                <i className="bx bxs-virus"></i>
                <span>Metasploit</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-code-curly"></i>
                <span>Burp Suite</span>
              </div>
              <div className="tool-card">
                <i className="bx bxl-kubernetes"></i>
                <span>Kali Linux</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-data"></i>
                <span>SQLMap</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-bug"></i>
                <span>Nessus</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-server"></i>
                <span>OpenVAS</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-search"></i>
                <span>Shodan</span>
              </div>
              <div className="tool-card">
                <i className="bx bx-cctv"></i>
                <span>Snort</span>
              </div>
            </div>
          </div>

          <div className="contact-section">
            <h2>Ready to Secure Your Digital Realm?</h2>
            <p>
              Do you have a security assessment in mind, need help fortifying
              your systems, or want to discuss potential collaborations in the
              field of cybersecurity? I am always ready to tackle new challenges
              and strengthen digital defenses.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
