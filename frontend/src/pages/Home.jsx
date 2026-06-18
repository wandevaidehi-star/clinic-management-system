import { Link } from 'react-router-dom'

const features = [
  { icon: '📅', title: 'Easy Appointment Booking', description: 'Book appointments with your preferred doctors in just a few clicks.' },
  { icon: '👨‍⚕️', title: 'Expert Doctors', description: 'Access to a network of highly qualified and experienced doctors.' },
  { icon: '📋', title: 'Digital Medical Records', description: 'Keep track of your medical history in one secure platform.' },
  { icon: '🔔', title: 'Smart Reminders', description: 'Never miss an appointment with automated reminders.' },
  { icon: '💊', title: 'Prescription Management', description: 'View and manage your prescriptions online.' },
  { icon: '📊', title: 'Health Analytics', description: 'Track your health metrics and appointment history.' },
]

export default function Home() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <h1>Your Health, Our Priority</h1>
          <p>Experience healthcare reimagined. Book appointments, consult with top specialists, and manage your medical records — all from one place.</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-title">
          <h2>Why Choose ClinicCare?</h2>
          <p>Comprehensive healthcare management at your fingertips</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-content">
          <div className="about-text">
            <h2>About ClinicCare</h2>
            <p>ClinicCare is a modern healthcare management platform designed to bridge the gap between patients and healthcare providers.</p>
            <p>Our mission is to make quality healthcare accessible, efficient, and convenient for everyone.</p>
            <Link to="/register" className="btn btn-primary" style={{ marginTop: '16px' }}>Join ClinicCare Today</Link>
          </div>
          <div className="about-image">🏥</div>
        </div>
      </section>
    </>
  )
}