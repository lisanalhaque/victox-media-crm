import Navbar from '../components/Navbar';
import HeroSection from '../components/landing/HeroSection';
import ServicesSection from '../components/landing/ServicesSection';
import WhyUsSection from '../components/landing/WhyUsSection';
import ContactSection from '../components/landing/ContactSection';
import Footer from '../components/landing/Footer';

/** Public marketing site. Each section is its own component. */
export default function LandingPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <ServicesSection />
        <WhyUsSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
