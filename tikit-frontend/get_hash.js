const { spawn } = require('child_process');
const crypto = require('crypto');
const path = require('path');

const keystorePath = path.join('android', 'app', 'debug.keystore');
const alias = 'androiddebugkey';
const storepass = 'android';
const keypass = 'android';

console.log(`Checking keystore at: ${keystorePath}`);

const keytool = spawn('keytool', [
  '-exportcert',
  '-alias', alias,
  '-keystore', keystorePath,
  '-storepass', storepass,
  '-keypass', keypass
]);

let chunks = [];

keytool.stdout.on('data', (chunk) => {
  chunks.push(chunk);
});

keytool.stderr.on('data', (data) => {
  // Ignore stderr warnings from keytool
});

keytool.on('close', (code) => {
  if (code !== 0) {
    console.error(`keytool exited with code ${code}`);
    return;
  }

  const buffer = Buffer.concat(chunks);
  const hash = crypto.createHash('sha1').update(buffer).digest('base64');
  console.log('--------------------------------------------------');
  console.log('Android Debug Key Hash:');
  console.log(hash);
  console.log('--------------------------------------------------');
});
