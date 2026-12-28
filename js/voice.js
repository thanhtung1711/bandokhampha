/* VOICE: plays the recording of a line; a line without one is read by the browser. */
/** Recording of a Vietnamese line. The hash keeps "dừa" and "dứa" apart once the accents are gone. */
function voicePath(text) {
  let name = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (name.length > 60) name = name.slice(0, 60).replace(/-[^-]*$/, '');
  let hash = 0;
  for (const c of text.normalize('NFC')) hash = (hash * 31 + c.codePointAt(0)) >>> 0;
  return `assets/audio/vi/${name}-${(hash % 65536).toString(16).padStart(4, '0')}.mp3`;
}

let clip, turn = 0;      // one <audio>: iPad only lets an element play that a tap has started
function hush() {
  turn++;
  clip?.pause();
  window.speechSynthesis?.cancel();
}
function playRecording(line) {
  clip ??= new Audio();
  return new Promise((done, fail) => {
    clip.onended = done;
    clip.onerror = fail;
    clip.src = voicePath(line);
    clip.play().catch(fail);
  });
}
function readAloud(line) {
  return new Promise(done => {
    if (!window.speechSynthesis) return done();
    const voices = speechSynthesis.getVoices(), vi = voices.find(v => v.lang.startsWith('vi'));
    if (voices.length && !vi) return done();      // another language would read Vietnamese wrongly
    const u = new SpeechSynthesisUtterance(line);
    u.lang = 'vi-VN';
    u.rate = .9;
    if (vi) u.voice = vi;
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}
/** Say the lines one after another; a newer call or hush() stops the rest. */
async function speak(...lines) {
  hush();
  const mine = turn;
  for (const line of lines) {
    try { await playRecording(line); } catch { if (mine === turn) await readAloud(line); }
    if (mine !== turn) return;
  }
}
