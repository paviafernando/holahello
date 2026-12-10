"""Graba todas las palabras, ejemplos, frases, letras y consignas de Hola Hello con ElevenLabs,
con dos voces por idioma (mujer = f, hombre = m), entusiastas y claras.

tools/voz/lines.json  ->  voz/<lang>/<f|m>/<clave>.mp3  +  voz/<lang>/map.json  +  voz/index.json
Secret obligatorio: ELEVENLABS_API_KEY.
Variables opcionales del repo: VOICE_EN_F, VOICE_EN_M, VOICE_ES_F, VOICE_ES_M (voice_id), MODEL (eleven_v3).
Solo graba lo nuevo o cambiado (guarda un hash por clave), así no se gastan caracteres de más."""
import os, json, re, sys, hashlib, subprocess, time, urllib.request, urllib.error

os.makedirs('voz', exist_ok=True)
LOG = open('voz/_log.txt', 'w')
_print = print
def print(*a):
    _print(*a); LOG.write(' '.join(str(x) for x in a) + '\n'); LOG.flush()

KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
if not KEY:
    print('FALTA el secret ELEVENLABS_API_KEY en este repo (Settings > Secrets and variables > Actions)'); sys.exit(0)
MODEL = os.environ.get('MODEL', '').strip() or 'eleven_v3'
LIMIT = int(os.environ.get('LIMIT', '0') or 0)  # para probar con pocas líneas

def api(path, data=None, accept_json=True):
    h = {'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' if accept_json else 'audio/mpeg'}
    req = urllib.request.Request('https://api.elevenlabs.io' + path, data=json.dumps(data).encode() if data is not None else None, headers=h)
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read()) if accept_json else r.read()

VOICES = api('/v1/voices')['voices']
def score(v, lang, gender):
    lab = (json.dumps(v.get('labels', {})) + ' ' + (v.get('name') or '') + ' ' + (v.get('description') or '')).lower()
    g = (v.get('labels') or {}).get('gender', '').lower()
    s = 10 if g == gender else (-20 if g else 0)
    for w in ['cheerful', 'warm', 'friendly', 'energetic', 'upbeat', 'playful', 'bright', 'enthusiast', 'happy', 'young', 'educat', 'teacher', 'children', 'kid', 'expressive', 'lively']:
        if w in lab: s += 2
    for w in ['calm', 'deep', 'raspy', 'whisper', 'sleep', 'meditat', 'old', 'news', 'serious', 'gravel']:
        if w in lab: s -= 2
    if lang == 'es' and any(w in lab for w in ['spanish', 'latin', 'argentin', 'mexic', 'españ', 'colomb']): s += 6
    if lang == 'en' and 'american' in lab: s += 2
    return s
def pick_voice(lang, gender, avoid):
    env = os.environ.get('VOICE_%s_%s' % (lang.upper(), gender[0].upper()), '').strip()
    if env: return env, env
    cands = sorted([v for v in VOICES if v['voice_id'] not in avoid], key=lambda v: score(v, lang, gender), reverse=True)
    return cands[0]['voice_id'], cands[0]['name']

def settings(kind, model):
    if model != 'eleven_v3':
        return {'stability': 0.35, 'similarity_boost': 0.8, 'style': 0.6 if kind in ('cheer', 'phrase', 'ui', 'explain') else 0.35, 'use_speaker_boost': True}
    # v3 solo acepta 0 (creativa), 0.5 (natural) o 1 (estable)
    return {'stability': {'letter': 1.0, 'word': 0.5}.get(kind, 0.0), 'similarity_boost': 0.8, 'use_speaker_boost': True}

def styled(text, kind, lang):
    # etiquetas de emoción de v3: con ganas, como una maestra divertida
    if kind == 'cheer': return '[excited] ' + text
    if kind in ('phrase', 'ui'): return '[cheerfully] ' + text
    if kind == 'explain': return '[warmly] ' + text
    if kind == 'word': return text if re.search(r'[.!?]$', text) else text + '!'
    return text

