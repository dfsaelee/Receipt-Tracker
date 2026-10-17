import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = Math.abs(currentScrollY - lastScrollY);

      // Only trigger if scrolled more than 50px (less sensitive)
      if (scrollDifference < 50) return;

      // Show navbar when scrolling up, hide when scrolling down
      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 150) {
        setIsVisible(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      className={`bg-blue-600 text-white shadow-lg fixed top-0 left-0 right-0 z-50 transition-transform duration-400 ease-out ${isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      style={{
        transitionTimingFunction: isVisible ? 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'ease-in'
      }}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex gap-16">
            <button onClick={() => navigate('/dashboard')} className="font-bold text-lg">
              Personal CPI
            </button>
            <button onClick={() => navigate('/dashboard')} className="hover:text-blue-200">
              Dashboard
            </button>
            <button onClick={() => navigate('/upload')} className="hover:text-blue-200">
              Upload
            </button>
            <button onClick={() => navigate('/receipts')} className="hover:text-blue-200">
              Receipts
            </button>
          </div>

          <button onClick={handleLogout} className="hover:text-blue-200">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
