const { spawn } = require('child_process');
const path = require('path');

const runPythonAnalysis = (url) => {
  return new Promise((resolve, reject) => {
    const pythonBin  = process.env.PYTHON_PATH || 'python3';
    const scriptPath = path.join(__dirname, '../../../../python/main.py');

    const proc = spawn(pythonBin, [scriptPath, url], {
      env: { ...process.env },
      timeout: 120000,
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (d) => { stdout += d.toString(); });
    proc.stderr.on('data', (d) => { stderr += d.toString(); });

    proc.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python exit ${code}: ${stderr.slice(0, 500)}`));
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error(`Réponse Python non JSON: ${stdout.slice(0, 200)}`));
      }
    });

    proc.on('error', (err) => reject(new Error(`Lancement Python: ${err.message}`)));
  });
};

module.exports = { runPythonAnalysis };
