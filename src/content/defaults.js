/**
 * Built-in content. The public site renders exactly this until the administrator publishes
 * changes from Admin → Website Content (stored in the `site_content` table and merged over these).
 */
export const STUDIO_LINKS_DEFAULT = {
  whatsapp: 'https://wa.me/+919007155435',
  instagram: 'https://www.instagram.com/citadelchroniclesartstudio/',
  facebook: 'https://www.facebook.com/profile.php?id=61587032856823',
  linkedin: 'https://www.linkedin.com/in/anish-de-08932733b/',
  youtube: '',
};

const featuredWorks = [
  {
    title: 'The Kid',
    subtitle: 'A poster design for Charlie Chaplin’s “The Kid”',
    description:
      'Pen sketch on A3 size paper, created as a part of a poster design project for the movie “The Kid” by Charlie Chaplin. The artwork captures the essence of the film’s themes of innocence, resilience, and the bond between a child and a tramp. The intricate details and expressive lines bring the characters to life, evoking a sense of nostalgia and emotion that resonates with viewers familiar with this classic cinematic masterpiece.',
    image: '/creators crest/paintings/1.jpg',
  },
  {
    title: 'Amaze',
    subtitle: 'Photography from the series RAIN',
    description:
      'Photography from the series “RAIN” — a collection of evocative images that explore the beauty and emotion of rain through a creative lens. Each photograph captures the interplay of light, water, and atmosphere, transforming ordinary rainy scenes into extraordinary visual narratives. The series invites viewers to find wonder in the mundane, showcasing how rain can evoke feelings of nostalgia, serenity, and introspection while highlighting the artistic potential of everyday moments.',
    image: '/creators crest/RAIN/4.png',
  },
  {
    title: 'Haze',
    subtitle: 'Photography from the series SKY',
    description:
      'Clicked near Prinsep Ghat, Kolkata, this photograph from the series “SKY” captures the ethereal beauty of a hazy sky at dusk. The image portrays a serene and dreamlike atmosphere, where the soft hues of the setting sun blend with the misty air, creating a captivating visual experience. The interplay of light and shadow in this photograph evokes a sense of tranquility and introspection, inviting viewers to find beauty in the fleeting moments of nature’s canvas.',
    image: '/creators crest/SKY/17.png',
  },
  {
    title: 'Interpretation of Dreams',
    subtitle: 'Thumbnail of a PowerPoint presentation',
    description:
      'Edited a scene from Interstellar for a school English project on Interpretation of Dreams and fantasies. A scene from the movie where the main character is in a dream world and is trying to find his way back to reality. The artwork captures the surreal and otherworldly atmosphere of the scene, with a blend of vibrant colors and abstract elements that evoke a sense of wonder and mystery. This piece serves as a visual representation of the complex themes explored in the project, inviting viewers to delve into the depths of the subconscious mind and explore the boundaries between dreams and reality.',
    image: '/creators crest/PPT1.png',
  },
  {
    title: 'Pone',
    subtitle: 'Photography from the series TIME',
    description:
      'Depicting the power of insignificance over prosperous power and wealth. The photograph captures a lone figure standing amidst a vast, desolate landscape (the chessboard), symbolizing the resilience and strength of the individual in the face of overwhelming odds. The stark contrast between the Pone and the expansive surroundings evokes a sense of vulnerability and determination, suggesting life like a chessboard.',
    image: '/creators crest/TIME/8.png',
  },
  {
    title: 'Rasta',
    subtitle: 'Photography from the series RAIN',
    description:
      'The image shows deep emotions of the two boys on the bicycle returning home. Their faces show deep satisfaction, even in the pouring rain; they are happy and content. The image captures the essence of childhood joy and the simple pleasures of life, even in the midst of a storm. The vibrant colors and dynamic composition evoke a sense of movement and energy, inviting viewers to relive their own memories of carefree moments and the beauty of finding happiness in unexpected places.',
    image: '/creators crest/RAIN/6.png',
  },
  {
    title: 'Avida',
    subtitle: 'Photography from the series LILA',
    description:
      'Life and memories: the transience of life and the permanence of memories. The playfulness in the child’s eyes shows the innocence and joy of childhood, making the viewer reminisce about their own childhood memories. The photograph captures a moment of pure happiness and carefree spirit, reminding the viewers of their loss, the loss of childhood, the loss of innocence, the loss of joy, the loss of memories, the loss of life. The vibrant colors and dynamic composition evoke a sense of movement and energy, inviting viewers to relive their own memories of carefree moments and the beauty of finding happiness in unexpected places.',
    image: '/creators crest/LILA/1.png',
  },
  {
    title: 'Akla',
    subtitle: 'Photography from the series RAIN',
    description:
      'Depicts deep emotions of loneliness and the theme “akla cholo re”. The image captures a solitary figure walking alone in the pouring rain. The composition evokes a sense of melancholy and introspection, inviting viewers to contemplate the themes of solitude and the human experience of being alone in a vast world. The interplay of light and shadow, along with the muted color palette, enhances the emotional impact of the photograph, making it a poignant representation of loneliness in the midst of nature’s elements.',
    image: '/creators crest/RAIN/5.png',
  },
  {
    title: 'Speed',
    subtitle: 'A photograph about speed',
    description:
      'Speed is a photograph that captures the essence of motion and velocity, showcasing a dynamic scene where the subject is in rapid movement. The image evokes a sense of adrenaline and excitement, with blurred backgrounds and sharp focus on the subject to emphasize the sensation of speed. The composition and use of light further enhance the feeling of momentum, making it a visually striking representation of the thrill and energy associated with high-speed action.',
    image: '/creators crest/CITADEL (1).png',
  },
];

