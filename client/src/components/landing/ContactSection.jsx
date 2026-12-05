import Icon from '../Icon';
import EnquiryForm from './EnquiryForm';
import { CONTACT_DETAILS } from '../../constants/siteContent';
import '../../styles/components/ContactSection.css';

export default function ContactSection() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="container contact__inner">
        <div className="contact__intro">
          <p className="section-heading__eyebrow">Let&apos;s talk</p>
          <h2 className="contact__title" id="contact-title">
            Get a free marketing plan for your business
          </h2>
          <p className="contact__text">
            Share a few details and a strategist will call you within one working day with ideas
            you can use, even if you don&apos;t hire us.
          </p>

          <address className="contact__details">
            <a className="contact__detail" href={`mailto:${CONTACT_DETAILS.email}`}>
              <Icon name="mail" size={18} /> {CONTACT_DETAILS.email}
            </a>
            <a className="contact__detail" href={`tel:${CONTACT_DETAILS.phone.replace(/\s/g, '')}`}>
              <Icon name="phone" size={18} /> {CONTACT_DETAILS.phone}
            </a>
            <span className="contact__detail">
              <Icon name="mapPin" size={18} /> {CONTACT_DETAILS.address}
            </span>
          </address>
        </div>

        <div className="contact__card">
          <h3 className="contact__form-title">Send us an enquiry</h3>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
