import { useState } from 'react';
import './styles/style.css';
import Login from './components/Login';
import Signup from './components/Signup';
import BuyerDashboard from './components/BuyerDashboard';
import SellerDashboard from './components/SellerDashboard';

function App() {
  const [currentIndex, setCurrentIndex] = useState(0); // State to track the current index of the slider

  const [currentPage, setCurrentPage] = useState(() => {
  const token = sessionStorage.getItem('token');
const role = sessionStorage.getItem('role');

  if (token && role === 'Buyer') {
    return 'buyer-dashboard';
  }

  if (token && role === 'Seller') {
    return 'seller-dashboard';
  }

  return 'home';
});
  const [showCategories, setShowCategories] = useState(false);
  const services = [
  { name: '🔧 Plumbing', image: '/src/assets/images/plumbing.jpg' },
  { name: '🧹 Cleaning', image: '/src/assets/images/cleaning.jpg' },
  { name: '💡 Electrical', image: '/src/assets/images/electrical.jpg' },
  { name: '🔨 Carpentry', image: '/src/assets/images/carpentry.jpg' },
  { name: '🌿 Gardening', image: '/src/assets/images/gardening.jpg' },
  { name: '🧰 Mechanic', image: '/src/assets/images/mechanic.jpg' },
];

  const nextSlide = () => {
  setCurrentIndex((previousIndex) =>
    previousIndex >= services.length - 2 ? 0 : previousIndex + 1
  );
};

const previousSlide = () => {
  setCurrentIndex((previousIndex) =>
    previousIndex <= 0 ? services.length - 2 : previousIndex - 1
  );
};

if (currentPage === "login") {
  return <Login setCurrentPage={setCurrentPage} />;
}

if (currentPage === "signup") {
  return <Signup setCurrentPage={setCurrentPage} />;
}

if (currentPage === "buyer-dashboard") {
  return <BuyerDashboard />;
}

if (currentPage === "seller-dashboard") {
  return <SellerDashboard />;
}
  return (
    <>
      <nav>
        <div className="logo">Service Finder😉</div>

        <ul className="nav-links">
  <li>
    <a href="#" onClick={() => setCurrentPage("home")}>Home</a>
  </li>
  <li className={`dropdown ${showCategories ? "active" : ""}`}>
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault();
      setShowCategories(!showCategories);
    }}
  >
    Category ▼
  </a>

  <ul className="dropdown-menu">
    {services.map((service) => (
      <li key={service.name}>
        <a
          href="#services"
          onClick={() => setShowCategories(false)}
        >
          {service.name}
        </a>
      </li>
    ))}
  </ul>
</li>
  <li>
    <a href="#" onClick={() => setCurrentPage("login")}>Buyer</a>
  </li>
  <li>
    <a href="#" onClick={() => setCurrentPage("login")}>Seller</a>
  </li>
  <li>
    <a href="#" onClick={() => setCurrentPage("login")}>Log in</a>
  </li>
</ul>
      </nav>

      <section className="hero">
        <h1>Find Trusted Service Providers Near You!</h1>
        <p>
          Book skilled professionals for cleaning, plumbing,
          electrical work, and more.
        </p>
        <button className="btn" onClick={() => setCurrentPage("signup")}>
  Get Started
</button>

<button className="btn btn-alt" onClick={() => setCurrentPage("login")}>
  Find a Service
</button>
      </section>

      <section className="services" id="services">
        <h2>Our Services</h2>

        <div className="service-container">
         <button id="prevBtn" onClick={previousSlide}>
  ❮
</button>

          <div className="slider-wrapper">
            <div
              className="service-slider"
              style={{
                transform: `translateX(-${currentIndex * 45}%)`, //calculate the horizontal movement based on the current index
              }}
            >
              {services.map((service) => (
                <div className="service-item" key={service.name}>
                  <img src={service.image} alt={service.name} />
                  <p>{service.name}</p>
                </div>
              ))}
            </div>
          </div>

          <button id="nextBtn" onClick={nextSlide}>
  ❯
</button>
        </div>
      </section>

      <section className="how-it-works">
        <h2>How It Works</h2>

        <div className="steps">
          <div className="step">🔍 Browse Services</div>
          <div className="step">📅 Book an Appointment</div>
          <div className="step">✅ Get the Job Done</div>
        </div>
      </section>

      <section className="testimonials">
        <h2>What Our Customers Say</h2>

        <div className="testimonial">
          <p>
            "Great service! I found a reliable electrician in minutes!"
            - Jane K.
          </p>
        </div>

        <div className="testimonial">
          <p>
            "Easy to use and very efficient. Highly recommend!" - John M.
          </p>
        </div>
      </section>

      <footer>
        <p>© 2025 Service Finder. All rights reserved.</p>
        <p>
          Follow us on:
          <a href="#"> Facebook</a> |
          <a href="#"> Twitter</a> |
          <a href="#"> Instagram</a>
        </p>
      </footer>
    </>
  );
}

export default App;