def tts(voice, text, kind, lang, model):
    body = {'text': styled(text, kind, lang) if model == 'eleven_v3' else text, 'model_id': model, 'voice_settings': settings(kind, model)}
    if model in ('eleven_v3', 'eleven_flash_v2_5', 'eleven_turbo_v2_5'): body['language_code'] = lang
    return api('/v1/text-to-speech/%s?output_format=mp3_44100_128' % voice, body, accept_json=False)

lines = json.load(open('tools/voz/lines.json', encoding='utf-8'))
if LIMIT: lines = lines[:LIMIT]
total = 0
def write_index():
    """index.json y map.json según los archivos que existen de verdad (aunque se corte a mitad)."""
    idx = {}
    for lang in ['en', 'es']:
        mp = {}
        for ln in lines_all:
            if ln['lang'] == lang: mp[ln['text'].strip().lower()] = ln['k']
        os.makedirs('voz/' + lang, exist_ok=True)
        json.dump(mp, open('voz/%s/map.json' % lang, 'w', encoding='utf-8'), ensure_ascii=False)
        for g in ['f', 'm']:
            d = 'voz/%s/%s' % (lang, g)
            idx.setdefault(lang, {})[g] = sorted(f[:-4] for f in os.listdir(d) if f.endswith('.mp3')) if os.path.isdir(d) else []
    json.dump(idx, open('voz/index.json', 'w'))
lines_all = json.load(open('tools/voz/lines.json', encoding='utf-8'))
chosen = {}
try:
    # primero la voz de mujer en los dos idiomas (así, si alcanzan pocos créditos, está todo con una voz), después la de hombre
    for gender, lang in [('female', 'en'), ('female', 'es'), ('male', 'en'), ('male', 'es')]:
        g = gender[0]
        out = 'voz/%s/%s' % (lang, g); os.makedirs(out, exist_ok=True)
        hp = out + '/hashes.json'; hashes = json.load(open(hp)) if os.path.exists(hp) else {}
        if g not in chosen:
            avoid = set(chosen.values())
            chosen[g] = pick_voice(lang, gender, avoid)[0]
        voice = chosen[g]
        print(lang, gender, 'voz:', voice)
        for ln in [x for x in lines if x['lang'] == lang]:
            k, text, kind = ln['k'], ln['text'], ln['kind']
            if kind == 'explain' and g == 'm': continue  # las explicaciones largas, solo con una voz
            h = hashlib.md5((voice + MODEL + kind + text).encode()).hexdigest()
            dst = '%s/%s.mp3' % (out, k)
            if hashes.get(k) == h and os.path.exists(dst): continue
            audio = None
            for model in [MODEL, 'eleven_multilingual_v2']:
                for intento in range(3):
                    try: audio = tts(voice, text, kind, lang, model); break
                    except urllib.error.HTTPError as e:
                        msg = e.read()[:300]; print(lang, g, k, 'error', e.code, msg)
                        if e.code == 429: time.sleep(5 + intento * 5); continue
                        if e.code in (401, 402) or b'quota' in msg:
                            print('Sin créditos o clave inválida: corto acá. La próxima corrida sigue desde aquí.')
                            json.dump(hashes, open(hp, 'w')); raise SystemExit(0)
                        break
                    except Exception as e:
                        print(lang, g, k, 'falló', e); time.sleep(3)
                if audio: break
            if not audio: continue
            raw = '/tmp/hh_raw.mp3'; open(raw, 'wb').write(audio)
            af = 'silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,loudnorm=I=-15:TP=-1.5'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', af, '-ar', '44100', '-ac', '1', '-b:a', '64k', dst])
            if os.path.exists(dst):
                hashes[k] = h; total += len(text)
                print(lang, g, 'OK', k, text)
                if len(hashes) % 25 == 0: json.dump(hashes, open(hp, 'w'))
        json.dump(hashes, open(hp, 'w'))
finally:
    write_index()
    print('listo, caracteres usados en esta corrida:', total)
