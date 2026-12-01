import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Excalidraw,
  exportToBlob,
} from '@excalidraw/excalidraw';

import '@excalidraw/excalidraw/index.css';
import './Ideaboard.css';
import {
  BOARD_PREVIEW_CACHE_KEY,
  BOARD_SAVED_AT_KEY,
  readIdeaBoardOrderContext,
} from './order/data/storage.js';

/* =========================================================
   STORAGE
========================================================= */

const BOARD_ELEMENTS_KEY =
  'citadel-idea-board-elements';

const BOARD_APP_STATE_KEY =
  'citadel-idea-board-appstate';

const ORDER_ELEMENTS_KEY =
  'citadel-order-sketch-elements';

const ORDER_APP_STATE_KEY =
  'citadel-order-sketch-appstate';

const ORDER_PREVIEW_KEY =
  'citadel-order-sketch-preview';

/* =========================================================
   SAFE APP STATE
========================================================= */

function createSafeAppState(appState = {}) {
  return {
    viewBackgroundColor:
      appState.viewBackgroundColor || '#101010',

    currentItemStrokeColor:
      appState.currentItemStrokeColor,

    currentItemBackgroundColor:
      appState.currentItemBackgroundColor,

    currentItemFillStyle:
      appState.currentItemFillStyle,

    currentItemStrokeWidth:
      appState.currentItemStrokeWidth,

    currentItemStrokeStyle:
      appState.currentItemStrokeStyle,

    currentItemRoughness:
      appState.currentItemRoughness,

    currentItemOpacity:
      appState.currentItemOpacity,

    currentItemFontFamily:
      appState.currentItemFontFamily,

    currentItemFontSize:
      appState.currentItemFontSize,

    currentItemTextAlign:
      appState.currentItemTextAlign,
  };
}

/* =========================================================
   LOAD SAVED BOARD
========================================================= */

function loadSavedBoard() {
  try {
    const savedElements =
      localStorage.getItem(
        BOARD_ELEMENTS_KEY
      );

    const savedAppState =
      localStorage.getItem(
        BOARD_APP_STATE_KEY
      );

    return {
      elements: savedElements
        ? JSON.parse(savedElements)
        : [],

      appState: savedAppState
        ? JSON.parse(savedAppState)
        : {},
    };
  } catch (error) {
    console.error(
      'Unable to load saved Idea Board:',
      error
    );

    return {
      elements: [],
      appState: {},
    };
  }
}

/* =========================================================
   IDEA BOARD
========================================================= */

