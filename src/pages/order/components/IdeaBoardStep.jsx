import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { exportToBlob } from "@excalidraw/excalidraw";
import { ArrowRight, CheckCircle2, Layers, PenTool, Trash2 } from "lucide-react";
import { readSavedIdeaBoardProject } from "../data/storage.js";

export default function IdeaBoardStep({
  category,
  attachment,
  onAttach,
  onDetach,
  onPrepareOpenIdeaBoard,
  onContinueDirect,
}) {
  const navigate = useNavigate();
  const [savedProject, setSavedProject] = useState(null);
  const [renderingPreview, setRenderingPreview] = useState(false);

  useEffect(() => {
    let active = true;
    const existing = readSavedIdeaBoardProject();
    if (!existing) return undefined;

    if (existing.previewDataUrl) {
      setSavedProject(existing);
      return undefined;
    }

    // Generate a preview thumbnail from saved Excalidraw elements if none was cached yet
    setRenderingPreview(true);
    exportToBlob({
      elements: existing.elements,
      appState: existing.appState,
      files: {},
      mimeType: "image/png",
      quality: 0.9,
    })
      .then((blob) => {
        if (!active || !blob) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          if (!active) return;
          setSavedProject({
            ...existing,
            previewDataUrl: typeof reader.result === "string" ? reader.result : "",
          });
          setRenderingPreview(false);
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        if (active) {
          setSavedProject(existing);
          setRenderingPreview(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function handleOpenIdeaBoard() {
    onPrepareOpenIdeaBoard();
    navigate("/idea-board?from=order");
  }

  function handleAttachExisting() {
    if (!savedProject) return;
    onAttach({
      ...savedProject,
      id: `ib-${Date.now()}`,
      attachedAt: new Date().toISOString(),
    });
  }

  return (
    <div className="cco-ideaboard-step">
      {attachment && (
        <div className="cco-panel cco-attached-board cco-fade-in">
          <div className="cco-attached-head">
            <div>
              <span className="cco-badge cco-badge-ok">
                <CheckCircle2 size={12} /> Idea Board Concept Attached
              </span>
              <h3>{attachment.title || "Studio Idea Board Concept"}</h3>
              <p className="cco-hint" style={{ marginTop: 2 }}>
                {attachment.elementCount
                  ? `${attachment.elementCount} visual elements preserved for your ${category?.name || "commission"}.`
                  : "Visual sketch attached to this draft order."}
              </p>
            </div>
            <div className="cco-attached-actions">
              <button
                type="button"
                className="cco-btn cco-btn-ghost cco-btn-sm"
                onClick={handleOpenIdeaBoard}
              >
                <PenTool size={13} /> Edit on Idea Board
              </button>
              <button
                type="button"
                className="cco-btn cco-btn-ghost cco-btn-sm"
                onClick={onDetach}
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>

          {attachment.previewDataUrl && (
            <div className="cco-board-preview-frame">
              <img src={attachment.previewDataUrl} alt="Attached Idea Board concept" />
            </div>
          )}
        </div>
      )}

      <div className="cco-pathway-grid">
        <div className="cco-pathway-card">
          <div className="cco-pathway-kicker">Path A · Direct Commission</div>
          <h3>Continue with your written & uploaded brief</h3>
          <p>
            Proceed straight to the remaining specifications. Our artists will interpret your answers
            and uploaded references directly.
          </p>
          <button
            type="button"
            className="cco-btn cco-btn-ghost"
            onClick={onContinueDirect}
          >
            Continue Direct Ordering <ArrowRight size={14} />
          </button>
        </div>

        <div className="cco-pathway-card cco-pathway-card--featured">
          <div className="cco-pathway-kicker">Path B · Design Through Idea Board</div>
          <h3>Sketch & arrange your concept visually</h3>
          <p>
            Open the Citadel Idea Board canvas to block out composition, proportions, layout, or
            visual notes. Your selected service and all answers stay safely saved.
          </p>
          <button
            type="button"
            className="cco-btn cco-btn-primary"
            onClick={handleOpenIdeaBoard}
          >
            <PenTool size={14} /> {attachment ? "Refine on Idea Board" : "Open Idea Board"}
          </button>
        </div>
      </div>

      {savedProject && !attachment && (
        <div className="cco-panel cco-saved-board-box cco-fade-in">
          <div className="cco-saved-board-info">
            <Layers size={18} style={{ color: "var(--cco-gold-2)", flexShrink: 0 }} />
            <div>
              <strong>Existing Idea Board project detected</strong>
              <p>
                You have a saved canvas with {savedProject.elementCount} element
                {savedProject.elementCount === 1 ? "" : "s"}. Would you like to attach it to this{" "}
                {category?.name || "commission"}?
              </p>
            </div>
          </div>

          {renderingPreview && <div className="cco-hint">Generating preview…</div>}

          {savedProject.previewDataUrl && (
            <div className="cco-board-preview-frame cco-board-preview-frame--sm">
              <img src={savedProject.previewDataUrl} alt="Saved Idea Board project" />
            </div>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            <button
              type="button"
              className="cco-btn cco-btn-primary cco-btn-sm"
              onClick={handleAttachExisting}
            >
              Attach Existing Idea Board Project
            </button>
            <button
              type="button"
              className="cco-btn cco-btn-ghost cco-btn-sm"
              onClick={handleOpenIdeaBoard}
            >
              Open & Edit First
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
