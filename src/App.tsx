/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  Play, 
  Pause, 
  RotateCcw, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Tag as TagIcon,
  Filter,
  BarChart3,
  LayoutGrid,
  ChevronRight,
  ChevronLeft,
  Database,
  ShieldCheck,
  Layers,
  Share,
  Download,
  Sparkles,
  Bot,
  Zap,
  Cpu,
  Settings2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TagWithReason {
  val: string;
  reason: string;
}

interface PageData {
  url: string;
  h1: string | null;
  snippet: string | null;
  categories: {
    [key: string]: { tags: TagWithReason[] };
  } | null;
  status: 'idle' | 'scraping' | 'tagging' | 'completed' | 'error';
  error?: string;
}

const CATEGORY_LABELS: Record<string, { label: string; icon: any; color: string }> = {
  geographic: { label: 'جغرافیایی', icon: Search, color: 'blue' },
  temporal: { label: 'زمانی', icon: RotateCcw, color: 'amber' },
  flights: { label: 'مسیر پروازی', icon: Play, color: 'slate' },
  tourism_type: { label: 'نوع گردشگری', icon: BarChart3, color: 'indigo' },
  activities: { label: 'فعالیت‌ها', icon: TagIcon, color: 'rose' },
  audience: { label: 'مخاطب', icon: Bot, color: 'emerald' },
  accommodation: { label: 'اقامت', icon: Database, color: 'emerald' },
  visa_admin: { label: 'ویزا و اداری', icon: ShieldCheck, color: 'slate' },
  budget: { label: 'بودجه و قیمت', icon: Zap, color: 'amber' },
  weather: { label: 'آب‌وهوا و طبیعت', icon: Sparkles, color: 'blue' },
  cultural: { label: 'فرهنگی و اجتماعی', icon: Layers, color: 'indigo' },
  security: { label: 'امنیت و سلامت', icon: ShieldCheck, color: 'rose' },
  transport: { label: 'حمل و نقل', icon: Cpu, color: 'slate' },
};

const SUB_LABEL_NAMES: Record<string, string> = {
  origin_city: 'شهر مبدأ',
  origin_airport: 'فرودگاه مبدأ',
  destination_city: 'شهر مقصد',
  destination_airport: 'فرودگاه مقصد',
  destination_country: 'کشور مقصد',
  nearby_destinations: 'مقاصد نزدیک',
  transport_mode: 'نوع جابجایی',
  transport_vehicle: 'وسیله نقلیه',
  airline_or_company: 'ایرلاین یا شرکت',
  visa_requirement: 'وضعیت ویزا',
  tour_duration: 'مدت زمان تور',
  travel_month: 'ماه سفر',
  travel_season: 'فصل سفر',
  special_occasion: 'مناسبت خاص',
  holiday_type: 'نوع تعطیلات/مناسبت',
  accommodation_type: 'نوع اقامتگاه',
  hotel_star_rating: 'رتبه (ستاره) هتل',
  amenities: 'امکانات رفاهی',
  boarding_type: 'نوع خدمات پذیرایی (Board)',
  travel_style: 'سبک سفر',
  activities: 'فعالیت‌ها',
  target_audience: 'مخاطب هدف',
  budget_range: 'محدوده بودجه',
  user_intent: 'قصد کاربر',
  topic_clusters: 'خوشه‌های موضوعی',
  related_keywords: 'کلمات کلیدی مرتبط',
  long_tail_keywords: 'کلمات کلیدی دم‌دراز'
};

interface TagProps {
  text: string;
  reason?: string;
  color?: string;
  frequency?: number;
  showTooltip?: boolean;
  key?: React.Key;
}

