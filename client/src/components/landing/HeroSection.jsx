import Icon from '../Icon';
import heroImage from '../../assets/images/hero-dashboard.webp';
import { HERO_STATS } from '../../constants/siteContent';
import '../../styles/components/HeroSection.css';

/** Above-the-fold intro. Holds the page's only <h1>. */
export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">Digital marketing agency in Kerala</p>
          <h1 className="hero__title" id="hero-title">
            Marketing that turns <span className="hero__highlight">clicks into clients</span>
          </h1>
          <p className="hero__text">
            VICTOX MEDIA plans, runs and measures SEO, social media and ad campaigns for growing
            businesses, so every rupee you spend is tracked to a real enquiry.
          </p>
          <div className="hero__actions">
            <a href="#contact" className="btn btn--primary btn--large">
              Get a Free Strategy Call <Icon name="arrowRight" size={18} />
            </a>
            <a href="#services" className="btn btn--secondary btn--large">
              Explore Services
            </a>
          </div>
          <dl className="hero__stats">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="hero__stat">
                <dt className="hero__stat-label">{stat.label}</dt>
                <dd className="hero__stat-value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Above the fold: load eagerly with high priority (lowercase attr for React 18) */}
        <div className="hero__media">
          <img
            className="hero__image"
            src={heroImage}
            alt="Marketing dashboard showing monthly leads rising 38 percent, a 4.8x return on ad spend and a 27.5 percent conversion rate"
            width="1200"
            height="960"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>
  );
}
