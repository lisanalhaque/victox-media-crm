import { useState } from 'react';

/**
 * Small form helper shared by every form in the app.
 * Keeps values + errors together and clears a field's error as the user fixes it.
 */
export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }));
  };

  const reset = (nextValues = initialValues) => {
    setValues(nextValues);
    setErrors({});
  };

  return { values, errors, setErrors, handleChange, reset };
}
