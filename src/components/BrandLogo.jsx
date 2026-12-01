import logoBlack from '../assets/logo_nobg_black.png';
import logoWhite from '../assets/logo_nobg_white.png';
import { usePersonalization } from '../context/PersonalizationContext';
import './BrandLogo.css';

export default function BrandLogo({ alt = 'Citadel Chronicles Art Studio', className = '', tone = 'auto' }) {
  const { effectiveAppearance } = usePersonalization();
  const src = tone === 'light' || (tone === 'auto' && effectiveAppearance === 'dark')
    ? logoWhite
    : logoBlack;

  return <img className={`brand-logo ${className}`.trim()} src={src} alt={alt} />;
}
