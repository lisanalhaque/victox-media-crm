import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import useForm from '../hooks/useForm';
import { useAuth } from '../context/AuthContext';
import { HOME_BY_ROLE } from '../constants';
import { validateLogin } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors';
import '../styles/pages/LoginPage.css';

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const { values, errors, setErrors, handleChange } = useForm({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Logged in (already, or just now): go to the page they wanted, else their role's home.
  // A successful login() sets `user`, so this same line handles the post-login redirect.
  if (user) return <Navigate to={location.state?.from || HOME_BY_ROLE[user.role]} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateLogin(values);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await login(values); // re-render then redirects (see above)
    } catch (error) {
      setErrors(getFieldErrors(error));
      setServerError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-page__card" aria-labelledby="login-title">
        <Link to="/" className="login-page__brand" aria-label="Back to VICTOX MEDIA home">
          <BrandLogo />
        </Link>
        <h1 className="login-page__title" id="login-title">
          Sign in to the CRM
        </h1>
        <p className="login-page__subtitle">For the VICTOX MEDIA team only.</p>

        {serverError && (
          <p className="form-alert" role="alert">
            <Icon name="alert" size={18} /> {serverError}
          </p>
        )}

        <form className="login-page__form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            required
            autoFocus
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <button type="submit" className="btn btn--primary btn--large btn--block" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <Link to="/" className="login-page__back">
          <Icon name="arrowLeft" size={16} /> Back to website
        </Link>
      </section>
    </main>
  );
}
