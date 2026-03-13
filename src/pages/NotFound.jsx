import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/shared/PageTransition';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 text-center px-6">
        <p className="text-8xl font-black text-white/5">404</p>
        <div className="-mt-8">
          <h1 className="text-2xl font-bold text-white mb-2">Page not found</h1>
          <p className="text-slate-500 text-sm">The page you're looking for doesn't exist.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 bg-brand-primary text-brand-background font-bold px-6 py-3 rounded-xl hover:brightness-110 transition-all text-sm"
        >
          <i className="fa-solid fa-arrow-left" />
          Back to Dashboard
        </button>
      </div>
    </PageTransition>
  );
};

export default NotFound;