const Tag = ({ text, reason, color = 'blue', frequency, showTooltip = false }: TagProps) => (
  <div className="group relative inline-block">
    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-help ${
      color === 'blue' ? 'bg-blue-50 text-blue-600 border-blue-100 group-hover:bg-blue-600 group-hover:text-white' :
      color === 'amber' ? 'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-600 group-hover:text-white' :
      color === 'emerald' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white' :
      color === 'rose' ? 'bg-rose-50 text-rose-600 border-rose-100 group-hover:bg-rose-600 group-hover:text-white' :
      color === 'indigo' ? 'bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white' :
      'bg-slate-50 text-slate-600 border-slate-100 group-hover:bg-slate-600 group-hover:text-white'
    }`}>
      {text}
    </span>
    {showTooltip && reason && (
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[240px] opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-[100]">
        <div className="bg-slate-900/95 text-white p-3 rounded-2xl shadow-2xl text-[10px] border border-white/10 backdrop-blur-md relative ring-1 ring-black/50">
          <div className="flex items-center gap-1.5 text-blue-400 font-black mb-1.5 uppercase tracking-tighter border-b border-white/10 pb-1.5">
            <ShieldCheck size={12} strokeWidth={3} />
            منطق و تحلیل هوش مصنوعی
          </div>
          <div className="font-medium text-slate-100 leading-relaxed text-right dir-rtl">
            {reason}
          </div>
          <div className="mt-2 pt-2 border-t border-white/5 flex justify-between items-center opacity-40 text-[8px]">
            <span>فراوانی: {frequency || 0}</span>
            <span>منبع: تحلیل سمانتیک تور</span>
          </div>
          {/* Tooltip Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-slate-900/95"></div>
        </div>
      </div>
    )}
  </div>
);

export default function App() {
  const [sitemapUrl, setSitemapUrl] = useState('');
  const [pages, setPages] = useState<PageData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState<{ model: string; status: string; message: string; limitInfo?: string; error?: string }[] | null>(null);
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [showAiSettings, setShowAiSettings] = useState(false);
  const [isCheckingQuota, setIsCheckingQuota] = useState(false);
  const [quotaExceededModel, setQuotaExceededModel] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  // Persistence: Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('seo_live_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPages(parsed);
        const completed = parsed.filter((p: any) => p.status === 'completed').length;
        setProgress({ current: completed, total: parsed.length });
      } catch (e) {
        console.error("Failed to load saved data");
      }
    }
  }, []);

  // Persistence: Save to localStorage on every update
  useEffect(() => {
    if (pages.length > 0) {
      localStorage.setItem('seo_live_data', JSON.stringify(pages));
    }
  }, [pages]);

  const clearPersistence = () => {
    if (confirm("آیا از پاک کردن تمامی اطلاعات ذخیره شده و شروع مجدد اطمینان دارید؟")) {
      localStorage.removeItem('seo_live_data');
      setPages([]);
      setProgress({ current: 0, total: 0 });
      setSitemapUrl('');
    }
  };

  const exportToXML = () => {
    if (pages.length === 0) return;

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<SEOData exportDate="' + new Date().toISOString() + '">\n';
    
    pages.forEach(page => {
      xml += '  <Page>\n';
      xml += `    <URL><![CDATA[${page.url}]]></URL>\n`;
      xml += `    <H1><![CDATA[${page.h1 || ''}]]></H1>\n`;
      xml += `    <Snippet><![CDATA[${page.snippet || ''}]]></Snippet>\n`;
      xml += `    <Status>${page.status}</Status>\n`;
      if (page.categories) {
        xml += `    <Categories><![CDATA[${JSON.stringify(page.categories)}]]></Categories>\n`;
      }
      if (page.error) {
        xml += `    <Error><![CDATA[${page.error}]]></Error>\n`;
      }
      xml += '  </Page>\n';
    });
    
    xml += '</SEOData>';

    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seo-export-${new Date().getTime()}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportXML = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(event.target?.result as string, "text/xml");
        const pageNodes = xmlDoc.getElementsByTagName("Page");
        
        const importedPages: PageData[] = [];
        for (let i = 0; i < pageNodes.length; i++) {
          const node = pageNodes[i];
          const url = node.getElementsByTagName("URL")[0]?.textContent || "";
          const h1 = node.getElementsByTagName("H1")[0]?.textContent || null;
          const snippet = node.getElementsByTagName("Snippet")[0]?.textContent || null;
          const status = node.getElementsByTagName("Status")[0]?.textContent as any || 'idle';
          const error = node.getElementsByTagName("Error")[0]?.textContent || undefined;
          const categoriesRaw = node.getElementsByTagName("Categories")[0]?.textContent;
          
          importedPages.push({
            url,
            h1: h1 || null,
            snippet: snippet || null,
            status: status === 'scraping' || status === 'tagging' ? 'idle' : status, // Reset active states
            error,
            categories: categoriesRaw ? JSON.parse(categoriesRaw) : null
          });
        }

        if (importedPages.length > 0) {
          setPages(importedPages);
          const completed = importedPages.filter(p => p.status === 'completed').length;
          setProgress({ current: completed, total: importedPages.length });
          setShowImportModal(false);
          alert(`${importedPages.length} صفحه با موفقیت وارد شد.`);
        }
      } catch (err) {
        alert("خطا در خواندن فایل XML. لطفا از صحت فرمت فایل مطمئن شوید.");
      }
    };
    reader.readAsText(file);
  };
  const [currentStep, setCurrentStep] = useState<'idle' | 'parsing' | 'scraping' | 'tagging'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'analysis'>('table');
  const [selectedPage, setSelectedPage] = useState<PageData | null>(null);

  const pauseRef = useRef(false);
  const pagesRef = useRef(pages);
  const isProcessingRef = useRef(false);
  const selectedModelRef = useRef(selectedModel);

  // Sync state with refs for the loop
  useEffect(() => {
    pauseRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);

  useEffect(() => {
    selectedModelRef.current = selectedModel;
  }, [selectedModel]);

  // Unified helper to get all tags from a page
  const getAllTagsData = (page: PageData): TagWithReason[] => {
    if (!page.categories) return [];
    
    const allTags: TagWithReason[] = [];
    Object.values(page.categories).forEach(cat => {
      if (cat.tags && Array.isArray(cat.tags)) {
        allTags.push(...cat.tags);
      }
    });

    const forbidden = ['unknown', 'n/a', 'none', 'نامعلوم', 'ندارد', 'نامشخص', 'بدون توقف', 'سیستمی', 'چارتری', 'null', 'undefined'];
    // Filter out forbidden and duplicates by val
    const seen = new Set();
    return allTags.filter(t => {
      if (!t.val || typeof t.val !== 'string' || t.val.length < 3) return false;
      if (forbidden.includes(t.val.toLowerCase())) return false;
      if (seen.has(t.val)) return false;
      seen.add(t.val);
      return true;
    });
  };

  const getAllTags = (page: PageData): string[] => {
    return getAllTagsData(page).map(t => t.val);
  };

  // Calculate tag frequency
  const tagFrequency = useMemo(() => {
    const freq: Record<string, number> = {};
    pages.forEach(p => {
      getAllTags(p).forEach(tag => {
        freq[tag] = (freq[tag] || 0) + 1;
      });
    });
    return freq;
  }, [pages]);

  const isGenericPage = (url: string) => {
    const genericPatterns = [
      /\/(contact|about|privacy|terms|login|register|signin|signup|auth)/i,
      /\/(cart|checkout|search|faq|help|support|guide|policy|rules|terms-and-conditions)/i,
      /\/(panel|dashboard|profile|my-account|order|payment|invoice|bill|wallet)/i,
      /\/(success|fail|cancel|reschedule|refund|booking-status)/i,
      /\/(category|tag|author|page|blog|news|article|mag|magazine)/i,
      /wp-content|admin|assets|bundles|api|static|uploads|plugin|theme/i,
      /(کنسل|قوانین|مقررات|درباره|تماس|سوالات|راهنما|حساب|کاربری|سفارش|پرداخت|جستجو)/i
    ];
    try {
      const parsed = new URL(url);
      if (parsed.pathname === '/' || parsed.pathname === '' || parsed.pathname === '/index.php' || parsed.pathname === '/index.html') return true;
    } catch (e) { /* ignore */ }
    
    return genericPatterns.some(pattern => pattern.test(url));
  };

  const loadSitemap = async () => {
    if (!sitemapUrl) return;
    setCurrentStep('parsing');
    try {
      const res = await fetch('/api/parse-sitemap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sitemapUrl }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      if (data.urls) {
        const filteredUrls = data.urls.filter((url: string) => !isGenericPage(url));
        setPages(filteredUrls.map((url: string) => ({
          url,
          h1: null,
          snippet: null,
          categories: null,
          status: 'idle'
        })));
        setProgress({ current: 0, total: filteredUrls.length });
      }
    } catch (err: any) {
      alert("خطا در خواندن سایتمپ: " + err.message);
    } finally {
      setCurrentStep('idle');
    }
  };

  const checkQuota = async () => {
    setIsCheckingQuota(true);
    try {
      const res = await fetch('/api/check-quota');
      const data = await res.json();
      setQuotaInfo(data.models);
    } catch (err) {
      alert("خطا در بررسی سهمیه");
    } finally {
      setIsCheckingQuota(false);
    }
  };

  const updatePageSynchronously = (url: string, updater: (p: PageData) => PageData) => {
    pagesRef.current = pagesRef.current.map(p => p.url === url ? updater(p) : p);
    setPages([...pagesRef.current]);
  };

  const moveErrorToEndSynchronously = (url: string, errorMsg: string) => {
    const arr = [...pagesRef.current];
    const idx = arr.findIndex(p => p.url === url);
    if (idx > -1) {
      const [item] = arr.splice(idx, 1);
      arr.push({ ...item, status: 'error', error: errorMsg });
      pagesRef.current = arr;
      setPages(arr);
    }
  };

  const startProcessing = async () => {
    if (pagesRef.current.length === 0 || isProcessingRef.current) return;
    
    isProcessingRef.current = true;
    setIsProcessing(true);
    
    // Check quota before starting
    setIsCheckingQuota(true);
    try {
      const qRes = await fetch('/api/check-quota');
      const qData = await qRes.json();
      const currentModelInfo = qData.models?.find((m: any) => m.model === selectedModelRef.current);
      if (currentModelInfo && (currentModelInfo.status === 'exhausted' || currentModelInfo.status === 'error')) {
        setQuotaExceededModel(selectedModelRef.current);
        setIsCheckingQuota(false);
        isProcessingRef.current = false;
        setIsProcessing(false);
        return;
      }
    } catch (e) {
      console.error("Quota check failed", e);
    } finally {
      setIsCheckingQuota(false);
    }

    setIsPaused(false);
    pauseRef.current = false;
    
    // 2. Main processing queue loop
    while (!pauseRef.current) {
      // Find the next page to process based on priority: idle -> error
      let nextIndex = pagesRef.current.findIndex(p => p.status === 'idle');
      if (nextIndex === -1) {
        nextIndex = pagesRef.current.findIndex(p => p.status === 'error');
      }
      
      // If no pages left to process
      if (nextIndex === -1) break;
      
      const pageParams = pagesRef.current[nextIndex];
      const pageUrl = pageParams.url;
      
      // Stage 1: Scraping (if no H1 or snippet)
      if (!pageParams.h1 || !pageParams.snippet) {
        setCurrentStep('scraping');
        updatePageSynchronously(pageUrl, p => ({ ...p, status: 'scraping' }));
        try {
          const res = await fetch('/api/batch-scrape-h1', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ urls: [pageUrl] }),
          });
          const data = await res.json();
          const result = data.results?.[0];
          
          if (result && result.h1) {
            updatePageSynchronously(pageUrl, p => ({ 
              ...p, 
              h1: result.h1, 
              snippet: result.snippet,
              status: 'idle' 
            }));
            await new Promise(r => setTimeout(r, 500)); // Sync pause
            continue; // Start loop over to process as 'idle' with H1
          } else {
            throw new Error(result?.error || 'دیتای صفحه یافت نشد');
          }
        } catch (err: any) {
          moveErrorToEndSynchronously(pageUrl, err.message);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
      }

      // Stage 2: AI Tagging
      if (pageParams.h1 && pageParams.status !== 'completed') {
        setCurrentStep('tagging');
        updatePageSynchronously(pageUrl, p => ({ ...p, status: 'tagging' }));
        
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s timeout

          const res = await fetch('/api/generate-tags', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ h1: pageParams.h1, url: pageUrl, snippet: pageParams.snippet, model: selectedModelRef.current }),
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          const data = await res.json();

          if (res.status === 429) {
            setQuotaExceededModel(data.model || "Gemini Model");
            updatePageSynchronously(pageUrl, p => ({ ...p, status: 'idle' })); // reset so it can be picked up later
            setIsPaused(true);
            pauseRef.current = true;
            break; 
          }

          if (data.error) throw new Error(data.error);

          updatePageSynchronously(pageUrl, p => ({ 
            ...p, 
            categories: data,
            status: 'completed' 
          }));
        } catch (err: any) {
          moveErrorToEndSynchronously(pageUrl, err.message);
        }
      }

      if (pauseRef.current) break;

      // Update global progress
      const currentCompleted = pagesRef.current.filter(p => p.status === 'completed').length;
      setProgress({ current: currentCompleted, total: pagesRef.current.length });

      // Safety delay between successful requests
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    isProcessingRef.current = false;
    setIsProcessing(false);
    setCurrentStep('idle');
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const reset = () => {
    setPages([]);
    setIsProcessing(false);
    setIsPaused(false);
    setCurrentStep('idle');
    setProgress({ current: 0, total: 0 });
  };

  // Group pages by common tags
  // Group pages by common tags for filtering
  const tagGroups = useMemo(() => {
    const groups: Record<string, string[]> = {};
    pages.forEach(p => {
      getAllTags(p).forEach(tag => {
        if (!groups[tag]) groups[tag] = [];
        groups[tag].push(p.url);
      });
    });
    return Object.entries(groups)
      .filter(([tag]) => tag.length > 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 100);
  }, [pages]);

  const pendingPages = useMemo(() => {
    return pages
      .filter(p => p.status !== 'completed')
      .sort((a, b) => {
        const priority = (s: string) => {
          if (s === 'scraping' || s === 'tagging') return 0;
          if (s === 'idle') return 1;
          return 2; // errors
        };
        const pA = priority(a.status);
        const pB = priority(b.status);
        if (pA !== pB) return pA - pB;
        return a.url.localeCompare(b.url);
      });
  }, [pages]);

  const completedPages = useMemo(() => {
    let result = pages.filter(p => p.status === 'completed');
    if (filterTags.length > 0) {
      result = result.filter(p => {
        const allTags = getAllTags(p);
        return filterTags.every(ft => allTags.includes(ft));
      });
    }
    return result.sort((a, b) => a.url.localeCompare(b.url));
  }, [pages, filterTags]);

  // Calculate similarity between two pages
  const calculateSimilarity = (p1: PageData, p2: PageData) => {
    if (!p1.categories || !p2.categories) return 0;
    const tags1 = new Set(getAllTags(p1));
    const tags2 = new Set(getAllTags(p2));
    const intersection = new Set([...tags1].filter(x => tags2.has(x)));
    const union = new Set([...tags1, ...tags2]);
    return Math.round((intersection.size / union.size) * 100);
  };

  // Find top similar pages
  const getSimilarPages = (page: PageData) => {
    return pages
      .filter(p => p.url !== page.url && p.status === 'completed')
      .map(p => ({
        page: p,
        score: calculateSimilarity(page, p)
      }))
      .filter(item => item.score > 10) // Only more than 10% similarity
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  };
  const stats = useMemo(() => {
    const total = pages.length;
    const completed = pages.filter(p => p.status === 'completed').length;
    const errors = pages.filter(p => p.status === 'error').length;
    return { total, completed, errors, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [pages]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans" dir="rtl">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30 transition-all">
        <div className="max-w-[1700px] mx-auto px-6 h-20 flex items-center justify-between gap-8">
          
          {/* Right Section: Brand */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100 border-2 border-white">
              <TagIcon size={24} />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-black text-slate-900 text-lg leading-tight font-sans">تگ‌ساز مفهومی هوشمند</h1>
              <p className="text-[9px] text-slate-400 font-black tracking-[0.1em] mt-0.5">AI SEO SEMANTIC ENGINE</p>
            </div>
          </div>

          {/* Center Section: Smart Command Bar */}
          <div className="flex-1 max-w-2xl relative">
            <div className={`relative flex items-center p-1 bg-slate-100 rounded-full border-2 transition-all duration-300 ${isProcessing ? 'border-blue-400 bg-white ring-4 ring-blue-50' : 'border-transparent hover:bg-slate-200/50'}`}>
              <div className="pr-4 pl-2 text-slate-400">
                <Search size={18} />
              </div>
              <input
                type="text"
                placeholder="آدرس سایت‌مپ (Sitemap URL) را اینجا وارد کنید..."
                className="flex-1 bg-transparent border-transparent focus:ring-0 py-2.5 text-sm font-bold text-slate-700 placeholder:text-slate-400 dir-ltr text-right"
                value={sitemapUrl}
                onChange={(e) => setSitemapUrl(e.target.value)}
                disabled={isProcessing}
              />
              <div className="flex items-center gap-1">
                {sitemapUrl && !pages.length && (
                  <button
                    onClick={loadSitemap}
                    disabled={isProcessing}
                    className="px-6 py-2.5 bg-blue-600 text-white text-[11px] font-black rounded-full hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 whitespace-nowrap"
                  >
                    {currentStep === 'parsing' ? <Loader2 className="animate-spin" size={14} /> : 'فراخوانی صفحات'}
                  </button>
                )}
                
                {pages.length > 0 && (
                  <button
                    onClick={isProcessing && !isPaused ? togglePause : startProcessing}
                    className={`px-6 py-2.5 rounded-full font-black text-[11px] text-white transition-all shadow-lg whitespace-nowrap flex items-center gap-2 ${
                      isProcessing && !isPaused
                      ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-100' 
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
                    }`}
                  >
                    {currentStep === 'tagging' || currentStep === 'scraping' ? (
                        isPaused ? <><Play size={12} /> ادامه پردازش</> : <><Pause size={12} /> توقف هوشمند</>
                    ) : (
                      <><Play size={12} /> شروع پردازش هوشمند</>
                    )}
                  </button>
                )}
              </div>
            </div>
            
            {/* Progress Visualization inside Command Bar area */}
            {isProcessing && (
              <div className="absolute -bottom-1 left-6 right-6 h-0.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-500"
                  animate={{ width: `${stats.percent}%` }}
                />
              </div>
            )}
          </div>

          {/* Left Section: Utilities & Stats */}
          <div className="flex items-center gap-4 shrink-0">
            {pages.length > 0 && (
              <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                <div className="flex items-center px-3 py-1 bg-white rounded-xl border border-slate-100 shadow-sm">
                   <span className="text-[10px] font-black text-slate-400 ml-2">وضعیت:</span>
                   <span className="text-xs font-black text-slate-700">{stats.completed} از {stats.total}</span>
                </div>
                
                <div className="h-6 w-[1px] bg-slate-200 mx-1" />

                <div className="flex items-center gap-1">
                  <button onClick={reset} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all" title="شروع مجدد">
                    <RotateCcw size={16} />
                  </button>
                  <button onClick={exportToXML} disabled={pages.length === 0} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all disabled:opacity-30" title="خروجی XML">
                    <Download size={16} />
                  </button>
                  <button onClick={() => setShowImportModal(true)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all" title="وارد کردن دیتا">
                    <Share size={16} className="rotate-180" />
                  </button>
                  <button 
                    onClick={() => {
                      checkQuota();
                      setShowAiSettings(true);
                    }} 
                    disabled={isCheckingQuota} 
                    className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all disabled:opacity-30 ${selectedModel.includes('pro') ? 'text-indigo-600 bg-indigo-50 border border-indigo-100' : 'text-amber-500 bg-amber-50 border border-amber-100'}`} 
                    title="تنظیمات هوش مصنوعی"
                  >
                    {isCheckingQuota ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={16} />}
                  </button>
                  <button onClick={clearPersistence} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all" title="حذف دیتابیس محلی">
                    <Database size={16} />
                  </button>
                </div>
              </div>
            )}
            
            {pages.length === 0 && (
              <div className="flex items-center gap-2">
                <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-4 py-2 text-[10px] font-black text-slate-500 hover:bg-slate-100 rounded-xl transition-all">
                  <Share size={14} className="rotate-180" /> بارگذاری دیتای قبلی
                </button>
                <button 
                   onClick={() => {
                     checkQuota();
                     setShowAiSettings(true);
                   }} 
                   className="w-10 h-10 flex items-center justify-center bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  <Sparkles size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* AI Settings Modal */}
      <AnimatePresence>
        {showAiSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAiSettings(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
               <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
                      <Cpu size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900">تنظیمات موتور هوش مصنوعی</h3>
                      <p className="text-[10px] text-slate-400 font-bold">مدل و سهمیه مصرفی API خود را مدیریت کنید</p>
                    </div>
                  </div>
                  <button onClick={() => setShowAiSettings(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                     <RotateCcw size={20} className="rotate-45" />
                  </button>
               </div>

               <div className="p-8 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {[
                      { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', desc: 'بالاترین سطح هوش و استدلال پژوهشی', icon: Sparkles },
                      { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', desc: 'سرعت فوق‌العاده با قابلیت جستجوی زنده', icon: Zap },
                      { id: 'gemini-3.1-flash-lite-preview', name: 'Gemini 3.1 Flash Lite', desc: 'بسیار سریع و سبک برای پردازش انبوه', icon: Cpu },
                    ]
                    .filter(model => {
                      const info = quotaInfo?.find(q => q.model === model.id);
                      // Hide only if we are sure it's unsupported (404)
                      return info ? info.status !== 'unsupported' : true;
                    })
                    .map((model) => {
                      const info = quotaInfo?.find(q => q.model === model.id);
                      const isSelected = selectedModel === model.id;
                      
                      return (
                        <button 
                          key={model.id}
                          onClick={() => {
                            setSelectedModel(model.id);
                            if (model.id.includes('pro')) {
                               // @ts-ignore
                               window.aistudio?.show_aistudio_ui?.({ ui_type: 'paid_model_flow' });
                            }
                          }}
                          className={`p-4 rounded-[1.25rem] border-2 text-right transition-all group flex flex-col min-h-[120px] ${
                            isSelected 
                            ? 'border-indigo-600 bg-indigo-50/20 ring-4 ring-indigo-50/50 shadow-md shadow-indigo-100/30' 
                            : 'border-slate-100 hover:border-slate-200 bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                             <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                               <model.icon size={14} />
                             </div>
                             {isSelected && <div className="text-[8px] font-black text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full uppercase">فعال</div>}
                          </div>
                          
                          <h4 className="font-black text-slate-800 text-sm mb-0.5">{model.name}</h4>
                          <p className="text-[9px] text-slate-400 font-bold mb-2 line-clamp-1">{model.desc}</p>
                          
                          <div className="mt-auto pt-2 border-t border-slate-100/60">
                            {isCheckingQuota ? (
                              <div className="flex items-center gap-1.5 text-[8px] text-slate-300">
                                <Loader2 size={10} className="animate-spin" /> بررسی سهمیه...
                              </div>
                            ) : info ? (
                              <div className="flex items-center justify-between">
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-md ${
                                  info.status === 'available' ? 'bg-emerald-100 text-emerald-600' : 
                                  info.status === 'exhausted' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'
                                }`}>
                                  {info.status === 'available' ? 'آماده' : info.status === 'exhausted' ? 'اتمام سهمیه' : 'خطا'}
                                </span>
                                <span className="text-[8px] text-slate-300 font-bold">{info.limitInfo?.split('(')[0].trim() || ''}</span>
                              </div>
                            ) : (
                              <span className="text-[8px] text-slate-300 italic">بررسی نشده</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 flex items-start gap-4">
                     <div className="w-10 h-10 bg-white text-amber-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-amber-100">
                        <AlertCircle size={20} />
                     </div>
                     <div>
                       <h5 className="font-black text-amber-800 text-sm mb-1">راهنمای هوشمند انتخاب مدل</h5>
                       <p className="text-[10px] text-amber-700/80 leading-relaxed font-medium">
                         مدل‌های <span className="font-black">Pro</span> دقت بسیار بالایی در تحلیل سمانتیک کلمات فارسی دارند اما سهمیه درخواست آن‌ها محدود است (معمولاً ۲ درخواست در دقیقه). مدل‌های <span className="font-black">Flash</span> سرعت بالاتری دارند و برای تعداد صفحات زیاد پیشنهاد می‌شوند.
                       </p>
                     </div>
                  </div>
               </div>

               <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                  <button onClick={() => setShowAiSettings(false)} className="px-8 py-3 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                    تایید و ذخیره تنظیمات
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {pages.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-6 border-4 border-white shadow-xl">
              <Database size={44} />
            </div>
            <h2 className="text-3xl font-black mb-3 tracking-tight text-slate-900 font-sans">پنل مدیریت تگ‌های مفهومی هوشمند</h2>
            <p className="text-slate-500 max-w-lg mx-auto text-sm leading-relaxed mb-10">
              برای شروع بهینه‌سازی، کافیست آدرس نقشه سایت (Sitemap) خود را در کادر بالا وارد کنید. ما بقیه کارها را با استفاده از پیشرفته‌ترین مدل‌های هوش مصنوعی انجام می‌دهیم.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl">
               <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm text-right hover:shadow-xl hover:shadow-blue-50/50 transition-all group">
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 border border-blue-100 group-hover:scale-110 transition-transform"><Search size={24} /></div>
                 <h4 className="font-extrabold text-lg mb-2 text-slate-800 font-sans">شناسایی هوشمند</h4>
                 <p className="text-xs text-slate-400 leading-relaxed">تفکیک صفحات محتوایی از صفحات سیستمی و غیرضروری به صورت خودکار.</p>
               </div>
               <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm text-right hover:shadow-xl hover:shadow-amber-50/50 transition-all group">
                 <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 border border-amber-100 group-hover:scale-110 transition-transform"><Layers size={24} /></div>
                 <h4 className="font-extrabold text-lg mb-2 text-slate-800 font-sans">تحلیل سمانتیک</h4>
                 <p className="text-xs text-slate-400 leading-relaxed">درک عمیق مفاهیم سفر، اقامت و مقصد توسط مدل‌های پیشرفته Gemini.</p>
               </div>
               <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm text-right hover:shadow-xl hover:shadow-emerald-50/50 transition-all group">
                 <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 group-hover:scale-110 transition-transform"><BarChart3 size={24} /></div>
                 <h4 className="font-extrabold text-lg mb-2 text-slate-800 font-sans">خوشه‌بندی محتوا</h4>
                 <p className="text-xs text-slate-400 leading-relaxed">ایجاد دسته‌بندی‌های جدید و مشابهت‌یابی برای تقویت سئو و تجربه کاربر.</p>
               </div>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-160px)]">
            
            {/* Left Sidebar: Control & Queue */}
            <div className="lg:col-span-4 flex flex-col gap-6 overflow-hidden">
              {/* Summary Stats Card */}
              <div className="grid grid-cols-2 gap-4 shrink-0">
                <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase mb-1">کل صفحات</span>
                  <span className="text-2xl font-black text-slate-800">{stats.total}</span>
                </div>
                <div className="bg-blue-600 p-5 rounded-[2rem] text-white shadow-lg shadow-blue-100 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-black text-blue-200 uppercase mb-1">پردازش شده</span>
                  <span className="text-2xl font-black">{stats.completed}</span>
                </div>
              </div>

              {/* Status Header */}
              <div className="flex items-center justify-between px-2 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-slate-900 rounded flex items-center justify-center text-white"><LayoutGrid size={10} /></div>
                  <h3 className="font-bold text-xs text-slate-500">صف انتظار ({pendingPages.length})</h3>
                </div>
                {isProcessing && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full border border-blue-100">
                    <Loader2 size={10} className="animate-spin text-blue-600" />
                    <span className="text-[9px] font-bold text-blue-600">در حال پردازش زنده...</span>
                  </div>
                )}
              </div>
              
              {/* Scrollable Queue Container */}
              <div className="flex-1 bg-slate-200/40 rounded-[2.5rem] border border-slate-200 p-3 overflow-y-auto space-y-3 custom-scrollbar glass-morphism">
                <AnimatePresence mode="popLayout text-right">
                  {pendingPages.map((page) => (
                    <motion.div
                      layout
                      key={page.url}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, x: -20 }}
                      className={`group p-4 rounded-3xl border transition-all duration-300 ${
                        page.status === 'tagging' || page.status === 'scraping' 
                        ? 'bg-white border-blue-400 shadow-xl shadow-blue-50 ring-2 ring-blue-100' 
                        : page.status === 'error'
                        ? 'bg-rose-50 border-rose-200'
                        : 'bg-white/80 border-white/50 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          page.status === 'error' ? 'bg-rose-100 text-rose-600' : 
                          (page.status === 'tagging' || page.status === 'scraping') ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {page.status === 'error' ? <AlertCircle size={18} /> : 
                           (page.status === 'tagging' || page.status === 'scraping') ? <Loader2 size={18} className="animate-spin" /> : <Play size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[10px] font-black text-slate-400 mb-0.5 uppercase tracking-wide">
                            {page.status === 'idle' ? 'آماده پردازش' : page.status === 'scraping' ? 'استخراج محتوا' : page.status === 'tagging' ? 'تحلیل هوشمند' : 'خطای سیستم'}
                          </h4>
                          <p className="text-xs font-bold text-slate-600 truncate dir-ltr text-right">{page.url}</p>
                          {page.error && <p className="text-[9px] text-rose-500 font-medium mt-1 italic">{page.error}</p>}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {pendingPages.length === 0 && pages.length > 0 && (
                   <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                     <div className="p-4 bg-emerald-50 rounded-full mb-4 text-emerald-500"><CheckCircle2 size={32} /></div>
                     <p className="text-xs font-bold">تمامی صفحات پردازش شدند!</p>
                   </div>
                )}
              </div>
            </div>

            {/* Right Column: Main Analysis Board */}
            <div className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
               {/* Dashboard Header */}
               <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-100 italic font-black">AI</div>
                    <div>
                      <h3 className="font-extrabold text-slate-800">نتایج تحلیل و تگ‌گذاری</h3>
                      <p className="text-[10px] text-slate-400 font-medium font-sans">نمایش خروجی‌های بهینه‌سازی شده برای سئو</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setViewMode(viewMode === 'table' ? 'analysis' : 'table')}
                      className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-all flex items-center gap-2"
                    >
                      {viewMode === 'table' ? <><LayoutGrid size={12} /> مشاهده خوشه‌ها</> : <><Filter size={12} /> مشاهده لیست</>}
                    </button>
                    {completedPages.length > 0 && (
                       <button onClick={exportToXML} className="px-4 py-2 bg-emerald-600 text-white rounded-2xl text-[10px] font-black hover:bg-emerald-700 transition-all flex items-center gap-2">
                         <Download size={12} /> دریافت خروجی XML
                       </button>
                    )}
                  </div>
               </div>

               {/* Filters / Clusters Area if in analysis mode */}
               {viewMode === 'analysis' && tagGroups.length > 0 && (
                 <div className="p-4 bg-white/50 rounded-3xl border border-slate-100 shrink-0 custom-scrollbar overflow-x-auto">
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-slate-400 shrink-0 uppercase border-l border-slate-200 pl-3">فیلترهای هوشمند:</span>
                      <div className="flex gap-2">
                        {tagGroups.slice(0, 15).map(([tag, urls]) => (
                          <button
                            key={tag}
                            onClick={() => setFilterTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
                              filterTags.includes(tag) 
                              ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' 
                              : 'bg-white text-slate-600 border-slate-100 hover:border-blue-200'
                            }`}
                          >
                            {tag} <span className="opacity-40 font-medium ml-1">({urls.length})</span>
                          </button>
                        ))}
                        {filterTags.length > 0 && (
                          <button onClick={() => setFilterTags([])} className="text-[10px] font-bold text-rose-500 hover:bg-rose-50 px-4 rounded-2xl transition-colors">پاکسازی</button>
                        )}
                      </div>
                    </div>
                 </div>
               )}

               {/* Main Scrollable Data Area */}
               <div className="flex-1 bg-white/60 rounded-[3rem] border border-slate-200 p-2 overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
                    <AnimatePresence mode="popLayout">
                      {completedPages.map((page) => (
                        <motion.div
                          layout
                          key={page.url}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100/50 hover:border-blue-200 transition-all group flex flex-col md:flex-row items-center gap-6"
                        >
                          <div className="w-full md:w-16 h-16 bg-blue-50/50 text-blue-600 rounded-[1.5rem] flex items-center justify-center shrink-0 border border-blue-50 group-hover:scale-105 transition-transform">
                            <TagIcon size={24} />
                          </div>
                          <div className="flex-1 min-w-0 text-center md:text-right">
                            <h4 className="font-extrabold text-slate-800 text-base mb-1 line-clamp-1">{page.h1}</h4>
                            <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                              <span className="text-[9px] text-slate-400 font-medium italic opacity-60 truncate max-w-[200px] dir-ltr">{page.url}</span>
                              <div className="w-1 h-1 rounded-full bg-slate-300" />
                              <span className="text-[9px] font-bold text-emerald-500">پردازش موفق</span>
                            </div>
                            <div className="flex flex-wrap justify-center md:justify-start gap-2">
                              {getAllTagsData(page).slice(0, 7).map((tag, i) => (
                                <Tag key={i} text={tag.val} reason={tag.reason} frequency={tagFrequency[tag.val]} />
                              ))}
                              {getAllTagsData(page).length > 7 && (
                                <span className="px-3 py-1 bg-slate-50 text-slate-400 font-black text-[9px] rounded-xl self-center border border-slate-100">
                                  + {getAllTagsData(page).length - 7}
                                </span>
                              )}
                            </div>
                          </div>
                          <button 
                            onClick={() => setSelectedPage(page)}
                            className="w-full md:w-16 h-16 bg-slate-50 text-slate-400 rounded-[1.5rem] flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shrink-0"
                          >
                            <ChevronLeft size={24} />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    {completedPages.length === 0 && pages.length > 0 && (
                      <div className="flex flex-col items-center justify-center py-32 text-slate-300 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border-2 border-dashed border-slate-200"><Filter size={32} /></div>
                        <h3 className="font-bold text-slate-400 mb-1">در انتظار دریافت اولین نتایج سئو...</h3>
                        <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">به محض اتمام تحلیل اولین صفحه، نتایج به تفکیک تگ‌ها اینجا ظاهر می‌شوند.</p>
                      </div>
                    )}
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>


      {/* Details Modal */}
      <AnimatePresence>
        {selectedPage && selectedPage.categories && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPage(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-5xl bg-white rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col glass-morphism border-white"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50 backdrop-blur-2xl sticky top-0 z-10">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-blue-100">
                    <TagIcon size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 leading-tight mb-1">{selectedPage.h1}</h3>
                    <div className="flex items-center gap-3">
                      <a href={selectedPage.url} target="_blank" className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 dir-ltr">
                        <ExternalLink size={12} /> {selectedPage.url}
                      </a>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedPage(null)}
                  className="w-12 h-12 flex items-center justify-center hover:bg-slate-100 rounded-2xl transition-colors text-slate-400"
                >
                  <RotateCcw size={22} />
                </button>
              </div>

              <div className="p-8 pb-12 overflow-y-auto custom-scrollbar flex-1 bg-slate-50/20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                  {Object.entries(CATEGORY_LABELS).map(([key, config]) => {
                    const data = selectedPage.categories?.[key as keyof typeof selectedPage.categories];
                    if (!data) return null;

                    const CategoryIcon = config.icon;
                    return (
                      <div key={key} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100 transition-all">
                        <div className={`p-3 rounded-2xl bg-slate-50 inline-flex items-center gap-2 text-${config.color}-600 mb-6 border border-slate-100`}>
                           <CategoryIcon size={18} />
                           <span className="text-[11px] font-black uppercase tracking-widest">{config.label}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {data.tags.map((t: any, i: number) => (
                             <Tag key={i} text={t.val} reason={t.reason} color={config.color} frequency={tagFrequency[t.val]} showTooltip={true} />
                           ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                   <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
                      <h4 className="text-sm font-black mb-6 text-slate-800 flex items-center gap-2">
                        <Layers size={18} className="text-emerald-500" /> سایر تورهای مشابه (Semantic Match)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {getSimilarPages(selectedPage).map(({ page, score }) => (
                           <div key={page.url} onClick={() => setSelectedPage(page)} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-black text-slate-400 dir-ltr text-right truncate max-w-[150px]">{page.url}</span>
                                <span className="text-[10px] font-black text-emerald-600">{score}% شباهت</span>
                              </div>
                              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${score}%` }} />
                              </div>
                              <h5 className="mt-2 text-[10px] font-bold text-slate-600 truncate">{page.h1}</h5>
                           </div>
                        ))}
                        {getSimilarPages(selectedPage).length === 0 && (
                          <div className="py-10 text-center text-[10px] text-slate-300 font-bold italic col-span-full">دیتای مشابهی یافت نشد.</div>
                        )}
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Quota Exceeded Modal */}
      <AnimatePresence>
        {quotaExceededModel && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 40 }} className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 text-center">
                <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6"><AlertCircle size={40} /></div>
                <h3 className="text-2xl font-black text-slate-900 mb-3">سهمیه شما تمام شد!</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-8">
                  {completedPages.length > 0 
                  ? `سهمیه API برای مدل ${quotaExceededModel} به پایان رسیده است. نگران نباشید، تمام دیتای شما در فایل XML ذخیره شده است.`
                  : `سهمیه API برای مدل ${quotaExceededModel} به اتمام رسیده است. برای شروع پردازش باید سهمیه خود را شارژ کنید.`}
                </p>
                <div className="space-y-4">
                   {completedPages.length > 0 && (
                     <button onClick={exportToXML} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all">
                       <Download size={20} /> دانلود دیتای نهایی (XML)
                     </button>
                   )}
                   <button onClick={() => setQuotaExceededModel(null)} className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black hover:bg-slate-200 transition-all">بستن پنجره</button>
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Other Modals (Quota info & Import) follow the same design language... */}
    </div>
  );
}

