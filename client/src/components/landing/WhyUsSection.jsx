import Icon from '../Icon';
import teamImage from '../../assets/images/team-growth.webp';
import { WHY_US_POINTS } from '../../constants/siteContent';
import '../../styles/components/WhyUsSection.css';

export default function WhyUsSection() {
  return (
    <section className="why-us" id="why-us" aria-labelledby="why-us-title">
      <div className="container why-us__inner">
        {/* Below the fold: lazy-load so it does not slow down the first paint */}
        <img
          className="why-us__image"
          src={teamImage}
          alt="Line chart of a client's organic and paid growth rising steadily, with the VICTOX team avatars"
          width="1000"
          height="800"
          loading="lazy"
          decoding="async"
        />

        <div>
          <p className="section-heading__eyebrow">Why choose us</p>
          <h2 className="why-us__title" id="why-us-title">
            A growth partner, not just another agency
          </h2>
          <ul className="why-us__list">
            {WHY_US_POINTS.map((point) => (
              <li key={point.title} className="why-us__item">
                <span className="why-us__icon">
                  <Icon name={point.icon} size={22} />
                </span>
                <div>
                  <h3 className="why-us__item-title">{point.title}</h3>
                  <p className="why-us__item-text">{point.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
