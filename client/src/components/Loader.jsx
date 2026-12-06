import '../styles/components/Loader.css';

export default function Loader({ label = 'Loading...', fullScreen = false }) {
  return (
    <div className={`loader ${fullScreen ? 'loader--fullscreen' : ''}`} role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <span className="loader__label">{label}</span>
    </div>
  );
}
