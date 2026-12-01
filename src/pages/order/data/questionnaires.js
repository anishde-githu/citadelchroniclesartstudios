// Data-driven, modular questionnaire engine for Citadel Chronicles Art Studios.
// Adding a new service category only requires adding its entry in categories.js
// and mapping a step sequence here.

export const BUDGET_OPTIONS = [
  "Under ₹5,000 (or under $60)",
  "₹5,000 – ₹15,000 ($60 – $180)",
  "₹15,000 – ₹35,000 ($180 – $420)",
  "₹35,000 – ₹75,000 ($420 – $900)",
  "₹75,000 – ₹1,50,000 ($900 – $1,800)",
  "₹1,50,000+ ($1,800+)",
  "Prefer to discuss with the studio",
];

export const STANDARD_PAINTING_SIZES = [
  "8 × 10 in (20 × 25 cm) — Intimate",
  "12 × 16 in (30 × 40 cm) — Classic",
  "16 × 20 in (40 × 50 cm) — Gallery Medium",
  "18 × 24 in (45 × 60 cm) — Statement",
  "24 × 36 in (60 × 90 cm) — Large Feature",
  "36 × 48 in (90 × 120 cm) — Monumental",
  "A4 (21 × 29.7 cm)",
  "A3 (29.7 × 42 cm)",
  "A2 (42 × 59.4 cm)",
  "Custom Dimensions",
  "Not Sure / Need Recommendation",
];

export const OCCASION_OPTIONS = [
  "Birthday",
  "Anniversary",
  "Wedding",
  "Festival",
  "Gift",
  "Personal Collection",
  "Home or Office Decoration",
  "Other",
];

export const PAINTING_TYPES = [
  "Portrait",
  "Landscape",
  "Abstract",
  "Religious / Spiritual",
  "Nature",
  "Architectural",
  "Still Life",
  "Custom Concept",
  "Other",
];

export const PAINTING_MEDIUMS = [
  "Watercolour",
  "Acrylic",
  "Oil",
  "Gouache",
  "Poster Colour",
  "Mixed Media",
  "Not Sure / Need Recommendation",
];

export const PAINTING_SURFACES = [
  "Canvas",
  "Watercolour Paper",
  "Illustration Paper",
  "Handmade Paper",
  "Board",
  "Other",
];

// Reusable field builders
const f = {
  cards: (id, label, options, extra = {}) => ({
    id,
    type: "cards",
    label,
    options,
    ...extra,
  }),
  chips: (id, label, options, extra = {}) => ({
    id,
    type: "chips",
    label,
    options,
    multiple: false,
    ...extra,
  }),
  multiChips: (id, label, options, extra = {}) => ({
    id,
    type: "chips",
    label,
    options,
    multiple: true,
    ...extra,
  }),
  text: (id, label, extra = {}) => ({
    id,
    type: "text",
    label,
    ...extra,
  }),
  textarea: (id, label, extra = {}) => ({
    id,
    type: "textarea",
    label,
    ...extra,
  }),
  select: (id, label, options, extra = {}) => ({
    id,
    type: "select",
    label,
    options,
    ...extra,
  }),
  dimensions: (id, label, sizes = STANDARD_PAINTING_SIZES, extra = {}) => ({
    id,
    type: "dimensions",
    label,
    sizes,
    ...extra,
  }),
  date: (id, label, extra = {}) => ({
    id,
    type: "date",
    label,
    ...extra,
  }),
};

// Reusable steps
function subjectConceptStep({
  title = "Subject and creative concept",
  subtitle = "Describe the vision, atmosphere, and details you want our studio to bring to life.",
  representLabel = "What should the artwork represent?",
  ideaLabel = "What is the main idea or story behind it?",
  includeColour = true,
  includeSpecial = true,
} = {}) {
  const fields = [
    f.textarea("subjectRepresent", representLabel, {
      required: true,
      placeholder: "Describe the people, scenery, objects, mood, or symbolic elements…",
    }),
    f.textarea("mainIdea", ideaLabel, {
      optional: true,
      placeholder: "Share the emotion, narrative, or feeling you want viewers to experience…",
    }),
  ];
  if (includeColour) {
    fields.push(
      f.text("colourPreferences", "Any specific colour preferences?", {
        optional: true,
        placeholder: "e.g. Warm earth tones, deep obsidian and gold, soft pastels, monochrome…",
      })
    );
  }
  if (includeSpecial) {
    fields.push(
      f.textarea("specialRequirements", "Any special artistic requirements?", {
        optional: true,
        placeholder: "Brushwork style, lighting direction, elements to include or avoid…",
      })
    );
  }
  return { id: "concept-brief", title, subtitle, fields };
}

function occasionStep() {
  return {
    id: "occasion",
    title: "Occasion and purpose",
    subtitle: "Understanding why this piece is being created helps us tailor its presentation and care.",
    fields: [
      f.chips("occasion", "What is the occasion?", OCCASION_OPTIONS, { required: true }),
      f.text("occasionOther", "Please specify the occasion", {
        required: true,
        visibleWhen: (a) => a.occasion === "Other",
        placeholder: "e.g. Housewarming, memorial tribute, gallery showcase…",
      }),
      f.text("recipientOrSpace", "Where will it live or who is it for? (optional)", {
        optional: true,
        placeholder: "e.g. Living room focal wall, gift for my parents…",
      }),
    ],
  };
}

function referencesStep({
  title = "Reference materials",
  subtitle = "Upload photographs, sketches, moodboards, or visual references (optional).",
  allowDocuments = false,
  noteLabel = "Additional notes on your references (optional)",
} = {}) {
  return {
    id: "references",
    kind: "references",
    title,
    subtitle,
    optionalStep: true,
    allowDocuments,
    fields: [
      f.textarea("referenceNotes", noteLabel, {
        optional: true,
        placeholder: "Explain what to keep, combine, or transform from your uploaded files…",
      }),
    ],
  };
}

function budgetDeadlineStep({
  title = "Budget and timeline",
  subtitle = "Share your expected investment and target completion date so our team can plan accurately.",
  deadlineLabel = "Preferred completion date",
} = {}) {
  return {
    id: "budget-deadline",
    title,
    subtitle,
    fields: [
      f.chips("budget", "Expected budget", BUDGET_OPTIONS, {
        required: true,
        guidanceWhen: {
          "Prefer to discuss with the studio":
            "No problem — Citadel Chronicles will review your scope and share a tailored studio quotation.",
        },
      }),
      f.date("deadline", deadlineLabel, {
        optional: true,
        hint: "Leave blank if your timeline is flexible. Final dates are confirmed after studio review.",
      }),
      f.chips("timelineFlexibility", "Timeline flexibility", ["Fixed date", "Somewhat flexible", "Completely flexible"], {
        optional: true,
      }),
    ],
  };
}

