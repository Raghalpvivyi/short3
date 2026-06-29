import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Video, 
  Code, 
  Download, 
  Copy, 
  RefreshCw, 
  FileText, 
  Play, 
  Music, 
  Info, 
  Check, 
  Sliders, 
  Smartphone,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  ChevronLeft
} from "lucide-react";

interface ScriptIdea {
  text: string;
  hook: string;
  caption: string;
  hashtags: string;
}

interface PythonModule {
  name: string;
  content: string;
}

interface PixabayVideo {
  id: number;
  url: string;
  photographer: string;
  duration: number;
  title: string;
}

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"generator" | "sandbox" | "python">("generator");

  // AI Generator state
  const [category, setCategory] = useState<string>("educational");
  const [tone, setTone] = useState<string>("educational_warm");
  const [count, setCount] = useState<number>(3);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedIdeas, setGeneratedIdeas] = useState<ScriptIdea[]>([
    {
      text: "هل تعلم أن القراءة لطفلك قبل النوم يومياً تنمي ذكائه اللغوي بنسبة 40%؟ 📚👶",
      hook: "سر ذهبي لتطوير لغة طفلك!",
      caption: "القراءة التفاعلية ليست مجرد تسلية، بل هي تمرين يومي لعقل طفلك الصغير. ابدأ الليلة بطلب قصة يحبها طفلك وناقش معه تفاصيل الصور.",
      hashtags: "#تربية_أطفال #أطفال_سعداء #نصائح_تربوية #أمومة #reels #tiktok"
    },
    {
      text: "المدح الإيجابي للمجهود والأفعال (مثل: عمل رائع في رسم هذه اللوحة) وليس للطفل نفسه يبني ثقة حقيقية بالذات. ⭐",
      hook: "توقف عن قول 'أنت ذكي جداً' فقط!",
      caption: "عندما نمدح الجهد المبذول، يتعلم الطفل أن المحاولة والتدريب هما أساس النجاح، بدلاً من التفكير في أن الذكاء صفة ثابتة لا تتغير.",
      hashtags: "#ثقة_النفس #تربية_بذكاء #أطفال #تطوير_الطفل #قصص_اطفال"
    },
    {
      text: "ترك الطفل يحل المشكلات الصغيرة بنفسه (كتركيب مكعب أو ربط حذائه) يحفز هرمون الدوبامين ويزيد من إصراره! 🧩🧠",
      hook: "كيف تجعل طفلك مبدعاً ومستقلاً؟",
      caption: "المساعدة الزائدة تحرم طفلك من لذة الإنجاز. راقبه من بعيد، وقدم تلميحات خفيفة دون حل المشكلة عنه بالكامل.",
      hashtags: "#تنمية_مهارات_الطفل #تربية_إيجابية #ألعاب_ذكاء #طفولة"
    }
  ]);
  const [genError, setGenError] = useState<string | null>(null);
  const [genSuccessMsg, setGenSuccessMsg] = useState<string | null>(null);

  // Video Sandbox states
  const [searchQuery, setSearchQuery] = useState<string>("cute baby");
  const [isSearchingPixabay, setIsSearchingPixabay] = useState<boolean>(false);
  const [pixabayVideos, setPixabayVideos] = useState<PixabayVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<PixabayVideo | null>(null);
  
  // Customizing parameters on simulated Reel preview
  const [overlayText, setOverlayText] = useState<string>("هل تعلم أن القراءة لطفلك قبل النوم يومياً تنمي ذكائه اللغوي بنسبة 40%؟ 📚👶");
  const [fontSize, setFontSize] = useState<number>(20);
  const [textPosition, setTextPosition] = useState<"top" | "center" | "bottom">("center");
  const [bgOpacity, setBgOpacity] = useState<number>(0.6);
  const [musicSelected, setMusicSelected] = useState<string>("lullaby");
  const [musicVolume, setMusicVolume] = useState<number>(15);
  const [isSimulatingProcessing, setIsSimulatingProcessing] = useState<boolean>(false);
  const [simulatedFinishedVideo, setSimulatedFinishedVideo] = useState<string | null>(null);

  // Python Code state
  const [pythonModules, setPythonModules] = useState<PythonModule[]>([]);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [isLoadingPythonCode, setIsLoadingPythonCode] = useState<boolean>(false);

  // Notify messages
  const [copiedTextIndex, setCopiedTextIndex] = useState<number | null>(null);
  const [syncedAlert, setSyncedAlert] = useState<boolean>(false);

  // Load standard initial states and fetch default values
  useEffect(() => {
    fetchPixabayVideos("cute baby");
    fetchPythonCode();
  }, []);

  const fetchPixabayVideos = async (queryStr: string) => {
    setIsSearchingPixabay(true);
    try {
      const res = await fetch(`/api/pixabay-search?query=${encodeURIComponent(queryStr)}`);
      const data = await res.json();
      if (data.success) {
        setPixabayVideos(data.videos || []);
        if (data.videos && data.videos.length > 0) {
          setSelectedVideo(data.videos[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearchingPixabay(false);
    }
  };

  const fetchPythonCode = async () => {
    setIsLoadingPythonCode(true);
    try {
      const res = await fetch("/api/python-code");
      const data = await res.json();
      if (data.success) {
        setPythonModules(data.modules || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingPythonCode(false);
    }
  };

  const generateAIClick = async () => {
    setIsGenerating(true);
    setGenError(null);
    setGenSuccessMsg(null);
    try {
      const res = await fetch("/api/generate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, tone, count })
      });
      const data = await res.json();
      if (data.success && data.items) {
        setGeneratedIdeas(data.items);
        if (data.source === "offline_fallback") {
          setGenSuccessMsg("💡 تم توليد أفكار تربوية ذكية وممتازة محلياً بنجاح (نظراً للضغط المرتفع المؤقت على خوادم الذكاء الاصطناعي).");
        } else {
          setGenSuccessMsg("✨ تم توليد أفكار تربوية إبداعية جديدة بنجاح باستخدام نموذج ذكاء اصطناعي متطور!");
        }
      } else {
        setGenError(data.message || "فشل توليد الأفكار");
      }
    } catch (err: any) {
      setGenError("حدث خطأ أثناء الاتصال بالخادم الرئيسي لتوليد الأفكار.");
    } finally {
      setIsGenerating(false);
    }
  };

  const syncToSandbox = (text: string) => {
    setOverlayText(text);
    setSimulatedFinishedVideo(null); // Reset finished video to re-simulate
    setSyncedAlert(true);
    setTimeout(() => setSyncedAlert(false), 3000);
    setActiveTab("sandbox");
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTextIndex(index);
    setTimeout(() => setCopiedTextIndex(null), 2000);
  };

  const copyFileCode = (code: string, fileName: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(fileName);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const startVideoSimulation = () => {
    setIsSimulatingProcessing(true);
    setSimulatedFinishedVideo(null);
    setTimeout(() => {
      setIsSimulatingProcessing(false);
      // استخدام نفس الفيديو المحدد كمحاكاة نهائية
      if (selectedVideo) {
        setSimulatedFinishedVideo(selectedVideo.url);
      }
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950" dir="rtl">
      {/* Dynamic Ambient Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        
        {/* Header Block */}
        <header className="flex flex-col md:flex-row items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
          <div className="text-center md:text-right">
            <div className="flex items-center justify-center md:justify-start gap-2.5 mb-2">
              <span className="p-2 bg-amber-500/15 text-amber-400 rounded-xl border border-amber-500/20 shadow-lg shadow-amber-500/5">
                <Sparkles className="w-6 h-6" />
              </span>
              <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
                استوديو أتمتة الفيديوهات القصيرة للأطفال
              </h1>
            </div>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              منصة ذكية متكاملة لتوليد أفكار المحتوى وسيناريوهات ريلز وتيك توك في نيتش الأطفال، مع توفير سكربت بايثون (Modular) المتكامل للتحميل التلقائي ومعالجة الفيديو والنشر الفوري.
            </p>
          </div>
          
          {/* Quick Stats / Info banner */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex gap-4 text-xs items-center max-w-sm">
            <Info className="w-8 h-8 text-amber-400 shrink-0" />
            <div className="leading-relaxed text-slate-300 text-right">
              <span className="font-bold text-amber-300 block mb-0.5">💡 كيف تعمل المنصة؟</span>
              ولّد أفكارك بالذكاء الاصطناعي، اختبر النتيجة بصرية في المعمل، ثم انسخ الكود البرمجي الجاهز لتشغيل الأتمتة بالكامل على حاسوبك الشخصي.
            </div>
          </div>
        </header>

        {/* Tab Navigation Menu */}
        <div className="flex border-b border-slate-800 mb-8 bg-slate-900/50 p-1.5 rounded-xl max-w-lg mx-auto md:mx-0">
          <button 
            id="tab-generator"
            onClick={() => setActiveTab("generator")}
            className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "generator" 
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            توليد المحتوى بالذكاء الاصطناعي
          </button>
          
          <button 
            id="tab-sandbox"
            onClick={() => setActiveTab("sandbox")}
            className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "sandbox" 
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Video className="w-4 h-4" />
            مختبر الفيديو الرقمي
          </button>

          <button 
            id="tab-python"
            onClick={() => setActiveTab("python")}
            className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "python" 
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Code className="w-4 h-4" />
            أدوات أتمتة بايثون
          </button>
        </div>

        {/* Sync alert banner */}
        {syncedAlert && (
          <div className="mb-6 bg-emerald-950/80 border border-emerald-800 text-emerald-300 px-4 py-3 rounded-xl flex items-center gap-2 text-sm animate-pulse">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>تم إرسال النص بنجاح إلى مختبر الفيديو. يرجى اختيار فيديو الخام المناسب لتجربته!</span>
          </div>
        )}

        {/* Tab CONTENT 1: AI Content Generator */}
        {activeTab === "generator" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Config Sidebar */}
            <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-800 pb-3">
                <Sliders className="w-5 h-5 text-amber-400" />
                إعدادات توليد المحتوى الذكي
              </h2>

              <div className="space-y-5">
                {/* Category Selection */}
                <div>
                  <label className="block text-xs text-slate-400 mb-2 font-bold">🎯 تصنيف المحتوى:</label>
                  <select 
                    id="select-category"
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-slate-200 focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="educational">💡 نصائح تربوية عملية (للآباء والأمهات)</option>
                    <option value="behavioral">👶 معلومات وحقائق علمية مبسطة (للأطفال)</option>
                    <option value="trivia">❓ حزازير وأسئلة طريفة وتفاعلية</option>
                    <option value="stories">🌙 قصص قصيرة جداً قبل النوم ذات مغزى</option>
                  </select>
                </div>

                {/* Tone selection */}
                <div>
                  <label className="block text-xs text-slate-400 mb-2 font-bold">🎭 نبرة الصوت والأسلوب:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      id="tone-warm"
                      type="button"
                      onClick={() => setTone("educational_warm")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                        tone === "educational_warm" 
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300" 
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      تعليمي وهادئ مريح
                    </button>
                    <button 
                      id="tone-fun"
                      type="button"
                      onClick={() => setTone("fun")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                        tone === "fun" 
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300" 
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      مرح، فكاهي ومسلي
                    </button>
                  </div>
                </div>

                {/* Count Selection */}
                <div>
                  <label className="block text-xs text-slate-400 mb-2 font-bold">🔢 عدد الأفكار المطلوبة:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3, 5, 8].map((num) => (
                      <button
                        id={`count-btn-${num}`}
                        key={num}
                        type="button"
                        onClick={() => setCount(num)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                          count === num 
                            ? "bg-amber-500/15 border-amber-500/40 text-amber-300" 
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        {num} أفكار
                      </button>
                    ))}
                  </div>
                </div>

                {/* Error Box */}
                {genError && (
                  <div className="p-3.5 bg-rose-950/80 border border-rose-900 rounded-xl text-xs text-rose-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{genError}</span>
                  </div>
                )}

                {/* Success / Fallback Alert Box */}
                {genSuccessMsg && (
                  <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <span>{genSuccessMsg}</span>
                  </div>
                )}

                {/* Generate Button */}
                <button
                  id="generate-button"
                  onClick={generateAIClick}
                  disabled={isGenerating}
                  className="w-full bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black py-4 px-4 rounded-xl shadow-lg shadow-amber-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      جاري صياغة المحتوى الذكي...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      ولّد أفكار المحتوى الآن
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Generated Results Panel */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>✨ الأفكار الحالية والمولدة بالذكاء الاصطناعي</span>
                  <span className="text-xs font-normal text-slate-400 bg-slate-900 border border-slate-800 py-1 px-2.5 rounded-full">
                    {generatedIdeas.length} موضوع جاهز
                  </span>
                </h3>
              </div>

              {/* Ideas Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedIdeas.map((idea, index) => (
                  <div 
                    id={`idea-card-${index}`}
                    key={index} 
                    className="bg-slate-900/60 border border-slate-800/90 rounded-2xl p-5 hover:border-slate-700 transition-all duration-300 flex flex-col relative group"
                  >
                    {/* Badge */}
                    <div className="absolute top-4 left-4 bg-slate-950 text-[10px] font-mono text-amber-400 border border-slate-800 py-1 px-2.5 rounded-full">
                      فكرة #{index + 1}
                    </div>

                    <div className="mb-4">
                      <span className="text-xs text-amber-500 font-bold block mb-1">🏷️ الخطاف (Hook):</span>
                      <h4 className="text-base font-bold text-white leading-snug">{idea.hook}</h4>
                    </div>

                    {/* Text Overlay for Video */}
                    <div className="mb-4 p-3 bg-slate-950/80 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-orange-400 font-bold block mb-1">📺 نص الشاشة (Text Overlay):</span>
                      <p className="text-sm text-slate-200 font-medium leading-relaxed">
                        {idea.text}
                      </p>
                    </div>

                    {/* Caption */}
                    <div className="mb-4">
                      <span className="text-xs text-slate-400 font-bold block mb-1">📝 الوصف المقترح (Caption):</span>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {idea.caption}
                      </p>
                    </div>

                    {/* Hashtags */}
                    <div className="mb-6">
                      <p className="text-xs text-amber-500/80 font-mono font-medium line-clamp-1">{idea.hashtags}</p>
                    </div>

                    {/* Quick actions for this card */}
                    <div className="mt-auto pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                      <button 
                        id={`btn-sync-${index}`}
                        onClick={() => syncToSandbox(idea.text)}
                        className="flex-1 bg-slate-950 hover:bg-slate-850 text-amber-400 hover:text-amber-300 py-2.5 px-3 rounded-lg border border-slate-800 hover:border-amber-500/20 font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" />
                        مزامنة للمحاكاة
                      </button>
                      <button 
                        id={`btn-copy-${index}`}
                        onClick={() => copyToClipboard(`${idea.hook}\n\n${idea.text}\n\n${idea.caption}\n\n${idea.hashtags}`, index)}
                        className="p-2.5 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg transition-all cursor-pointer"
                        title="نسخ محتوى المنشور بالكامل"
                      >
                        {copiedTextIndex === index ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab CONTENT 2: Video Sandbox */}
        {activeTab === "sandbox" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Options / Video Selector */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {/* Pixabay Video Search Engine */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Video className="w-5 h-5 text-amber-400" />
                  1. جلب الفيديو الخام من Pixabay
                </h3>
                
                {/* Search input group */}
                <div className="flex gap-2 mb-6">
                  <input 
                    id="input-pixabay-query"
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالإنجليزية مثل: cute baby, children playing..."
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none"
                  />
                  <button 
                    id="search-pixabay-btn"
                    onClick={() => fetchPixabayVideos(searchQuery)}
                    disabled={isSearchingPixabay}
                    className="bg-slate-850 border border-slate-800 hover:bg-slate-800 text-slate-200 px-5 rounded-xl font-bold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSearchingPixabay ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      "بحث"
                    )}
                  </button>
                </div>

                {/* Videos grid list */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {pixabayVideos.map((video) => (
                    <div 
                      id={`pixabay-video-${video.id}`}
                      key={video.id}
                      onClick={() => {
                        setSelectedVideo(video);
                        setSimulatedFinishedVideo(null); // Reset simulation
                      }}
                      className={`relative rounded-xl overflow-hidden aspect-[9/16] bg-slate-950 cursor-pointer transition-all duration-300 border-2 ${
                        selectedVideo?.id === video.id 
                          ? "border-amber-500 scale-[1.02] shadow-lg shadow-amber-500/10" 
                          : "border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {/* Video element representing preview */}
                      <video 
                        src={video.url} 
                        className="w-full h-full object-cover pointer-events-none" 
                        muted 
                        playsInline
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                      
                      <div className="absolute bottom-2 right-2 left-2 text-right pointer-events-none">
                        <span className="text-[10px] text-slate-300 block truncate font-bold">
                          👤 {video.photographer}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          ⏱️ {video.duration} ثانية
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Design Customizer Overlay options */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-orange-400" />
                  2. إعدادات معالجة الفيديو والبصريات
                </h3>

                <div className="space-y-4">
                  {/* Custom text Overlay input */}
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5 font-bold">💬 نص الشاشة (Text Overlay):</label>
                    <textarea 
                      id="text-overlay-input"
                      value={overlayText}
                      onChange={(e) => setOverlayText(e.target.value)}
                      placeholder="اكتب النص الذي ترغب في إظهاره فوق الفيديو..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50"
                      rows={3}
                    />
                  </div>

                  {/* Font Size & Position */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 font-bold">📏 حجم الخط الممتد:</label>
                      <input 
                        id="font-size-slider"
                        type="range" 
                        min="14" 
                        max="32" 
                        value={fontSize} 
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-full accent-amber-500 bg-slate-950 rounded-lg appearance-none h-2 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                        <span>صغير</span>
                        <span className="font-bold text-amber-400">{fontSize}px</span>
                        <span>كبير</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 font-bold">📍 موضع النص عمودياً:</label>
                      <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
                        {["top", "center", "bottom"].map((pos) => (
                          <button
                            id={`pos-${pos}`}
                            key={pos}
                            type="button"
                            onClick={() => setTextPosition(pos as any)}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                              textPosition === pos 
                                ? "bg-amber-500 text-slate-950" 
                                : "text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            {pos === "top" ? "أعلى" : pos === "center" ? "منتصف" : "أسفل"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Text Back Card Opacity */}
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5 font-bold">🖤 شفافية بطاقة الخلفية للنص (Opacity):</label>
                    <input 
                      id="bg-opacity-slider"
                      type="range" 
                      min="0" 
                      max="100" 
                      value={bgOpacity * 100} 
                      onChange={(e) => setBgOpacity(Number(e.target.value) / 100)}
                      className="w-full accent-amber-500 bg-slate-950 rounded-lg appearance-none h-2 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>شفاف بالكامل</span>
                      <span className="font-bold text-amber-400">{Math.round(bgOpacity * 100)}%</span>
                      <span>معتم بالكامل</span>
                    </div>
                  </div>

                  {/* Audio Controls */}
                  <div className="border-t border-slate-800 pt-4 mt-2">
                    <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
                      <Music className="w-4 h-4 text-rose-400" />
                      إعدادات دمج الموسيقى والمؤثرات الصوتية
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1 font-bold">🎵 اختيار ملف الموسيقى:</label>
                        <select 
                          id="select-music"
                          value={musicSelected} 
                          onChange={(e) => setMusicSelected(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                        >
                          <option value="lullaby">🎧 تهويدة أطفال هادئة (Lullaby - Relaxing)</option>
                          <option value="upbeat">🎵 طفولي حماسي ومرح (Upbeat Kids - Playful)</option>
                          <option value="nature">🍃 أصوات الطبيعة والعصافير (Nature Ambient)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1 font-bold">🔊 مستوى صوت الموسيقى (Background):</label>
                        <input 
                          id="music-volume-slider"
                          type="range" 
                          min="5" 
                          max="50" 
                          value={musicVolume} 
                          onChange={(e) => setMusicVolume(Number(e.target.value))}
                          className="w-full accent-amber-500 bg-slate-950 rounded-lg appearance-none h-2 cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                          <span>منخفض جداً</span>
                          <span className="font-bold text-amber-400">{musicVolume}%</span>
                          <span>مرتفع</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Process Simulation Button */}
                  <div className="pt-4">
                    <button
                      id="simulate-process-btn"
                      onClick={startVideoSimulation}
                      disabled={isSimulatingProcessing || !selectedVideo}
                      className="w-full bg-gradient-to-l from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-black py-3.5 px-4 rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSimulatingProcessing ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          جاري معالجة الفيديو ودمج الصوت والنصوص عبر MoviePy (محاكاة)...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5" />
                          توليد ومعالجة الريل النهائي (Simulate Processing)
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>

            </div>

            {/* Right iPhone Simulation Container */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <span className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-amber-400" />
                شاشة محاكاة الهاتف الذكي (Instagram / TikTok Preview)
              </span>

              {/* iPhone frame container */}
              <div className="w-[320px] h-[580px] bg-black rounded-[40px] border-[8px] border-slate-900 relative shadow-2xl overflow-hidden flex flex-col shadow-amber-500/5">
                
                {/* Speaker pill top */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 flex items-center justify-center">
                  <div className="w-12 h-1 bg-slate-800 rounded-full" />
                </div>

                {/* Simulated Content Screen */}
                <div className="w-full h-full relative bg-slate-950 flex items-center justify-center">
                  {selectedVideo ? (
                    <div className="w-full h-full relative">
                      <video 
                        id="sandbox-video-preview"
                        src={simulatedFinishedVideo || selectedVideo.url} 
                        className="w-full h-full object-cover" 
                        autoPlay 
                        loop 
                        muted 
                        playsInline
                        key={selectedVideo.id + (simulatedFinishedVideo ? "_processed" : "_raw")}
                      />

                      {/* Dark overlay for ambient realism */}
                      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

                      {/* Status indicator badge (Raw vs Processed) */}
                      <div className="absolute top-6 right-4 z-20">
                        {simulatedFinishedVideo ? (
                          <span className="bg-emerald-500 text-slate-950 text-[10px] font-black py-1 px-2.5 rounded-full shadow-lg">
                            🎬 جاهز ومقفل بموسيقاه
                          </span>
                        ) : (
                          <span className="bg-amber-500 text-slate-950 text-[10px] font-black py-1 px-2.5 rounded-full shadow-lg animate-pulse">
                            📹 فيديو خام (تعديل مباشر)
                          </span>
                        )}
                      </div>

                      {/* Text Overlay element representing live styling */}
                      <div className={`absolute left-3 right-3 flex justify-center pointer-events-none z-10 ${
                        textPosition === "top" ? "top-14" : textPosition === "center" ? "top-1/2 -translate-y-1/2" : "bottom-24"
                      }`}>
                        <div 
                          className="text-center transition-all p-3.5 rounded-xl font-bold break-words w-full"
                          style={{
                            fontSize: `${fontSize}px`,
                            backgroundColor: `rgba(0,0,0,${bgOpacity})`,
                            color: '#ffffff',
                            lineHeight: '1.4',
                            textShadow: '0 2px 4px rgba(0,0,0,0.8)'
                          }}
                        >
                          {overlayText || "اكتب نصاً ليظهر هنا..."}
                        </div>
                      </div>

                      {/* Sidebar icons simulator (TikTok / Reels icons) */}
                      <div className="absolute right-3 bottom-16 flex flex-col gap-4 items-center z-10 text-white">
                        <div className="flex flex-col items-center">
                          <span className="p-2 bg-black/40 rounded-full text-white cursor-pointer hover:bg-black/60">
                            ❤️
                          </span>
                          <span className="text-[10px] mt-0.5 font-bold">12.5K</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="p-2 bg-black/40 rounded-full text-white cursor-pointer hover:bg-black/60">
                            💬
                          </span>
                          <span className="text-[10px] mt-0.5 font-bold">482</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="p-2 bg-black/40 rounded-full text-white cursor-pointer hover:bg-black/60">
                            ↩️
                          </span>
                          <span className="text-[10px] mt-0.5 font-bold">إرسال</span>
                        </div>
                      </div>

                      {/* Bottom user caption simulation */}
                      <div className="absolute left-3 bottom-4 right-14 z-10 text-right">
                        <p className="text-white text-xs font-bold mb-0.5">@kids_growing 👶</p>
                        <p className="text-slate-300 text-[10px] truncate">
                          نصيحة اليوم: تربية إيجابية لأطفالنا الأحباء...
                        </p>
                      </div>

                    </div>
                  ) : (
                    <div className="text-center p-6 text-slate-500">
                      <p className="text-sm">لم يتم تحديد فيديو خام بعد.</p>
                      <p className="text-xs mt-2">ابحث واختر فيديو للبدء.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Tab CONTENT 3: Automation Scripts */}
        {activeTab === "python" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Sidebar of Python file list */}
            <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-800 pb-3">
                <Code className="w-5 h-5 text-amber-400" />
                ملفات كود الأتمتة المتاحة
              </h3>

              <div className="space-y-2">
                {pythonModules.map((mod, index) => (
                  <button 
                    id={`python-file-${index}`}
                    key={mod.name}
                    onClick={() => setSelectedFileIndex(index)}
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs text-right transition-all duration-200 flex items-center justify-between cursor-pointer border ${
                      selectedFileIndex === index 
                        ? "bg-amber-500/10 border-amber-500 text-amber-300" 
                        : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-850"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span>{mod.name}</span>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </button>
                ))}
              </div>

              {/* Guide to run scripts locally */}
              <div className="mt-8 bg-slate-950 p-4 rounded-2xl border border-slate-850 text-xs">
                <span className="font-bold text-amber-300 block mb-2">🚀 كيف تقوم بتشغيل السكربتات محلياً؟</span>
                <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed">
                  <li>قم بتحميل وتثبيت لغة بايثون على جهازك.</li>
                  <li>احفظ هذه الملفات الستة في مجلد موحد باسم <code className="text-amber-400">shorts_builder</code>.</li>
                  <li>افتح التيرمينال وثبت المكتبات عبر:
                    <div className="bg-slate-900 p-2 rounded-lg font-mono text-[10px] text-rose-300 mt-1 cursor-text select-all" dir="ltr">
                      pip install -r requirements.txt
                    </div>
                  </li>
                  <li>غيّر اسم ملف <code className="text-amber-400">.env.example</code> إلى <code className="text-amber-400">.env</code> وأدخل مفاتيحك الخاصة.</li>
                  <li>شغّل ملف الأتمتة الرئيسي:
                    <div className="bg-slate-900 p-2 rounded-lg font-mono text-[10px] text-rose-300 mt-1 cursor-text select-all" dir="ltr">
                      python main.py
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            {/* Right Side code preview block */}
            <div className="lg:col-span-8 flex flex-col">
              {pythonModules.length > 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col flex-1">
                  
                  {/* File title bar and copy actions */}
                  <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-rose-500" />
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold text-slate-300 mr-2 font-mono">
                        {pythonModules[selectedFileIndex].name}
                      </span>
                    </div>

                    <button 
                      id="copy-selected-file-code-btn"
                      onClick={() => copyFileCode(pythonModules[selectedFileIndex].content, pythonModules[selectedFileIndex].name)}
                      className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-amber-500/20 py-2 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedFile === pythonModules[selectedFileIndex].name ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>تم النسخ!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-amber-500" />
                          <span>نسخ الكود الكامل</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Preformatted scrollable code panel */}
                  <div className="p-6 overflow-auto max-h-[600px] font-mono text-xs text-slate-300 leading-relaxed bg-slate-950/80" dir="ltr">
                    <pre className="whitespace-pre">
                      {pythonModules[selectedFileIndex].content}
                    </pre>
                  </div>

                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 flex flex-col items-center justify-center">
                  <RefreshCw className="w-10 h-10 animate-spin text-slate-700 mb-4" />
                  <p className="text-sm font-bold">جاري تحميل ملفات كود بايثون من البيئة المحلية...</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
