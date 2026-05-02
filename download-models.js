import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
const files = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1'
];

const dir = path.join(__dirname, 'public', 'models');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

async function download() {
  for (const file of files) {
    const url = baseUrl + file;
    const dest = path.join(dir, file);
    if (!fs.existsSync(dest)) {
        await new Promise((resolve, reject) => {
          console.log(`Downloading ${file}...`);
          const req = https.get(url, (res) => {
            if (res.statusCode !== 200) {
                 reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
                 return;
            }
            const fileStream = fs.createWriteStream(dest);
            res.pipe(fileStream);
            fileStream.on('finish', () => {
              fileStream.close();
              resolve();
            });
          });
          req.on('error', (err) => {
            console.error(`Error downloading ${file}: ${err.message}`);
            reject(err);
          });
        });
    } else {
        console.log(`${file} already exists.`);
    }
  }
  console.log('All models downloaded successfully!');
}

download().catch(console.error);
