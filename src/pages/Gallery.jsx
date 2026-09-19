import React from 'react'
import DomeGallery from '../components/DomeGallery'

const Gallery = () => {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#000',
        color: '#fff',
      }}
    >

      {/* ================= GALLERY DOME ================= */}

      <section
        style={{
          width: '100%',
          height: '100vh',
          position: 'relative',
        }}
      >

        <DomeGallery
          fit={0.8}
          minRadius={600}
          maxVerticalRotationDeg={0}
          segments={34}
          dragDampening={2}
          grayscale
        />

        {/* INSTRUCTIONS */}

        <div
          style={{
            position: 'absolute',
            bottom: '30px',
            left: 0,
            width: '100%',
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >

          <div
            style={{
              fontSize: '14px',
              letterSpacing: '5px',
              fontWeight: '600',
              marginBottom: '10px',
            }}
          >
            GALLERY
          </div>

          <div
            style={{
              fontSize: '11px',
              letterSpacing: '3px',
              opacity: 0.6,
            }}
          >
            ↔ DRAG TO EXPLORE ↔
          </div>

          <div
            style={{
              fontSize: '10px',
              letterSpacing: '3px',
              opacity: 0.4,
              marginTop: '6px',
            }}
          >
            SCROLL TO DISCOVER
          </div>

        </div>

      </section>


      {/* ================= MANISARI ================= */}

      <section
        style={{
          minHeight: '100vh',
          background: '#000',
          padding: '100px 40px',
        }}
      >

        <h1
          style={{
            textAlign: 'center',
            fontSize: '60px',
            letterSpacing: '8px',
          }}
        >
          MANISARI
        </h1>

      </section>

    </main>
  )
}

export default Gallery