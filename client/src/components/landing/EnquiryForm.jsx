import { useState } from 'react';
import FormField from '../FormField';
import Icon from '../Icon';
import useForm from '../../hooks/useForm';
import { leadApi } from '../../services/api';
import { SERVICES } from '../../constants';
import { validateEnquiry } from '../../utils/validation';
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors';

const EMPTY_ENQUIRY = { name: '', email: '', phone: '', serviceInterested: '', message: '' };

/**
 * Public enquiry form. On submit it creates a lead with status "New".
 * Flow: validate locally -> POST /api/leads -> show success or the server's errors.
 */
export default function EnquiryForm() {
  const { values, errors, setErrors, handleChange, reset } = useForm(EMPTY_ENQUIRY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage('');
    setServerError('');

    const validationErrors = validateEnquiry(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await leadApi.createPublic(values);
      setSuccessMessage(response.message);
      reset();
    } catch (error) {
      setErrors(getFieldErrors(error));
      setServerError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} noValidate aria-label="Enquiry form">
      {successMessage && (
        <p className="form-alert form-alert--success" role="status">
          <Icon name="check" size={18} /> {successMessage}
        </p>
      )}
      {serverError && (
        <p className="form-alert" role="alert">
          <Icon name="alert" size={18} /> {serverError}
        </p>
      )}

      <div className="form-grid">
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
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
          inputMode="tel"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
          required
        />
        <FormField
          label="Service interested in"
          name="serviceInterested"
          as="select"
          placeholder="Choose a service"
          options={SERVICES}
          value={values.serviceInterested}
          onChange={handleChange}
          error={errors.serviceInterested}
          required
        />
        <FormField
          className="form-grid__full"
          label="Tell us about your business"
          name="message"
          as="textarea"
          placeholder="What do you want to achieve in the next 3 months?"
          maxLength={1000}
          value={values.message}
          onChange={handleChange}
          error={errors.message}
        />
      </div>

      <button type="submit" className="btn btn--primary btn--large btn--block enquiry-form__submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Send Enquiry'}
      </button>
    </form>
  );
}