export default function Ideaboard() {
  const navigate = useNavigate();
  const [orderContext] = useState(() => readIdeaBoardOrderContext());
  const [controlsOpen, setControlsOpen] =
    useState(false);

  const excalidrawAPIRef =
    useRef(null);

  const workspaceRef =
    useRef(null);

  const trashZoneRef =
    useRef(null);

  const longPressTimerRef =
    useRef(null);

  const clearAnimationTimerRef =
    useRef(null);

  const [ready, setReady] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [message, setMessage] =
    useState('');

  const [isFullscreen, setIsFullscreen] =
    useState(false);

  const [themeIndex, setThemeIndex] =
    useState(0);

  /* =======================================================
     CRUMPLED PAPER STATE
  ======================================================= */

  const [paperMode, setPaperMode] =
    useState('normal');

  const [paperPosition, setPaperPosition] =
    useState({
      x: 50,
      y: 45,
    });

  const [paperHoveringBin, setPaperHoveringBin] =
    useState(false);

  const paperDraggingRef =
    useRef(false);

  const savedBoardRef =
    useRef(loadSavedBoard());

  /* =======================================================
     THEMES
  ======================================================= */

  const themes = [
    {
      name: 'DAY',
      page: '#ffffff',
      canvas: '#fffdf8',
      button: '#121212',
      buttonText: '#ffffff',
      buttonHover: '#3a3a36',
      excalidraw: 'light',
    },

    {
      name: 'DARK',
      page: '#050505',
      canvas: '#101010',
      button: '#c8a96e',
      buttonText: '#050505',
      buttonHover: '#e0c98a',
      excalidraw: 'dark',
    },

    {
      name: 'LIGHT',
      page: '#f4f4f4',
      canvas: '#ffffff',
      button: '#222222',
      buttonText: '#ffffff',
      buttonHover: '#444444',
      excalidraw: 'light',
    },

    {
      name: 'BEIGE',
      page: '#efe5d1',
      canvas: '#f8f1e5',
      button: '#8b6f47',
      buttonText: '#ffffff',
      buttonHover: '#a18458',
      excalidraw: 'light',
    },

    {
      name: 'CITADEL',
      page: '#0b0b0b',
      canvas: '#121212',
      button: '#d4af37',
      buttonText: '#050505',
      buttonHover: '#f0cf62',
      excalidraw: 'dark',
    },
  ];

  /* =======================================================
     STATUS MESSAGE
  ======================================================= */

  const showMessage = (
    text,
    duration = 2200
  ) => {
    setMessage(text);

    window.setTimeout(() => {
      setMessage('');
    }, duration);
  };

  /* =======================================================
     SAVE BOARD
  ======================================================= */

  const saveBoard = () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) return;

    try {
      setSaving(true);

      const elements =
        api.getSceneElements();

      const appState =
        api.getAppState();

      localStorage.setItem(
        BOARD_ELEMENTS_KEY,
        JSON.stringify(elements)
      );

      localStorage.setItem(
        BOARD_APP_STATE_KEY,
        JSON.stringify(
          createSafeAppState(appState)
        )
      );

      localStorage.setItem(
        BOARD_SAVED_AT_KEY,
        new Date().toISOString()
      );

      createPreview()
        .then((preview) => {
          if (preview) {
            try {
              localStorage.setItem(BOARD_PREVIEW_CACHE_KEY, preview);
            } catch {
              // ignore storage quota errors for preview cache
            }
          }
        })
        .catch(() => {});

      showMessage(
        'IDEA BOARD SAVED'
      );
    } catch (error) {
      console.error(
        'Unable to save Idea Board:',
        error
      );

      showMessage(
        'COULD NOT SAVE BOARD'
      );
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     ACTUALLY CLEAR BOARD
  ======================================================= */

  const performClearBoard = () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) return;

    api.updateScene({
      elements: [],
    });

    localStorage.removeItem(
      BOARD_ELEMENTS_KEY
    );

    localStorage.removeItem(
      BOARD_APP_STATE_KEY
    );

    setPaperMode('normal');

    setPaperHoveringBin(false);

    paperDraggingRef.current =
      false;

    setPaperPosition({
      x: 50,
      y: 45,
    });

    showMessage(
      'BOARD CLEARED'
    );
  };

  /* =======================================================
     START CRUMPLE
  ======================================================= */

  const startPaperCrumple = () => {
    if (
      !ready ||
      paperMode !== 'normal'
    ) {
      return;
    }

    const api =
      excalidrawAPIRef.current;

    if (!api) return;

    const elements =
      api.getSceneElements();

    if (
      !elements ||
      elements.length === 0
    ) {
      showMessage(
        'THE BOARD IS ALREADY EMPTY'
      );

      return;
    }

    setPaperMode('crumpling');

    showMessage(
      'CRUMPLE THE BOARD'
    );

    /*
      Give the CSS animation time to visually
      fold the board before allowing dragging.
    */

    clearAnimationTimerRef.current =
      window.setTimeout(() => {
        setPaperMode('dragging');

        showMessage(
          'DRAG IT INTO THE BIN',
          2600
        );
      }, 900);
  };

  /* =======================================================
     POINTER POSITION
  ======================================================= */

  const updatePaperPosition = (
    clientX,
    clientY
  ) => {
    const workspace =
      workspaceRef.current;

    if (!workspace) return;

    const rect =
      workspace.getBoundingClientRect();

    const x =
      ((clientX - rect.left) /
        rect.width) *
      100;

    const y =
      ((clientY - rect.top) /
        rect.height) *
      100;

    const clampedX =
      Math.max(
        5,
        Math.min(95, x)
      );

    const clampedY =
      Math.max(
        5,
        Math.min(85, y)
      );

    setPaperPosition({
      x: clampedX,
      y: clampedY,
    });

    /* =====================================================
       CHECK TRASH BIN COLLISION
    ===================================================== */

    const bin =
      trashZoneRef.current;

    if (!bin) return;

    const binRect =
      bin.getBoundingClientRect();

    const distanceX =
      clientX -
      (binRect.left +
        binRect.width / 2);

    const distanceY =
      clientY -
      (binRect.top +
        binRect.height / 2);

    const distance =
      Math.sqrt(
        distanceX * distanceX +
        distanceY * distanceY
      );

    const threshold =
      Math.max(
        binRect.width,
        binRect.height
      ) * 0.72;

    setPaperHoveringBin(
      distance < threshold
    );
  };

  /* =======================================================
     PAPER POINTER DOWN
  ======================================================= */

  const handlePaperPointerDown =
    (event) => {
      if (
        paperMode !== 'dragging'
      ) {
        return;
      }

      event.preventDefault();

      paperDraggingRef.current =
        true;

      event.currentTarget.setPointerCapture(
        event.pointerId
      );

      updatePaperPosition(
        event.clientX,
        event.clientY
      );
    };

  /* =======================================================
     PAPER POINTER MOVE
  ======================================================= */

  const handlePaperPointerMove =
    (event) => {
      if (
        !paperDraggingRef.current
      ) {
        return;
      }

      updatePaperPosition(
        event.clientX,
        event.clientY
      );
    };

  /* =======================================================
     PAPER DROP
  ======================================================= */

  const handlePaperPointerUp =
    (event) => {
      if (
        !paperDraggingRef.current
      ) {
        return;
      }

      paperDraggingRef.current =
        false;

      const bin =
        trashZoneRef.current;

      if (!bin) {
        setPaperMode('returning');

        window.setTimeout(() => {
          setPaperMode('normal');

          setPaperPosition({
            x: 50,
            y: 45,
          });
        }, 550);

        return;
      }

      const binRect =
        bin.getBoundingClientRect();

      const distanceX =
        event.clientX -
        (binRect.left +
          binRect.width / 2);

      const distanceY =
        event.clientY -
        (binRect.top +
          binRect.height / 2);

      const distance =
        Math.sqrt(
          distanceX * distanceX +
          distanceY * distanceY
        );

      const threshold =
        Math.max(
          binRect.width,
          binRect.height
        ) * 0.78;

      if (distance < threshold) {
        /* ================================================
           SUCCESSFUL DROP
        ================================================ */

        setPaperHoveringBin(true);

        setPaperMode(
          'destroying'
        );

        showMessage(
          'DISCARDING IDEAS',
          1000
        );

        window.setTimeout(() => {
          performClearBoard();
        }, 850);
      } else {
        /* ================================================
           MISSED BIN
        ================================================ */

        setPaperMode(
          'returning'
        );

        setPaperHoveringBin(false);

        window.setTimeout(() => {
          setPaperMode('normal');

          setPaperPosition({
            x: 50,
            y: 45,
          });
        }, 650);
      }
    };

  /* =======================================================
     DOUBLE CLICK DETECTOR
  ======================================================= */

  const handleWorkspaceDoubleClick =
    (event) => {
      /*
        Don't trigger if the user double-clicks
        an actual Excalidraw UI element.
      */

      const target =
        event.target;

      if (
        target.closest(
          '.excalidraw'
        ) === null
      ) {
        return;
      }

      startPaperCrumple();
    };

  /* =======================================================
     TOUCH LONG PRESS
  ======================================================= */

  const handleWorkspacePointerDown =
    (event) => {
      if (
        event.pointerType !== 'touch'
      ) {
        return;
      }

      if (
        paperMode !== 'normal'
      ) {
        return;
      }

      longPressTimerRef.current =
        window.setTimeout(() => {
          startPaperCrumple();
        }, 650);
    };

  const handleWorkspacePointerUp =
    () => {
      if (
        longPressTimerRef.current
      ) {
        window.clearTimeout(
          longPressTimerRef.current
        );

        longPressTimerRef.current =
          null;
      }
    };

  /* =======================================================
     CLEANUP
  ======================================================= */

  useEffect(() => {
    return () => {
      if (
        longPressTimerRef.current
      ) {
        window.clearTimeout(
          longPressTimerRef.current
        );
      }

      if (
        clearAnimationTimerRef.current
      ) {
        window.clearTimeout(
          clearAnimationTimerRef.current
        );
      }
    };
  }, []);

  /* =======================================================
     EXPORT PREVIEW
  ======================================================= */

  const createPreview = async () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) return null;

    const elements =
      api.getSceneElements();

    const appState =
      api.getAppState();

    const blob =
      await exportToBlob({
        elements,
        appState,
        files: {},
        mimeType: 'image/png',
        quality: 1,
      });

    return new Promise(
      (resolve, reject) => {
        const reader =
          new FileReader();

        reader.onloadend = () => {
          resolve(
            reader.result
          );
        };

        reader.onerror =
          reject;

        reader.readAsDataURL(blob);
      }
    );
  };

  /* =======================================================
     DOWNLOAD BOARD
  ======================================================= */

  const downloadBoard =
    async () => {
      const api =
        excalidrawAPIRef.current;

      if (!api) return;

      const blob =
        await exportToBlob({
          elements:
            api.getSceneElements(),

          appState:
            api.getAppState(),

          files: {},

          mimeType:
            'image/png',
        });

      const url =
        URL.createObjectURL(blob);

      const a =
        document.createElement(
          'a'
        );

      a.href = url;

      a.download =
        'citadel-idea-board.png';

      a.click();

      URL.revokeObjectURL(url);

      showMessage(
        'PNG DOWNLOADED'
      );
    };

  /* =======================================================
     SEND TO ORDER
  ======================================================= */

  const sendToOrder =
    async () => {
      const api =
        excalidrawAPIRef.current;

      if (!api) return;

      try {
        setSending(true);

        const elements =
          api.getSceneElements();

        const appState =
          api.getAppState();

        if (
          !elements ||
          elements.length === 0
        ) {
          showMessage(
            'DRAW SOMETHING FIRST'
          );

          setSending(false);

          return;
        }

        const safeAppState =
          createSafeAppState(
            appState
          );

        localStorage.setItem(
          BOARD_ELEMENTS_KEY,
          JSON.stringify(elements)
        );

        localStorage.setItem(
          BOARD_APP_STATE_KEY,
          JSON.stringify(
            safeAppState
          )
        );

        sessionStorage.setItem(
          ORDER_ELEMENTS_KEY,
          JSON.stringify(elements)
        );

        sessionStorage.setItem(
          ORDER_APP_STATE_KEY,
          JSON.stringify(
            safeAppState
          )
        );

        const preview =
          await createPreview();

        if (preview) {
          sessionStorage.setItem(
            ORDER_PREVIEW_KEY,
            preview
          );
          try {
            localStorage.setItem(BOARD_PREVIEW_CACHE_KEY, preview);
            localStorage.setItem(BOARD_SAVED_AT_KEY, new Date().toISOString());
          } catch {
            // ignore preview cache quota errors
          }
        }

        showMessage(
          'SKETCH ATTACHED — OPENING ORDER',
          1000
        );

        window.setTimeout(() => {
          navigate('/order');
        }, 550);
      } catch (error) {
        console.error(
          'Unable to send sketch to order:',
          error
        );

        showMessage(
          'COULD NOT SEND SKETCH'
        );

        setSending(false);
      }
    };

  /* =======================================================
     FULLSCREEN
  ======================================================= */

  const toggleFullscreen =
    async () => {
      try {
        if (
          !document.fullscreenElement
        ) {
          await document.documentElement.requestFullscreen();

          setIsFullscreen(true);
        } else {
          await document.exitFullscreen();

          setIsFullscreen(false);
        }
      } catch (error) {
        console.error(
          'Fullscreen error:',
          error
        );
      }
    };

  /* =======================================================
     FULLSCREEN STATE
  ======================================================= */

  useEffect(() => {
    const handler = () => {
      setIsFullscreen(
        !!document.fullscreenElement
      );
    };

    document.addEventListener(
      'fullscreenchange',
      handler
    );

    return () =>
      document.removeEventListener(
        'fullscreenchange',
        handler
      );
  }, []);

  /* =======================================================
     THEME
  ======================================================= */

  const cycleTheme = () => {
    setThemeIndex((prev) => {
      const nextIndex =
        (prev + 1) % themes.length;

      const api =
        excalidrawAPIRef.current;

      if (api) {
        api.updateScene({
          appState: {
            viewBackgroundColor:
              themes[nextIndex]
                .canvas,
          },
        });
      }

      return nextIndex;
    });
  };

  /* =======================================================
     EXCALIDRAW API
  ======================================================= */

  const handleExcalidrawAPI =
    (api) => {
      excalidrawAPIRef.current =
        api;

      setReady(true);
    };

  /* =======================================================
     KEYBOARD SAVE
  ======================================================= */

  useEffect(() => {
    const handleKeyDown =
      (event) => {
        if (
          (event.ctrlKey ||
            event.metaKey) &&
          event.key.toLowerCase() ===
            's'
        ) {
          event.preventDefault();

          saveBoard();
        }
      };

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, []);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main
      className={`
        idea-board-page
        ${isFullscreen ? 'fullscreen-mode' : ''}
        ${paperMode !== 'normal'
          ? `paper-mode-${paperMode}`
          : ''}
      `}
      data-tone={
        themes[themeIndex].excalidraw === 'light'
          ? 'day'
          : 'night'
      }
      style={{
        '--idea-page-bg':
          themes[themeIndex].page,

        '--idea-canvas-bg':
          themes[themeIndex].canvas,

        '--idea-button':
          themes[themeIndex].button,

        '--idea-button-text':
          themes[themeIndex].buttonText,

        '--idea-button-hover':
          themes[themeIndex].buttonHover,
      }}
    >

      {/* =================================================
          NORMAL NAVBAR
      ================================================= */}

      {!isFullscreen && (
        <div className="idea-navbar">

          <button
            onClick={() =>
              (window.location.href =
                '/')
            }
          >
            HOME
          </button>

          <button
            onClick={downloadBoard}
          >
            DOWNLOAD
          </button>

          <button
            onClick={toggleFullscreen}
          >
            FULLSCREEN
          </button>

          <button
            onClick={cycleTheme}
          >
            {themes[themeIndex].name}
          </button>

          <button
            onClick={saveBoard}
          >
            SAVE
          </button>

          <button
            onClick={sendToOrder}
            disabled={sending}
          >
            {orderContext ? 'ATTACH TO ORDER' : 'ORDER'}
          </button>

        </div>
      )}

      {!isFullscreen && orderContext && (
        <div className="idea-order-context-pill">
          <span>
            Commission Draft: <strong>{orderContext.categoryName || 'Bespoke Order'}</strong>
          </span>
          <button
            type="button"
            onClick={() => navigate('/order')}
          >
            Return to Order
          </button>
        </div>
      )}

      {/* =================================================
          CINEMATIC HEADER ACTIONS
      ================================================= */}

      

      {/* =================================================
          FULLSCREEN TOOLBAR
      ================================================= */}

      {isFullscreen && (
        <div className="fullscreen-toolbar">

          <button
            onClick={() =>
              (window.location.href =
                '/')
            }
          >
            HOME
          </button>

          <button
            onClick={downloadBoard}
          >
            DOWNLOAD
          </button>

          <button
            onClick={toggleFullscreen}
          >
            EXIT
          </button>

          <button
            onClick={cycleTheme}
          >
            THEME
          </button>

          <button
            onClick={saveBoard}
          >
            SAVE
          </button>

          <button
            onClick={sendToOrder}
            disabled={sending}
          >
            {orderContext ? 'ATTACH TO ORDER' : 'ORDER'}
          </button>

        </div>
      )}

      {/* =================================================
          MAIN WORKSPACE
      ================================================= */}

      <section
        ref={workspaceRef}
        className="idea-board-workspace"
        onDoubleClick={
          handleWorkspaceDoubleClick
        }
        onPointerDown={
          handleWorkspacePointerDown
        }
        onPointerUp={
          handleWorkspacePointerUp
        }
        onPointerCancel={
          handleWorkspacePointerUp
        }
      >

        <div
          className={`
            idea-board-frame
            ${isFullscreen
              ? 'fullscreen-frame'
              : ''}
            ${paperMode !== 'normal'
              ? `board-paper-state board-paper-${paperMode}`
              : ''}
          `}
          style={{
            '--idea-canvas-bg':
              themes[themeIndex].canvas,
          }}
        >

          {/* =============================================
              EXCALIDRAW
          ============================================= */}

          <div className="idea-board-canvas">

            <Excalidraw
              excalidrawAPI={
                handleExcalidrawAPI
              }

              initialData={{
                elements:
                  savedBoardRef.current
                    .elements,

                appState: {
                  ...savedBoardRef.current
                    .appState,

                  viewBackgroundColor:
                    themes[themeIndex]
                      .canvas,
                },

                files: {},
              }}

              theme={
                themes[themeIndex]
                  .excalidraw
              }

              UIOptions={{
                canvasActions: {
                  changeViewBackgroundColor:
                    true,

                  clearCanvas:
                    false,

                  export:
                    false,

                  loadScene:
                    false,

                  saveToActiveFile:
                    false,

                  toggleTheme:
                    true,
                },
              }}
            />

          </div>

        </div>

        {/* =================================================
            CRUMPLED PAPER
        ================================================= */}

        {paperMode !== 'normal' && (
          <div
            className={`
              crumpled-paper-layer
              crumpled-paper-${paperMode}
            `}
          >

            <div
              className={`
                crumpled-paper
                ${
                  paperHoveringBin
                    ? 'paper-over-bin'
                    : ''
                }
              `}
              style={{
                left: `${paperPosition.x}%`,
                top: `${paperPosition.y}%`,
              }}
              onPointerDown={
                handlePaperPointerDown
              }
              onPointerMove={
                handlePaperPointerMove
              }
              onPointerUp={
                handlePaperPointerUp
              }
              onPointerCancel={
                handlePaperPointerUp
              }
            >

              <div className="paper-fold fold-1" />
              <div className="paper-fold fold-2" />
              <div className="paper-fold fold-3" />
              <div className="paper-fold fold-4" />
              <div className="paper-fold fold-5" />
              <div className="paper-fold fold-6" />

              <div className="paper-shadow" />

            </div>

          </div>
        )}

        {/* =================================================
            TRASH BIN
        ================================================= */}

        {paperMode === 'dragging' ||
          paperMode === 'destroying' ? (
          <div
            ref={trashZoneRef}
            className={`
              idea-trash-zone
              ${
                paperHoveringBin
                  ? 'trash-zone-active'
                  : ''
              }
              ${
                paperMode ===
                'destroying'
                  ? 'trash-zone-destroying'
                  : ''
              }
            `}
          >

            <div className="trash-glow" />

            <div className="trash-bin">

              <div className="trash-lid">
                <span />
              </div>

              <div className="trash-body">
                <div className="trash-rib rib-1" />
                <div className="trash-rib rib-2" />
                <div className="trash-rib rib-3" />
              </div>

            </div>

            <div className="trash-label">
              DROP TO CLEAR
            </div>

          </div>
        ) : null}

        {/* =================================================
            CRUMPLE INSTRUCTION
        ================================================= */}

        {paperMode === 'normal' && (
          <div className="crumple-hint">
            DOUBLE-CLICK THE BOARD TO DISCARD
          </div>
        )}

      </section>

      {/* =================================================
          STATUS
      ================================================= */}

      <div
        className={`
          idea-board-status
          ${
            message
              ? 'idea-board-status-visible'
              : ''
          }
        `}
      >
        {message}
      </div>

    </main>
  );
}