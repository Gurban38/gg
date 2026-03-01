import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '500mb' }));

  app.post('/api/render', async (req, res) => {
    const { scenes } = req.body;
    const jobId = uuidv4();
    const workDir = path.join(process.cwd(), 'tmp', jobId);
    
    try {
      fs.mkdirSync(workDir, { recursive: true });
      const videoFiles: string[] = [];

      for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        
        const imageExt = scene.imageMimeType === 'image/png' ? 'png' : 'jpg';
        const imagePath = path.join(workDir, `image_${i}.${imageExt}`);
        
        let audioExt = 'wav';
        let isPcm = false;
        let pcmRate = '24000';
        
        if (scene.audioMimeType && scene.audioMimeType.includes('pcm')) {
          audioExt = 'pcm';
          isPcm = true;
          const match = scene.audioMimeType.match(/rate=(\d+)/);
          if (match) pcmRate = match[1];
        }
        
        const audioPath = path.join(workDir, `audio_${i}.${audioExt}`);
        const videoPath = path.join(workDir, `video_${i}.mp4`);

        fs.writeFileSync(imagePath, Buffer.from(scene.image, 'base64'));
        fs.writeFileSync(audioPath, Buffer.from(scene.audio, 'base64'));

        await new Promise((resolve, reject) => {
          let command = ffmpeg()
            .input(imagePath)
            .inputOptions(['-loop', '1', '-framerate', '30']);
            
          command = command.input(audioPath);
          
          if (isPcm) {
            command = command.inputOptions(['-f', 's16le', '-ar', pcmRate, '-ac', '1']);
          }

          command
            .outputOptions([
              '-c:v', 'libx264',
              '-tune', 'stillimage',
              '-c:a', 'aac',
              '-b:a', '192k',
              '-pix_fmt', 'yuv420p',
              '-shortest'
            ])
            .save(videoPath)
            .on('end', resolve)
            .on('error', (err, stdout, stderr) => {
               console.error('ffmpeg stderr:', stderr);
               reject(new Error(`ffmpeg error: ${err.message}\n${stderr}`));
            });
        });

        videoFiles.push(videoPath);
      }

      const finalVideoPath = path.join(workDir, 'final.mp4');
      const listPath = path.join(workDir, 'list.txt');
      const listContent = videoFiles.map(f => `file '${f}'`).join('\n');
      fs.writeFileSync(listPath, listContent);

      await new Promise((resolve, reject) => {
        ffmpeg()
          .input(listPath)
          .inputOptions(['-f', 'concat', '-safe', '0'])
          .outputOptions(['-c', 'copy'])
          .save(finalVideoPath)
          .on('end', resolve)
          .on('error', reject);
      });

      const finalBuffer = fs.readFileSync(finalVideoPath);
      res.set('Content-Type', 'video/mp4');
      res.send(finalBuffer);

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to render video' });
    } finally {
      try {
        fs.rmSync(workDir, { recursive: true, force: true });
      } catch (e) {
        console.error('Cleanup error', e);
      }
    }
  });

  app.post('/api/edit-video', async (req, res) => {
    const { videos, trim, music, filter } = req.body;
    const jobId = uuidv4();
    const workDir = path.join(process.cwd(), 'tmp', jobId);

    try {
      fs.mkdirSync(workDir, { recursive: true });

      if (!videos || videos.length === 0) {
        return res.status(400).json({ error: 'No videos provided' });
      }

      // 1. Save input videos
      const inputPaths = [];
      for (let i = 0; i < videos.length; i++) {
        const p = path.join(workDir, `input_${i}.mp4`);
        const base64Data = videos[i].replace(/^data:video\/\w+;base64,/, "");
        fs.writeFileSync(p, Buffer.from(base64Data, 'base64'));
        inputPaths.push(p);
      }

      let currentVideo = inputPaths[0];

      // 2. Merge if multiple
      if (inputPaths.length > 1) {
        const listPath = path.join(workDir, 'list.txt');
        const listContent = inputPaths.map(f => `file '${f}'`).join('\n');
        fs.writeFileSync(listPath, listContent);
        const mergedPath = path.join(workDir, 'merged.mp4');

        await new Promise((resolve, reject) => {
          ffmpeg()
            .input(listPath)
            .inputOptions(['-f', 'concat', '-safe', '0'])
            .outputOptions(['-c', 'copy'])
            .save(mergedPath)
            .on('end', resolve)
            .on('error', reject);
        });
        currentVideo = mergedPath;
      }

      // 3. Apply Trim, Filter, Music
      const finalPath = path.join(workDir, 'final.mp4');

      await new Promise((resolve, reject) => {
        let command = ffmpeg(currentVideo);

        if (trim && trim.start !== undefined && trim.end !== undefined && trim.end > trim.start) {
          command = command.setStartTime(trim.start).setDuration(trim.end - trim.start);
        }

        if (filter && filter !== 'none') {
          let vf = '';
          if (filter === 'grayscale') vf = 'hue=s=0';
          if (filter === 'sepia') vf = 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131';
          if (filter === 'blur') vf = 'boxblur=5:1';
          if (filter === 'invert') vf = 'negate';
          if (vf) command = command.videoFilters(vf);
        }

        let outputOptions = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p'];

        if (music) {
          const musicPath = path.join(workDir, 'music.mp3');
          const musicBase64 = music.replace(/^data:audio\/\w+;base64,/, "");
          fs.writeFileSync(musicPath, Buffer.from(musicBase64, 'base64'));
          command = command.input(musicPath);
          outputOptions.push('-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-shortest');
        } else {
          outputOptions.push('-c:a', 'aac');
        }

        command
          .outputOptions(outputOptions)
          .save(finalPath)
          .on('end', resolve)
          .on('error', (err, stdout, stderr) => {
             console.error('ffmpeg stderr:', stderr);
             reject(new Error(`ffmpeg error: ${err.message}`));
          });
      });

      const finalBuffer = fs.readFileSync(finalPath);
      res.set('Content-Type', 'video/mp4');
      res.send(finalBuffer);

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to edit video' });
    } finally {
      try {
        fs.rmSync(workDir, { recursive: true, force: true });
      } catch (e) {
        console.error('Cleanup error', e);
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
