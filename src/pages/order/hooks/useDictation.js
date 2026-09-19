import { useEffect, useRef, useState, useCallback } from "react";

// Wraps the browser's built-in speech recognition. No external API, no
// key required — this is entirely on-device/browser-mediated.
//
// Usage:
//   const { supported, listening, toggle } = useDictation(onChange);
//   <button onClick={() => toggle(currentValue)}>mic</button>
//
// `onChange` receives the combined (pre-existing + dictated) text each time
// the browser reports a new result.
export default function useDictation(onChange) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const baseValueRef = useRef("");
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language && navigator.language.indexOf("-") > -1 ? navigator.language : "en-IN";

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        alert("Citadel Chronicles needs microphone access for dictation. Please allow microphone access in your browser and try again.");
      }
    };
    recognition.onresult = (e) => {
      let finalText = "";
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      const combined = (baseValueRef.current ? baseValueRef.current + " " : "") + finalText + interim;
      onChangeRef.current(combined);
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch (e) {
        /* no-op */
      }
    };
  }, []);

  const toggle = useCallback(
    (currentValue) => {
      const recognition = recognitionRef.current;
      if (!recognition) return;
      if (listening) {
        recognition.stop();
        return;
      }
      baseValueRef.current = (currentValue || "").replace(/\s+$/, "");
      try {
        recognition.start();
      } catch (e) {
        /* already started */
      }
    },
    [listening]
  );

  return { supported, listening, toggle };
}
