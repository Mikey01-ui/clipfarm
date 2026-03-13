import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScroll = (e, targetId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = ['home', 'features', 'how-it-works'];
    const observers = [];
    const options = { root: null, rootMargin: '0px', threshold: 0.5 };

    sections.forEach(sectionId => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(sectionId);
        });
      }, options);
      const target = document.getElementById(sectionId);
      if (target) { observer.observe(target); observers.push(observer); }
    });

    return () => observers.forEach(o => o.disconnect());
  }, []);

  const navLinks = [
    { label: 'Home',         id: 'home' },
    { label: 'Features',     id: 'features' },
    { label: 'How It Works', id: 'how-it-works' },
  ];

  return (
    <nav className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'glass-panel shadow-lg' : 'bg-[#0a0a0f]/90 backdrop-blur-md'}`}>
      <div className="px-6 lg:px-20 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
            <i className="fa-solid fa-crop-simple text-brand-background text-lg" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            clipfarm<span className="text-brand-primary">.ai</span>
          </span>
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map(link => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleScroll(e, link.id)}
              className={`text-sm font-medium transition-colors duration-300 pb-0.5 ${
                activeSection === link.id
                  ? 'text-primary border-b border-primary'
                  : 'text-slate-400 hover:text-primary'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => navigate("/login")}
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2"
          >
            <i className="fa-solid fa-right-to-bracket text-xs" />
            Log in
          </button>
          <button
            onClick={() => navigate("/request-access")}
            className="bg-primary text-background-dark text-sm font-bold px-5 py-2 md:px-6 md:py-2.5 rounded-full hover:brightness-110 transition-all shadow-[0_0_20px_rgba(0,242,255,0.3)]"
          >
            Request Access
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            aria-label="Toggle menu"
          >
            <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-sm`} />
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-white/5 px-6 pb-4 flex flex-col gap-1">
          {navLinks.map(link => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleScroll(e, link.id)}
              className={`text-sm font-medium py-3 border-b border-white/5 transition-colors duration-200 ${
                activeSection === link.id ? 'text-primary' : 'text-slate-400 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
          <button
            onClick={() => { navigate("/login"); setMobileMenuOpen(false); }}
            className="text-left text-sm font-medium py-3 text-slate-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <i className="fa-solid fa-right-to-bracket text-xs" />
            Log in
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
