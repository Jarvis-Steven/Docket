// Reads text aloud in the chosen language, using the voice built into the phone.
import { getLang } from "./i18n.js";

const codes = { ta: "ta-IN", hi: "hi-IN", en: "en-IN" };

// Says the text. Stops anything that was already being said.
export function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.lang = codes[getLang()];
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(getLang()));
  if (voice) words.voice = voice;
  words.rate = 0.9;
  speechSynthesis.speak(words);
}
