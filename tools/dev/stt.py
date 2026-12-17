import sys, time
from faster_whisper import WhisperModel
src, task, out = sys.argv[1], sys.argv[2], sys.argv[3]
m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=2)
t0 = time.time()
kw = dict(task=task, vad_filter=True, beam_size=3)
if task == 'transcribe': kw['multilingual'] = True
import wave, numpy as np
with wave.open(src) as w: audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, **kw)
with open(out, 'w', encoding='utf8') as f:
    for s in segs:
        mm, ss = divmod(int(s.start), 60)
        line = f'{mm:02d}:{ss:02d} [{getattr(s, "language", None) or info.language}] {s.text.strip()}'
        f.write(line + '\n'); f.flush()
print('done', round(time.time() - t0))
