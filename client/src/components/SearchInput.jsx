import Icon from './Icon';
import '../styles/components/SearchInput.css';

/** Search box with an icon and a real (visually hidden) label for screen readers. */
export default function SearchInput({ id, label, value, onChange, placeholder }) {
  return (
    <div className="search-input">
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <Icon name="search" size={18} className="search-input__icon" />
      <input
        id={id}
        name={id}
        type="search"
        className="search-input__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  );
}
