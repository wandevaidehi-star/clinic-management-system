import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-grid">
        <div className="footer-brand">
          <h3>ClinicCare</h3>
          <p>Providing quality healthcare services with modern technology. Your health is our priority.</p>
        </div>
        <div className="footer-links">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <a href="/#features">Features</a>
          <a href="/#about">About Us</a>
          <Link to="/login">Login</Link>
        </div>
        <div className="footer-links">
          <h4>Services</h4>
          <span>Appointments</span>
          <span>Consultations</span>
          <span>Emergency Care</span>
          <span>Pharmacy</span>
        </div>
        <div className="footer-links">
          <h4>Contact</h4>
          <span>+1 (555) 123-4567</span>
          <span>info@cliniccare.com</span>
          <span>123 Medical Center Dr</span>
          <span>New York, NY 10001</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; 2026 ClinicCare. All rights reserved.</span>
        <span>Privacy Policy | Terms of Service</span>
      </div>
    </footer>
  )
}