import '../styles/components/FormField.css';

/**
 * Label + input/select/textarea + error message, wired up for accessibility:
 * the label points at the input (htmlFor/id) and the error is announced via aria-describedby.
 *
 * as="select" expects `options` as strings or { value, label } objects.
 */
export default function FormField({
  label,
  name,
  as = 'input',
  type = 'text',
  options = [],
  placeholder,
  error,
  hint,
  className = '',
  ...inputProps
}) {
  const fieldId = inputProps.id || `field-${name}`;
  const messageId = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  const sharedProps = {
    id: fieldId,
    name,
    className: `form-field__control ${error ? 'form-field__control--invalid' : ''}`,
    'aria-invalid': Boolean(error),
    'aria-describedby': messageId,
    ...inputProps,
  };

  let control;
  if (as === 'select') {
    control = (
      <select {...sharedProps}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : option.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    );
  } else if (as === 'textarea') {
    control = <textarea rows={4} placeholder={placeholder} {...sharedProps} />;
  } else {
    control = <input type={type} placeholder={placeholder} {...sharedProps} />;
  }

  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="form-field__label" htmlFor={fieldId}>
        {label}
        {inputProps.required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {control}
      {error ? (
        <p className="form-field__error" id={messageId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="form-field__hint" id={messageId}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