const collectionTiles = [
  {
    image: '/creators crest/paintings/11.jpg',
    title: 'Paintings',
    subtitle: 'Pen, ink and paint on paper and canvas',
    handle: 'Browse',
    url: '/gallery?view=collections',
    borderColor: '#c9a24d',
    gradient: 'linear-gradient(165deg, #ffffff, #f6efdd)',
  },
  {
    image: '/creators crest/TIME/5.png',
    title: 'Photography',
    subtitle: 'Series RAIN, SKY, TIME and LILA',
    handle: 'Browse',
    url: '/gallery?view=collections',
    borderColor: '#121212',
    gradient: 'linear-gradient(165deg, #ffffff, #efefef)',
  },
  {
    image: '/creators crest/TIME/18.png',
    title: 'Digital art',
    subtitle: 'Edits, posters and concept pieces',
    handle: 'Browse',
    url: '/gallery',
    borderColor: '#8f6a1c',
    gradient: 'linear-gradient(165deg, #ffffff, #f3e6c3)',
  },
  {
    image: '/creators crest/model.jpeg',
    title: 'Custom works',
    subtitle: 'Commission a piece made for you',
    handle: 'Order',
    url: '/order',
    borderColor: '#c9a24d',
    gradient: 'linear-gradient(165deg, #ffffff, #fbf3dc)',
  },
];

const team = [
  {
    name: 'Anish De',
    role: 'CEO / Founder, Citadel Chronicles Art Studio',
    image: '/creators crest/ANISH DE.jpg',
    bio: 'He is the one who started it all. Anish is a visionary artist and entrepreneur with a passion for creativity and innovation. With a background in fine arts and a keen eye for detail, he founded Citadel Chronicles Art Studio to create a platform where artists can thrive and connect with audiences worldwide. Anish’s leadership and artistic vision have been instrumental in shaping the studio’s unique identity and fostering a community of talented creators.',
    whatsapp: 'https://wa.me/+919007155435',
  },
  {
    name: 'Tania De',
    role: 'Graphic designer',
    image: '/creators crest/MAA.png',
    bio: 'She is one of the most experienced and talented members of our team. Tania is a skilled graphic designer with a passion for visual storytelling and a keen eye for detail. With a background in digital design and a flair for creativity, she brings a unique perspective to every project she works on. Tania’s expertise allows her to create visually stunning and impactful designs that effectively communicate the essence of our brand and resonate with our audience.',
    whatsapp: 'https://wa.me/+918017968388',
  },
];

const pillars = [
  {
    icon: 'palette',
    title: 'Creative artistry',
    text: 'From traditional paintings to modern digital creations, every artwork is crafted with imagination, precision, and emotional depth.',
  },
  {
    icon: 'camera',
    title: 'Cinematic photography',
    text: 'We capture stories, emotions, and moments through visually striking photography inspired by cinematic aesthetics.',
  },
  {
    icon: 'sparkles',
    title: 'Custom creations',
    text: 'Citadel Chronicles creates personalized artistic experiences, handcrafted décor, and unique visual concepts tailored to individuality.',
  },
  {
    icon: 'book',
    title: 'Vision & storytelling',
    text: 'Every design and artwork is built around storytelling, transforming imagination into meaningful visual experiences.',
  },
];

export const HOME_SECTIONS = [
  ['hero', 'Hero'], ['announcement', 'Announcement bar'], ['marquee', 'Scrolling text'], ['about', 'About the studio'],
  ['works', 'Selected works'], ['collections', 'Collection tiles'], ['featuredArtworks', 'Featured artworks (from Gallery)'],
  ['featuredArtists', 'Featured artists (from Artists)'], ['team', 'Meet the team'], ['pillars', 'Pillars'], ['map', 'Location'],
];

