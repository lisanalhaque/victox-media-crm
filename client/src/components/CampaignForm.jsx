import { useState } from 'react';
import FormField from './FormField';
import useForm from '../hooks/useForm';
import { CAMPAIGN_STATUSES, PLATFORMS } from '../constants';
import { toDateInputValue } from '../utils/formatters';
import { validateCampaign } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';

const EMPTY_CAMPAIGN = {
  name: '',
  client: '',
  platform: '',
  budget: '',
  status: 'Planned',
  startDate: '',
  endDate: '',
  leadsGenerated: '0',
};

// Converts an API campaign into string values the inputs can show
const toFormValues = (campaign) => ({
  name: campaign.name,
  client: campaign.client?._id || '',
  platform: campaign.platform,
  budget: String(campaign.budget),
  status: campaign.status,
  startDate: toDateInputValue(campaign.startDate),
  endDate: toDateInputValue(campaign.endDate),
  leadsGenerated: String(campaign.leadsGenerated ?? 0),
});

/** Create / edit form for a campaign. `clients` fills the client dropdown. */
export default function CampaignForm({ initialCampaign, clients, onSave, onCancel }) {
  const { values, errors, setErrors, handleChange } = useForm(
    initialCampaign ? toFormValues(initialCampaign) : EMPTY_CAMPAIGN
  );
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const clientOptions = clients.map((client) => ({ value: client._id, label: client.companyName }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateCampaign(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      // Send numbers as numbers and an empty end date as null
      await onSave({
        ...values,
        budget: Number(values.budget),
        leadsGenerated: Number(values.leadsGenerated || 0),
        endDate: values.endDate || null,
      });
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
          label="Campaign name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          required
        />
        <FormField
          label="Client"
          name="client"
          as="select"
          placeholder={clients.length ? 'Choose a client' : 'Add a client first'}
          options={clientOptions}
          value={values.client}
          onChange={handleChange}
          error={errors.client}
          required
        />
        <FormField
          label="Platform"
          name="platform"
          as="select"
          placeholder="Choose a platform"
          options={PLATFORMS}
          value={values.platform}
          onChange={handleChange}
          error={errors.platform}
          required
        />
        <FormField
          label="Budget (INR)"
          name="budget"
          type="number"
          min="0"
          step="500"
          inputMode="numeric"
          value={values.budget}
          onChange={handleChange}
          error={errors.budget}
          required
        />
        <FormField
          label="Status"
          name="status"
          as="select"
          options={CAMPAIGN_STATUSES}
          value={values.status}
          onChange={handleChange}
          error={errors.status}
          required
        />
        <FormField
          label="Start date"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={handleChange}
          error={errors.startDate}
          required
        />
        <FormField
          label="End date"
          name="endDate"
          type="date"
          min={values.startDate || undefined}
          value={values.endDate}
          onChange={handleChange}
          error={errors.endDate}
        />
        <FormField
          label="Leads generated"
          name="leadsGenerated"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={values.leadsGenerated}
          onChange={handleChange}
          error={errors.leadsGenerated}
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? 'Saving...' : initialCampaign ? 'Save changes' : 'Create campaign'}
        </button>
      </div>
    </form>
  );
}
