import { useRef, useState } from "react";

// Speech-to-text via the browser's built-in SpeechRecognition.
export function useVoice(onResult) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const SR =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const start = () => {
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e) => onResult(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const stop = () => {
    if (recRef.current) recRef.current.stop();
    setListening(false);
  };

  return { listening, start, stop, supported: !!SR };
}

// Text-to-speech via the browser's speechSynthesis.
export function speak(text) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.02;
  window.speechSynthesis.speak(u);
}