export const DEFAULTS = {
  home: {
    order: ['hero', 'announcement', 'marquee', 'about', 'works', 'collections', 'featuredArtworks', 'featuredArtists', 'team', 'pillars', 'map'],
    hidden: ['announcement', 'featuredArtworks', 'featuredArtists'],
    announcement: { text: '', link: '' },
    hero: {
      kicker: 'Art studio in Kolkata', title: 'Citadel Chronicles',
      subtitle: 'Paintings, photography, digital art and custom commissions, made with an eye for emotion and story.',
      primaryLabel: 'Explore the gallery', primaryHref: '/gallery', secondaryLabel: 'Start a commission', secondaryHref: '/order',
    },
    marquee: [
      { text: 'Paintings Photography Digital art', direction: 1, speed: 70 },
      { text: 'Commissions Collectibles Décor', direction: -1, speed: 55 },
    ],
    about: {
      logo: '/creators crest/Untitled design.png', tagline: 'Art, innovation and expression',
      paragraphs: [
        'Citadel Chronicles Art Studio is a creative space where imagination, storytelling, and artistic craftsmanship come together to create visually captivating experiences.',
        'Our studio specializes in paintings, digital art, photography, handcrafted décor, customized art pieces, and innovative creative projects that blend modern aesthetics with timeless artistic value.',
        'Every creation at Citadel Chronicles is designed to evoke emotion, inspire creativity, and transform ordinary ideas into extraordinary visual experiences. From detailed canvas paintings and cinematic photography to artistic lifestyle products and experimental concepts, we believe art should not only be seen — it should be felt.',
        'Our mission is to build a platform where creativity has no boundaries, allowing unique artistic visions to connect with people through elegance, originality, and meaningful storytelling.',
      ],
      primaryLabel: 'Enter the gallery', primaryHref: '/gallery', secondaryLabel: 'About the studio', secondaryHref: '/about',
    },
    worksHeading: { title: 'Selected works', sub: 'Scroll to stack through recent pieces. Tap an image to see it full size.' },
    works: featuredWorks,
    worksButton: { label: 'View the gallery', href: '/gallery' },
    collectionsHeading: { title: 'Collections', sub: 'Move your cursor across the grid and the colour follows it.' },
    collectionTiles,
    teamHeading: { title: 'Meet the team' },
    team,
    pillarsHeading: { title: 'Inside Citadel Chronicles', sub: 'The vision, craft and philosophy behind the studio and its work.' },
    pillars,
    map: { image: '/creators crest/studio.jpg', label: 'Kolkata, West Bengal, India', url: 'https://www.google.com/maps/place/Citadel+Chronicles+Art+Studio/@22.461442,88.3707351,17z/data=!3m1!4b1!4m6!3m5!1s0x3a02710049d5f7ef:0x661b2dfebff93f7c!8m2!3d22.461442!4d88.37331!16s%2Fg%2F11yyfwvkx1', cta: 'Open in Google Maps' },
    custom: [],
  },
  about: {
    title: 'About', intro: 'The story behind Citadel Chronicles.',
    image: '/creators crest/studio.jpg',
    paragraphs: [
      'Citadel Chronicles Art Studio is a creative space where imagination, storytelling, and artistic craftsmanship come together to create visually captivating experiences.',
      'Our studio specializes in paintings, digital art, photography, handcrafted décor, customized art pieces, and innovative creative projects that blend modern aesthetics with timeless artistic value.',
    ],
    mission: 'Our mission is to build a platform where creativity has no boundaries, allowing unique artistic visions to connect with people through elegance, originality, and meaningful storytelling.',
    vision: '', history: '', team,
  },
  contact: {
    title: 'Contact', intro: 'Tell us about your idea — we’d love to hear from you.',
    email: '', phone: '+91 90071 55435', address: 'Kolkata, West Bengal, India', mapUrl: 'https://www.google.com/maps/place/Citadel+Chronicles+Art+Studio/@22.461442,88.3707351,17z/data=!3m1!4b1!4m6!3m5!1s0x3a02710049d5f7ef:0x661b2dfebff93f7c!8m2!3d22.461442!4d88.37331!16s%2Fg%2F11yyfwvkx1',
    hours: '', note: '', social: STUDIO_LINKS_DEFAULT,
  },
  footer: {
    description: 'A bespoke art studio in Kolkata making paintings, photography, digital art and hand-painted collectibles.',
    copyright: 'Citadel Chronicles Art Studio. All rights reserved.', location: 'Kolkata, West Bengal, India',
    ctaLabel: 'Place an order', ctaHref: '/order', messageLabel: 'Message us',
    columns: [
      { title: 'Explore', links: [{ label: 'Home', href: '/' }, { label: 'Gallery', href: '/gallery' }, { label: 'Artists', href: '/artists' }] },
      { title: 'Studio', links: [{ label: 'About', href: '/about' }, { label: 'Services', href: '/services' }, { label: 'Idea board', href: '/idea-board' }, { label: 'Contact', href: '/contact' },
        { label: 'Join the team', href: 'https://docs.google.com/forms/d/e/1FAIpQLSdsk8M3WXt-Sis93BBgP9jT8LkZB2IST-1Ko2MCpnxpnCC_FA/viewform' }] },
    ],
  },
};

export const DEFAULT_NAV = [
  { label: 'Home', href: '/', is_system: true }, { label: 'Gallery', href: '/gallery', is_system: true },
  { label: 'Artists', href: '/artists' }, { label: 'Services', href: '/services' }, { label: 'About', href: '/about' },
  { label: 'Idea board', href: '/idea-board' }, { label: 'Order', href: '/order', is_system: true },
];
