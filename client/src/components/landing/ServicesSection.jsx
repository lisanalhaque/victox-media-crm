import Icon from '../Icon';
import { SERVICE_CARDS } from '../../constants/siteContent';
import '../../styles/components/ServicesSection.css';

export default function ServicesSection() {
  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="container">
        <header className="section-heading">
          <p className="section-heading__eyebrow">What we do</p>
          <h2 className="section-heading__title" id="services-title">
            Services built around one goal: more customers
          </h2>
        </header>

        <ul className="services__grid">
          {SERVICE_CARDS.map((service) => (
            <li key={service.title} className="services__card">
              <span className="services__icon">
                <Icon name={service.icon} size={24} />
              </span>
              <h3 className="services__title">{service.title}</h3>
              <p className="services__text">{service.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
