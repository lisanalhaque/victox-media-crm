import { useState } from 'react';
import FormField from './FormField';
import useForm from '../hooks/useForm';
import { leadApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { LEAD_STATUSES } from '../constants';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';

/**
 * Status + notes (+ assignment for admins) for one lead.
 * The parent passes a `key` tied to the lead, so this form resets when the lead reloads.
 */
export default function LeadUpdateForm({ lead, executives, canAssign, onUpdated }) {
  const { showToast } = useToast();
  const { values, errors, setErrors, handleChange } = useForm({
    status: lead.status,
    notes: lead.notes || '',
    assignedTo: lead.assignedTo?._id || '',
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      // Executives may not send assignedTo; the server would reject it
      const changes = canAssign ? values : { status: values.status, notes: values.notes };
      await leadApi.update(lead._id, changes);
      showToast('Lead updated.');
      onUpdated();
    } catch (error) {
      setErrors(getFieldErrors(error));
      showToast(getErrorMessage(error), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const executiveOptions = executives.map((executive) => ({
    value: executive._id,
    label: `${executive.name} (${executive.assignedLeads} leads)`,
  }));

  return (
    <form onSubmit={handleSubmit} noValidate className="lead-update-form">
      {canAssign && (
        <FormField
          label="Assigned executive"
          name="assignedTo"
          as="select"
          placeholder="Unassigned"
          options={executiveOptions}
          value={values.assignedTo}
          onChange={handleChange}
          error={errors.assignedTo}
        />
      )}
      <FormField
        label="Status"
        name="status"
        as="select"
        options={LEAD_STATUSES}
        value={values.status}
        onChange={handleChange}
        error={errors.status}
        required
      />
      <FormField
        label="Notes"
        name="notes"
        as="textarea"
        placeholder="Call summary, next follow-up date, budget discussed..."
        maxLength={2000}
        value={values.notes}
        onChange={handleChange}
        error={errors.notes}
      />
      <button type="submit" className="btn btn--primary btn--block" disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save changes'}
      </button>
    </form>
  );
}
