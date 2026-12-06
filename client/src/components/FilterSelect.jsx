import '../styles/components/FormField.css';

export default function FilterSelect({ id, label, value, onChange, options, allLabel }) {
  return (
    <div className="form-field">
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <select
        id={id}
        name={id}
        className="form-field__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
