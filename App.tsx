
import React, { useState, useMemo, useRef, useEffect, lazy, Suspense } from 'react';
import Layout from './components/Layout';
import ToolCard from './components/ToolCard';
import { AITool, ToolCategory, BlogPost, BlogCategory, SiteSettings } from './types';
import { MOCK_TOOLS, CATEGORIES_LIST, INITIAL_BLOG_POSTS, INITIAL_BLOG_CATEGORIES } from './constants';
import { searchExternalTool } from './services/geminiService';
import { Search, Sparkles, TrendingUp, ChevronRight, ChevronLeft, Zap, Globe, BarChart3, Loader2, Bot, Video, Share2, Clock, ArrowRight, Info, Layout as LayoutIcon, Filter, PenTool, FileText, Image as ImageIcon, Palette, MonitorPlay, Target, Code, Mic, Briefcase, HeartPulse, ShieldAlert, GraduationCap, Users, Monitor } from 'lucide-react';
import BlogSlider from './components/BlogSlider';
import SEO from './components/SEO';

const ToolDetail = lazy(() => import('./pages/ToolDetail'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const SubmitTool = lazy(() => import('./pages/SubmitTool'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const ImageLab = lazy(() => import('./pages/ImageLab'));
const VideoLab = lazy(() => import('./pages/VideoLab'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const BlogPage = lazy(() => import('./pages/BlogPage'));

type Page = 'home' | 'archive' | 'category' | 'categories' | 'image-lab' | 'video-lab' | 'blog' | 'submit' | 'detail' | 'blog-detail' | 'about' | 'privacy' | 'terms' | 'contact' | 'admin';
type SortOption = 'newest' | 'most-viewed' | 'featured' | 'top-rated';

const LoadingFallback: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="animate-spin text-indigo-600" size={48} />
    </div>
  );
};

const AdSlot = ({ label = "Advertisement", type = "horizontal" }: { label?: string, type?: "horizontal" | "card" }) => (
  <div className={`bg-gray-100/50 dark:bg-slate-900/50 border-2 border-dashed border-gray-200 dark:border-white/5 rounded-[2rem] flex items-center justify-center overflow-hidden relative ${type === 'horizontal' ? 'h-32 w-full my-12' : 'h-full min-h-[300px]'}`}>
    <span className="absolute top-2 right-4 text-[8px] font-black uppercase text-gray-400 tracking-[0.2em]">{label}</span>
    <div className="flex flex-col items-center gap-2 opacity-30">
      <Monitor size={24} className="text-indigo-600" />
      <span className="text-[10px] font-black uppercase tracking-widest">Premium Ad Placement Slot</span>
    </div>
  </div>
);

const CategoryIcon = ({ category, className }: { category: ToolCategory, className?: string }) => {
  const props = { size: 24, className: className || "text-indigo-600 dark:text-indigo-400" };
  switch (category) {
    case ToolCategory.WRITING: return <PenTool {...props} />;
    case ToolCategory.COPYWRITING: return <FileText {...props} />;
    case ToolCategory.IMAGE: return <ImageIcon {...props} />;
    case ToolCategory.GRAPHIC_DESIGN: return <Palette {...props} />;
    case ToolCategory.VIDEO: return <Video {...props} />;
    case ToolCategory.TEXT_TO_VIDEO: return <MonitorPlay {...props} />;
    case ToolCategory.MARKETING: return <Target {...props} />;
    case ToolCategory.ADVERTISING: return <Target {...props} />;
    case ToolCategory.SOCIAL_MEDIA: return <Users {...props} />;
    case ToolCategory.SEO: return <Search {...props} />;
    case ToolCategory.CODING: return <Code {...props} />;
    case ToolCategory.VOICE: return <Mic {...props} />;
    case ToolCategory.AGENTS: return <Bot {...props} />;
    case ToolCategory.BUSINESS: return <Briefcase {...props} />;
    case ToolCategory.BUSINESS_INTEL: return <BarChart3 {...props} />;
    case ToolCategory.WEBSITE_BUILDER: return <Globe {...props} />;
    case ToolCategory.AI_DETECTION: return <ShieldAlert {...props} />;
    case ToolCategory.HEALTH: return <HeartPulse {...props} />;
    case ToolCategory.EDUCATION: return <GraduationCap {...props} />;
    default: return <LayoutIcon {...props} />;
  }
};

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('home');
  const [selectedTool, setSelectedTool] = useState<AITool | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [activeCategory, setActiveCategory] = useState<ToolCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [showAjaxResults, setShowAjaxResults] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : true;
  });
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [dataVersion, setDataVersion] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Initialize Data
  useEffect(() => {
    if (!localStorage.getItem('aizonet_blog_posts')) {
      localStorage.setItem('aizonet_blog_posts', JSON.stringify(INITIAL_BLOG_POSTS));
    }
    if (!localStorage.getItem('aizonet_blog_categories')) {
      localStorage.setItem('aizonet_blog_categories', JSON.stringify(INITIAL_BLOG_CATEGORIES));
    }
    if (!localStorage.getItem('aizonet_initialized_tools')) {
      localStorage.setItem('aizonet_initialized_tools', 'true');
    }
  }, []);

  // Intelligence & Analytics Injection Protocol
  useEffect(() => {
    const settingsStr = localStorage.getItem('aizonet_site_settings');
    if (!settingsStr) return;
    
    try {
      const settings: SiteSettings = JSON.parse(settingsStr);
      
      const injectMeta = (tagHtml: string) => {
        if (!tagHtml) return;
        const div = document.createElement('div');
        div.innerHTML = tagHtml;
        const meta = div.querySelector('meta');
        if (meta) {
          const existing = document.querySelector(`meta[name="${meta.getAttribute('name') || meta.getAttribute('property')}"]`);
          if (existing) existing.remove();
          document.head.appendChild(meta);
        }
      };

      // Site Verification Slots
      injectMeta(settings.searchConsoleTag); // Google
      injectMeta(settings.bingVerification);   // Bing
      injectMeta(settings.metaVerification);   // Facebook/Meta
      injectMeta(settings.yandexVerification); // Yandex

      // Analytics Pipeline
      if (settings.googleAnalyticsId) {
        const scriptId = 'google-analytics-gtag';
        if (!document.getElementById(scriptId)) {
          const script1 = document.createElement('script');
          script1.id = scriptId;
          script1.async = true;
          script1.src = `https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalyticsId}`;
          document.head.appendChild(script1);

          const script2 = document.createElement('script');
          script2.text = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${settings.googleAnalyticsId}');
          `;
          document.head.appendChild(script2);
        }
      }

      // AdSense Pipeline
      if (settings.adsenseCode) {
        const scriptId = 'adsense-loader';
        if (!document.getElementById(scriptId)) {
          const div = document.createElement('div');
          div.innerHTML = settings.adsenseCode;
          const script = div.querySelector('script');
          if (script) {
            script.id = scriptId;
            document.head.appendChild(script);
          }
        }
      }

      // Custom Head HTML Injection
      if (settings.headerHtml) {
        const range = document.createRange();
        const fragment = range.createContextualFragment(settings.headerHtml);
        document.head.appendChild(fragment);
      }
    } catch (e) {
      console.warn("Global protocol synchronization failed", e);
    }
  }, [dataVersion]);

  useEffect(() => {
    const handleUpdate = () => setDataVersion(v => v + 1);
    window.addEventListener('aizonet_data_update', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('aizonet_data_update', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowAjaxResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const liveTools = useMemo(() => {
    let result = [...MOCK_TOOLS];
    try {
      const customTools: AITool[] = JSON.parse(localStorage.getItem('aizonet_custom_tools') || '[]');
      const deletedIds: string[] = JSON.parse(localStorage.getItem('aizonet_deleted_ids') || '[]');
      const customMap = new Map(customTools.map(t => [t.id, t]));
      result = result.map(t => customMap.has(t.id) ? customMap.get(t.id)! : t);
      const mockIds = new Set(MOCK_TOOLS.map(t => t.id));
      const brandNew = customTools.filter(t => !mockIds.has(t.id));
      result = [...result, ...brandNew];
      result = result.filter(t => !deletedIds.includes(t.id));
    } catch (e) {
      console.error("Directory sync error", e);
    }
    return result;
  }, [dataVersion]);

  const siteSettings = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('aizonet_site_settings') || 'null') as SiteSettings | null;
    } catch { return null; }
  }, [dataVersion]);

  const recentPosts = useMemo(() => {
    try {
      const posts: BlogPost[] = JSON.parse(localStorage.getItem('aizonet_blog_posts') || '[]');
      return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);
    } catch (e) {
      return [];
    }
  }, [dataVersion]);

  const filteredAndSortedTools = useMemo(() => {
    let result = [...liveTools];
    if (activeCategory) {
      result = result.filter(tool => tool.category === activeCategory);
    } else if (selectedCategory !== 'All') {
      result = result.filter(tool => tool.category === selectedCategory);
    }

    if (debouncedSearchQuery) {
      const q = debouncedSearchQuery.toLowerCase();
      result = result.filter(tool => 
        tool.name.toLowerCase().includes(q) || 
        tool.shortDescription.toLowerCase().includes(q) ||
        (tool.tags && tool.tags.some(tag => tag.toLowerCase().includes(q)))
      );
    }

    switch (sortBy) {
      case 'newest': result.sort((a, b) => new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime()); break;
      case 'most-viewed': result.sort((a, b) => b.views - a.views); break;
      case 'top-rated': result.sort((a, b) => b.rating - a.rating); break;
      case 'featured': 
      default: result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); break;
    }
    return result;
  }, [selectedCategory, activeCategory, debouncedSearchQuery, sortBy, liveTools]);

  const handleToolClick = (tool: AITool) => {
    setSelectedTool(tool);
    setActivePage('detail');
    setShowAjaxResults(false);
    window.scrollTo(0, 0);
  };

  const handleCategoryQuickFilter = (category: ToolCategory) => {
    setActiveCategory(category);
    setSelectedCategory(category);
    const grid = document.getElementById('directory-grid');
    if (grid) {
      const offset = 180;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = grid.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const handleNavigate = (page: string, params?: any) => {
    setActivePage(page as Page);
    if (page === 'category' && params?.category) {
      setActiveCategory(params.category);
      setSelectedCategory(params.category);
    } else if (page === 'home' || page === 'archive') {
      setActiveCategory(null);
      setSelectedCategory('All');
    }
    if (page !== 'detail') setSelectedTool(null);
    if (page !== 'blog-detail') setSelectedPost(null);
    window.scrollTo(0, 0);
  };

  const breadcrumbs = useMemo(() => {
    const crumbs = [];
    if (activePage === 'archive' || activePage === 'category') {
      crumbs.push({ label: 'AI TOOLS', page: 'archive', active: activePage === 'archive' });
      if (activeCategory) {
        crumbs.push({ label: activeCategory.toUpperCase(), page: 'category', active: activePage === 'category' });
      }
    } else if (activePage === 'detail' && selectedTool) {
      crumbs.push({ label: 'AI TOOLS', page: 'archive' });
      crumbs.push({ label: selectedTool.category.toUpperCase(), page: 'category' });
      crumbs.push({ label: selectedTool.name.toUpperCase(), page: 'detail', active: true });
    } else if (activePage === 'blog') {
      crumbs.push({ label: 'JOURNAL', page: 'blog', active: true });
    } else if (activePage === 'blog-detail' && selectedPost) {
      crumbs.push({ label: 'JOURNAL', page: 'blog' });
      crumbs.push({ label: selectedPost.title.toUpperCase(), page: 'blog-detail', active: true });
    } else if (activePage === 'about') {
      crumbs.push({ label: 'ABOUT PROTOCOL', page: 'about', active: true });
    } else if (activePage === 'contact') {
      crumbs.push({ label: 'CONTACT CORE', page: 'contact', active: true });
    } else if (activePage === 'privacy') {
      crumbs.push({ label: 'PRIVACY SHIELD', page: 'privacy', active: true });
    } else if (activePage === 'terms') {
      crumbs.push({ label: 'USAGE PROTOCOL', page: 'terms', active: true });
    }
    return crumbs;
  }, [activePage, activeCategory, selectedTool, selectedPost]);

  const renderHome = () => (
    <div className="space-y-12 md:space-y-16 page-transition">
      <SEO 
        title="AIZONET | The Premier AI Tools Directory & Reviews 2025" 
        description="Discover the most accurate AI tools directory list. Explore over 1,500 verified AI innovations categorized for marketing, coding, and business automation."
      />
      
      {/* Hero Section */}
      <section className="text-center pt-12 md:pt-24 pb-4 md:pb-8 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[500px] bg-indigo-500/10 blur-[150px] rounded-full -z-10"></div>
        <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-cyan-400 px-6 py-2 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest mb-10 border border-indigo-200 dark:border-indigo-800">
          <Sparkles size={14} className="animate-pulse" /> Exploring {liveTools.length} Tier-1 Verified AI Innovations
        </div>
        <h1 className="text-5xl md:text-8xl font-black mb-8 tracking-tighter leading-none uppercase dark:text-white">
          DISCOVER THE <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">AI FRONTIER.</span>
        </h1>
        <p className="text-lg md:text-2xl text-gray-500 dark:text-gray-400 max-w-3xl mx-auto mb-14 font-medium px-4 leading-relaxed">
          The most accurate directory of Business Intelligence, Copywriting, and Automation tools globally.
        </p>
        
        <div ref={searchContainerRef} className="max-w-3xl mx-auto relative group mb-4 px-2">
          <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-60 transition duration-700"></div>
          <form onSubmit={(e) => { e.preventDefault(); setActivePage('archive'); }} className="relative z-20">
            <input 
              type="text" 
              autoComplete="off"
              placeholder="Search directory or trigger AI Deep Search..." 
              className="w-full pl-12 sm:pl-16 pr-32 sm:pr-48 py-6 sm:py-9 rounded-[2rem] bg-white dark:bg-[#020617] border border-white/10 shadow-2xl focus:ring-4 focus:ring-cyan-500 transition-all text-lg sm:text-xl font-bold dark:text-white outline-none"
              value={searchQuery}
              onFocus={() => setShowAjaxResults(true)}
              onChange={(e) => { setSearchQuery(e.target.value); setShowAjaxResults(true); }}
            />
            <Search className="absolute left-6 top-6 sm:top-9 text-gray-400" size={26} />
            <button type="submit" className="absolute right-3 top-3 bottom-3 bg-indigo-600 hover:bg-indigo-700 text-white px-6 sm:px-12 rounded-2xl font-black text-xs sm:text-lg transition-all active:scale-95 shadow-xl shadow-indigo-600/20 uppercase tracking-widest">Explore</button>
          </form>
        </div>
      </section>

      {/* Header Ad Slot */}
      {siteSettings?.showHomeAds && (
        <div className="container mx-auto px-4">
           <AdSlot label="Directory Header Sponsor" />
        </div>
      )}

      {/* Category Nav */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col items-center mb-10">
           <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 mb-2">Protocol Taxonomy</h2>
           <h3 className="text-3xl font-black uppercase dark:text-white tracking-tighter">Explore by Intelligence Type</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
          {CATEGORIES_LIST.slice(0, 11).map((cat) => (
            <button 
              key={cat} 
              onClick={() => handleCategoryQuickFilter(cat)}
              className={`group p-6 rounded-[2rem] border transition-all duration-500 flex flex-col items-center gap-4 text-center ${activeCategory === cat ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xl shadow-indigo-600/20' : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-white/5 hover:border-indigo-500/50 hover:-translate-y-2 shadow-sm'}`}
            >
              <div className={`p-4 rounded-2xl transition-all duration-500 ${activeCategory === cat ? 'bg-white/20' : 'bg-indigo-50 dark:bg-indigo-900/20 group-hover:scale-110'}`}>
                <CategoryIcon category={cat} className={activeCategory === cat ? 'text-white' : 'text-indigo-600 dark:text-cyan-400'} />
              </div>
              <span className={`text-[11px] font-black uppercase tracking-widest leading-tight ${activeCategory === cat ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                {cat}
              </span>
            </button>
          ))}
          <button 
            onClick={() => handleNavigate('categories')}
            className="group p-6 rounded-[2rem] border border-dashed border-gray-300 dark:border-white/10 hover:border-indigo-500 transition-all duration-500 flex flex-col items-center justify-center gap-4 text-center hover:bg-indigo-50 dark:hover:bg-indigo-900/10"
          >
            <div className="p-4 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-400 group-hover:text-indigo-600">
              <ChevronRight size={24} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest text-gray-400 group-hover:text-indigo-600">View All Categories</span>
          </button>
        </div>
      </section>

      {/* Main Directory Grid */}
      <section id="directory-grid" className="container mx-auto px-4 scroll-mt-32">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          <div>
            <h2 className="text-4xl font-black tracking-tighter uppercase dark:text-white mb-2">
              {activeCategory ? activeCategory : 'The Directory Matrix'}
            </h2>
            <p className="text-gray-500 font-medium">{filteredAndSortedTools.length} genuine intelligence protocols indexed.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border dark:border-white/5 shadow-sm">
            <Filter size={14} className="text-gray-400 ml-2" />
            {(['featured', 'newest', 'top-rated', 'most-viewed'] as SortOption[]).map(option => (
              <button key={option} onClick={() => setSortBy(option)} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${sortBy === option ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
                {option.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredAndSortedTools.map((tool, idx) => {
            const showAd = siteSettings?.showCardAds && (idx + 1) % 6 === 0;
            return (
              <React.Fragment key={tool.id}>
                <ToolCard tool={tool} onClick={handleToolClick} priority={idx < 4} />
                {showAd && <AdSlot type="card" label="Partner Feature" />}
              </React.Fragment>
            );
          })}
        </div>
        
        {filteredAndSortedTools.length === 0 && (
          <div className="py-32 text-center">
            <div className="bg-gray-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
               <Search size={40} />
            </div>
            <h3 className="text-2xl font-black uppercase dark:text-white mb-2">No Protocols Found</h3>
            <p className="text-gray-500 font-medium">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </section>

      {/* Footer Ad Slot */}
      {siteSettings?.showHomeAds && (
        <div className="container mx-auto px-4">
           <AdSlot label="Directory Footer Sponsor" />
        </div>
      )}

      {/* Recent Journal Posts */}
      <section className="container mx-auto px-4 pb-12 border-t dark:border-white/5 pt-24">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
             <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                <FileText size={12} /> Deep Learning Library
             </div>
             <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase dark:text-white leading-none mb-4">LATEST FROM THE <span className="text-indigo-600">JOURNAL.</span></h2>
             <p className="text-gray-500 dark:text-gray-400 font-medium">Implementation guides and deep dives into the 2025 AI landscape.</p>
          </div>
          <button 
            onClick={() => handleNavigate('blog')}
            className="group flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all"
          >
            View Full Journal <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {recentPosts.map(post => (
            <div 
              key={post.id} 
              onClick={() => { setSelectedPost(post); setActivePage('blog-detail'); }}
              className="group bg-white dark:bg-slate-900 rounded-[3rem] border border-gray-100 dark:border-white/5 shadow-xl hover:-translate-y-3 transition-all duration-500 cursor-pointer overflow-hidden flex flex-col"
            >
              <div className="h-56 overflow-hidden relative">
                <img src={post.featuredImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/40 to-transparent"></div>
              </div>
              <div className="p-8">
                <span className="text-[9px] font-black uppercase text-indigo-600 dark:text-cyan-400 tracking-[0.2em] mb-4 block">
                  {post.category} &bull; {new Date(post.createdAt).toLocaleDateString()}
                </span>
                <h3 className="text-xl font-black mb-4 dark:text-white group-hover:text-indigo-500 transition-colors uppercase leading-tight line-clamp-2">{post.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-xs font-medium leading-relaxed line-clamp-2 mb-6">
                  {post.excerpt}
                </p>
                <div className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest group-hover:gap-4 transition-all">
                  Access Protocol <ArrowRight size={12} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  return (
    <Layout 
      darkMode={darkMode} 
      toggleDarkMode={() => setDarkMode(!darkMode)} 
      onSearchChange={setSearchQuery}
      onNavigate={handleNavigate}
      breadcrumbs={breadcrumbs}
    >
      <Suspense fallback={<LoadingFallback />}>
        {(() => {
          switch (activePage) {
            case 'detail': return selectedTool ? <ToolDetail tool={selectedTool} onBack={() => setActivePage('home')} allTools={liveTools} onNavigateToTool={handleToolClick} onNavigateToCategory={(cat) => handleNavigate('category', { category: cat })} /> : renderHome();
            case 'blog-detail': return selectedPost ? <BlogDetail post={selectedPost} onBack={() => setActivePage('home')} /> : renderHome();
            case 'blog': return <BlogPage onPostClick={(p) => { setSelectedPost(p); setActivePage('blog-detail'); }} />;
            case 'archive': return renderHome();
            case 'category': return renderHome();
            case 'categories': return <CategoriesPage onCategorySelect={(cat) => handleNavigate('category', { category: cat })} />;
            case 'image-lab': return <ImageLab />;
            case 'video-lab': return <VideoLab />;
            case 'submit': return <SubmitTool />;
            case 'about': return <AboutPage />;
            case 'privacy': return <PrivacyPolicy />;
            case 'terms': return <TermsOfService />;
            case 'contact': return <ContactPage />;
            case 'admin': return <AdminPanel />;
            default: return renderHome();
          }
        })()}
      </Suspense>
    </Layout>
  );
};

export default App;
