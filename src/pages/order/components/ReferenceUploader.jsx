import React, { useRef, useState } from "react";
import { FileText, ImageIcon, Upload, X } from "lucide-react";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB per file

function uid() {
  return `ref-${Math.random().toString(36).slice(2, 10)}`;
}

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ReferenceUploader({ list = [], onChange, allowDocuments = false }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const acceptAttr = allowDocuments
    ? "image/*,.pdf,.doc,.docx,.txt,.svg,.zip"
    : "image/*";

  function handleFiles(fileList) {
    setUploadError("");
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const errors = [];
    const accepted = [];

    incoming.forEach((file) => {
      const isImage = file.type.startsWith("image/");
      const isAllowedDoc =
        allowDocuments &&
        (/\.(pdf|doc|docx|txt|svg|zip)$/i.test(file.name) ||
          file.type === "application/pdf" ||
          file.type.startsWith("text/"));

      if (!isImage && !isAllowedDoc) {
        errors.push(`"${file.name}" is not a supported ${allowDocuments ? "image or document" : "image"} format.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`"${file.name}" exceeds the 8 MB limit.`);
        return;
      }
      accepted.push({ file, isImage });
    });

    if (errors.length > 0) {
      setUploadError(errors[0]);
    }

    accepted.forEach(({ file, isImage }) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        onChange((prevList) => [
          ...(prevList || []),
          {
            id: uid(),
            name: file.name,
            type: file.type || "application/octet-stream",
            size: file.size,
            isImage,
            dataUrl: typeof e.target?.result === "string" ? e.target.result : "",
            note: "",
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  function removeItem(id) {
    onChange((prevList) => (prevList || []).filter((item) => item.id !== id));
  }

  function updateNote(id, note) {
    onChange((prevList) =>
      (prevList || []).map((item) => (item.id === id ? { ...item, note } : item))
    );
  }

  return (
    <div className="cco-uploader-wrap">
      {uploadError && <div className="cco-banner">{uploadError}</div>}

      <div
        className={`cco-dropzone ${dragging ? "cco-drag" : ""}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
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
          {allowDocuments ? <Upload size={22} /> : <ImageIcon size={22} />}
        </div>
        <div className="cco-t">
          {allowDocuments
            ? "Drop images, screenshots, PDFs, or reference files here"
            : "Drop reference photographs or inspiration images here"}
        </div>
        <div className="cco-d">
          Or click to browse · Multiple files supported · Up to 8 MB each
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          multiple
          style={{ display: "none" }}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {list.length > 0 && (
        <div className="cco-thumbs">
          {list.map((item, idx) => (
            <div className="cco-thumb" key={item.id}>
              {item.isImage && item.dataUrl ? (
                <img src={item.dataUrl} alt={item.name} />
              ) : (
                <div className="cco-doc-preview">
                  <FileText size={26} />
                  <span>{item.name}</span>
                </div>
              )}

              <div className="cco-bar">
                <span className="cco-file-meta">
                  #{idx + 1} · {formatBytes(item.size)}
                </span>
                <button
                  type="button"
                  className="cco-icon-btn"
                  title="Remove file"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeItem(item.id)}
                >
                  <X size={14} />
                </button>
              </div>

              <div className="cco-note-input">
                <input
                  type="text"
                  placeholder="Optional note (e.g. use this lighting)"
                  value={item.note || ""}
                  onChange={(e) => updateNote(item.id, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