function paintingDimensionsStep(sizes = STANDARD_PAINTING_SIZES) {
  return {
    id: "dimensions",
    title: "Dimensions and orientation",
    subtitle: "Choose a standard studio dimension, enter custom measurements, or ask us to recommend.",
    fields: [
      f.dimensions("dimensions", "Preferred dimensions", sizes, {
        required: true,
        guidanceWhen: {
          "Not Sure / Need Recommendation":
            "Our artists will recommend ideal proportions based on your subject, wall space, and medium.",
        },
      }),
      f.chips("orientation", "Orientation", ["Portrait (Vertical)", "Landscape (Horizontal)", "Square", "Artist's Choice"], {
        optional: true,
      }),
    ],
  };
}

// =========================================================================
// CATEGORY QUESTIONNAIRE REGISTRY (26+ Categories)
// =========================================================================

const CATEGORY_FLOWS = {
  // 1. Custom Painting (follows Example 1 step-for-step)
  "custom-painting": [
    {
      id: "painting-type",
      title: "Type of painting",
      subtitle: "What kind of painting would you like Citadel Chronicles to craft?",
      fields: [
        f.chips("paintingType", "Select painting type", PAINTING_TYPES, { required: true }),
        f.text("paintingTypeOther", "Describe the painting type", {
          required: true,
          visibleWhen: (a) => a.paintingType === "Other",
          placeholder: "e.g. Surrealist diptych, botanical study…",
        }),
      ],
    },
    {
      id: "painting-medium",
      title: "Painting medium",
      subtitle: "Each medium brings its own luminous character and texture.",
      fields: [
        f.chips("paintingMedium", "Select painting medium", PAINTING_MEDIUMS, {
          required: true,
          guidanceWhen: {
            "Not Sure / Need Recommendation":
              "No problem — describe your vision in the next steps and our painters will suggest whether oil, acrylic, watercolour, or mixed media fits best.",
          },
        }),
      ],
    },
    {
      id: "surface-material",
      title: "Surface and material",
      subtitle: "Choose the archival foundation for your artwork.",
      fields: [
        f.chips("surfaceMaterial", "Select surface / material", PAINTING_SURFACES, { required: true }),
        f.text("surfaceOther", "Specify surface or material", {
          required: true,
          visibleWhen: (a) => a.surfaceMaterial === "Other",
          placeholder: "e.g. Wood panel, linen, silk…",
        }),
        f.chips("framingPreference", "Framing preference (optional)", ["Unframed", "Gallery-wrapped edges", "Studio custom frame", "Not Sure"], {
          optional: true,
        }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep(),
    occasionStep(),
    referencesStep({
      subtitle: "Upload reference photos, faces, spaces, or colour inspirations (optional).",
    }),
    budgetDeadlineStep(),
  ],

  // 2. Portrait Painting
  "portrait-painting": [
    {
      id: "portrait-subjects",
      title: "Subjects and composition",
      subtitle: "Tell us who will be featured in your portrait.",
      fields: [
        f.chips("portraitCategory", "Portrait subject", ["Single Individual", "Couple", "Family Group", "Childhood / Milestone", "Pet Portrait", "Memorial Portrait", "Other"], {
          required: true,
        }),
        f.select("subjectCount", "Number of subjects", ["1", "2", "3", "4", "5+", "Not Sure"], { required: true }),
        f.chips("portraitFraming", "Framing / crop", ["Head & Shoulders", "Waist-Up", "Full Figure", "Artist's Recommendation"], {
          required: true,
        }),
      ],
    },
    {
      id: "portrait-medium-surface",
      title: "Medium and surface",
      subtitle: "Select the paint medium and surface that best suit the likeness.",
      fields: [
        f.chips("paintingMedium", "Painting medium", ["Oil", "Acrylic", "Watercolour", "Gouache", "Mixed Media", "Not Sure / Need Recommendation"], {
          required: true,
          guidanceWhen: {
            "Not Sure / Need Recommendation":
              "For heirloom portraits we often recommend Oil on canvas or Watercolour on cold-press cotton paper — we will advise after reviewing your references.",
          },
        }),
        f.chips("surfaceMaterial", "Surface", ["Canvas", "Watercolour Paper", "Illustration Paper", "Handmade Paper", "Board", "Artist's Recommendation"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep({
      representLabel: "What should the portrait capture (expression, attire, background)?",
      ideaLabel: "Are you combining multiple photos or adding meaningful details?",
    }),
    occasionStep(),
    referencesStep({
      subtitle: "Upload clear photographs of the person(s) and any background references (optional).",
    }),
    budgetDeadlineStep(),
  ],

  // 3. Landscape Painting
  "landscape-painting": [
    {
      id: "landscape-setting",
      title: "Setting and atmosphere",
      subtitle: "Every place holds a mood, light, and season.",
      fields: [
        f.chips("landscapeSetting", "Type of scenery", ["Coastal / Sea", "Mountains", "Cityscape / Architecture", "Forest / Countryside", "Sacred / Heritage Place", "Imaginary World", "Other"], {
          required: true,
        }),
        f.chips("timeOfDay", "Light & time of day", ["Golden Hour / Dusk", "Dawn Mist", "Midday Clarity", "Monsoon / Rain", "Night / Nocturne", "Artist's Choice"], {
          required: true,
        }),
      ],
    },
    {
      id: "landscape-medium",
      title: "Medium and surface",
      fields: [
        f.chips("paintingMedium", "Painting medium", PAINTING_MEDIUMS, {
          required: true,
          guidanceWhen: {
            "Not Sure / Need Recommendation":
              "Watercolour excels at atmospheric skies and rain, while oil and acrylic bring rich depth to foliage and architecture.",
          },
        }),
        f.chips("surfaceMaterial", "Surface", PAINTING_SURFACES, { required: true }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep({
      representLabel: "Describe the location or landscape vision",
      ideaLabel: "What personal memory or feeling is tied to this place?",
    }),
    occasionStep(),
    referencesStep({ subtitle: "Upload location photos or scenic inspirations (optional)." }),
    budgetDeadlineStep(),
  ],

  // 4. Abstract Art
  "abstract-art": [
    {
      id: "abstract-direction",
      title: "Visual energy and texture",
      subtitle: "Abstract works speak through form, gesture, and spatial harmony.",
      fields: [
        f.chips("abstractStyle", "Abstract language", ["Gestural / Expressive", "Minimalist / Quiet", "Textured Impasto", "Geometric / Architectural", "Fluid / Organic", "Not Sure / Open to Concept"], {
          required: true,
          guidanceWhen: {
            "Not Sure / Open to Concept":
              "Tell us about the mood of your room or emotion below and we will propose an original visual direction.",
          },
        }),
        f.chips("paintingMedium", "Preferred medium", ["Acrylic", "Oil", "Mixed Media (Gold Leaf / Texture)", "Watercolour", "Not Sure / Need Recommendation"], {
          required: true,
        }),
        f.chips("surfaceMaterial", "Surface", ["Stretched Canvas", "Wood Panel / Board", "Handmade Paper", "Canvas Set (Diptych / Triptych)"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep({
      representLabel: "What emotion, concept, or room atmosphere should this piece anchor?",
      ideaLabel: "Describe textures, contrasts, or movement you are drawn to",
    }),
    referencesStep({ subtitle: "Upload photos of your interior space or palettes you love (optional)." }),
    budgetDeadlineStep(),
  ],

  // 5. Canvas Painting
  "canvas-painting": [
    {
      id: "canvas-spec",
      title: "Canvas specification",
      subtitle: "Tailor the painting subject, pigment, and canvas finish.",
      fields: [
        f.chips("paintingType", "Subject theme", PAINTING_TYPES, { required: true }),
        f.chips("paintingMedium", "Medium on canvas", ["Acrylic", "Oil", "Mixed Media", "Not Sure / Need Recommendation"], {
          required: true,
          guidanceWhen: {
            "Not Sure / Need Recommendation": "We will match oil, acrylic, or mixed media to your subject and timeline.",
          },
        }),
        f.chips("canvasFinish", "Canvas edge & framing", ["Deep Gallery Wrap (Painted Edges)", "Rolled Canvas (Unstretched)", "Framed Canvas", "Not Sure"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep(),
    occasionStep(),
    referencesStep(),
    budgetDeadlineStep(),
  ],

  // 6. Watercolour Artwork
  "watercolour-artwork": [
    {
      id: "watercolour-craft",
      title: "Watercolour style and paper",
      subtitle: "Delicate pigment blooms require the right paper tooth and wash approach.",
      fields: [
        f.chips("paintingType", "Subject theme", PAINTING_TYPES, { required: true }),
        f.chips("watercolourStyle", "Wash approach", ["Soft Atmospheric Washes", "Detailed Botanical / Architectural", "Expressive Loose Ink & Wash", "Not Sure / Artist's Choice"], {
          required: true,
        }),
        f.chips("surfaceMaterial", "Paper choice", ["300gsm Cold-Press Cotton Paper", "Hot-Press Smooth Paper", "Rough Textured Handmade Paper", "Artist's Recommendation"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(["A4 (21 × 29.7 cm)", "A3 (29.7 × 42 cm)", "12 × 16 in (30 × 40 cm)", "16 × 20 in (40 × 50 cm)", "Custom Dimensions", "Not Sure / Need Recommendation"]),
    subjectConceptStep(),
    occasionStep(),
    referencesStep(),
    budgetDeadlineStep(),
  ],

  // 7. Acrylic Painting
  "acrylic-painting": [
    {
      id: "acrylic-craft",
      title: "Acrylic style and surface",
      subtitle: "Crisp modern layering or rich sculpted impasto.",
      fields: [
        f.chips("paintingType", "Subject theme", PAINTING_TYPES, { required: true }),
        f.chips("acrylicTexture", "Surface finish & texture", ["Smooth Matte / Satin", "Heavy Knife Impasto", "Layered Mixed Media / Metallic", "Not Sure / Artist's Choice"], {
          required: true,
        }),
        f.chips("surfaceMaterial", "Surface", ["Stretched Canvas", "Wood Board", "Heavy Acrylic Paper", "Other"], { required: true }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep(),
    occasionStep(),
    referencesStep(),
    budgetDeadlineStep(),
  ],

  // 8. Oil Painting
  "oil-painting": [
    {
      id: "oil-craft",
      title: "Oil painting craft",
      subtitle: "Luminous multi-layer oil glazing crafted for archival longevity.",
      fields: [
        f.chips("paintingType", "Subject theme", PAINTING_TYPES, { required: true }),
        f.chips("oilApproach", "Technique", ["Classical Realism & Glazes", "Alla Prima / Expressive Brushwork", "Textured Palette Knife", "Not Sure / Artist's Choice"], {
          required: true,
        }),
        f.chips("surfaceMaterial", "Support", ["Stretched Linen Canvas", "Cotton Canvas", "Primed Wood Panel", "Artist's Recommendation"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(),
    subjectConceptStep(),
    occasionStep(),
    referencesStep(),
    budgetDeadlineStep({
      subtitle: "Note: Oil paintings require natural curing time before varnishing and dispatch.",
    }),
  ],

  // 9. Sketching and Pencil Art
  "sketching-pencil-art": [
    {
      id: "sketch-medium",
      title: "Drawing medium and paper",
      subtitle: "Fine linework, tonal charcoal depth, or expressive ink.",
      fields: [
        f.chips("sketchSubject", "Primary subject", ["Portrait", "Couple / Family", "Architecture", "Cinema / Character Study", "Pet", "Custom Concept", "Other"], {
          required: true,
        }),
        f.chips("sketchMedium", "Drawing medium", ["Graphite Pencil", "Charcoal", "Fine-liner Ink / Pen", "Ink & Wash", "Coloured Pencil", "Not Sure / Need Recommendation"], {
          required: true,
          guidanceWhen: {
            "Not Sure / Need Recommendation":
              "Graphite captures delicate realism, charcoal offers dramatic contrast, and ink delivers crisp editorial linework.",
          },
        }),
        f.chips("paperTone", "Paper tone & grain", ["Archival White Bristol", "Warm Ivory Cotton Paper", "Toned Tan / Charcoal Paper", "Artist's Recommendation"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(["A5 (14.8 × 21 cm)", "A4 (21 × 29.7 cm)", "A3 (29.7 × 42 cm)", "16 × 20 in", "Custom Dimensions", "Not Sure / Need Recommendation"]),
    subjectConceptStep({
      includeColour: false,
      representLabel: "What should the drawing depict?",
      ideaLabel: "Describe lighting, shading intensity, or details to highlight",
    }),
    occasionStep(),
    referencesStep(),
    budgetDeadlineStep(),
  ],

  // 10. Custom Illustration
  "custom-illustration": [
    {
      id: "illustration-purpose",
      title: "Illustration scope and delivery",
      subtitle: "Tell us where this illustration will live and how it should be delivered.",
      fields: [
        f.chips("illustrationUsage", "What is the illustration for?", ["Book / Editorial", "Gift / Personal Keepsake", "Poster / Print", "Brand / Packaging", "Album / Film Key Art", "Character / World Concept", "Other"], {
          required: true,
        }),
        f.chips("deliveryOutput", "How should it be delivered?", ["Physical Hand-Drawn Original", "High-Resolution Digital Files", "Both Original Artwork & Digital Scan"], {
          required: true,
        }),
        f.chips("illustrationStyle", "Artistic style", ["Hand-Inked & Watercolour", "Detailed Line & Hatching", "Painterly Digital", "Minimal Editorial", "Storybook / Whimsical", "Not Sure / Need Recommendation"], {
          required: true,
        }),
      ],
    },
    paintingDimensionsStep(["A4", "A3", "Square (1:1)", "Vertical Poster (2:3)", "Widescreen (16:9)", "Custom Dimensions"]),
    subjectConceptStep({
      representLabel: "Describe the scene, characters, or narrative",
      ideaLabel: "Any text, typography, or layout integration needed?",
    }),
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 11. Professional Photography Session
  "professional-photography": [
    {
      id: "photo-session-type",
      title: "Photography session details",
      subtitle: "Plan the focus, environment, and visual tone of your shoot.",
      fields: [
        f.chips("photographyType", "Photography category", ["Individual Editorial", "Group / Family", "Event", "Product / Brand", "Creative / Conceptual", "Architectural / Space"], {
          required: true,
        }),
        f.chips("shootEnvironment", "Location setting", ["Indoor Studio", "Outdoor On-Location", "Both Indoor & Outdoor", "Not Sure / Need Recommendation"], {
          required: true,
        }),
        f.text("shootLocation", "Preferred city / venue / location", {
          required: true,
          placeholder: "e.g. Kolkata studio, Prinsep Ghat, client office…",
        }),
      ],
    },
    {
      id: "photo-logistics",
      title: "Schedule and deliverables",
      subtitle: "Let us know your preferred timing, volume, and post-processing expectations.",
      fields: [
        f.date("preferredSessionDate", "Preferred session date", { optional: true }),
        f.text("preferredSessionTime", "Preferred time of day (e.g. Golden hour 4–6 PM)", {
          optional: true,
          placeholder: "Morning light, afternoon, golden hour, evening…",
        }),
        f.select("expectedPhotoCount", "Number of photographs expected", ["10 – 20 edited photos", "20 – 40 edited photos", "40 – 75 edited photos", "75+ full coverage", "Not Sure"], {
          required: true,
        }),
        f.chips("photographyStyle", "Photography style", ["Cinematic & Moody", "Natural & Documentary", "Clean Editorial / Commercial", "Black & White Fine Art", "Warm Nostalgic Film"], {
          required: true,
        }),
        f.chips("editingRequirements", "Editing requirements", ["Standard Colour Grading", "Detailed Skin & Beauty Retouching", "Creative / Atmospheric Toning", "Raw + Edited Delivery"], {
          required: true,
        }),
      ],
    },
    subjectConceptStep({
      title: "Creative brief & special notes",
      subtitle: "Describe the mood, outfits, props, or shot list you have in mind.",
      representLabel: "What story or mood should this session capture?",
      ideaLabel: "Additional requirements, wardrobe notes, or specific shots",
      includeColour: false,
      includeSpecial: false,
    }),
    referencesStep({ subtitle: "Upload moodboards, location shots, or visual references (optional)." }),
    budgetDeadlineStep({ deadlineLabel: "Final edited photos needed by" }),
  ],

  // 12. Portrait Photography
  "portrait-photography": [
    {
      id: "portrait-photo-setup",
      title: "Portrait session setup",
      subtitle: "Tell us who is stepping in front of the lens and the setting you envision.",
      fields: [
        f.chips("portraitPhotoKind", "Portrait type", ["Solo / Creative Portrait", "Couple / Engagement", "Family", "Artist / Executive Headshot", "Maternity / Milestone"], {
          required: true,
        }),
        f.chips("shootEnvironment", "Indoor or outdoor?", ["Indoor Studio", "Outdoor Location", "At-Home / Meaningful Place", "Need Recommendation"], {
          required: true,
        }),
        f.text("shootLocation", "City or venue preference", { required: true, placeholder: "City, neighbourhood, or specific spot…" }),
      ],
    },
    {
      id: "portrait-photo-specs",
      title: "Style, schedule & editing",
      fields: [
        f.date("preferredSessionDate", "Preferred date", { optional: true }),
        f.text("preferredSessionTime", "Preferred time window", { optional: true, placeholder: "e.g. Sunset / 4:30 PM" }),
        f.select("expectedPhotoCount", "Expected edited portraits", ["5 – 10 portraits", "15 – 25 portraits", "30+ portraits", "Not Sure"], { required: true }),
        f.chips("photographyStyle", "Portrait style", ["Intimate Monochrome", "Cinematic Golden Light", "Classic Studio Chiaroscuro", "Candid Documentary", "Editorial Fashion"], {
          required: true,
        }),
        f.chips("editingRequirements", "Retouching level", ["Natural Tonal Grading", "Fine Editorial Retouching", "Film Grain & Atmospheric Grade"], {
          required: true,
        }),
      ],
    },
    subjectConceptStep({
      representLabel: "Describe the personality, wardrobe, or visual mood you want",
      ideaLabel: "Any specific poses, props, or framing preferences?",
      includeColour: false,
      includeSpecial: false,
    }),
    referencesStep(),
    budgetDeadlineStep(),
  ],

  // 13. Event Photography
  "event-photography": [
    {
      id: "event-basics",
      title: "Event details",
      subtitle: "Help us plan coverage tailored to the rhythm of your occasion.",
      fields: [
        f.chips("eventType", "Event type", ["Wedding / Pre-Wedding", "Exhibition / Gallery Opening", "Corporate / Launch", "Concert / Cultural Performance", "Private Celebration", "Other"], {
          required: true,
        }),
        f.chips("shootEnvironment", "Venue environment", ["Indoor", "Outdoor", "Both Indoor & Outdoor"], { required: true }),
        f.text("shootLocation", "Event venue & city", { required: true, placeholder: "Venue name and city…" }),
        f.date("preferredSessionDate", "Event date", { required: true }),
        f.text("eventDuration", "Expected coverage duration & timing", { required: true, placeholder: "e.g. 5 PM – 10 PM (5 hours)" }),
      ],
    },
    {
      id: "event-deliverables",
      title: "Coverage style & deliverables",
      fields: [
        f.select("expectedPhotoCount", "Expected delivered photographs", ["50 – 100 photos", "100 – 250 photos", "250 – 500+ photos", "Not Sure"], { required: true }),
        f.chips("photographyStyle", "Coverage style", ["Candid Documentary", "Cinematic Storytelling", "Editorial & Posed Highlights", "Mix of Candid + Formal"], {
          required: true,
        }),
        f.chips("editingRequirements", "Post-production needs", ["Full Event Colour Grade", "Same-Day Preview + Full Gallery", "Print-Ready Highlight Album"], {
          required: true,
        }),
      ],
    },
    subjectConceptStep({
      representLabel: "Key moments, guests, or rituals we must not miss",
      ideaLabel: "Any venue restrictions or special lighting considerations?",
      includeColour: false,
      includeSpecial: false,
    }),
    referencesStep({ subtitle: "Upload venue photos or event mood references (optional)." }),
    budgetDeadlineStep({ deadlineLabel: "Gallery delivery needed by" }),
  ],

  // 14. Product Photography
  "product-photography": [
    {
      id: "product-scope",
      title: "Product photography brief",
      subtitle: "Showcase your products with intentional styling, lighting, and precision.",
      fields: [
        f.text("productType", "What products are we photographing?", { required: true, placeholder: "e.g. Artisanal ceramics, skincare bottles, jewellery, apparel…" }),
        f.select("skuCount", "Approximate number of products / SKUs", ["1 – 5", "6 – 15", "16 – 30", "30+"], { required: true }),
        f.chips("shootEnvironment", "Setup style", ["Clean Studio Minimal", "Styled Lifestyle & Props", "Dramatic Luxury Lighting", "Mix of Clean + Lifestyle"], {
          required: true,
        }),
        f.select("expectedPhotoCount", "Total final photographs expected", ["10 – 20 images", "20 – 45 images", "45 – 80+ images", "Not Sure"], { required: true }),
      ],
    },
    {
      id: "product-usage",
      title: "Usage, props & retouching",
      fields: [
        f.multiChips("productChannels", "Where will the photos be used?", ["E-commerce Store", "Instagram / Social Campaigns", "Website Hero Banners", "Print Catalogue / Packaging", "Press / PR"], {
          required: true,
        }),
        f.chips("editingRequirements", "Retouching requirements", ["Standard Clean-Up & Colour Accuracy", "High-End Composite & Reflection Cleanup", "Background Removal / Transparent PNGs"], {
          required: true,
        }),
        f.textarea("propAndColourNotes", "Surface, prop, or brand colour notes (optional)", {
          optional: true,
          placeholder: "Stone, linen, dark obsidian, warm sunlight shadows…",
        }),
      ],
    },
    referencesStep({ subtitle: "Upload product snapshots or brand moodboards (optional)." }),
    budgetDeadlineStep(),
  ],

  // 15. Photo Editing and Retouching
  "photo-editing-retouching": [
    {
      id: "retouch-scope",
      title: "Editing and retouching scope",
      subtitle: "Refine tone, restore memories, or achieve editorial polish.",
      fields: [
        f.multiChips("editingServices", "What editing services do you need?", [
          "Colour Grading & Mood",
          "Portrait / Skin Retouching",
          "Old Photo Restoration",
          "Object / Distraction Removal",
          "Background Replacement",
          "Print Preparation & Upscaling",
        ], { required: true }),
        f.select("imageBatchCount", "How many photographs need editing?", ["1 – 3 photos", "4 – 10 photos", "11 – 30 photos", "30+ photos"], { required: true }),
        f.chips("photographyStyle", "Desired finish", ["Natural & Invisible", "Cinematic Film Tone", "High-Contrast Monochrome", "Editorial Magazine Polish", "Match a Reference Image"], {
          required: true,
        }),
      ],
    },
    referencesStep({
      title: "Upload photos to edit & style references",
      subtitle: "Attach the photographs you want edited and any target look references.",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],

  // 16. Creative Photo Manipulation
  "creative-photo-manipulation": [
    {
      id: "manipulation-concept",
      title: "Composite & manipulation vision",
      subtitle: "Combine photographs, environments, and surreal atmosphere into a single frame.",
      fields: [
        f.chips("manipulationPurpose", "Purpose of the artwork", ["Personal Art Piece", "Poster / Cover Art", "Brand Campaign", "Gift / Tribute", "Editorial Story"], {
          required: true,
        }),
        f.textarea("subjectRepresent", "Describe the scene you want composited", {
          required: true,
          placeholder: "Explain how subjects, environments, lighting, and surreal elements should merge…",
        }),
        f.chips("manipulationMood", "Atmospheric tone", ["Surreal Dreamscape", "Dark Cinematic", "Ethereal & Luminous", "Sci-Fi / Futuristic", "Vintage Collage"], {
          required: true,
        }),
        f.text("outputAspectRatio", "Preferred aspect ratio or resolution (optional)", {
          optional: true,
          placeholder: "e.g. 4K widescreen 16:9, A3 300 DPI poster, Instagram 4:5…",
        }),
      ],
    },
    referencesStep({
      title: "Upload source photos & visual references",
      subtitle: "Share the base portraits/subjects and inspiration scenes to combine.",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],

  // 17. Website Design and Development (follows Example 2 all 10 questions!)
  "website-design-dev": [
    {
      id: "web-type",
      title: "Website type & existing presence",
      subtitle: "Tell us what kind of web experience you are building.",
      fields: [
        f.chips("websiteType", "What type of website?", ["Portfolio", "Business", "E-commerce", "Educational", "Blog / Magazine", "Travel", "Custom Web Application", "Other"], {
          required: true,
        }),
        f.text("websiteTypeOther", "Specify website type", {
          required: true,
          visibleWhen: (a) => a.websiteType === "Other",
          placeholder: "Describe the kind of website or platform…",
        }),
        f.chips("hasExistingWebsite", "Do you already have a website?", ["Yes", "No"], { required: true }),
        f.text("existingWebsiteUrl", "Current website URL & what needs to change", {
          required: true,
          visibleWhen: (a) => a.hasExistingWebsite === "Yes",
          placeholder: "https://… and brief notes on what works or doesn't",
        }),
      ],
    },
    {
      id: "web-purpose-features",
      title: "Purpose and required features",
      subtitle: "Define what the site must achieve and the capabilities it needs.",
      fields: [
        f.textarea("websitePurpose", "What is the primary purpose of the website?", {
          required: true,
          placeholder: "e.g. Showcase our architecture practice and convert inquiry leads, sell handmade ceramics…",
        }),
        f.multiChips("websiteFeatures", "Which features do you require?", [
          "User authentication",
          "Admin dashboard",
          "Payment integration",
          "Database",
          "Product management",
          "Booking system",
          "AI integration",
          "Contact forms",
          "Analytics",
          "Other",
        ], { required: true }),
        f.text("websiteFeaturesOther", "Describe any additional or custom features", {
          optional: true,
          visibleWhen: (a) => Array.isArray(a.websiteFeatures) && a.websiteFeatures.includes("Other"),
          placeholder: "List any custom integrations, CMS, or workflows…",
        }),
      ],
    },
    {
      id: "web-design-scale",
      title: "Design direction, branding & scale",
      subtitle: "Share aesthetic references, brand identity status, and page scope.",
      fields: [
        f.textarea("designReference", "Do you have a preferred design reference?", {
          optional: true,
          placeholder: "Paste URLs or describe websites/studios whose look and motion feel right…",
        }),
        f.textarea("brandingPreferences", "Do you have branding, logo and colour preferences?", {
          optional: true,
          placeholder: "Share existing brand guidelines, colours, typography, or mention if you need branding too…",
        }),
        f.chips("expectedPages", "What is your expected number of pages?", ["1 – 3 pages (Landing / Microsite)", "4 – 7 pages", "8 – 15 pages", "15+ pages / Dynamic app", "Not Sure"], {
          required: true,
        }),
      ],
    },
    referencesStep({
      title: "Upload references, briefs, or screenshots",
      subtitle: "Attach sitemaps, brand decks, screenshots, or documents (optional).",
      allowDocuments: true,
    }),
    budgetDeadlineStep({ deadlineLabel: "Target launch date" }),
  ],

  // 18. UI/UX Design (follows Example 4!)
  "ui-ux-design": [
    {
      id: "uiux-platform",
      title: "Product & target audience",
      subtitle: "Define the platform, product purpose, and who uses it.",
      fields: [
        f.chips("uiuxPlatform", "Website, mobile application, or software interface?", ["Website", "Mobile Application", "Desktop / SaaS Software Interface", "Cross-Platform Ecosystem"], {
          required: true,
        }),
        f.textarea("productAbout", "What is the product about?", {
          required: true,
          placeholder: "Describe the core problem it solves and its key workflows…",
        }),
        f.text("targetAudience", "Who is the target audience?", {
          required: true,
          placeholder: "e.g. Creative directors, university students, boutique shoppers…",
        }),
      ],
    },
    {
      id: "uiux-scope",
      title: "Screens, style & deliverables",
      fields: [
        f.chips("screenCount", "Estimated number of screens", ["1 – 5 screens", "6 – 15 screens", "16 – 30 screens", "30+ screens", "Not Sure"], {
          required: true,
        }),
        f.text("designStyle", "Required design style", {
          required: true,
          placeholder: "e.g. Editorial luxury minimal, crisp Swiss grid, dark atmospheric…",
        }),
        f.chips("hasWireframes", "Do you have existing wireframes?", ["Yes, ready to share", "Rough sketches only", "No — starting from scratch"], {
          required: true,
        }),
        f.chips("prototypeReq", "Interactive prototype requirements?", ["Click-through Figma prototype", "Micro-interaction motion specs", "Static screens only", "Not Sure"], {
          required: true,
        }),
        f.chips("designSystemReq", "Design system requirements?", ["Full component library & tokens", "Basic styleguide (type + colour)", "Not needed"], {
          required: true,
        }),
        f.textarea("referenceApps", "Reference applications or websites (optional)", {
          optional: true,
          placeholder: "Share apps or websites whose UX clarity you admire…",
        }),
      ],
    },
    referencesStep({
      title: "Upload wireframes, flows, or briefs",
      subtitle: "Attach existing wireframes, PRDs, or inspiration screenshots (optional).",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],

  // 19. Mobile Application Design
  "mobile-app-design": [
    {
      id: "mobile-platform",
      title: "Mobile platforms & product vision",
      fields: [
        f.multiChips("mobilePlatforms", "Target platforms", ["iOS", "Android", "Cross-platform (iOS & Android)", "Tablet / iPad"], {
          required: true,
        }),
        f.textarea("productAbout", "What does the mobile application do?", {
          required: true,
          placeholder: "Describe the app concept, primary user goal, and experience…",
        }),
        f.multiChips("coreUserFlows", "Key user flows & functionality", [
          "Onboarding & Auth",
          "Feed / Discovery",
          "Booking / Scheduling",
          "E-commerce / Checkout",
          "Messaging / Community",
          "Camera / Media Creation",
          "AI Assistant",
          "Profile & Settings",
        ], { required: true }),
      ],
    },
    {
      id: "mobile-specs",
      title: "Screen count, style & prototype",
      fields: [
        f.chips("screenCount", "Estimated screen count", ["Up to 10 screens", "10 – 25 screens", "25 – 50 screens", "50+ screens", "Not Sure"], {
          required: true,
        }),
        f.chips("mobileTheme", "Visual direction", ["Light Editorial", "Dark Atmospheric", "System Native (iOS HIG / Material)", "Custom Brand-Led", "Not Sure"], {
          required: true,
        }),
        f.chips("prototypeReq", "Interactive prototype needed?", ["Yes — full interactive Figma prototype", "Static screen handoff only", "Not Sure"], {
          required: true,
        }),
      ],
    },
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 20. Digital Mockups
  "digital-mockups": [
    {
      id: "mockup-brief",
      title: "Product & mockup specifications",
      subtitle: "Stage your artwork, packaging, or digital product in a believable environment.",
      fields: [
        f.text("mockupProduct", "What product or design is being showcased?", {
          required: true,
          placeholder: "e.g. Framed canvas print, skincare box, mobile app UI, apparel…",
        }),
        f.chips("mockupType", "Mockup type", ["Device (Phone / Laptop / Tablet)", "Packaging & Print", "Framed Art / Interior Wall", "Apparel / Merchandise", "Editorial Book / Magazine", "Custom 3D Scene"], {
          required: true,
        }),
        f.text("presentationEnv", "Presentation environment & lighting", {
          required: true,
          placeholder: "e.g. Sunlit travertine plinth, dark gallery wall, studio flat-lay…",
        }),
        f.text("mockupDimensions", "Output dimensions / aspect ratios", {
          required: true,
          placeholder: "e.g. 4K 16:9 hero + 1:1 square product shots",
        }),
        f.select("mockupCount", "Number of mockup angles / scenes", ["1 – 3 scenes", "4 – 8 scenes", "8+ scenes"], { required: true }),
      ],
    },
    referencesStep({
      title: "Upload your artwork, labels, or reference scenes",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],

  // 21. Logo and Brand Identity Design
  "logo-brand-identity": [
    {
      id: "brand-foundation",
      title: "Brand identity & audience",
      subtitle: "A lasting mark starts with clear positioning and character.",
      fields: [
        f.text("brandName", "Brand / studio / company name", { required: true, placeholder: "Exact name as it should appear…" }),
        f.text("tagline", "Tagline or descriptor (optional)", { optional: true, placeholder: "Optional sub-line or motto…" }),
        f.text("industry", "Industry / niche", { required: true, placeholder: "e.g. Fine hospitality, sustainable fashion, architectural firm…" }),
        f.textarea("targetAudience", "Who is your target audience & what should they feel?", {
          required: true,
          placeholder: "Describe your ideal customer and the impression your brand should leave…",
        }),
      ],
    },
    {
      id: "brand-direction",
      title: "Visual direction & deliverables",
      fields: [
        f.chips("logoType", "Logo style preference", ["Wordmark / Typography", "Monogram / Crest", "Icon + Wordmark", "Abstract Symbol", "Open to Studio Recommendation"], {
          required: true,
        }),
        f.multiChips("brandDeliverables", "What identity deliverables do you need?", [
          "Primary & Secondary Logos",
          "Colour Palette & Typography System",
          "Brand Guidelines Book",
          "Business Card & Stationery",
          "Social Media Kit",
          "Packaging Elements",
        ], { required: true }),
        f.text("colourPreferences", "Colour & aesthetic direction (optional)", {
          optional: true,
          placeholder: "e.g. Warm ivory, charcoal, antique gold — or colours to avoid",
        }),
      ],
    },
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 22. Poster and Graphic Design
  "poster-graphic-design": [
    {
      id: "graphic-spec",
      title: "Format, purpose & dimensions",
      subtitle: "Design built for visual impact in print or on screen.",
      fields: [
        f.chips("graphicPurpose", "Primary purpose", ["Film / Theatre Key Art", "Exhibition / Event Poster", "Music / Album Visual", "Commercial Campaign", "Personal / Wall Art Poster", "Other"], {
          required: true,
        }),
        f.chips("deliveryOutput", "Deliverable format", ["Print-Ready Digital Files", "Printed Physical Posters Delivered", "Both Digital & Physical Print"], {
          required: true,
        }),
        f.dimensions("dimensions", "Poster / graphic dimensions", ["A3 (29.7 × 42 cm)", "A2 (42 × 59.4 cm)", "18 × 24 in", "24 × 36 in", "Digital 4K Vertical", "Custom Dimensions"]),
        f.textarea("requiredContent", "Exact text, credits, or information to include", {
          required: true,
          placeholder: "Title, dates, venue, credits, or copy that must appear on the design…",
        }),
      ],
    },
    subjectConceptStep({
      representLabel: "Visual mood and composition idea",
      ideaLabel: "Any typography or illustration style preferences?",
    }),
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 23. Social Media Creative Design
  "social-media-design": [
    {
      id: "social-scope",
      title: "Social platforms & campaign scope",
      fields: [
        f.multiChips("socialPlatforms", "Target platforms", ["Instagram Feed & Carousels", "Instagram / TikTok Reels Covers & Stories", "LinkedIn", "YouTube Thumbnails", "X / Twitter", "Pinterest"], {
          required: true,
        }),
        f.chips("socialPackage", "Deliverable format", ["Single Campaign Set (5–10 creatives)", "Monthly Content Pack (15–30 creatives)", "Reusable Editable Templates", "Launch Announcement Kit"], {
          required: true,
        }),
        f.textarea("campaignGoal", "What is the campaign or account about?", {
          required: true,
          placeholder: "Describe your brand voice, upcoming launch, or visual consistency goals…",
        }),
        f.text("brandAssetsNote", "Existing brand fonts / colours (optional)", {
          optional: true,
          placeholder: "Mention any existing guidelines or handles…",
        }),
      ],
    },
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 24. Presentation and Editorial Design
  "presentation-editorial": [
    {
      id: "editorial-scope",
      title: "Publication or presentation details",
      fields: [
        f.chips("editorialType", "Project format", ["Investor / Pitch Deck", "Brand Lookbook / Catalogue", "Magazine / Editorial Spread", "Coffee-Table Book Layout", "Annual / Impact Report", "Academic / Keynote Presentation"], {
          required: true,
        }),
        f.chips("deliveryOutput", "Delivery format", ["Digital (PDF / PowerPoint / Keynote / Figma)", "Print-Ready Press Files", "Printed Physical Copies"], {
          required: true,
        }),
        f.chips("pageSlideCount", "Approximate slide or page count", ["1 – 10", "11 – 25", "26 – 50", "50+", "Not Sure"], {
          required: true,
        }),
        f.chips("contentReadiness", "Is your written copy & imagery ready?", ["All text and images ready", "Text ready, need imagery/art direction", "Drafting content now"], {
          required: true,
        }),
      ],
    },
    subjectConceptStep({
      representLabel: "Who is the audience and what tone should the layout project?",
      ideaLabel: "Any specific visual motifs, grid preferences, or section notes?",
    }),
    referencesStep({
      title: "Upload draft decks, manuscripts, or brand assets",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],

  // 25. Custom Digital Creative Projects
  "custom-digital-creative": [
    {
      id: "digital-custom-scope",
      title: "Project discipline & vision",
      subtitle: "Tell us about the digital experience, interactive artwork, or experimental medium you want to build.",
      fields: [
        f.multiChips("digitalDisciplines", "Disciplines involved", [
          "Interactive Web Visual / WebGL",
          "Digital Concept Art",
          "Motion / Loop Visual",
          "Generative Art System",
          "AI-Assisted Creative Direction",
          "AR / Spatial Concept",
          "Other",
        ], { required: true }),
        f.textarea("subjectRepresent", "Describe your custom digital project in detail", {
          required: true,
          placeholder: "What should it do, look like, and evoke for the viewer?",
        }),
        f.text("technicalConstraints", "Technical environment or delivery format (optional)", {
          optional: true,
          placeholder: "e.g. MP4 4K loop, React component, Three.js scene, high-res print stills…",
        }),
      ],
    },
    referencesStep({ allowDocuments: true }),
    budgetDeadlineStep(),
  ],

  // 26. Something Else / Custom Request
  "custom-request": [
    {
      id: "custom-project-brief",
      title: "Tell us about your custom vision",
      subtitle: "Whatever discipline or blend of crafts your idea calls for, describe it freely here.",
      fields: [
        f.text("customProjectTitle", "Give your project a short title", {
          required: true,
          placeholder: "e.g. Hand-painted wearable jacket, sculptural installation, bespoke keepsake…",
        }),
        f.textarea("subjectRepresent", "Comprehensive project description", {
          required: true,
          placeholder: "Share everything: what you want created, materials or tools imagined, how it will be used or experienced…",
        }),
        f.chips("deliveryOutput", "Expected deliverable type", ["Physical Piece (Shipped / Studio Pickup)", "Digital Deliverable", "Both Physical & Digital", "Not Sure Yet"], {
          required: true,
        }),
        f.text("customDimensions", "Dimensions, scale, or technical specs (optional)", {
          optional: true,
          placeholder: "Size, duration, quantity, or format requirements if known…",
        }),
      ],
    },
    referencesStep({
      title: "Reference materials & inspirations",
      subtitle: "Upload photos, sketches, PDFs, or examples that illustrate what you have in mind (optional).",
      allowDocuments: true,
    }),
    budgetDeadlineStep(),
  ],
};

export function getCategoryQuestionnaireSteps(category) {
  if (!category) return [];
  return CATEGORY_FLOWS[category.id] || CATEGORY_FLOWS["custom-request"];
}

export function isFieldVisible(field, answers = {}) {
  if (typeof field.visibleWhen !== "function") return true;
  return Boolean(field.visibleWhen(answers));
}

export function requiresPhysicalDelivery(category, answers = {}) {
  if (!category) return false;
  if (category.deliveryMode === "physical") return true;
  if (category.deliveryMode === "digital") return false;
  const output = answers.deliveryOutput || "";
  return /physical|original|printed/i.test(output);
}

/**
 * Returns the complete dynamic wizard steps for the current draft:
 * [0: Category Selection, ...Dynamic Category Steps..., Idea Board Step, Customer Details, Final Review, Confirmation]
 */
export function buildWizardSteps(category) {
  const baseStart = [
    {
      id: "category",
      kind: "category",
      title: "What would you like us to create?",
      subtitle: "Enter the Citadel Chronicles studio. Select the discipline that best fits your commission.",
    },
  ];

  if (!category) {
    return baseStart;
  }

  const domainSteps = getCategoryQuestionnaireSteps(category);

  // Place Idea Board pathway right after the concept/story or references step
  // (specifically, right before budget-deadline if present, so the customer has already described their idea).
  const budgetIdx = domainSteps.findIndex((s) => s.id === "budget-deadline");
  const ideaBoardStep = {
    id: "ideaboard-pathway",
    kind: "ideaboard",
    title: "Want to visualise your idea before placing the commission?",
    subtitle:
      "Continue directly with your brief, or step into the Citadel Idea Board to sketch a rough layout, composition, or visual note.",
    optionalStep: true,
  };

  let orderedDomain = [...domainSteps];
  if (budgetIdx > -1) {
    orderedDomain.splice(budgetIdx, 0, ideaBoardStep);
  } else {
    orderedDomain.push(ideaBoardStep);
  }

  return [
    ...baseStart,
    ...orderedDomain,
    {
      id: "customer",
      kind: "customer",
      title: "Your details & delivery",
      subtitle: "Share how our studio can reach you and where finished physical works should be sent.",
    },
    {
      id: "review",
      kind: "review",
      title: "Commission dossier & review",
      subtitle: "Review every detail of your brief before submitting it to Citadel Chronicles.",
    },
    {
      id: "confirmation",
      kind: "confirmation",
      title: "Your creative vision has reached Citadel Chronicles",
      noFooter: true,
    },
  ];
}

export function validateDynamicStep(step, answers = {}) {
  if (!step || !step.fields) return null;
  for (const field of step.fields) {
    if (!isFieldVisible(field, answers)) continue;
    if (!field.required) continue;

    const val = answers[field.id];
    if (field.type === "dimensions") {
      const preset = val?.preset || "";
      if (!preset) {
        return `Please choose an option for "${field.label}".`;
      }
      if (preset === "Custom Dimensions") {
        if (!val?.width || !val?.height) {
          return "Please enter both width and height for your custom dimensions.";
        }
      }
      continue;
    }
    if (Array.isArray(val)) {
      if (val.length === 0) return `Please select at least one option for "${field.label}".`;
      continue;
    }
    if (!String(val || "").trim()) {
      return `Please complete "${field.label}" to continue.`;
    }
  }
  return null;
}

export function validateCustomerStep(customer, needsDelivery) {
  if (!customer.fullName.trim()) return "Please enter your full name.";
  if (!customer.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
    return "Please enter a valid email address.";
  }
  if (!customer.phone.trim() || customer.phone.replace(/\D/g, "").length < 6) {
    return "Please enter a valid phone number.";
  }
  if (!customer.city.trim() || !customer.country.trim()) {
    return "Please enter both your city and country.";
  }
  if (!customer.preferredCommunication) {
    return "Please select your preferred method of communication.";
  }
  if (needsDelivery && !customer.deliveryAddress.trim()) {
    return "Please enter your delivery address since this commission includes physical delivery.";
  }
  return null;
}

export function formatFieldValue(field, val) {
  if (val === undefined || val === null || val === "") return "";
  if (field.type === "dimensions") {
    if (!val.preset) return "";
    if (val.preset === "Custom Dimensions") {
      return `Custom: ${val.width || "?"} × ${val.height || "?"} ${val.unit || "in"}`;
    }
    return val.preset;
  }
  if (Array.isArray(val)) return val.join(", ");
  return String(val);
}
