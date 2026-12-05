import { useState } from 'react';
import FormField from './FormField';
import useForm from '../hooks/useForm';
import { validateClient } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';

const EMPTY_CLIENT = { companyName: '', contactPerson: '', email: '', phone: '', industry: '' };

/**
 * Create / edit form for a client. The parent decides what "save" does
 * (create or update), so this component only handles the form itself.
 */
export default function ClientForm({ initialClient, onSave, onCancel }) {
  const startValues = initialClient
    ? {
        companyName: initialClient.companyName,
        contactPerson: initialClient.contactPerson,
        email: initialClient.email,
        phone: initialClient.phone,
        industry: initialClient.industry || '',
      }
    : EMPTY_CLIENT;

  const { values, errors, setErrors, handleChange } = useForm(startValues);
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateClient(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(values);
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
          label="Company name"
          name="companyName"
          autoComplete="organization"
          value={values.companyName}
          onChange={handleChange}
          error={errors.companyName}
          required
        />
        <FormField
          label="Contact person"
          name="contactPerson"
          autoComplete="name"
          value={values.contactPerson}
          onChange={handleChange}
          error={errors.contactPerson}
          required
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <FormField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
          required
        />
        <FormField
          className="form-grid__full"
          label="Industry"
          name="industry"
          placeholder="e.g. Real Estate"
          value={values.industry}
          onChange={handleChange}
          error={errors.industry}
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? 'Saving...' : initialClient ? 'Save changes' : 'Add client'}
        </button>
      </div>
    </form>
  );
}
