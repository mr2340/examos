import { Code2, Mail, MapPin, Phone } from 'lucide-react';

const socialLinks = [
  {
    name: 'Twitter',
    url: '#',
    svg: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 24.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  },
  {
    name: 'GitHub',
    url: '#',
    svg: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    )
  },
  {
    name: 'LinkedIn',
    url: '#',
    svg: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.84 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.46 10.92c-.93 0-1.68.75-1.68 1.68s.75 1.68 1.68 1.68 1.68-.75 1.68-1.68-.75-1.68-1.68-1.68m1.39 7.58v-8.37H5.07v8.37h2.78z" />
      </svg>
    )
  },
  {
    name: 'Instagram',
    url: '#',
    svg: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M12 2c2.717 0 3.056.01 4.122.059 1.053.048 1.77.215 2.4.46a4.608 4.608 0 0 1 1.68 1.094 4.608 4.608 0 0 1 1.094 1.68c.245.63.412 1.347.46 2.4.048 1.067.059 1.405.059 4.122s-.01 3.056-.059 4.122c-.048 1.053-.215 1.77-.46 2.4a4.608 4.608 0 0 1-1.094 1.68 4.608 4.608 0 0 1-1.68 1.094c-.63.245-1.347.412-2.4.46-1.067.048-1.405.059-4.122.059s-3.056-.01-4.122-.059c-1.053-.048-1.77-.215-2.4-.46a4.608 4.608 0 0 1-1.68-1.094 4.608 4.608 0 0 1-1.094-1.68c-.245-.63-.412-1.347-.46-2.4-.048-1.067-.059-1.405-.059-4.122s.01-3.056.059-4.122c.048-1.053.215-1.77.46-2.4a4.608 4.608 0 0 1 1.094-1.68 4.608 4.608 0 0 1 1.68-1.094c.63-.245 1.347-.412 2.4-.46C8.944 2.01 9.283 2 12 2zm0 2.162c-2.673 0-2.987.01-4.042.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.299.882-.344 1.857-.048 1.055-.058 1.369-.058 4.042s.01 2.987.058 4.042c.045.975.207 1.504.344 1.857.182.467.398.8.748 1.15.35.35.683.566 1.15.748.353.137.882.299 1.857.344 1.055.048 1.369.058 4.042.058s2.987-.01 4.042-.058c.975-.045 1.504-.207 1.857-.344.467-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.299-.882.344-1.857.048-1.055.058-1.369-.058-4.042s-.01-2.987-.058-4.042c-.045-.975-.207-1.504-.344-1.857-.182-.467-.398-.8-.748-1.15-.35-.35-.566-.683-.748-1.15-.137-.353-.299-.882-.344-1.857-.048-1.055-.058-1.369-.058-4.042zM12 6.865A5.135 5.135 0 1 0 12 17.135 5.135 5.135 0 0 0 12 6.865zm0 8.108A2.973 2.973 0 1 1 12 9.027a2.973 2.973 0 0 1 0 5.946zm3.804-6.732a1.08 1.08 0 1 1-2.16 0 1.08 1.08 0 0 1 2.16 0z" />
      </svg>
    )
  }
];

const Footer = ({ navigateTo }) => {
  const currentYear = new Date().getFullYear();

  const handleLink = (e, page) => {
    e.preventDefault();
    if (navigateTo) {
      navigateTo(page);
    } else {
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: page }));
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <a href="#home" className="nav-brand" style={{ marginBottom: '1.25rem', display: 'inline-flex' }} onClick={(e) => handleLink(e, 'home')}>
              <div className="nav-logo-icon">
                <Code2 size={22} />
              </div>
              <span className="nav-brand-text">
                GHD<span>codes</span>
              </span>
            </a>
            <p>
              Nigeria's state-of-the-art software engineering agency and high-performance tech academy. We build the future, one line of code at a time.
            </p>
            <div className="social-links">
              {socialLinks.map((link, i) => (
                <a key={i} href={link.url} aria-label={link.name} className="social-btn">
                  {link.svg}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Quick Links</h4>
            <div className="footer-links">
              {[
                { label: 'Home', page: 'home' },
                { label: 'About Organization', page: 'about' },
                { label: 'Academy Courses', page: 'courses' },
                { label: 'Shipped Projects', page: 'projects' },
                { label: 'Services & Reviews', page: 'services' }
              ].map((link) => (
                <a key={link.page} href={`#${link.page}`} className="footer-link" onClick={(e) => handleLink(e, link.page)}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Contact Us</h4>
            <div className="footer-contact">
              <div className="contact-item">
                <MapPin className="contact-icon" size={20} />
                <span>Lagos, Nigeria • Remote Globally</span>
              </div>
              <div className="contact-item">
                <Phone className="contact-icon" size={20} />
                <span>+234 810 000 0000</span>
              </div>
              <div className="contact-item">
                <Mail className="contact-icon" size={20} />
                <span>hello@ghdcodes.com</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Newsletter</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
              Receive high-level engineering insights and academy admissions updates.
            </p>
            <form 
              className="newsletter-form"
              onSubmit={(e) => {
                e.preventDefault();
                alert('Thank you for subscribing to GHDcodes Engineering Insights!');
                e.target.reset();
              }}
            >
              <input 
                type="email" 
                placeholder="Enter your email"
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-btn">
                Join
              </button>
            </form>
            <button 
              className="btn-text-link" 
              style={{ marginTop: '1.5rem', color: 'var(--secondary)', fontWeight: 700 }}
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
            >
              Request Custom Consultation →
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} GHDcodes. All rights reserved. Architected with uncompromising standard in Nigeria.
          </p>
          <div className="footer-legal">
            <a href="/privacy" onClick={(e) => handleLink(e, 'privacy')}>Privacy Policy</a>
            <a href="/terms" onClick={(e) => handleLink(e, 'terms')}>Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
