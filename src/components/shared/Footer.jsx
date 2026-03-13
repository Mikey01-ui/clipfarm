const Footer = () => {
  return (
    <footer className="py-16 px-6 lg:px-20 border-t border-white/5 bg-background-dark">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-12">
        <div className="flex flex-col items-center lg:items-start gap-4">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-video text-primary text-2xl"></i>
            <span className="text-lg font-bold text-white tracking-tight">clipfarm.ai</span>
          </div>
          <p className="text-slate-500 text-sm italic font-medium">Self-hosted. Private. Built for editors.</p>
        </div>
        <div className="flex gap-10 text-sm font-medium">
          <a className="text-slate-400 hover:text-white transition-colors" href="#">Privacy</a>
          <a className="text-slate-400 hover:text-white transition-colors" href="#">Terms</a>
          <a className="text-slate-400 hover:text-white transition-colors" href="#">Contact</a>
        </div>
        <div className="flex items-center gap-4 text-slate-600">
          <span className="text-xs font-mono">© 2024 CLIPFARM INC.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
