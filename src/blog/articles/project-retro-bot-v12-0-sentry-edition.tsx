export default function ArticleBody() {
  return (
    <>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-robot'}></i>
          {' Sentry Robot Architecture'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'A self-contained embedded companion platform running FreeRTOS on dual-core ESP32, coordinating asynchronous OLED facial graphics, ultrasonic sentry surveillance, environmental sensors, and a local Wi-Fi telemetry dashboard.'
          }
        </p>
      </div>
      <p
        className={'lead'}
        style={{
          fontSize: '1.3rem',
          color: 'var(--text-primary)',
          marginBottom: '30px',
        }}
      >
        {'\n'}
        <strong>{'Developer:'}</strong>
        {' Justin | '}
        <strong>{'Platform:'}</strong>
        {' ESP32 | '}
        <strong>{'Version:'}</strong>
        {'\n          12.0 (Final)\n        '}
      </p>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'1. Project Overview'}</h2>
      <p>
        <strong>{'Retro-Bot'}</strong>
        {
          ' is an advanced desktop companion robot powered by an ESP32\n          microcontroller. It features a "living" OLED face that reacts to its environment, plays arcade\n          games, and acts as a security sentry. It is controlled via a local Wi-Fi web dashboard hosted\n          directly on the robot.'
        }
      </p>
      <h3>{'Key Features'}</h3>
      <ul>
        <li>
          <strong>{'🧠 Emotional AI:'}</strong>
          {' Reacts to temperature, gas, movement, and proximity.'}
        </li>
        <li>
          <strong>{'👀 Sentry Mode:'}</strong>
          {' Wakes up when it detects human motion (PIR).'}
        </li>
        <li>
          <strong>{'🛡️ Personal Space:'}</strong>
          {
            ' Gets "Suspicious" or "Panicked" if you get too close\n            (Ultrasonic).'
          }
        </li>
        <li>
          <strong>{'🍔 Hand Feeding:'}</strong>
          {' "Eats" when you hold an object to its mouth (IR Sensor).'}
        </li>
        <li>
          <strong>{'🎮 Arcade Console:'}</strong>
          {
            ' Plays Tic-Tac-Toe, Snake, and Pong via phone controller.\n          '
          }
        </li>
        <li>
          <strong>{'🗣️ Living Face:'}</strong>
          {
            ' Realistic blinking eyes, breathing animation, and talking\n            text.'
          }
        </li>
      </ul>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'2. Bill of Materials (Hardware)'}</h2>
      <img
        src={'/images/blog/components.webp'}
        alt={'Retro-Bot Hardware Components'}
        className={'article-image'}
      />
      <table>
        <thead>
          <tr>
            <th>{'Component'}</th>
            <th>{'Description'}</th>
            <th>{'Function'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{'ESP32 DevKit V1'}</strong>
            </td>
            <td>{'Microcontroller'}</td>
            <td>{'The "Brain" + Wi-Fi Server'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'OLED Display'}</strong>
            </td>
            <td>{'1.3" I2C (SH1106)'}</td>
            <td>{'The "Face" and Game Screen'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'DHT11'}</strong>
            </td>
            <td>{'Blue Grid Sensor'}</td>
            <td>{'Measures Temperature & Humidity'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'MQ-135'}</strong>
            </td>
            <td>{'Gas Sensor'}</td>
            <td>{'Detects Air Quality / Smoke'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'HC-SR04'}</strong>
            </td>
            <td>{'Ultrasonic Eyes'}</td>
            <td>{'Measures Distance (0cm - 400cm)'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'PIR Sensor'}</strong>
            </td>
            <td>{'White Dome'}</td>
            <td>{'Detects Motion (Infrared body heat)'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'IR Sensor'}</strong>
            </td>
            <td>{'Black LED pair'}</td>
            <td>{'Detects close objects (Feeding)'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'Active Buzzer'}</strong>
            </td>
            <td>{'Black Cylinder'}</td>
            <td>{'Sound Effects & Alarms'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'Jumper Wires'}</strong>
            </td>
            <td>{'M-M, M-F'}</td>
            <td>{'Connections'}</td>
          </tr>
        </tbody>
      </table>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'3. Master Wiring Guide'}</h2>
      <p>
        <strong>{'⚠️ IMPORTANT:'}</strong>
        {' The ESP32 uses 3.3V logic, but the '}
        <code>{'VIN'}</code>
        {
          ' pin provides 5V\n          from USB. Most sensors need 5V (VIN), but the OLED works best on 3.3V.'
        }
      </p>
      <img
        src={'/images/blog/wiring.webp'}
        alt={'Retro-Bot Wiring Diagram'}
        className={'article-image'}
      />
      <h3>{'Power Rails'}</h3>
      <ul>
        <li>
          <strong>{'ESP32 GND'}</strong>
          {' → Breadboard '}
          <strong>{'Blue (-) Rail'}</strong>
        </li>
        <li>
          <strong>{'ESP32 VIN (5V)'}</strong>
          {' → Breadboard '}
          <strong>{'Red (+) Rail'}</strong>
        </li>
      </ul>
      <h3>{'Pin Connections Table'}</h3>
      <table>
        <thead>
          <tr>
            <th>{'Component'}</th>
            <th>{'Component Pin'}</th>
            <th>{'ESP32 Pin'}</th>
            <th>{'Note'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{'OLED Screen'}</strong>
            </td>
            <td>{'SDA'}</td>
            <td>
              <strong>{'GPIO 21'}</strong>
            </td>
            <td>{'Data Line'}</td>
          </tr>
          <tr>
            <td></td>
            <td>{'SCL'}</td>
            <td>
              <strong>{'GPIO 22'}</strong>
            </td>
            <td>{'Clock Line'}</td>
          </tr>
          <tr>
            <td></td>
            <td>{'VCC'}</td>
            <td>
              <strong>{'3V3'}</strong>
            </td>
            <td>
              <strong>{'Do not use 5V for Screen'}</strong>
            </td>
          </tr>
          <tr>
            <td></td>
            <td>{'GND'}</td>
            <td>{'GND'}</td>
            <td></td>
          </tr>
          <tr>
            <td>
              <strong>{'DHT11 (Temp)'}</strong>
            </td>
            <td>{'DATA / OUT'}</td>
            <td>
              <strong>{'GPIO 4'}</strong>
            </td>
            <td></td>
          </tr>
          <tr>
            <td>
              <strong>{'MQ-135 (Gas)'}</strong>
            </td>
            <td>{'A0 / Analog'}</td>
            <td>
              <strong>{'GPIO 34'}</strong>
            </td>
            <td>{'Analog Input Only'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'Buzzer'}</strong>
            </td>
            <td>{'POS (+)'}</td>
            <td>
              <strong>{'GPIO 5'}</strong>
            </td>
            <td></td>
          </tr>
          <tr>
            <td>
              <strong>{'PIR (Motion)'}</strong>
            </td>
            <td>{'OUT (Middle)'}</td>
            <td>
              <strong>{'GPIO 13'}</strong>
            </td>
            <td>{'Digital Signal'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'Ultrasonic'}</strong>
            </td>
            <td>{'TRIG'}</td>
            <td>
              <strong>{'GPIO 18'}</strong>
            </td>
            <td>{'Output Pulse'}</td>
          </tr>
          <tr>
            <td></td>
            <td>{'ECHO'}</td>
            <td>
              <strong>{'GPIO 19'}</strong>
            </td>
            <td>{'Input Echo'}</td>
          </tr>
          <tr>
            <td>
              <strong>{'IR (Feeding)'}</strong>
            </td>
            <td>{'OUT'}</td>
            <td>
              <strong>{'GPIO 23'}</strong>
            </td>
            <td>{'Digital Signal (LOW = Active)'}</td>
          </tr>
        </tbody>
      </table>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'4. Software & Installation'}</h2>
      <h3>{'Required Libraries'}</h3>
      <p>{'Install these via Arduino IDE Library Manager:'}</p>
      <ol>
        <li>
          <strong>
            <code>{'Adafruit GFX Library'}</code>
          </strong>
          {' (Core graphics)'}
        </li>
        <li>
          <strong>
            <code>{'Adafruit SH110X'}</code>
          </strong>
          {' (Screen Driver - '}
          <em>{'Crucial for removing\n              static'}</em>
          {')'}
        </li>
        <li>
          <strong>
            <code>{'DHT sensor library'}</code>
          </strong>
          {' (by Adafruit)'}
        </li>
        <li>
          <strong>
            <code>{'Adafruit Unified Sensor'}</code>
          </strong>
        </li>
      </ol>
      <h3>{'Upload Settings'}</h3>
      <ul>
        <li>
          <strong>{'Board:'}</strong>
          {' DOIT ESP32 DEVKIT V1'}
        </li>
        <li>
          <strong>{'Upload Speed:'}</strong>
          {' 921600'}
        </li>
        <li>
          <strong>{'Flash Frequency:'}</strong>
          {' 80MHz'}
        </li>
      </ul>
      <h3>{'Troubleshooting "Static/Snow" on Screen'}</h3>
      <p>{'If the screen looks grainy:'}</p>
      <ol>
        <li>
          {'Ensure you are using '}
          <code>{'Adafruit_SH1106G'}</code>
          {' in the code (V12 code does this).'}
        </li>
        <li>
          {'Twist the '}
          <strong>{'SDA (Yellow)'}</strong>
          {' and '}
          <strong>{'SCL (Blue)'}</strong>
          {' wires together to cancel\n            electrical noise.'}
        </li>
      </ol>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'5. User Guide: How to Use Retro-Bot'}</h2>
      <img
        src={'/images/blog/dashboard.webp'}
        alt={'Retro-Bot User Interface'}
        className={'article-image'}
      />
      <h3>{'A. Connecting'}</h3>
      <ol>
        <li>{'Power on the robot.'}</li>
        <li>
          {'On your phone/PC, connect to Wi-Fi: '}
          <strong>
            <code>{'RetroBot_AP'}</code>
          </strong>
          {' (No password).\n          '}
        </li>
        <li>
          {'Open browser to: '}
          <strong>
            <code>{'192.168.4.1'}</code>
          </strong>
        </li>
      </ol>
      <h3>{'B. Dashboard Controls'}</h3>
      <ul>
        <li>
          <strong>{'HAPPY:'}</strong>
          {' Forces normal mode.'}
        </li>
        <li>
          <strong>{'FEED:'}</strong>
          {' Triggers "Eating" animation manually.'}
        </li>
        <li>
          <strong>{'PANIC:'}</strong>
          {' Triggers alarm mode manually.'}
        </li>
        <li>
          <strong>{'SLEEP:'}</strong>
          {' Turns off screen and waits for motion (Sentry Mode).'}
        </li>
        <li>
          <strong>{'GAME MODE:'}</strong>
          {' Switches the face to the Game Menu.'}
        </li>
      </ul>
      <h3>{'C. Sensor Behaviors (Autonomous Mode)'}</h3>
      <ul>
        <li>
          <strong>{'Motion (PIR):'}</strong>
          {' If sleeping, any movement wakes the robot up.'}
        </li>
        <li>
          <strong>{'Feeding (IR):'}</strong>
          {' Place finger 2cm from mouth → Robot eats ("YUMMY!").'}
        </li>
        <li>
          <strong>{'Distance (Sonar):'}</strong>
          {'\n'}
          <ul>
            <li>
              <strong>{'< 25cm:'}</strong>
              {' Robot gets Suspicious (Squinting eyes).'}
            </li>
            <li>
              <strong>{'< 10cm:'}</strong>
              {' Robot Panics (Screaming + Beeping).'}
            </li>
          </ul>
          {'\n'}
        </li>
        <li>
          <strong>{'Air Quality (Gas):'}</strong>
          {' High gas levels trigger Panic mode.'}
        </li>
      </ul>
      <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '40px 0' }} />
      <h2>{'Source Code'}</h2>
      <img
        src={'/images/blog/code.webp'}
        alt={'Retro-Bot Source Code'}
        className={'article-image'}
      />
      <p>
        {
          'Below is the placeholder for the source code. You can paste your Arduino sketch here.'
        }
      </p>
      <pre>
        <code>
          {
            '#include <WiFi.h>\n#include <WebServer.h>\n#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SH110X.h>\n#include <DHT.h>\nconst char* ssid     = "RetroBot_AP"; \nconst char* password = "";            \n#define PIN_BUZZER    5\n#define PIN_DHT       4\n#define PIN_MQ135     34\n#define PIN_PIR       13   \n#define PIN_TRIG      18   \n#define PIN_ECHO      19   \n#define OLED_SDA      21 \n#define OLED_SCL      22 \n#define SCREEN_WIDTH  128\n#define SCREEN_HEIGHT 64\n#define SCREEN_ADDRESS 0x3C\nAdafruit_SH1106G display = Adafruit_SH1106G(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);\nDHT dht(PIN_DHT, DHT11);\nWebServer server(80);\nenum EyeLidShape { LID_FLAT, LID_ANGRY, LID_SAD, LID_TIRED };\nfloat temp = 0;\nint gasLevel = 0;\nlong dist_cm = 0;\nlong prev_dist_cm = 0; \nString currentMood = "HAPPY";\nunsigned long manualOverrideTimer = 0;\nbool isSleeping = false;\nString overrideText = ""; \nunsigned long overrideTextTimer = 0;\nunsigned long unixTime = 0;\nunsigned long lastSyncMillis = 0;\nbool timeSynced = false;\nint gasBaseline = 0;\nfloat tempBaseline = 0;\nlong lastDistChangeTime = 0;\nunsigned long lastMotionTime = 0;\nconst unsigned long SLEEP_TIMEOUT = 10000; \nbool showBigText = false;\nbool isFocusMode = false;\nunsigned long focusStartTime = 0;\nunsigned long focusDuration = 0;\nconst unsigned long DISTRACTION_THRESHOLD = 6000; \nconst char* txt_MOTIVATION[] = {"FOCUS!", "DO IT NOW", "EYES HERE", "NO PHONES", "STAY HARD", "GRIND", "WORK WAR", "LOCK IN"};\nunsigned long lastDHTRead = 0;\nunsigned long lastDistRead = 0;\nconst int GAS_SAMPLES = 5; \nint gasReadings[GAS_SAMPLES];\nint gasIndex = 0; int totalGas = 0; int averageGas = 0;\nint GAS_THRESHOLD_OFFSET = 200; \nconst int DIST_PANIC = 10; \nconst int DIST_SUS = 20;   \nconst int DIST_TOUCH = 4; \nconst int DIST_VELOCITY_TRIGGER = -10; \nint breathVal = 0; bool breathIn = true;\nString currentDisplayText = "Just chillin"; \nunsigned long lastTextUpdate = 0;\nconst char* txt_HAPPY[] = {"Hello friend!", "Happy to help", "Wonderful day", "Ready for you", "All systems go", "Smiling rn", "Peaceful here", "Hi there!"};\nconst char* txt_SUS[] = {"Oh, hello?", "Who is there?", "Identifying...", "May I help?", "Curious...", "Just checking", "New friend?", "I see you"};\nconst char* txt_PANIC[] = {"Oh dear!", "Too close pls", "Please step back", "Safety first", "Bit crowded", "Excuse me!", "Need space", "Careful!"};\nconst char* txt_ANGRY[] = {"Please stop", "Not nice", "Feeling blue", "System upset", "Be kind pls", "I need space", "Boundaries", "Hmph..."};\nconst char* txt_SWEAT[] = {"It\'s warm!", "Whew hot!", "Need a fan", "Staying cool", "Oh my circuits", "Toasty here", "Summer vibes", "Phew!"};\nconst char* txt_LOVE[] = {"You\'re great!", "So kind!", "Best friends", "Lovely day", "Heart you", "Thank you!", "Sending joy", "You shine!"};\nconst char* txt_CONFUSED[] = {"I\'m not sure", "Say again?", "Hmm...", "Thinking...", "One moment", "Processing", "Trying my best", "Oh?"};\nint phraseIndex = 0; \nunsigned long lastBlink = 0; bool eyesOpen = true;\nfloat pupilSize = 3.5; \nfloat eyeX = 0; float eyeY = 0; \nint activeGame = 0; int score = 0;\nstruct Player { bool active; int x; int y; int input; };\nPlayer p1 = {false,0,0,0}; Player p2 = {false,0,0,0}; \nint ttt_board[9]; int ttt_status = 0; int ttt_turn = 1; \nconst int SNAKE_MAX_LEN=100; int snakeX[SNAKE_MAX_LEN]; int snakeY[SNAKE_MAX_LEN]; int snakeLen=3; int snakeDir=1; int foodX=0, foodY=0; bool snakeGameOver=false; unsigned long lastSnakeMove=0;\nfloat ballX=64, ballY=32; float ballVX=2, ballVY=2; int paddle1Y=24; int paddle2Y=24; int p1Score=0; int p2Score=0; bool pongGameOver=false;\nint dinoY=50; float dinoV=0; bool dinoGrounded=true; int cactusX=128; int dinoScore=0; bool dinoOver=false;\nint shipX=64; int bulletX=-1; int bulletY=-1; int enemyX[5]; int enemyY[5]; bool enemyAlive[5]; int invScore=0; bool invOver=false; unsigned long lastInvMove=0; int invDir=1;\nint tankWinner=0; \nbool brk[5][10]; int bBallX=64, bBallY=50; float bVelX=2, bVelY=-2;\nint pipeX=128; int pipeGap=20;\nint mazeX=2, mazeY=2; int mazeW=64, mazeH=32;\nfloat landX=64, landY=10, landVX=0, landVY=0, landFuel=100; bool landCrashed=false, landLanded=false;\n\nconst char index_html[] PROGMEM = R"rawliteral(\n<!DOCTYPE HTML><html>\n<head><meta name="viewport" content="width=device-width, initial-scale=1">\n<title>RetroBot Sentry</title>\n<style>\nbody{font-family:\'Courier New\', monospace;background-color:#000;color:#fff;text-align:center;margin:0;padding:10px;}\nh1{margin:10px 0;color:#00ff00;text-shadow:0 0 5px #00ff00;}\nh2{margin:5px 0;}\nh3{border-bottom:2px solid #555;padding-bottom:5px;margin-top:15px;color:#aaa;font-size:16px;}\nbutton{background:#222;color:#0f0;border:1px solid #0f0;padding:15px;margin:4px;font-family:inherit;font-size:16px;width:45%;cursor:pointer;border-radius:5px;}\nbutton:active{background:#0f0;color:#000;}\n.red{color:#f00;border-color:#f00;}\n.red:active{background:#f00;color:#fff;}\n.p{border:1px solid #333;padding:10px;margin:10px 0;border-radius:8px;background:#111;}\n.s-box{display:grid;grid-template-columns:1fr 1fr;gap:10px;}\n.v{font-size:24px;font-weight:bold;}\n.l{font-size:12px;color:#888;}\n.h{display:none;}\n.dpad{display:grid;grid-template-columns:50px 50px 50px;grid-template-rows:50px 50px 50px;gap:5px;justify-content:center;margin:0 auto;}\n.btn-arr{width:100% !important;height:100% !important;padding:0 !important;font-size:24px !important;margin:0 !important;}\ninput{font-family:inherit;font-size:16px;}\n.a{background:#300 !important;border-color:#f00 !important;}\n</style>\n</head>\n<body>\n  <h1>RetroBot Sentry</h1>\n  <div id="mU">\n    <div class="p"><h3>STATUS: <span id="st">LOADING...</span></h3><div><div id="cT" class="c">TEMP<br><span id="t">--</span>C</div><div id="cG" class="c">AIR<br><span id="g">--</span></div><div id="cD" class="c">DIST<br><span id="d">--</span>cm</div></div></div>\n    <div class="p" style="border:2px solid #0f0;box-shadow:0 0 10px #0f0"><h3>FOCUS TIMER</h3>\n       <div style="display:flex;justify-content:center;gap:5px;margin-bottom:10px">\n          <button onclick="sF(1,25)" style="width:30%">25m</button>\n          <button onclick="sF(1,45)" style="width:30%">45m</button>\n          <button onclick="sF(1,60)" style="width:30%">1h</button>\n       </div>\n       <div style="display:flex;justify-content:center;gap:5px">\n          <input id="fm" type="number" placeholder="Min" style="width:30%;padding:10px;background:#222;color:#0f0;border:1px solid #0f0;text-align:center;border-radius:5px">\n          <button onclick="sF(1,0)" style="width:60%;background:#004400;color:#0f0;border:1px solid #0f0;font-weight:bold">START SESSION</button>\n       </div>\n       <button class="red" onclick="sF(0,0)" style="width:95%;margin-top:10px;box-shadow:0 0 5px red">STOP FOCUS</button>\n       <div id="fStat" style="margin-top:10px;font-size:14px;font-weight:bold;color:#888;text-transform:uppercase">STATUS: IDLE</div>\n    </div>\n    <div class="p" style="border:1px solid #00f"><h3>ARCADE MENU</h3>\n      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">\n        <button onclick="lG(1)">❌ TTT (vs CPU)</button>\n        <button onclick="lG(2)">🐍 SNAKE</button>\n        <button onclick="lG(3)">🏓 PONG (vs AI)</button>\n        <button onclick="lG(4)">🦖 DINO RUN</button>\n        <button onclick="lG(5)">👾 INVADERS</button>\n        <button onclick="lG(6)">🧱 BREAKOUT</button>\n        <button onclick="lG(7)">🐦 FLAPPY</button>\n        <button onclick="lG(8)">🕸 MAZE</button>\n        <button style="grid-column:span 2" onclick="lG(9)"> LUNAR LANDER</button>\n      </div>\n    </div>\n    <div class="p" style="border-color:#f0f"><h3>MULTIPLAYER SETUP</h3>\n      <button id="bp1" onclick="join(1)">JOIN AS P1 (LEFT)</button>\n      <button id="bp2" onclick="join(2)">JOIN AS P2 (RIGHT)</button>\n      <div id="pstat" style="font-size:10px;margin-top:5px">NOT CONNECTED</div>\n    </div>\n  </div>\n  <div id="tU" class="h"><h2>TIC-TAC-TOE</h2><div id="tM" style="color:yellow">YOUR TURN (X)</div><div class="grid"><div class="cell" onclick="tMv(0)" id="c0"></div><div class="cell" onclick="tMv(1)" id="c1"></div><div class="cell" onclick="tMv(2)" id="c2"></div><div class="cell" onclick="tMv(3)" id="c3"></div><div class="cell" onclick="tMv(4)" id="c4"></div><div class="cell" onclick="tMv(5)" id="c5"></div><div class="cell" onclick="tMv(6)" id="c6"></div><div class="cell" onclick="tMv(7)" id="c7"></div><div class="cell" onclick="tMv(8)" id="c8"></div></div><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="sU" class="h"><h2 style="color:#0f0">SNAKE</h2><h3 id="sc">SCORE: 0</h3><div class="dpad"><div></div><button class="btn-arr" onclick="nk(0)">▲</button><div></div><button class="btn-arr" onclick="nk(3)">◀</button><button class="btn-arr red" onclick="nk(9)">R</button><button class="btn-arr" onclick="nk(1)">▶</button><div></div><button class="btn-arr" onclick="nk(2)">▼</button><div></div></div><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="pU" class="h"><h2 style="color:cyan">PONG 1P</h2><h3>SCORE: <span id="ps">0</span></h3><div style="display:flex;justify-content:center;gap:10px"><button style="padding:30px" onclick="pg(-1)">▲ UP</button><button style="padding:30px" onclick="pg(1)">▼ DOWN</button></div><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="dU" class="h"><h2 style="color:#fa0">DINO RUN</h2><h3>SCORE: <span id="ds">0</span></h3><button style="padding:40px;width:80%;font-size:20px" onmousedown="dn(1)">[JUMP!]</button><br><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="iU" class="h"><h2 style="color:#0f0">INVADERS</h2><h3>SCORE: <span id="is">0</span></h3><div style="display:flex;justify-content:center;gap:5px"><button style="padding:20px" onclick="iv(-1)">[L]</button><button style="padding:20px;background:#f00;color:white" onclick="iv(10)">[FIRE]</button><button style="padding:20px" onclick="iv(1)">[R]</button></div><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="tkU" class="h"><h2 style="color:#fa0">BREAKOUT</h2><h3>SCORE: <span id="bks">0</span></h3><div style="display:flex;justify-content:center;gap:20px"><button style="padding:30px" onmousedown="bk(-1)">◀ LEFT</button><button style="padding:30px" onmousedown="bk(1)">RIGHT ▶</button></div><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="fbU" class="h"><h2 style="color:#0f0">FLAPPY</h2><h3>SCORE: <span id="fbs">0</span></h3><button style="padding:50px;width:90%;font-size:24px;border:2px solid #0f0" onmousedown="fb(1)">[ FLAP! ]</button><br><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="mzU" class="h"><h2 style="color:#0ff">MAZE RUN</h2><div class="dpad"><div></div><button class="btn-arr" onmousedown="mz(0)">▲</button><div></div><button class="btn-arr" onmousedown="mz(3)">◀</button><div></div><button class="btn-arr" onmousedown="mz(1)">▶</button><div></div><button class="btn-arr" onmousedown="mz(2)">▼</button><div></div></div><br><button class="red" onclick="xG()">EXIT</button></div>\n  <div id="ldU" class="h"><h2 style="color:#fff">LUNAR LANDER</h2><h3>FUEL: <span id="ldf">100</span></h3><div style="display:flex;justify-content:center;gap:5px"><button style="padding:20px" onmousedown="ld(3)">◀</button><button style="padding:20px;background:#fa0" onmousedown="ld(0)">🔥 THRUST</button><button style="padding:20px" onmousedown="ld(1)">▶</button></div><br><button class="red" onclick="xG()">EXIT</button></div>\n<script>\nfunction syncTime() {\n  const now = Math.floor(Date.now() / 1000);\n  const offset = new Date().getTimezoneOffset() * -60; \n  fetch(\'/sync?t=\' + (now + offset)).then(()=> {\n    document.getElementById(\'pstat\').innerHTML += " | <span style=\'color:#0f0\'>TIME SYNCED ✔</span>";\n  });\n}\nwindow.onload = syncTime;\nsetInterval(()=>{\n  if(document.getElementById(\'mU\').style.display!==\'none\'){\n    fetch(\'/stat\').then(r=>r.json()).then(d=>{\n      document.getElementById(\'t\').innerText=d.t.toFixed(1);\n      document.getElementById(\'g\').innerText=d.g;\n      document.getElementById(\'d\').innerText=d.d;\n      document.getElementById(\'st\').innerText=d.m;\n      if(d.f) document.getElementById(\'fStat\').innerHTML = "<span style=\'color:#0f0\'>FOCUSING...</span>";\n      else document.getElementById(\'fStat\').innerText = "IDLE";\n      if(d.t>32)document.getElementById(\'cT\').classList.add(\'a\');else document.getElementById(\'cT\').classList.remove(\'a\');\n      if(d.g>2200)document.getElementById(\'cG\').classList.add(\'a\');else document.getElementById(\'cG\').classList.remove(\'a\');\n      if(d.d<25)document.getElementById(\'cD\').classList.add(\'a\');else document.getElementById(\'cD\').classList.remove(\'a\');\n    });\n  }\n  if(!document.getElementById(\'sU\').classList.contains(\'h\')){fetch(\'/snakeScore\').then(r=>r.text()).then(s=>{document.getElementById(\'sc\').innerText="SCORE: "+s});}\n  if(!document.getElementById(\'pU\').classList.contains(\'h\')){fetch(\'/pongScore\').then(r=>r.text()).then(s=>{document.getElementById(\'ps\').innerText=s});}\n  if(!document.getElementById(\'dU\').classList.contains(\'h\')){fetch(\'/dinoScore\').then(r=>r.text()).then(s=>{document.getElementById(\'ds\').innerText=s});}\n  if(!document.getElementById(\'iU\').classList.contains(\'h\')){fetch(\'/invScore\').then(r=>r.text()).then(s=>{document.getElementById(\'is\').innerText=s});}\n  if(!document.getElementById(\'tkU\').classList.contains(\'h\')){fetch(\'/bkScore\').then(r=>r.text()).then(s=>{document.getElementById(\'bks\').innerText=s});}\n  if(!document.getElementById(\'fbU\').classList.contains(\'h\')){fetch(\'/fbScore\').then(r=>r.text()).then(s=>{document.getElementById(\'fbs\').innerText=s});}\n  if(!document.getElementById(\'ldU\').classList.contains(\'h\')){fetch(\'/ldFuel\').then(r=>r.text()).then(s=>{document.getElementById(\'ldf\').innerText=s});}\n},500);\n// GAME LOGIC MAPPING\n// lG = Load Game, xG = Exit Game\n// sF = Start Focus, s = Set Mood\n// tMv = TicTacToe Move\n// nk = Snake Input (0=U,1=R,2=D,3=L)\n// pg = Pong Input (-1=Up, 1=Down)\n// dn = Dino Input (1=Jump)\n// iv = Invaders Input (-1=L, 1=R, 10=Fire)\n// bk = Breakout Input (-1=L, 1=R)\n// fb = Flappy Input (1=Flap)\n// mz = Maze Input (0=U,1=R,2=D,3=L)\n// ld = Lander Input (0=Thrust, 3=Left, 1=Right)\n\nfunction lG(id){\n  document.getElementById(\'mU\').classList.add(\'h\');\n  document.querySelectorAll(\'.game-ui\').forEach(e=>e.classList.add(\'h\')); // Hide all first\n  \n  if(id==1){document.getElementById(\'tU\').classList.remove(\'h\');fetch(\'/game?g=1&act=start\').then(uT);}\n  if(id==2){document.getElementById(\'sU\').classList.remove(\'h\');fetch(\'/game?g=2&act=start\');}\n  if(id==3){document.getElementById(\'pU\').classList.remove(\'h\');fetch(\'/game?g=3&act=start\');}\n  if(id==4){document.getElementById(\'dU\').classList.remove(\'h\');fetch(\'/game?g=4&act=start\');}\n  if(id==5){document.getElementById(\'iU\').classList.remove(\'h\');fetch(\'/game?g=5&act=start\');}\n  if(id==6){document.getElementById(\'tkU\').classList.remove(\'h\');fetch(\'/game?g=6&act=start\');}\n  if(id==7){document.getElementById(\'fbU\').classList.remove(\'h\');fetch(\'/game?g=7&act=start\');}\n  if(id==8){document.getElementById(\'mzU\').classList.remove(\'h\');fetch(\'/game?g=8&act=start\');}\n  if(id==9){document.getElementById(\'ldU\').classList.remove(\'h\');fetch(\'/game?g=9&act=start\');}\n}\n\nfunction xG(){\n  document.querySelectorAll(\'.h\').forEach(e=>e.classList.add(\'h\')); // Reset hidden\n  document.getElementById(\'mU\').classList.remove(\'h\'); // Show menu\n  \n  // Hide all specific game UIs manually to be safe\n  const uis = [\'tU\',\'sU\',\'pU\',\'dU\',\'iU\',\'tkU\',\'fbU\',\'mzU\',\'ldU\'];\n  uis.forEach(id => { if(document.getElementById(id)) document.getElementById(id).classList.add(\'h\'); });\n  \n  fetch(\'/game?g=0&act=exit\');\n}\n\n// Input Handlers\nfunction s(m){fetch(\'/set?m=\'+m);}\nfunction sF(a,mVal){\n  let m=mVal;\n  if(a==1 && m==0) m=document.getElementById(\'fm\').value; \n  if(!m) m=25; \n  console.log("Focus:", a, m);\n  fetch(\'/focus?act=\'+a+\'&m=\'+m);\n}\n// Game Inputs\nfunction tMv(id){fetch(\'/game?g=1&act=move&c=\'+id).then(r=>r.json()).then(uT2);}\nfunction uT(r){r.json().then(uT2);}\nfunction uT2(d){for(let i=0;i<9;i++){let t="";if(d.b[i]==1)t="X";if(d.b[i]==2)t="O";document.getElementById(\'c\'+i).innerText=t;}let m=document.getElementById(\'tM\');if(d.s==1)m.innerText="YOU WIN!";else if(d.s==2)m.innerText="ROBOT WINS!";else m.innerText="YOUR TURN";}\nfunction nk(d){console.log(\'Snake:\',d); fetch(\'/game?g=2&act=input&d=\'+d);}\nfunction pg(d){console.log(\'Pong:\',d); fetch(\'/game?g=3&act=input&p=\'+myP+\'&d=\'+d);}\nfunction dn(d){console.log(\'Dino:\',d); fetch(\'/game?g=4&act=input&d=\'+d);}\nfunction iv(d){console.log(\'Invaders:\',d); fetch(\'/game?g=5&act=input&d=\'+d);}\nfunction bk(d){console.log(\'Breakout:\',d); fetch(\'/game?g=6&act=input&d=\'+d);}\nfunction fb(d){console.log(\'Flappy:\',d); fetch(\'/game?g=7&act=input&d=\'+d);}\nfunction mz(d){console.log(\'Maze:\',d); fetch(\'/game?g=8&act=input&d=\'+d);}\nfunction ld(d){console.log(\'Lander:\',d); fetch(\'/game?g=9&act=input&d=\'+d);}\nvar myP=0;\nfunction join(p){myP=p;document.getElementById(\'pstat\').innerText="YOU ARE PLAYER "+p; \n  if(p==1)document.getElementById(\'bp1\').style.borderColor="#0f0";\n  if(p==2)document.getElementById(\'bp2\').style.borderColor="#0f0";\n}\n</script></body></html>\n)rawliteral";\n\nvoid drawFace(); void drawHappy(); void drawPanic(); void drawSus(); void drawSweat(); void drawAngry(); void drawLove(); void drawConfused();     \nvoid drawEyeV2(int cx, int cy, int r, float p, int lx, int ly, float closePercent, bool angryBrow);\nvoid drawEyeMetric(int cx, int cy, int r, float pupil, int lx, int ly, float lidTopP, float lidBotP, EyeLidShape shape, bool glasses);\nvoid drawTTT(); int checkTTTWin(); void initSnake(); void updateSnake(); void drawSnake(); void initPong(); void updatePong(); void drawPong();\nvoid initDino(); void updateDino(); void drawDino(); void initInvaders(); void updateInvaders(); void drawInvaders();\nvoid initBreakout(); void updateBreakout(); void drawBreakout();\nvoid initFlappy(); void updateFlappy(); void drawFlappy();\nvoid initMaze(); void updateMaze(); void drawMaze();\nvoid initLander(); void updateLander(); void drawLander();\nvoid drawClock();\nvoid setup() {\n  Serial.begin(115200); \n  pinMode(PIN_BUZZER, OUTPUT); pinMode(PIN_MQ135, INPUT); \n  pinMode(PIN_PIR, INPUT); \n  pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);\n  dht.begin();\n  for(int i=0; i<GAS_SAMPLES; i++) gasReadings[i]=0;\n  Wire.begin(OLED_SDA, OLED_SCL); Wire.setClock(400000); \n  if(!display.begin(SCREEN_ADDRESS, true)) for(;;);\n  display.setRotation(2);\n  display.clearDisplay(); display.setTextSize(1); display.setTextColor(SH110X_WHITE); display.setCursor(30,30); display.println("SENTRY MODE..."); display.display();\n  gasBaseline = analogRead(PIN_MQ135);\n  delay(100);\n  float t_init = dht.readTemperature();\n  if(!isnan(t_init)) tempBaseline = t_init; else tempBaseline = 25.0;\n  WiFi.softAP(ssid, password);\n  server.on("/", [](){ server.send_P(200, "text/html", index_html); });\n  server.on("/stat", [](){ String json="{\\"t\\":"+String(temp)+",\\"g\\":"+String(gasLevel)+",\\"d\\":"+String(dist_cm)+",\\"m\\":\\""+currentMood+"\\",\\"f\\":"+String(isFocusMode)+"}"; server.send(200, "application/json", json); });\n  server.on("/sync", [](){ if(server.hasArg("t")) { unixTime = server.arg("t").toInt(); lastSyncMillis = millis(); timeSynced = true; } server.send(200, "text/plain", "OK"); });\n  server.on("/snakeScore", [](){ server.send(200, "text/plain", String(score)); });\n  server.on("/pongScore", [](){ server.send(200, "text/plain", String(p1Score)+" - "+String(p2Score)); });\n  server.on("/set", [](){ if(server.hasArg("m")) { currentMood=server.arg("m"); if(currentMood=="SLEEP") isSleeping=true; else {isSleeping=false; activeGame=0;} manualOverrideTimer=millis()+5000; } server.send(200, "text/plain", "OK"); });\n  server.on("/focus", [](){ \n    if(server.hasArg("act")) { \n       int a=server.arg("act").toInt(); \n       if(a==1 && server.hasArg("m")) { isFocusMode=true; focusDuration=server.arg("m").toInt()*60000; focusStartTime=millis(); isSleeping=false; lastMotionTime=millis(); activeGame=0; }\n       else { isFocusMode=false; }\n    }\n    server.send(200, "text/plain", "OK"); \n  });\n  server.on("/game", [](){\n    int g=server.arg("g").toInt(); String act=server.arg("act"); activeGame=g;\n    if(act=="exit") { activeGame=0; }\n    if(g==1) {\n      if(act=="start") { ttt_status=0; for(int i=0;i<9;i++) ttt_board[i]=0; }\n      if(act=="move" && ttt_status==0) { int c=server.arg("c").toInt(); if(ttt_board[c]==0) { ttt_board[c]=1; if(checkTTTWin()==1) ttt_status=1; else { int move=-1; for(int i=0;i<50;i++){ int r=random(0,9); if(ttt_board[r]==0){move=r; break;} } if(move!=-1){ ttt_board[move]=2; if(checkTTTWin()==2) ttt_status=2; } } } }\n      String j="{\\"s\\":"+String(ttt_status)+",\\"b\\":["; for(int i=0;i<9;i++){ j+=String(ttt_board[i]); if(i<8)j+=","; } j+="]}"; server.send(200, "application/json", j); return;\n    }\n    if(g==2) { if(act=="start") { snakeLen=3; score=0; snakeDir=1; snakeGameOver=false; snakeX[0]=30; snakeY[0]=30; snakeX[1]=26; snakeY[1]=30; snakeX[2]=22; snakeY[2]=30; foodX=random(1,30)*4; foodY=random(1,15)*4; } if(act=="input") { int d=server.arg("d").toInt(); if(d==9) {snakeLen=3; score=0; snakeDir=1; snakeGameOver=false; snakeX[0]=30; snakeY[0]=30; snakeX[1]=26; snakeY[1]=30; snakeX[2]=22; snakeY[2]=30; foodX=random(1,30)*4; foodY=random(1,15)*4;} else if(d==0&&snakeDir!=2) snakeDir=0; else if(d==1&&snakeDir!=3) snakeDir=1; else if(d==2&&snakeDir!=0) snakeDir=2; else if(d==3&&snakeDir!=1) snakeDir=3; } }\n    if(g==3) { if(act=="start") {ballX=64;ballY=32;ballVX=2.5;ballVY=2.5;p1Score=0;p2Score=0;pongGameOver=false;paddle1Y=24;paddle2Y=24;} if(act=="input") { int p=server.arg("p").toInt(); int d=server.arg("d").toInt(); if(p==1)paddle1Y+=d*5; if(p==2)paddle2Y+=d*5; } }\n    if(g==4) { if(act=="start") initDino(); if(act=="input") { if(dinoGrounded) { dinoV = -6; dinoGrounded=false; } if(dinoOver) initDino(); } }\n    if(g==5) { if(act=="start") initInvaders(); if(act=="input") { int d=server.arg("d").toInt(); if(d==10 && bulletY==-1) { bulletX=shipX+3; bulletY=50; } else { shipX+=d*5; if(shipX<0)shipX=0; if(shipX>120)shipX=120; } if(invOver) initInvaders(); } }\n    if(g==6) { if(act=="start") initBreakout(); if(act=="input") { int d=server.arg("d").toInt(); if(d==-1)paddle1Y-=4; else paddle1Y+=4; } } \n    if(g==7) { if(act=="start") initFlappy(); if(act=="input") { dinoV = -3.5; } } \n    if(g==8) { if(act=="start") initMaze(); if(act=="input") { int d=server.arg("d").toInt(); if(d==0)mazeY-=2; if(d==1)mazeX+=2; if(d==2)mazeY+=2; if(d==3)mazeX-=2; } }\n    if(g==9) { if(act=="start") initLander(); if(act=="input") { int d=server.arg("d").toInt(); if(d==0)landVY-=0.5; if(d==1)landVX+=0.5; if(d==3)landVX-=0.5; landFuel-=2; } }\n    server.send(200, "text/plain", "OK");\n  });\n  server.on("/pongScore", [](){ server.send(200, "text/plain", String(p1Score)+" - "+String(p2Score)); });\n  server.on("/bkScore", [](){ server.send(200, "text/plain", String(score)); });\n  server.on("/fbScore", [](){ server.send(200, "text/plain", String(score)); });\n  server.on("/dinoScore", [](){ server.send(200, "text/plain", String(dinoScore)); });\n  server.on("/invScore", [](){ server.send(200, "text/plain", String(invScore)); });\n  server.on("/ldFuel", [](){ server.send(200, "text/plain", String((int)landFuel)); });\n  server.begin();\n}\nvoid loop() {\n  server.handleClient();\n  if(millis()-lastDHTRead>1000){float t=dht.readTemperature();if(!isnan(t))temp=t*10; \n     if(temp<10) temp+=20; \n  lastDHTRead=millis();}\n  if(millis()-lastDistRead>60) {\n    digitalWrite(PIN_TRIG, LOW); delayMicroseconds(2); digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10); digitalWrite(PIN_TRIG, LOW);\n    long duration = pulseIn(PIN_ECHO, HIGH, 18000); \n    long new_dist = (duration>0) ? (duration*0.034/2) : 999;\n    long delta = new_dist - prev_dist_cm;\n    if(new_dist < 50 && delta < DIST_VELOCITY_TRIGGER && activeGame==0) { \n      if(currentMood != "PANIC") { currentMood="ANGRY"; manualOverrideTimer=millis()+2000; } \n    }\n    prev_dist_cm = dist_cm;\n    dist_cm = new_dist;\n    lastDistRead=millis();\n  }\n  int rawGas = analogRead(PIN_MQ135);\n  averageGas = (rawGas * 0.2) + (averageGas * 0.8);\n  gasLevel = averageGas;\n  if(millis() % 1000 == 0) {\n    if(averageGas < gasBaseline) gasBaseline--; \n    else if(averageGas > gasBaseline + 100) gasBaseline++; \n  }\n  bool pir = digitalRead(PIN_PIR);\n  if(pir == HIGH) lastMotionTime = millis();\n  if(isFocusMode) {\n      if(millis() - focusStartTime > focusDuration) { isFocusMode = false; showBigText=true; overrideText="DONE!"; overrideTextTimer=millis()+5000; }\n      else {\n           display.clearDisplay();\n           unsigned long timeElap = millis() - lastMotionTime;\n           if(timeElap > DISTRACTION_THRESHOLD) {\n                display.setTextSize(2); display.setCursor(10, 20); \n                int qIdx = (millis()/1000) % 8;\n                display.print(txt_MOTIVATION[qIdx]);\n                digitalWrite(PIN_BUZZER, (millis()%500 < 250) ? HIGH : LOW);\n           } else {\n                digitalWrite(PIN_BUZZER, LOW); \n                display.drawCircle(64, 32, 30, SH110X_WHITE); \n                float prog = (float)(millis() - focusStartTime) / (float)focusDuration;\n                int fillH = (int)(60 * prog); \n                int waterLevel = 32 + 30 - fillH; \n                float phase = (millis() / 200.0); \n                for(int x = 64-28; x < 64+28; x++) {\n                    int waveY = waterLevel + sin((x * 0.2) + phase) * 2; \n                    int R = 28;\n                    int dx = x - 64; \n                    if(abs(dx) >= R) continue; \n                    int semiCircleH = sqrt(R*R - dx*dx);\n                    int circleBottomY = 32 + semiCircleH;\n                    int circleTopY = 32 - semiCircleH;\n                    if(waveY < circleTopY) waveY = circleTopY;\n                    if(waveY > circleBottomY) waveY = circleBottomY;\n                    if(waveY < circleBottomY) {\n                       display.drawFastVLine(x, waveY, circleBottomY - waveY, SH110X_WHITE);\n                    }\n                }\n                if((millis()/50) % 4 == 0) {\n                   int bx = random(64-20, 64+20);\n                   int by = random(waterLevel, 32+25);\n                   if(by > waterLevel + 4) display.drawPixel(bx, by, SH110X_INVERSE);\n                }\n                unsigned long remMs = focusDuration - (millis()-focusStartTime);\n                int remM = remMs / 60000;\n                int remS = (remMs % 60000) / 1000;\n                display.setTextSize(1);\n                display.setTextColor(SH110X_WHITE);\n                display.setCursor(90, 54); \n                if(remM<10) display.print("0"); display.print(remM);\n                display.print(":");\n                if(remS<10) display.print("0"); display.print(remS);\n           }\n           display.display();\n           delay(50);\n           return; \n      }\n  }\n  if(!isSleeping && millis() - lastMotionTime > SLEEP_TIMEOUT && activeGame == 0) {\n      isSleeping = true;\n      currentMood = "SLEEP";\n  }\n  if(isSleeping) {\n     display.clearDisplay(); display.display();\n     if(pir == HIGH) {\n        isSleeping = false;\n        overrideText = "Hi Sir";\n        showBigText = true;\n        overrideTextTimer = millis() + 3000;\n        currentMood = "HAPPY";\n     }\n     delay(50);\n     return; \n  }\n  if(activeGame==0 && millis()>manualOverrideTimer) {\n     if(dist_cm < 18) { \n        currentMood = "PANIC"; \n     } \n     else if(dist_cm < 40) { \n        currentMood = "SUS";   \n     } \n     else {\n        currentMood = "HAPPY"; \n     }\n  }\n  static int breathDir = 1; static unsigned long lastBreath = 0;\n  if(millis() - lastBreath > 150) { breathVal += breathDir; if(breathVal > 2) breathDir = -1; if(breathVal < 0) breathDir = 1; lastBreath = millis(); }\n  if(activeGame == 0 && !isSleeping) {\n     if(gasLevel > 2800) { \n        digitalWrite(PIN_BUZZER, (millis() % 200 < 100) ? HIGH : LOW);\n     }\n     else if(dist_cm < DIST_TOUCH) { \n        digitalWrite(PIN_BUZZER, (millis() % 100 < 50) ? HIGH : LOW); \n     }\n     else {\n        digitalWrite(PIN_BUZZER, LOW); \n     }\n  }\n  display.clearDisplay();\n  if(activeGame==0) {\n        unsigned long cycle = millis() % 37000; \n        if (cycle < 30000 || currentMood == "PANIC") {\n            if(millis() < overrideTextTimer) {\n               currentDisplayText = overrideText;\n               if(showBigText) {\n                   display.setTextSize(2);\n                   display.setCursor(10, 20); \n                   display.print(currentDisplayText);\n                   display.setTextSize(1);\n                   display.display(); \n                   delay(50);\n                   return; \n               }\n            } \n            else if(millis() - lastTextUpdate > 3000) {\n               showBigText = false; \n               lastTextUpdate = millis();\n               if(random(0,100) < 30) {\n                  int r = random(0,3);\n                  if(r==0) currentDisplayText = "It\'s " + String(temp,1) + "C in here";\n                  else if(r==1) currentDisplayText = String("Air looks ") + (gasLevel<2000 ? "Clean" : "Kinda sus");\n                  else currentDisplayText = String("Object at ") + (dist_cm>900 ? "far far away" : String(dist_cm)+"cm");\n               } else {\n                  int idx = random(0, 8);\n                  if(currentMood == "HAPPY") currentDisplayText = txt_HAPPY[idx];\n                  else if(currentMood == "SUS") {\n                     static int infoState = 0;\n                     if(infoState == 0) currentDisplayText = "Wifi: " + String(ssid);\n                     else if(infoState == 1) currentDisplayText = "IP: 192.168.4.1";\n                     else currentDisplayText = "Open Browser & Play!";\n                     infoState = (infoState + 1) % 3;\n                  }\n                  else if(currentMood == "PANIC") currentDisplayText = txt_PANIC[idx];\n                  else if(currentMood == "ANGRY") currentDisplayText = txt_ANGRY[idx];\n                  else if(currentMood == "SWEAT") currentDisplayText = txt_SWEAT[idx];\n                  else if(currentMood == "LOVE") currentDisplayText = txt_LOVE[idx];\n                  else if(currentMood == "CONFUSED") currentDisplayText = txt_CONFUSED[idx];\n                  else currentDisplayText = txt_HAPPY[idx];\n               }\n            }\n            display.setCursor(0,0); display.setTextSize(1); display.print(currentDisplayText);\n            drawFace();\n        } \n        else {\n            drawClock();\n        }\n  } else if(activeGame==1) drawTTT(); else if(activeGame==2) {updateSnake();drawSnake();} else if(activeGame==3) {updatePong();drawPong();}\n    else if(activeGame==4) {updateDino();drawDino();} else if(activeGame==5) {updateInvaders();drawInvaders();}\n    else if(activeGame==6) {updateBreakout();drawBreakout();} else if(activeGame==7) {updateFlappy();drawFlappy();}\n    else if(activeGame==8) {drawMaze();} else if(activeGame==9) {updateLander();drawLander();}\n  display.display(); delay(50); \n}\n\nvoid drawFace() { \n  if(currentMood=="HAPPY") drawHappy();\n  else if(currentMood=="PANIC") drawPanic();\n  else if(currentMood=="SUS") drawSus();\n  else if(currentMood=="SWEAT") drawSweat();\n  else if(currentMood=="ANGRY") drawAngry();\n  else if(currentMood=="LOVE") drawLove();\n  else if(currentMood=="CONFUSED") drawConfused();\n  else drawHappy(); \n}\nvoid drawEyeMetric(int cx, int cy, int r, float pupil, int lx, int ly, float lidTopP, float lidBotP, EyeLidShape shape, bool glasses) {\n  display.fillCircle(cx, cy, r, SH110X_WHITE);\n  int irisR = r - 3;\n  int ix = cx + lx; int iy = cy + ly;\n  display.fillCircle(ix, iy, irisR, SH110X_BLACK);\n  display.drawCircle(ix, iy, irisR-2, SH110X_WHITE);\n  if(pupil < 1) pupil = 1;\n  display.fillCircle(ix, iy, (int)pupil, SH110X_BLACK);\n  display.fillCircle(ix + irisR/3, iy - irisR/3, 2, SH110X_WHITE);\n  if(lidTopP > 0) {\n     int h = (int)(r * 2 * lidTopP);\n     int topY = cy - r - 2;\n     if(shape == LID_ANGRY) {\n         int yOffset = (cx < 64) ? 5 : -5; \n         bool isLeft = (cx < 64);\n         int inY = topY + h + 4; int outY = topY + h - 2;\n         if(!isLeft) { int t=inY; inY=outY; outY=t; } \n         if(isLeft) display.fillTriangle(cx-r-2, topY+h-3, cx+r+2, topY+h+5, cx-r, cy-r-5, SH110X_BLACK);\n         else       display.fillTriangle(cx-r-2, topY+h+5, cx+r+2, topY+h-3, cx+r, cy-r-5, SH110X_BLACK);\n     } else if (shape == LID_SAD) {\n         bool isLeft = (cx < 64);\n         if(isLeft) display.fillTriangle(cx-r-2, topY+h+4, cx+r+2, topY+h-3, cx, cy-r-5, SH110X_BLACK); \n         else       display.fillTriangle(cx-r-2, topY+h-3, cx+r+2, topY+h+4, cx, cy-r-5, SH110X_BLACK);\n     } else {\n         display.fillRect(cx - r - 2, topY, r*2 + 4, h, SH110X_BLACK);\n     }\n  }\n  if(lidBotP > 0) {\n     int h = (int)(r * 2 * lidBotP);\n     display.fillRect(cx - r - 2, cy + r - h + 2, r*2 + 4, h, SH110X_BLACK);\n  }\n  if(glasses) {\n     display.drawRect(cx - r - 4, cy - r - 4, r*2 + 8, r*2 + 8, SH110X_WHITE);\n     if(cx < 64) display.drawLine(cx+r+4, cy, cx+r+10, cy, SH110X_WHITE); \n  }\n  if(shape == LID_TIRED) {\n      display.drawLine(cx-r, cy+r+2, cx+r, cy+r+2, SH110X_WHITE);\n  }\n}\nvoid drawEyeV2(int cx, int cy, int r, float p, int lx, int ly, float closePercent, bool angryBrow) {\n  EyeLidShape s = angryBrow ? LID_ANGRY : LID_FLAT;\n  drawEyeMetric(cx, cy, r, p, lx, ly, closePercent, 0, s, false);\n}\nvoid drawHappy() {\n  if(millis() - lastBlink > 3500 + random(0, 2000)) {\n     eyesOpen = false;\n     if(millis() - lastBlink > 3650 + random(0, 2000)) { lastBlink = millis(); eyesOpen = true; }\n  }\n  float blink = eyesOpen ? 0.0 : 1.0;\n  static int lookX = 0; static int lookY = 0;\n  static unsigned long nextGazeMove = 0;\n  if(millis() > nextGazeMove) {\n     if(random(0,10) < 6) { lookX = random(-5,6); lookY = random(-3,4); } \n     else { lookX = 0; lookY = 0; } \n     nextGazeMove = millis() + random(1000, 4000); \n  }\n  static float curX = 0; static float curY = 0;\n  curX += (lookX - curX) * 0.1; \n  curY += (lookY - curY) * 0.1;\n  static bool singing = false; static unsigned long singTimer = 0;\n  if(millis() > singTimer) {\n     singing = !singing;\n     singTimer = millis() + (singing ? random(2000, 5000) : random(3000, 8000));\n  }\n  int mouthH = 0;\n  if(singing) {\n     float t = millis() / 150.0;\n     mouthH = abs(sin(t) * 5) + random(0, 3);\n  }\n  pupilSize += (3.5 - pupilSize) * 0.1; \n  int by = breathVal;\n  drawEyeV2(35+(int)curX, 25+by+(int)curY, 12, pupilSize, (int)curX, (int)curY, blink, false);\n  drawEyeV2(93+(int)curX, 25+by+(int)curY, 12, pupilSize, (int)curX, (int)curY, blink, false);\n  int mx = 64; int my = 45+by;\n  if(mouthH == 0) {\n      display.drawLine(mx-10, my, mx-5, my+3, SH110X_WHITE); \n      display.drawLine(mx-5, my+3, mx+5, my+3, SH110X_WHITE); \n      display.drawLine(mx+5, my+3, mx+10, my, SH110X_WHITE);\n  } else {\n      display.drawRect(mx-6, my, 12, mouthH, SH110X_WHITE);\n      display.fillRect(mx-4, my+1, 8, mouthH-2, SH110X_BLACK); \n  }\n}\nvoid drawPanic() {\n  pupilSize = 2.0; \n  int shiver = random(-1,2);\n  drawEyeV2(35+shiver, 25, 14, 1, 0, 0, 0.0, false);\n  drawEyeV2(93+shiver, 25, 14, 1, 0, 0, 0.0, false);\n  display.drawRect(54+shiver, 45, 20, 10, SH110X_WHITE); display.fillRect(57+shiver, 47, 14, 6, SH110X_BLACK);\n}\nvoid drawSus() {\n  static int lx = 6;\n  drawEyeV2(35, 25, 12, 3, lx, 0, 0.6, true);\n  drawEyeV2(93, 25, 12, 3, lx, 0, 0.6, true);\n  display.drawLine(54, 50, 74, 50, SH110X_WHITE);\n}\nvoid drawAngry() {\n  drawEyeV2(35, 25, 12, 5, 0, 0, 0.2, true);\n  drawEyeV2(93, 25, 12, 5, 0, 0, 0.2, true);\n  display.drawTriangle(54, 55, 64, 48, 74, 55, SH110X_WHITE);\n}\nvoid drawLove() {\n  int cy = 25+breathVal;\n  display.fillCircle(30, cy, 6, SH110X_WHITE); display.fillCircle(40, cy, 6, SH110X_WHITE); display.fillTriangle(24, cy+2, 46, cy+2, 35, cy+14, SH110X_WHITE);\n  display.fillCircle(88, cy, 6, SH110X_WHITE); display.fillCircle(98, cy, 6, SH110X_WHITE); display.fillTriangle(82, cy+2, 104, cy+2, 93, cy+14, SH110X_WHITE);\n  display.fillCircle(64, 48+breathVal, 4, SH110X_WHITE);\n}\nvoid drawConfused() {\n  drawEyeV2(35, 25, 14, 3, 0, -2, 0.0, false); \n  drawEyeV2(93, 25, 10, 3, 0, 2, 0.5, false); \n  int y = 50; display.drawLine(54, y, 59, y-3, SH110X_WHITE); display.drawLine(59, y-3, 64, y+3, SH110X_WHITE); display.drawLine(64, y+3, 69, y-3, SH110X_WHITE); display.drawLine(69, y-3, 74, y, SH110X_WHITE);\n}\nvoid drawSweat() {\n  static int dropY = 15; dropY += 2; if(dropY > 40) dropY = 15;\n  drawEyeV2(35, 27, 12, 3, 0, 2, 0.4, false); drawEyeV2(93, 27, 12, 3, 0, 2, 0.4, false);\n  display.fillCircle(110, dropY, 3, SH110X_WHITE); display.fillTriangle(107, dropY, 113, dropY, 110, dropY-5, SH110X_WHITE);\n  display.drawLine(58, 52, 70, 52, SH110X_WHITE);\n}\nvoid drawTTT() { int sx=32;int w=64;int step=21;display.drawLine(sx+step,0,sx+step,63,SH110X_WHITE);display.drawLine(sx+step*2,0,sx+step*2,63,SH110X_WHITE);display.drawLine(sx,step,sx+w,step,SH110X_WHITE);display.drawLine(sx,step*2,sx+w,step*2,SH110X_WHITE);for(int i=0;i<9;i++){if(ttt_board[i]==0)continue;int r=i/3;int c=i%3;int cx=sx+c*step+10;int cy=r*step+10;if(ttt_board[i]==1){display.drawLine(cx-4,cy-4,cx+4,cy+4,SH110X_WHITE);display.drawLine(cx+4,cy-4,cx-4,cy+4,SH110X_WHITE);}else display.drawCircle(cx,cy,5,SH110X_WHITE);} }\nint checkTTTWin() { int w[8][3]={{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}}; for(int i=0;i<8;i++){int a=w[i][0],b=w[i][1],c=w[i][2];if(ttt_board[a]!=0&&ttt_board[a]==ttt_board[b]&&ttt_board[a]==ttt_board[c])return ttt_board[a];} return 0; }\nvoid updateSnake() { if(snakeGameOver||millis()-lastSnakeMove<150)return; lastSnakeMove=millis(); for(int i=snakeLen-1;i>0;i--){snakeX[i]=snakeX[i-1];snakeY[i]=snakeY[i-1];} if(snakeDir==0)snakeY[0]-=4; if(snakeDir==1)snakeX[0]+=4; if(snakeDir==2)snakeY[0]+=4; if(snakeDir==3)snakeX[0]-=4; if(snakeX[0]<0||snakeX[0]>124||snakeY[0]<0||snakeY[0]>60){snakeGameOver=true;digitalWrite(PIN_BUZZER,HIGH);delay(100);digitalWrite(PIN_BUZZER,LOW);} for(int i=1;i<snakeLen;i++)if(snakeX[0]==snakeX[i]&&snakeY[0]==snakeY[i])snakeGameOver=true; if(abs(snakeX[0]-foodX)<4&&abs(snakeY[0]-foodY)<4){snakeLen++;score+=10;if(snakeLen>=SNAKE_MAX_LEN)snakeLen=SNAKE_MAX_LEN-1;foodX=random(1,30)*4;foodY=random(1,15)*4;digitalWrite(PIN_BUZZER,HIGH);delay(20);digitalWrite(PIN_BUZZER,LOW);} }\nvoid drawSnake() { display.drawRect(0,0,128,64,SH110X_WHITE); if(snakeGameOver){display.setCursor(35,25);display.setTextSize(1);display.print("GAME OVER");display.setCursor(40,35);display.print("SCORE:");display.print(score);return;} for(int i=0;i<snakeLen;i++)display.fillRect(snakeX[i],snakeY[i],3,3,SH110X_WHITE); display.drawCircle(foodX+1,foodY+1,2,SH110X_WHITE); }\nvoid initSnake() { snakeLen=3; score=0; snakeDir=1; snakeGameOver=false; snakeX[0]=30; snakeY[0]=30; snakeX[1]=26; snakeY[1]=30; snakeX[2]=22; snakeY[2]=30; foodX=random(1,30)*4; foodY=random(1,15)*4; }\nvoid initPong() { ballX=64;ballY=32;ballVX=2.5;ballVY=2.5;p1Score=0;p2Score=0;pongGameOver=false;paddle1Y=24;paddle2Y=24; }\nvoid updatePong() { \n  if(pongGameOver)return; ballX+=ballVX;ballY+=ballVY; \n  if(ballY<=0||ballY>=64)ballVY*=-1; \n  if(ballX<=5){if(abs(ballY-(paddle1Y+8))<12){ballVX*=-1;ballX=6;digitalWrite(PIN_BUZZER,HIGH);delay(10);digitalWrite(PIN_BUZZER,LOW);}else{p2Score++;ballX=64;ballY=32;ballVX=2;}} \n  if(ballY > paddle2Y + 6) paddle2Y += 2;\n  else if(ballY < paddle2Y + 6) paddle2Y -= 2;\n  if(ballX>=118){if(abs(ballY-(paddle2Y+8))<12){ballVX*=-1;ballX=117;digitalWrite(PIN_BUZZER,HIGH);delay(10);digitalWrite(PIN_BUZZER,LOW);}else{p1Score++;ballX=64;ballY=32;ballVX=-2;}} \n  if(p1Score>4 || p2Score>4) pongGameOver=true;\n}\nvoid drawPong() { \n  if(pongGameOver){display.setCursor(35,25);display.print("GAME OVER");display.setCursor(20,35);display.print("P1: "+String(p1Score)+" P2: "+String(p2Score));return;} \n  display.drawRect(0,0,128,64,SH110X_WHITE); for(int i=0;i<64;i+=4)display.drawPixel(64,i,SH110X_WHITE); \n  display.fillRect(2,paddle1Y,3,16,SH110X_WHITE); display.fillRect(123,paddle2Y,3,16,SH110X_WHITE); \n  display.fillCircle((int)ballX,(int)ballY,2,SH110X_WHITE); \n}\nvoid initDino() { dinoY=50; dinoV=0; dinoGrounded=true; cactusX=128; dinoScore=0; dinoOver=false; }\nvoid updateDino() {\n  if(dinoOver) return;\n  dinoY += (int)dinoV;\n  dinoV += 0.6; \n  if(dinoY >= 50) { dinoY=50; dinoV=0; dinoGrounded=true; }\n  cactusX -= 4; \n  if(cactusX < -10) { cactusX = 128 + random(0,40); dinoScore++; digitalWrite(PIN_BUZZER,HIGH); delay(10); digitalWrite(PIN_BUZZER,LOW); }\n  if(abs(10-cactusX)<5 && dinoY>40) { dinoOver=true; digitalWrite(PIN_BUZZER,HIGH); delay(500); digitalWrite(PIN_BUZZER,LOW); }\n}\nvoid drawDino() {\n  if(dinoOver) { display.setCursor(40,30); display.print("GAME OVER"); display.setCursor(45,40); display.print(dinoScore); return; }\n  display.drawLine(0,60,128,60,SH110X_WHITE); \n  display.fillRect(10, dinoY, 8, 10, SH110X_WHITE); \n  display.fillRect(cactusX, 52, 6, 8, SH110X_WHITE); \n  display.setCursor(110,0); display.print(dinoScore);\n}\nvoid initInvaders() { \n  shipX=64; bulletX=-1; bulletY=-1; invScore=0; invOver=false; invDir=1;\n  for(int i=0;i<5;i++) { enemyX[i]=10 + i*20; enemyY[i]=5; enemyAlive[i]=true; }\n}\nvoid updateInvaders() {\n  if(invOver) return;\n  if(bulletY != -1) {\n    bulletY -= 5;\n    if(bulletY < 0) bulletY = -1;\n    for(int i=0;i<5;i++) {\n      if(enemyAlive[i] && abs(bulletX-enemyX[i])<6 && abs(bulletY-enemyY[i])<6) {\n        enemyAlive[i]=false; bulletY=-1; invScore++; digitalWrite(PIN_BUZZER,HIGH); delay(10); digitalWrite(PIN_BUZZER,LOW); \n      }\n    }\n  }\n  if(millis() - lastInvMove > 200) {\n    bool drop = false;\n    for(int i=0;i<5;i++) {\n       if(enemyAlive[i]) {\n          enemyX[i] += invDir * 4;\n          if(enemyX[i] > 120 || enemyX[i] < 5) drop=true;\n       }\n    }\n    if(drop) { invDir *= -1; for(int i=0;i<5;i++) enemyY[i]+=4; }\n    lastInvMove=millis();\n    bool allDead = true; for(int i=0;i<5;i++) if(enemyAlive[i]) allDead=false;\n    if(allDead) { for(int i=0;i<5;i++) { enemyX[i]=10 + i*20; enemyY[i]=5; enemyAlive[i]=true; } }\n    for(int i=0;i<5;i++) if(enemyAlive[i] && enemyY[i] > 50) invOver=true;\n  }\n}\nvoid drawInvaders() {\n  if(invOver) { display.setCursor(40,30); display.print("GAME OVER"); return; }\n  display.fillTriangle(shipX, 60, shipX-4, 63, shipX+4, 63, SH110X_WHITE);\n  if(bulletY != -1) display.drawLine(bulletX, bulletY, bulletX, bulletY+3, SH110X_WHITE);\n  for(int i=0;i<5;i++) {\n    if(enemyAlive[i]) {\n      display.fillRect(enemyX[i]-3, enemyY[i]-3, 6, 6, SH110X_WHITE);\n      if((millis()/500)%2==0) { display.drawPixel(enemyX[i]-2,enemyY[i]+4,SH110X_WHITE); display.drawPixel(enemyX[i]+2,enemyY[i]+4,SH110X_WHITE); }\n      else { display.drawPixel(enemyX[i]-1,enemyY[i]+4,SH110X_WHITE); display.drawPixel(enemyX[i]+1,enemyY[i]+4,SH110X_WHITE); }\n    }\n  }\n}\nvoid initBreakout() { \n  paddle1Y=50; \n  bBallX=64; bBallY=40; bVelX=2; bVelY=-2; score=0; \n  for(int r=0;r<5;r++) for(int c=0;c<10;c++) brk[r][c]=true;\n}\nvoid updateBreakout() {\n  if(score==50) return;\n  bBallX += bVelX; bBallY += bVelY;\n  if(bBallX<=0 || bBallX>=128) bVelX*=-1;\n  if(bBallY<=0) bVelY*=-1;\n  if(bBallY>=64) { initBreakout(); score=0; } \n  if(bBallY>=60 && bBallY<=62 && bBallX>=paddle1Y && bBallX<=paddle1Y+20) {\n      bVelY*=-1; float hitPt = bBallX - (paddle1Y+10); bVelX = hitPt * 0.3; \n      digitalWrite(PIN_BUZZER,HIGH); delay(10); digitalWrite(PIN_BUZZER,LOW);\n  }\n  int brC = bBallX / 13; int brR = bBallY / 6;\n  if(brR >=0 && brR < 5 && brC >= 0 && brC < 10) {\n     if(brk[brR][brC]) {\n         brk[brR][brC]=false; score++; bVelY*=-1;\n         digitalWrite(PIN_BUZZER,HIGH); delay(10); digitalWrite(PIN_BUZZER,LOW);\n     }\n  }\n}\nvoid drawBreakout() {\n  if(score==50) { display.setCursor(40,30); display.print("WINNER!"); return; }\n  display.fillRect(paddle1Y, 61, 20, 3, SH110X_WHITE);\n  display.fillCircle((int)bBallX, (int)bBallY, 2, SH110X_WHITE);\n  for(int r=0;r<5;r++) for(int c=0;c<10;c++) {\n     if(brk[r][c]) display.fillRect(c*13, r*6, 12, 5, SH110X_WHITE);\n  }\n  display.setCursor(0,0); display.print(score);\n}\nvoid initFlappy() { dinoY=32; dinoV=0; pipeX=128; pipeGap=20; score=0; dinoOver=false; }\nvoid updateFlappy() {\n  if(dinoOver) { if(millis()-lastInvMove>1000) initFlappy(); return; } \n  dinoV += 0.4; \n  dinoY += (int)dinoV;\n  pipeX -= 2;\n  if(pipeX < -10) { pipeX=128; pipeGap = random(10, 40); score++; digitalWrite(PIN_BUZZER,HIGH); delay(20); digitalWrite(PIN_BUZZER,LOW); }\n  if(dinoY>64 || dinoY<0) dinoOver=true;\n  if(pipeX<14 && pipeX>0) {\n      if(dinoY < pipeGap || dinoY > pipeGap+25) { \n         dinoOver=true; digitalWrite(PIN_BUZZER,HIGH); delay(200); digitalWrite(PIN_BUZZER,LOW); lastInvMove=millis(); \n      }\n  }\n}\nvoid drawFlappy() {\n  if(dinoOver) { display.setCursor(40,30); display.print("GAME OVER"); display.setCursor(55,40); display.print(score); return; }\n  display.fillCircle(10, dinoY, 3, SH110X_WHITE);\n  display.fillRect(pipeX, 0, 10, pipeGap, SH110X_WHITE); \n  display.fillRect(pipeX, pipeGap+25, 10, 64-(pipeGap+25), SH110X_WHITE); \n  display.setCursor(110,0); display.print(score);\n}\nvoid initMaze() { mazeX=2; mazeY=2; }\nvoid drawMaze() {\n   for(int x=0;x<128;x+=16) display.drawLine(x,0,x,64,SH110X_WHITE);\n   for(int y=0;y<64;y+=16) display.drawLine(0,y,128,y,SH110X_WHITE);\n   for(int x=0;x<8;x++) for(int y=0;y<4;y++) {\n      if(((x+y)%3)==0) display.fillRect(x*16+2, y*16+2, 12, 12, SH110X_WHITE);\n   }\n   display.fillCircle(mazeX, mazeY, 2, SH110X_INVERSE);\n   display.setTextSize(1); display.setCursor(120,55); display.print("G");\n   if(abs(mazeX-120)<5 && abs(mazeY-55)<5) { display.setCursor(40,30); display.print("WIN!"); }\n}\nvoid initLander() { landX=64; landY=10; landVX=0; landVY=0; landFuel=100; landCrashed=false; landLanded=false; }\nvoid updateLander() {\n  if(landCrashed || landLanded) return;\n  landVY += 0.05; \n  landX += landVX; landY += landVY;\n  if(landY >= 60) {\n      if(landVY > 1.5 || abs(landVX) > 1.0) { landCrashed=true; digitalWrite(PIN_BUZZER,HIGH); delay(500); digitalWrite(PIN_BUZZER,LOW); }\n      else { landLanded=true; }\n      landY = 60; landVY=0; landVX=0;\n  }\n}\nvoid drawLander() {\n  if(landCrashed) { display.setCursor(40,30); display.print("CRASH!"); return; }\n  if(landLanded) { display.setCursor(40,30); display.print("LANDED!"); return; }\n  display.drawLine(0,63,128,63,SH110X_WHITE);\n  display.drawRect(50, 63, 28, 1, SH110X_WHITE); \n  display.drawRect((int)landX-3, (int)landY-3, 6, 6, SH110X_WHITE);\n  display.drawLine((int)landX-3, (int)landY+3, (int)landX-5, (int)landY+6, SH110X_WHITE); \n  display.drawLine((int)landX+3, (int)landY+3, (int)landX+5, (int)landY+6, SH110X_WHITE);\n  display.setCursor(0,0); display.print("F:"); display.print((int)landFuel);\n  display.setCursor(100,0); display.print("v:"); display.print(landVY);\n}\nvoid drawClock() {\n  unsigned long currentUnix = unixTime + (millis() - lastSyncMillis) / 1000;\n  int h_raw = (currentUnix / 3600) % 24;\n  int m = (currentUnix / 60) % 60;\n  int s = (currentUnix) % 60;\n  bool isPm = (h_raw >= 12);\n  int h = h_raw % 12;\n  if(h == 0) h = 12;\n  for(int x=0; x<128; x+=8) for(int y=0; y<64; y+=8) display.drawPixel(x,y,SH110X_WHITE);\n  display.drawRect(0, 0, 128, 64, SH110X_WHITE);\n  display.fillRect(0, 0, 128, 11, SH110X_WHITE); \n  display.setTextColor(SH110X_BLACK);\n  display.setTextSize(1);\n  display.setCursor(4, 2);\n  display.print(timeSynced ? "SYNC" : "NC");\n  display.setCursor(85, 2);\n  display.print(String(temp,0) + "C");\n  display.setTextColor(SH110X_WHITE);\n  display.setTextSize(4);\n  int tx = 8; int ty = 18;\n  display.setCursor(tx, ty);\n  if(h < 10) display.print("0"); display.print(h);\n  display.print(":");\n  if(m < 10) display.print("0"); display.print(m);\n  display.setTextSize(1);\n  display.setCursor(110, 40);\n  display.print(isPm ? "PM" : "AM");\n  int barW = map(s, 0, 59, 0, 120);\n  display.drawRect(4, 54, 120, 6, SH110X_WHITE);\n  display.fillRect(4, 54, barW, 6, SH110X_WHITE);\n  display.drawLine(0,0,5,0,SH110X_WHITE); display.drawLine(0,0,0,5,SH110X_WHITE);\n}\n\n'
          }
        </code>
      </pre>
    </>
  );
}
