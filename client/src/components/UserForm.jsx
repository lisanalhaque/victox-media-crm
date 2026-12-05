import { useState } from 'react';
import FormField from './FormField';
import useForm from '../hooks/useForm';
import { validateUser } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';

/** Admin form to create a new Marketing Executive account. */
export default function UserForm({ onSave, onCancel }) {
  const { values, errors, setErrors, handleChange } = useForm({ name: '', email: '', password: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateUser(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await onSave({ ...values, role: 'executive' });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setServerError(getErrorMessage(error));
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <p className="form-alert" role="alert">
          {serverError}
        </p>
      )}
      <div className="form-grid">
        <FormField
          className="form-grid__full"
          label="Full name"
          name="name"
          autoComplete="off"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          required
        />
        <FormField
          label="Work email"
          name="email"
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <FormField
          label="Temporary password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters. Share it privately."
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          required
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? 'Creating...' : 'Create executive'}
        </button>
      </div>
    </form>
  );
}
