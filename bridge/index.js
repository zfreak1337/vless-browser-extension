const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

let xrayProcess = null;

function generateXrayConfig(vlessConfig) {
  return {
    log: { loglevel: "debug" },
    inbounds: [
      {
        port: 10808,
        protocol: "socks",
        settings: { auth: "noauth", udp: true },
        sniffing: { enabled: true, destOverride: ["http", "tls"] }
      }
    ],
    outbounds: [
      {
        protocol: "vless",
        settings: {
          vnext: [
            {
              address: vlessConfig.address,
              port: vlessConfig.port,
              users: [{ 
                id: vlessConfig.uuid, 
                encryption: "none",
                flow: vlessConfig.flow || undefined
              }]
            }
          ]
        },
        streamSettings: {
          network: vlessConfig.type || "tcp",
          security: vlessConfig.security || "none",
          tlsSettings: vlessConfig.security === "tls" ? {
            serverName: vlessConfig.sni || vlessConfig.address,
            fingerprint: vlessConfig.fp || "chrome"
          } : undefined,
          realitySettings: vlessConfig.security === "reality" ? {
            serverName: vlessConfig.sni || vlessConfig.address,
            fingerprint: vlessConfig.fp || "chrome",
            publicKey: vlessConfig.pbk,
            shortId: vlessConfig.sid,
            spiderX: ""
          } : undefined,
          wsSettings: vlessConfig.type === "ws" ? {
            path: vlessConfig.path || "/",
            headers: { Host: vlessConfig.requestHost || vlessConfig.address }
          } : undefined
        }
      },
      { protocol: "freedom", tag: "direct" }
    ]
  };
}

app.post('/start', (req, res) => {
  if (xrayProcess) {
    xrayProcess.kill();
  }

  const vlessConfig = req.body;
  const xrayConfig = generateXrayConfig(vlessConfig);
  const configPath = path.join(__dirname, 'config.json');

  fs.writeFileSync(configPath, JSON.stringify(xrayConfig, null, 2));

  // Path to xray.exe - should be in the same folder
  const xrayPath = path.join(__dirname, 'xray.exe');
  
  if (!fs.existsSync(xrayPath)) {
    return res.status(500).json({ error: 'xray.exe not found in bridge directory' });
  }

  xrayProcess = spawn(xrayPath, ['-c', 'config.json'], { cwd: __dirname });

  xrayProcess.stdout.on('data', (data) => console.log(`Xray: ${data}`));
  xrayProcess.stderr.on('data', (data) => console.error(`Xray Error: ${data}`));

  xrayProcess.on('close', (code) => {
    console.log(`Xray process exited with code ${code}`);
    xrayProcess = null;
  });

  res.json({ success: true, message: 'Xray started' });
});

app.post('/stop', (req, res) => {
  if (xrayProcess) {
    xrayProcess.kill();
    xrayProcess = null;
    return res.json({ success: true, message: 'Xray stopped' });
  }
  res.json({ success: true, message: 'Xray was not running' });
});

app.listen(port, () => {
  console.log(`Bridge server listening at http://localhost:${port}`);
});
