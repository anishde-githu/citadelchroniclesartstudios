import React, { useRef, useState } from "react";
import { Star, X, ImageIcon } from "lucide-react";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// list: [{ id, dataUrl, name, note, tags, primary }]
// tagOptions: pass to render a "what to preserve" tag picker per image
//             (used for reference photos). Omit for a free-text note
//             instead (used for inspiration samples).
export default function Uploader({ list, onChange, tagOptions, notePlaceholder, allowPrimary = false, dzTitle, dzHint }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(files) {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        onChange([
          ...list,
          { id: uid(), dataUrl: e.target.result, name: file.name, note: "", tags: [], primary: list.length === 0 }
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  function updateItem(id, patch) {
    onChange(list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }
  function removeItem(id) {
    const next = list.filter((item) => item.id !== id);
    if (allowPrimary && next.length && !next.some((x) => x.primary)) next[0].primary = true;
    onChange(next);
  }
  function setPrimary(id) {
    onChange(list.map((item) => ({ ...item, primary: item.id === id })));
  }
  function toggleTag(id, tag) {
    const item = list.find((i) => i.id === id);
    const tags = item.tags.includes(tag) ? item.tags.filter((t) => t !== tag) : [...item.tags, tag];
    updateItem(id, { tags });
  }

  return (
    <>
      <div
        className={`cco-dropzone ${dragging ? "cco-drag" : ""}`}
        onClick={() => inputRef.current && inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="cco-icon">
          <ImageIcon size={22} style={{ opacity: 0.6 }} />
        </div>
        <div className="cco-t">{dzTitle}</div>
        <div className="cco-d">{dzHint}</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <div className="cco-thumbs">
        {list.map((img, idx) => (
          <div className="cco-thumb" key={img.id}>
            {allowPrimary && img.primary && <div className="cco-primary-badge">Primary</div>}
            <img src={img.dataUrl} alt={img.name} />
            <div className="cco-bar">
              <span>{idx + 1}</span>
              <div className="cco-actions">
                {allowPrimary && !img.primary && (
                  <button className="cco-icon-btn" title="Set as primary" onClick={() => setPrimary(img.id)}>
                    <Star size={13} />
                  </button>
                )}
                <button className="cco-icon-btn" title="Remove" onClick={() => removeItem(img.id)}>
                  <X size={13} />
                </button>
              </div>
            </div>

            {tagOptions ? (
              <div className="cco-note-input">
                <div className="cco-hint" style={{ marginBottom: 6 }}>
                  What should we preserve from this image?
                </div>
                <div className="cco-chip-group" style={{ gap: 6 }}>
                  {tagOptions.map((tag) => (
                    <div
                      key={tag}
                      className={`cco-chip ${img.tags.includes(tag) ? "selected" : ""}`}
                      style={{ padding: "5px 10px", fontSize: "11px" }}
                      onClick={() => toggleTag(img.id, tag)}
                    >
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="cco-note-input">
                <input
                  type="text"
                  placeholder={notePlaceholder || ""}
                  value={img.note}
                  onChange={(e) => updateItem(img.id, { note: e.target.value })}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
