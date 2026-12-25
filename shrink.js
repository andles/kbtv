// Makes a video fit the storage limit, in the browser, before it is uploaded.
// It also turns HEVC (what iPhones record) into H.264, because many computers can't play HEVC.
window.shrinkVideo = async function (file, maxMB, onProgress) {
  const M = await import('./vendor/mediabunny.js');
  const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
  try {
    const big = file.size > maxMB * 1e6, heavy = () => file.size * 8 / seconds > 10e6; // heavy: would stutter on ordinary home internet
    let track, seconds;
    try { track = await input.getPrimaryVideoTrack(); seconds = await input.computeDuration() } catch (e) { if (big) throw new Error(`it's ${Math.round(file.size / 1e6)} MB, and the limit is ${maxMB} MB. Save a smaller MP4 copy and add that`); return file }
    if (!big && track?.codec !== 'hevc' && !heavy()) return file;
    const mbps = Math.min(4, maxMB * .9 * 8 / seconds - .13);
    if (mbps < .45) throw new Error(`it runs ${Math.round(seconds / 60)} minutes, which is too long to fit in ${maxMB} MB. Split it into shorter clips`);
    const tall = Math.min(track.displayHeight, mbps < 1.2 ? 480 : 720), height = Math.round(tall / 2) * 2;
    const sound = await M.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000 });
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() });
    const job = await M.Conversion.init({
      input, output, tags: {},
      video: { codec: 'avc', height, bitrate: Math.round(mbps * 1e6), forceTranscode: true, allowRotationMetadata: false },
      audio: sound ? { codec: sound, bitrate: 128000, numberOfChannels: 2, sampleRate: 48000 } : { discard: true }
    });
    if (!job.isValid || !job.utilizedTracks.some(t => t === track || t.id === track.id)) { if (!big) return file; throw new Error(`it's ${Math.round(file.size / 1e6)} MB, the limit is ${maxMB} MB, and this browser can't shrink it. Try Chrome on a computer`) }
    job.onProgress = onProgress; await job.execute();
    const out = new File([output.target.buffer], file.name.replace(/\.[^.]+$/, '') + '.mp4', { type: 'video/mp4' });
    if (out.size > maxMB * 1e6) throw new Error(`it was still ${Math.round(out.size / 1e6)} MB after shrinking. Split it into shorter clips`);
    return out;
  } finally { input.dispose?.() }
};
