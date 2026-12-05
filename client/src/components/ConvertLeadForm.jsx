import { useState } from 'react';
import FormField from './FormField';
import useForm from '../hooks/useForm';
import { clientApi } from '../services/api';
import { validateConvertLead } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';

/**
 * Turns a lead into a client. Contact details are copied from the lead on the server;
 * here we only ask for what a lead does not have: company name and industry.
 */
export default function ConvertLeadForm({ lead, onConverted, onCancel }) {
  const { values, errors, setErrors, handleChange } = useForm({ companyName: '', industry: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateConvertLead(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await clientApi.convertLead(lead._id, values);
      onConverted();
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
      <p className="convert-lead__summary">
        <strong>{lead.name}</strong> ({lead.email}, {lead.phone}) will become the contact person.
      </p>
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
          label="Industry"
          name="industry"
          placeholder="e.g. Healthcare"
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
          {isSaving ? 'Converting...' : 'Convert to client'}
        </button>
      </div>
    </form>
  );
}
