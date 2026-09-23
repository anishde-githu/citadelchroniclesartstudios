import { useEffect, useRef, useState } from 'react';
const [controlsOpen, setControlsOpen] = useState(false);
import {
  Excalidraw,
  exportToBlob,
} from '@excalidraw/excalidraw';

import '@excalidraw/excalidraw/index.css';

import './Ideaboard.css';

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
  const excalidrawAPIRef =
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

  const themes = [
    {
      name: 'Dark',
      page: '#050505',
      canvas: '#101010',
      excalidraw: 'dark',
      button: '#c8a96e',
      buttonText: '#050505',
      buttonHover: '#e0c98a',
    },
    {
      name: 'Light',
      page: '#f5f5f5',
      canvas: '#ffffff',
      excalidraw: 'light',
      button: '#111111',
      buttonText: '#ffffff',
      buttonHover: '#333333',
    },
    {
      name: 'Gold',
      page: '#111111',
      canvas: '#1a1610',
      excalidraw: 'dark',
      button: '#d4af37',
      buttonText: '#111111',
      buttonHover: '#f0cc55',
    },
    {
      name: 'Ocean',
      page: '#071420',
      canvas: '#0f2333',
      excalidraw: 'dark',
      button: '#3da9d9',
      buttonText: '#061018',
      buttonHover: '#64c4ed',
    },
    {
      name: 'Emerald',
      page: '#081712',
      canvas: '#0f241d',
      excalidraw: 'dark',
      button: '#4caf88',
      buttonText: '#06100c',
      buttonHover: '#67c99d',
    },
    {
      name: 'Crimson',
      page: '#190707',
      canvas: '#261111',
      excalidraw: 'dark',
      button: '#c94b4b',
      buttonText: '#ffffff',
      buttonHover: '#e06666',
    },
  ];

  const savedBoardRef =
    useRef(loadSavedBoard());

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
     SAVE CURRENT BOARD
  ======================================================= */

  const saveBoard = () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) {
      return;
    }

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
     CLEAR BOARD
  ======================================================= */

  const clearBoard = () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) {
      return;
    }

    const confirmed =
      window.confirm(
        'Clear the entire Idea Board?'
      );

    if (!confirmed) {
      return;
    }

    api.updateScene({
      elements: [],
    });

    localStorage.removeItem(
      BOARD_ELEMENTS_KEY
    );

    localStorage.removeItem(
      BOARD_APP_STATE_KEY
    );

    showMessage(
      'BOARD CLEARED'
    );
  };

  /* =======================================================
     EXPORT PREVIEW
  ======================================================= */

  const createPreview = async () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) {
      return null;
    }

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
          resolve(reader.result);
        };

        reader.onerror = reject;

        reader.readAsDataURL(blob);
      }
    );
  };

  /* =======================================================
     DOWNLOAD BOARD
  ======================================================= */

  const downloadBoard = async () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) {
      return;
    }

    const blob =
      await exportToBlob({
        elements:
          api.getSceneElements(),

        appState:
          api.getAppState(),

        files: {},

        mimeType: 'image/png',
      });

    const url =
      URL.createObjectURL(blob);

    const a =
      document.createElement('a');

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

  const sendToOrder = async () => {
    const api =
      excalidrawAPIRef.current;

    if (!api) {
      return;
    }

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

      /* ===================================================
         SAVE BOARD
      =================================================== */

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

      /* ===================================================
         ORDER DATA
      =================================================== */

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

      /* ===================================================
         PNG PREVIEW
      =================================================== */

      const preview =
        await createPreview();

      if (preview) {
        sessionStorage.setItem(
          ORDER_PREVIEW_KEY,
          preview
        );
      }

      showMessage(
        'SKETCH ATTACHED — OPENING ORDER',
        1000
      );

      window.setTimeout(() => {
        window.location.href =
          '/order';
      }, 750);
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

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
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
              themes[nextIndex].canvas,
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
     KEYBOARD SHORTCUT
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
      className={`idea-board-page ${isFullscreen
        ? 'fullscreen-mode'
        : ''
        }`}
      style={{
        background:
          themes[themeIndex].page,
      }}
      className={`idea-board-page ${isFullscreen
        ? 'fullscreen-mode'
        : ''
        }`}
      style={{
        '--idea-page-bg':
          themes[themeIndex].page,
        '--idea-canvas-bg':
          themes[themeIndex].canvas,
      }}

      className={`idea-board-page ${isFullscreen
          ? 'fullscreen-mode'
          : ''
        }`}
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
              (window.location.href = '/')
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
            onClick={clearBoard}
          >
            CLEAR
          </button>

          <button
            onClick={sendToOrder}
          >
            ORDER
          </button>

        </div>
      )}

      {/* =================================================
          CINEMATIC HEADER ACTIONS
      ================================================= */}

      <div className="idea-board-header-actions">

        <button
          type="button"
          className="idea-board-action idea-board-action-secondary"
          onClick={saveBoard}
          disabled={
            !ready ||
            saving ||
            sending
          }
        >
          {saving
            ? 'SAVING'
            : 'SAVE'}
        </button>

        <button
          type="button"
          className="idea-board-action idea-board-action-clear"
          onClick={clearBoard}
          disabled={
            !ready ||
            sending
          }
        >
          CLEAR
        </button>

        <button
          type="button"
          className="idea-board-action idea-board-action-primary"
          onClick={sendToOrder}
          disabled={
            !ready ||
            sending
          }
        >
          {sending
            ? 'SENDING'
            : 'SEND TO ORDER'}
        </button>

      </div>

      {/* =================================================
          FULLSCREEN TOOLBAR
      ================================================= */}

      {isFullscreen && (
        <div className="fullscreen-toolbar">

          <button
            onClick={() =>
              (window.location.href = '/')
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
            onClick={clearBoard}
          >
            CLEAR
          </button>

          <button
            onClick={sendToOrder}
          >
            ORDER
          </button>

        </div>
      )}

      {/* =================================================
          MAIN WORKSPACE
      ================================================= */}

      <section className="idea-board-workspace">

        <div
          className={`idea-board-frame ${isFullscreen
            ? 'fullscreen-frame'
            : ''
            }`}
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
                  savedBoardRef.current.elements,

                appState: {
                  ...savedBoardRef.current.appState,

                  viewBackgroundColor:
                    themes[themeIndex].canvas,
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

      </section>

      {/* =================================================
          STATUS
      ================================================= */}

      <div
        className={`idea-board-status ${message
          ? 'idea-board-status-visible'
          : ''
          }`}
      >
        {message}
      </div>

    </main>
  );
}