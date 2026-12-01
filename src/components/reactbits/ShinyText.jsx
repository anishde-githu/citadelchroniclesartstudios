import './ShinyText.css';

/** ShinyText — a band of light sweeps across the text. */
export default function ShinyText({ text, speed = 3.2, className = '', color, shine, as: Tag = 'span' }) {
  return (
    <Tag
      className={`shiny-text ${className}`.trim()}
      style={{
        '--shiny-speed': `${speed}s`,
        ...(color ? { '--shiny-base': color } : null),
        ...(shine ? { '--shiny-light': shine } : null),
      }}
    >
      {text}
    </Tag>
  );
}
