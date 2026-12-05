import '../styles/components/BrandLogo.css';

/** VICTOX MEDIA logo mark + wordmark. `light` is for dark backgrounds. */
export default function BrandLogo({ light = false }) {
  return (
    <span className={`brand-logo ${light ? 'brand-logo--light' : ''}`}>
      <svg className="brand-logo__mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect width="64" height="64" rx="14" fill="#0b1b3f" />
        <path d="M16 18h9l7 19 7-19h9L36.5 46h-9z" fill="#ff6b2c" />
      </svg>
      <span className="brand-logo__text">
        VICTOX <span className="brand-logo__accent">MEDIA</span>
      </span>
    </span>
  );
}
