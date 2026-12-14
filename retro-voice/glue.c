// Tiny glue for Points or Perish retro voices: text in, 22 kHz 16-bit samples out.
#include <stdlib.h>
#include <string.h>
#include <espeak-ng/speak_lib.h>
#include <emscripten.h>
static short *buf = 0; static int len = 0, cap = 0, rate = 0;
static int cb(short *wav, int n, espeak_EVENT *ev) {
  if (wav && n > 0) {
    if (len + n > cap) { cap = (len + n) * 2; buf = realloc(buf, cap * sizeof(short)); }
    memcpy(buf + len, wav, n * sizeof(short)); len += n;
  }
  return 0;
}
EMSCRIPTEN_KEEPALIVE int rv_init(void) {
  rate = espeak_Initialize(AUDIO_OUTPUT_SYNCHRONOUS, 200, "/", 0);
  espeak_SetSynthCallback(cb);
  return rate;
}
// voice e.g. "en-us+poptoy"; wpm 80..450; pitch 0..99; range 0..99
EMSCRIPTEN_KEEPALIVE int rv_synth(const char *voice, const char *text, int wpm, int pitch, int range) {
  len = 0;
  if (espeak_SetVoiceByName(voice) != EE_OK) return -1;
  espeak_SetParameter(espeakRATE, wpm, 0);
  espeak_SetParameter(espeakPITCH, pitch, 0);
  espeak_SetParameter(espeakRANGE, range, 0);
  espeak_Synth(text, strlen(text) + 1, 0, POS_CHARACTER, 0, espeakCHARS_UTF8, 0, 0);
  espeak_Synchronize();
  return len;
}
EMSCRIPTEN_KEEPALIVE short *rv_buf(void) { return buf; }
