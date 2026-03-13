import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useEffect, useState } from 'react';
import Navbar from '../components/shared/Navbar';

const Landing = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [matchPercentage, setMatchPercentage] = useState(0);
  const [loadingDots, setLoadingDots] = useState('.');
  
  const fullSearchText = '4K vertical Luffy fight scenes dark lighting fast-paced...';
  
  // Typewriter effect
  useEffect(() => {
    const timer = setTimeout(() => {
      let currentIndex = 0;
      const typeInterval = setInterval(() => {
        if (currentIndex <= fullSearchText.length) {
          setSearchText(fullSearchText.slice(0, currentIndex));
          currentIndex++;
        } else {
          setShowCursor(false);
          clearInterval(typeInterval);
        }
      }, 50);
      
      return () => clearInterval(typeInterval);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Match percentage animation
  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const countInterval = setInterval(() => {
        if (current <= 98) {
          setMatchPercentage(current);
          current += 2;
        } else {
          clearInterval(countInterval);
        }
      }, 30);
      
      return () => clearInterval(countInterval);
    }, 1800);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Loading dots animation
  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setLoadingDots(prev => {
        if (prev === '.') return '..';
        if (prev === '..') return '...';
        return '.';
      });
    }, 500);
    
    return () => clearInterval(dotsInterval);
  }, []);

  return (
    <>
      <Navbar />
      {/* Hero Section */}
      <header id="home" className="relative min-h-[90vh] flex flex-col justify-center px-6 lg:px-20 overflow-hidden grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background-dark/50 to-background-dark pointer-events-none"></div>
        <div className="relative z-10 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-6 lg:gap-8 max-w-2xl">
            <motion.div 
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit text-xs sm:text-sm"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            >
              <i className="fa-solid fa-bolt text-primary text-xs sm:text-sm"></i>
              <span className="text-xs font-bold uppercase tracking-widest text-primary sm:text-sm">Now in Private Beta</span>
            </motion.div>
            <motion.h1 
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight leading-[0.9] text-white"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            >
              Find Any Clip. <br/><span className="text-primary italic">Instantly.</span>
            </motion.h1>
            <motion.p 
              className="text-base sm:text-lg lg:text-xl text-slate-400 max-w-lg leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
            >
              AI-powered video discovery built for editors. Search smarter across YouTube, Vimeo, and more — all in one place.
            </motion.p>
            <motion.div 
              className="flex flex-wrap gap-3 sm:gap-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
            >
              <Link 
                to="/request-access" 
                className="flex items-center gap-2 bg-primary text-background-dark px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:scale-105 transition-transform"
              >
                Request Access
                <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </motion.div>

            {/* Made by Choso */}
            <motion.div
              className="flex items-center gap-2 w-fit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.1, ease: "easeOut" }}
            >
              <span className="text-xs text-slate-600 tracking-widest uppercase font-medium">Made by</span>
              <span className="text-xs font-black tracking-widest uppercase text-slate-400">Choso</span>
              <span className="w-1 h-1 rounded-full bg-primary animate-pulse" />
            </motion.div>
          </div>
          {/* Floating Search Mockup */}
          <motion.div 
            className="relative hidden lg:block lg:scale-90 md:scale-75"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0, y: [0, -10, 0] }}
            transition={{ 
              opacity: { duration: 0.8, delay: 0.5, ease: "easeOut" },
              x: { duration: 0.8, delay: 0.5, ease: "easeOut" },
              y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full"></div>
            <div className="relative glass-panel rounded-2xl p-6 border border-white/10 shadow-2xl scale-110 rotate-2">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4">
                <i className="fa-solid fa-magnifying-glass text-slate-400"></i>
                <span className="text-slate-400 italic">
                  {searchText}
                  {showCursor && <span className="animate-pulse">|</span>}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((index) => (
                  <motion.div
                    key={index}
                    className="aspect-video bg-white/5 rounded-lg overflow-hidden border border-white/5 relative"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 1.2 + (index - 1) * 0.15 }}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900" data-alt={`Video thumbnail ${index}`}></div>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 2, repeat: Infinity, delay: (index - 1) * 0.5 }}
                    />
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex justify-between items-center text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                <span>Searching across platforms{loadingDots}</span>
                <motion.span 
                  className="text-primary"
                  animate={{ textShadow: ['0 0 20px rgba(0,242,255,0.4)', '0 0 30px rgba(0,242,255,0.6)', '0 0 20px rgba(0,242,255,0.4)'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Match: {matchPercentage}%
                </motion.span>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Platform Strip */}
      <section id="platforms" className="py-6 border-y border-white/5 bg-background-dark/80 relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Discovering clips across</span>
          <div className="flex flex-wrap justify-center gap-3">
            {['YouTube', 'Vimeo', 'Dailymotion', 'Rumble'].map((platform, index) => (
              <motion.span
                key={platform}
                className="glass-panel px-4 py-1.5 rounded-full text-xs font-bold text-primary border-primary/20"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true, margin: "-50px" }}
              >
                {platform}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Strip */}
      <section className="py-12 border-b border-white/5 bg-surface/50">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          {[
            { icon: 'fa-clock', title: 'Hours wasted searching', desc: 'No more manual scrubbing through endless folders.' },
            { icon: 'fa-expand', title: 'Wrong resolution', desc: 'AI recognizes proxy vs raw assets automatically.' },
            { icon: 'fa-brain', title: 'No creative guidance', desc: 'Get intelligent suggestions for your next cut.' }
          ].map((problem, index) => (
            <motion.div
              key={index}
              className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true, margin: "-50px" }}
            >
              <i className={`fa-solid ${problem.icon} text-primary text-3xl`}></i>
              <div>
                <h3 className="font-bold text-white mb-1">{problem.title}</h3>
                <p className="text-sm text-slate-400">{problem.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 md:py-24 px-6 lg:px-20" id="how-it-works">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 md:mb-20">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight uppercase">How It Works</h2>
            <div className="h-1 w-20 bg-primary"></div>
          </div>
          <div className="grid lg:grid-cols-3 gap-10 lg:gap-16 relative">
            {[
              { step: '01', title: 'Describe your edit', desc: 'Natural language prompts allow you to search for moods, colors, or specific actions within your footage.' },
              { step: '02', title: 'AI filters &amp; searches', desc: 'Our proprietary engine indexes every frame, recognizing faces, objects, and cinematic quality.' },
              { step: '03', title: 'Preview &amp; download', desc: 'Preview clips inside the app, then click through to the original platform — YouTube, Vimeo, or wherever — to download.' }
            ].map((item, index) => (
              <div key={index} className="flex flex-col gap-4 relative group overflow-hidden pt-10">
                <motion.span 
                  className="text-6xl lg:text-8xl font-black text-primary/10 group-hover:text-primary/20 transition-colors absolute top-0 left-0 select-none pointer-events-none"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: index * 0.2 }}
                  viewport={{ once: true, margin: "-50px" }}
                >
                  {item.step}
                </motion.span>
                <motion.div 
                  className="z-10"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 + index * 0.2 }}
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <h3 className="text-2xl font-bold text-white mb-4">{item.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{item.desc}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 md:py-24 px-6 lg:px-20 bg-surface/30" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 md:mb-20 text-center flex flex-col items-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight">Built for Pro Editors</h2>
            <p className="text-slate-400 max-w-2xl text-base md:text-lg">Everything you need to find the perfect clip — fast, simple, and no AI required to get started.</p>
          </div>
          
          {/* MVP Features */}
          <div className="mb-16">
            <motion.div 
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit mb-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true, margin: "-50px" }}
            >
              <span className="text-xs font-bold uppercase tracking-widest text-primary">Available at Launch</span>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: 'fa-magnifying-glass', title: 'Keyword Search', desc: 'Search by name, character, show, or topic. Type exactly what you\'re looking for and get relevant results instantly.' },
                { icon: 'fa-sliders', title: 'Content Type Filter', desc: 'Filter between Anime and Real Life content. Find the exact style of clip that matches your edit vision.' },
                { icon: 'fa-user-tag', title: 'Character & Topic Filter', desc: 'Search by specific characters or topics — Luffy, Naruto, cars, cityscapes, sports — whatever your edit needs.' },
                { icon: 'fa-film', title: 'Quality Filter', desc: 'Filter clips by resolution — 4K, 1080p, or 720p. Never accidentally download a low-quality clip again.' },
                { icon: 'fa-globe', title: 'Platform Filter', desc: 'Choose which platform to search across — YouTube, Vimeo, or all at once.' },
                { icon: 'fa-crop', title: 'Aspect Ratio Filter', desc: 'Filter by vertical (9:16) or horizontal (16:9). Built for short-form and long-form editors alike.' },
                { icon: 'fa-circle-play', title: 'Embed Preview', desc: 'Preview any clip directly inside clipfarm.ai before clicking through to the original platform to download.' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="p-5 md:p-8 rounded-2xl glass-panel border-white/5 hover:border-primary/30 transition-all hover:bg-white/5 flex flex-col gap-4"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(0,242,255,0.15)' }}
                  transition={{ 
                    duration: 0.6, 
                    delay: index * 0.1,
                    hover: { duration: 0.2 }
                  }}
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <i className={`fa-solid ${feature.icon} text-primary text-4xl`}></i>
                  <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center my-16">
            <div className="absolute w-full border-t border-white/10"></div>
            <span className="relative bg-background-dark px-4 text-xs font-bold uppercase tracking-widest text-slate-500">Coming Soon</span>
          </div>

          {/* Coming Soon Features */}
          <div>
            <motion.div 
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 w-fit mb-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true, margin: "-50px" }}
            >
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400">Powered by AI — Coming Soon</span>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: 'fa-comments', title: 'AI Chat Assistant', desc: 'Describe your edit in plain language and let AI build your search queries and filters for you automatically.' },
                { icon: 'fa-compass', title: 'Semantic Search', desc: 'Search by mood, energy, and visual style — not just keywords. The AI understands what you actually mean.' },
                { icon: 'fa-wand-magic-sparkles', title: 'Smart AI Filters', desc: 'AI automatically detects motion intensity, lighting style, and composition quality to surface the best clips.' },
                { icon: 'fa-star', title: 'Clip Ranking', desc: 'AI scores and ranks every clip by visual quality and impact so the best results always appear first.' },
                { icon: 'fa-folder-tree', title: 'Project Collections', desc: 'Save clips into project folders, bookmark searches, and organise your edit assets all in your private dashboard.' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="p-5 md:p-8 rounded-2xl glass-panel border-white/5 opacity-60 flex flex-col gap-4 relative"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 0.6, y: 0 }}
                  transition={{ 
                    duration: 0.6, 
                    delay: index * 0.1
                  }}
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400 text-[10px] font-bold uppercase tracking-widest">
                    Coming Soon
                  </span>
                  <i className={`fa-solid ${feature.icon} text-violet-400 text-4xl`}></i>
                  <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Quote */}
      <section className="py-16 md:py-32 bg-background-dark relative overflow-hidden">
        <motion.div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-primary/10 blur-[150px] rounded-full"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <motion.i 
            className="fa-solid fa-quote-left text-primary text-4xl md:text-6xl mb-6 md:mb-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: "-50px" }}
          />
          <motion.blockquote 
            className="text-2xl sm:text-3xl lg:text-5xl font-light italic text-primary cyan-glow leading-tight mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            viewport={{ once: true, margin: "-50px" }}
          >
            "Finally — one place to find exactly the clip I need. No more jumping between tabs."
          </motion.blockquote>
          <motion.cite 
            className="not-italic flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true, margin: "-50px" }}
          >
            <span className="font-bold text-white text-xl tracking-wide uppercase">Early Beta User</span>
            <span className="text-slate-500 font-mono text-sm tracking-widest mt-2 uppercase">Video Editor</span>
          </motion.cite>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="py-16 md:py-32 px-6 lg:px-20 border-t border-white/5 bg-gradient-to-b from-surface to-background-dark">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-8 md:gap-10">
          <motion.h2 
            className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tighter"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: "-50px" }}
          >
            Ready to edit faster?
          </motion.h2>
          <motion.p 
            className="text-xl text-slate-400 max-w-xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true, margin: "-50px" }}
          >
            Invite-only access. Describe your edit, let the AI find the clips. Self-hosted, private, and built for editors.
          </motion.p>
          <motion.div
            whileHover={{ scale: 1.05, filter: 'brightness(1.1)' }}
            transition={{ duration: 0.2 }}
          >
            <button 
              onClick={() => navigate("/request-access")}
              className="bg-primary text-background-dark px-8 sm:px-12 py-4 sm:py-5 rounded-full font-black text-lg sm:text-xl transition-all w-full sm:w-auto"
            >
              <motion.span
                animate={{ boxShadow: ['0 0 40px rgba(0,242,255,0.4)', '0 0 60px rgba(0,242,255,0.6)', '0 0 40px rgba(0,242,255,0.4)'] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="block"
              >
                Get Early Access
              </motion.span>
            </button>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default Landing;
