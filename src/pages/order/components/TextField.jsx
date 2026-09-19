import React from "react";
import { Mic } from "lucide-react";
import useDictation from "../hooks/useDictation.js";

// dictation: true forces a mic button, false hides it. Default: shown for
// textareas, hidden for single-line inputs (names, emails, etc.).
export default function TextField({
  label,
  value,
  onChange,
  textarea = false,
  type = "text",
  placeholder,
  hint,
  dictation,
  className
}) {
  const wantsDictation = dictation === true || (textarea && dictation !== false);
  const { supported, listening, toggle } = useDictation(onChange);
  const showMic = wantsDictation && supported;
  const fieldClass = [className, showMic ? "cco-has-mic" : ""].filter(Boolean).join(" ");

  return (
    <div className="cco-field">
      {label && <label className="cco-field-label">{label}</label>}
      <div className="cco-field-input-wrap">
        {textarea ? (
          <textarea className={fieldClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input className={fieldClass} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        )}
        {showMic && (
          <button
            type="button"
            className={`cco-mic-btn ${textarea ? "for-textarea" : ""} ${listening ? "listening" : ""}`}
            aria-label="Dictate"
            onClick={() => toggle(value)}
          >
            <Mic size={14} />
          </button>
        )}
      </div>
      {showMic && textarea && (
        <div className={`cco-mic-hint ${listening ? "live" : ""}`}>
          {listening ? "Listening… tap again to stop." : "Tap the microphone to dictate instead of typing."}
        </div>
      )}
      {hint && <div className="cco-hint">{hint}</div>}
    </div>
  );
}
