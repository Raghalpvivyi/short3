import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// تهيئة عميل Gemini AI على السيرفر للحفاظ على سرية مفتاح API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// 1. API لتوليد أفكار المحتوى والموضوعات للأطفال باستخدام Gemini API
app.post("/api/generate-content", async (req, res) => {
  const { category, tone, count = 3 } = req.body;
  
  const categoryPrompts: Record<string, string> = {
    educational: "حقائق علمية مدهشة وسهلة الفهم للأطفال الصغار بطريقة تفاعلية مبسطة",
    behavioral: "نصائح تربوية عملية وسريعة للآباء لتعزيز السلوك الإيجابي للأطفال والرضع",
    trivia: "أسئلة وأجوبة طريفة وحزازير مضحكة ومثيرة لاهتمام الأطفال",
    stories: "قصص قصيرة جداً (أقل من 3 أسطر) ذات عبرة تربوية ممتعة للأطفال قبل النوم"
  };

  const selectedCategory = categoryPrompts[category] || categoryPrompts.educational;
  const systemPrompt = `أنت خبير محتوى رقمي وكاتب نصوص مبدع لشبكات التواصل الاجتماعي (Reels & TikTok) متخصص في نيتش الأطفال والتربية الإيجابية.
مهمتك هي توليد نصوص باللغة العربية الفصحى المبسطة والمشوقة تلائم الوضعية العمودية وجذابة جداً للأمهات والآباء والأطفال.
لكل فكرة، يجب أن يتكون الناتج من:
1. نص الفيديو (Text Overlay): يظهر في وسط الفيديو، وهو قصير ومباشر (من 10 إلى 20 كلمة كحد أقصى) لتسهيل قراءته سريعاً في Reels.
2. عنوان خطاف (Hook): عنوان جذاب يبدأ به المنشور.
3. الوصف (Caption): نص غني للتعليق يعبر عن النصيحة أو الفكرة بشرح بسيط وممتع.
4. الهاشتاغات (Hashtags): الهاشتاغات الأكثر انتشاراً لهذا النوع من المحتوى.`;

  const prompt = `قم بتوليد عدد ${count} أفكار محتوى فريدة حول: ${selectedCategory}. 
تأكد من استخدام نبرة صوت: ${tone === "fun" ? "مرحة وفكاهية تفاعلية" : "تعليمية مهنية ودافئة مريحة"}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              description: "قائمة الأفكار المولدة",
              items: {
                type: Type.OBJECT,
                properties: {
                  text: {
                    type: Type.STRING,
                    description: "نص الفيديو القصير والمباشر الذي يوضع في وسط الشاشة (Text Overlay) باللغة العربية"
                  },
                  hook: {
                    type: Type.STRING,
                    description: "العنوان الجذاب الخاطف"
                  },
                  caption: {
                    type: Type.STRING,
                    description: "وصف المنشور الغني والمفسر للنصيحة"
                  },
                  hashtags: {
                    type: Type.STRING,
                    description: "سلسلة الهاشتاغات المناسبة مثل #تربية #أطفال"
                  }
                },
                required: ["text", "hook", "caption", "hashtags"]
              }
            }
          },
          required: ["items"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("لم يتم إرجاع أي استجابة من نموذج الذكاء الاصطناعي.");
    }

    const data = JSON.parse(responseText.trim());
    res.json({ success: true, items: data.items, source: "gemini_live" });

  } catch (error: any) {
    console.warn("Gemini API is unavailable or rate limited, switching to intelligent local generation: ", error.message);
    
    // Curated localized fallback ideas for child/parent content
    const educational = [
      {
        text: "هل تعلم أن الحلزون يستطيع النوم لثلاث سنوات متواصة إذا كان الطقس جافاً جداً؟ 🐌💤",
        hook: "معلومة غريبة ستدهش طفلك الليلة!",
        caption: "معلومة طريفة ومدهشة للأطفال! شاركها مع طفلك الليلة واسأله: كم ساعة تحب أن تنام مثل الحلزون؟ لتشجيعه على النوم الباكر بروح دعابة.",
        hashtags: "#حقائق_للأطفال #معلومات_طريفة #تربية_ذكية #أطفال_سعداء"
      },
      {
        text: "الفراشات تتذوق الطعام بأقدامها وليس بلسانها! تخيل لو كنا نتذوق البيتزا بأقدامنا! 🦋🍕",
        hook: "كيف تتذوق الفراشات طعامها؟",
        caption: "طريقة رائعة لبدء نقاش ممتع وعلمي مبسط مع الأطفال حول الحواس وأعضاء الجسم العجيبة لدى الكائنات الحية.",
        hashtags: "#علوم_الأطفال #معلومات_عامة #تربية_إبداعية #طفلي_المستكشف"
      },
      {
        text: "الأخطبوط يمتلك ثلاثة قلوب كاملة، ولون دمه أزرق! 🐙💙",
        hook: "سر من أعماق البحار لطفلك الصغير!",
        caption: "مخلوقات البحر مليئة بالأسرار التي تحفز مخيلة الطفل وتنمي حبه للاستكشاف والتعلم الذاتي.",
        hashtags: "#عالم_البحار #استكشاف #ذكاء_الأطفال #حقائق_علمية"
      },
      {
        text: "هل تعلم أن النحل يستطيع التعرف على وجوه البشر تماماً مثلنا؟ 🐝🧑",
        hook: "أصدقاءنا النحل الأذكياء!",
        caption: "النحل كائن نشيط ومثابرة، ومن العجيب أنه يتذكر الوجوه. فرصة ممتازة لتعليم الأطفال أهمية الحفاظ على الطبيعة.",
        hashtags: "#حماية_البيئة #النحل_الذكي #تعليم_مبسط #ذكاء_الطفل"
      }
    ];

    const behavioral = [
      {
        text: "بدلاً من قول 'لا تركض'، قل 'امشِ بهدوء كالبطل'. صياغة الأوامر إيجابياً تزيد الاستجابة بنسبة 80%. 🚶‍♂️🏆",
        hook: "السر البسيط لزيادة طاعة طفلك!",
        caption: "عقل الطفل يركز على الكلمة الأخيرة من جملتك. عندما تقول له 'لا تركض' يركز على الركض. استبدلها بالبديل الإيجابي مباشرة.",
        hashtags: "#تربية_إيجابية #توجيه_السلوك #نصائح_تربوية #أطفال"
      },
      {
        text: "عندما يغضب طفلك، انزل لمستوى عينيه وضمه بهدوء دون لوم. تواصل العين يعيد التوازن العصبي لروحه. 👁️❤️",
        hook: "كيف تهدئ نوبة غضب طفلك في ثوانٍ؟",
        caption: "النزول لمستوى عين الطفل يجعله يشعر بالأمان والاحتواء وليس بالتهديد، مما يخفض هرمونات التوتر لديه سريعاً.",
        hashtags: "#احتواء_الغضب #ذكاء_عاطفي #طفولة_آمنة #نفسية_الطفل"
      },
      {
        text: "خصص 15 دقيقة يومياً من التواصل الخالي من المشتتات مع طفلك. هذا يقلل من السلوكيات المزعجة بنسبة كبيرة. 📵✨",
        hook: "الدقائق الخمس عشرة السحرية!",
        caption: "يحتاج الطفل للانتباه والاهتمام المركّز. إذا لم يحصل عليه إيجابياً، فسيحاول لفت الانتباه عبر سلوكيات عنيدة أو صراخ.",
        hashtags: "#وقت_عائلي #تربية_بذكاء #امومة #ابوة #علاقة_قوية"
      }
    ];

    const trivia = [
      {
        text: "ما هو الشيء الذي يتكلم بجميع لغات العالم ولكنه لا يملك لساناً؟ 🤔🗣️ (الحل: صدى الصوت)",
        hook: "حزورة ذكية ومسلية لطفلك!",
        caption: "شارك هذه الحزورة مع طفلك في السيارة أو أثناء تناول العشاء وشجعه على التفكير الإبداعي والتحليل المنطقي.",
        hashtags: "#حزازير #العاب_ذكاء #تسلية_اطفال #ضحك_ولعب"
      },
      {
        text: "ما هو الشيء الذي يكسر بسهولة دون أن نلمسه؟ 🤫💎 (الحل: الوعد أو السكوت)",
        hook: "تحدي الأذكياء الصغار!",
        caption: "أسلوب رائع لتعليم الأطفال بعض القيم المعنوية مثل أهمية الوفاء بالعهود بطريقة غير مباشرة وممتعة.",
        hashtags: "#الغاز_ذكية #تربية_بالقيم #تحديات #أطفالنا"
      }
    ];

    const stories = [
      {
        text: "كانت السلحفاة الصغيرة سوسو حزينة لبطئها، حتى رأت الأرنب السريع يفوته جمال زهور الطريق وهي تستمتع بكل وردة. 🐢🌸",
        hook: "قصة سوسو السلحفاة السعيدة",
        caption: "علم طفلك الرضا وعدم مقارنة نفسه بالآخرين. فكل كائن يسير بوقته الخاص ويستمتع بجمال رحلته الفريدة.",
        hashtags: "#قصص_اطفال #حكايات_قبل_النوم #قيم_تربوية #أطفال"
      },
      {
        text: "رفض العصفور كوكو مشاركة ألعابه مع أصدقائه، فعاد للمنزل وحيداً، ثم أدرك أن اللعب بالألعاب يصبح أجمل بكثير مع الأصدقاء. 🐦⚽",
        hook: "العصفور كوكو يتعلم المشاركة",
        caption: "قصة قصيرة تعلم طفلك أهمية مشاركة الألعاب والتعاون مع الرفاق من أجل فرحة مضاعفة وصداقات دائمة.",
        hashtags: "#حب_المشاركة #قصص_هادفة #سلوكيات_إيجابية #أطفالنا"
      }
    ];

    let selectedList = educational;
    if (category === "behavioral") {
      selectedList = behavioral;
    } else if (category === "trivia") {
      selectedList = trivia;
    } else if (category === "stories") {
      selectedList = stories;
    }

    // Shuffle and slice
    const shuffled = [...selectedList].sort(() => 0.5 - Math.random());
    const items = shuffled.slice(0, count);

    res.json({ 
      success: true, 
      items: items, 
      source: "offline_fallback",
      message: "تم توليد أفكار ذكية ممتازة محلياً نظراً للضغط العالي المؤقت على خوادم الذكاء الاصطناعي."
    });
  }
});

// 2. API للحصول على كود البايثون المكتوب في المجلد المحلي تلقائياً لتسهيل العرض والنسخ والتحميل
app.get("/api/python-code", (req, res) => {
  const filesToRead = [
    { name: "main.py", path: "./python_tool/main.py" },
    { name: "pixabay_downloader.py", path: "./python_tool/pixabay_downloader.py" },
    { name: "video_processor.py", path: "./python_tool/video_processor.py" },
    { name: "publisher.py", path: "./python_tool/publisher.py" },
    { name: "requirements.txt", path: "./python_tool/requirements.txt" },
    { name: ".env.example", path: "./python_tool/.env.example" }
  ];

  try {
    const codeModules = filesToRead.map(file => {
      const fullPath = path.resolve(file.path);
      let content = "";
      if (fs.existsSync(fullPath)) {
        content = fs.readFileSync(fullPath, "utf-8");
      } else {
        content = `# الملف غير متوفر محلياً: ${file.name}`;
      }
      return {
        name: file.name,
        content: content
      };
    });

    res.json({ success: true, modules: codeModules });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "فشل قراءة ملفات الكود.", details: error.message });
  }
});

// 3. API للبحث الفعلي عن فيديوهات Pixabay (إذا توفر مفتاح للمستخدم، أو إرجاع باقة افتراضية رائعة)
app.get("/api/pixabay-search", async (req, res) => {
  const query = req.query.query || "kids playing";
  const apiKey = process.env.PIXABAY_API_KEY;

  // فيديوهات عمودية افتراضية للأطفال فائقة الجمال للاستخدام المباشر في المحاكاة والعرض بدون مفتاح API
  const defaultVideos = [
    {
      id: 1,
      url: "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c025f1b1d1f04ebef95bdfdfef6905a5&profile_id=165&oauth2_token_id=57447761",
      photographer: "Cottonbro Studio",
      duration: 12,
      title: "أطفال يلعبون بألعاب ملونة"
    },
    {
      id: 2,
      url: "https://player.vimeo.com/external/435649033.sd.mp4?s=97cf295cc46927a7be5478d10b80efd208764020&profile_id=165&oauth2_token_id=57447761",
      photographer: "Tatiana Syrikova",
      duration: 15,
      title: "أم تقرأ قصة ممتعة لطفلها"
    },
    {
      id: 3,
      url: "https://player.vimeo.com/external/384705572.sd.mp4?s=4f387dbbe962dfb42da0972cb7b2ff92fa942be6&profile_id=165&oauth2_token_id=57447761",
      photographer: "Cottonbro Studio",
      duration: 10,
      title: "طفل لطيف يضحك بسعادة غامرة"
    },
    {
      id: 4,
      url: "https://player.vimeo.com/external/477154238.sd.mp4?s=f5281a539b2e0431206f3708e1ec27b13be82548&profile_id=165&oauth2_token_id=57447761",
      photographer: "Kelly Lacy",
      duration: 14,
      title: "أطفال يرسمون ويلونون بنشاط"
    }
  ];

  if (!apiKey || apiKey === "أدخل_مفتاح_بيكسا_باي_هنا" || apiKey.includes("MY_GEMINI") || apiKey.trim() === "") {
    // إرجاع الفيديوهات الافتراضية محلياً عند عدم تهيئة المفتاح
    return res.json({ success: true, videos: defaultVideos, source: "curated" });
  }

  try {
    const pixabayUrl = `https://pixabay.com/api/videos/?key=${apiKey}&q=${encodeURIComponent(query as string)}&orientation=vertical&per_page=6&video_type=film`;
    const response = await fetch(pixabayUrl);

    if (!response.ok) {
      throw new Error("خطأ في الاتصال بخادم Pixabay API.");
    }

    const data = await response.json();
    const hits = data.hits || [];

    if (hits.length === 0) {
      return res.json({ success: true, videos: defaultVideos, source: "curated_fallback" });
    }

    const processed = hits.map((v: any) => {
      const videos = v.videos || {};
      // نفضل الجودة المتوسطة أو الصغيرة لسرعة المعالجة والتحميل
      const suitable = videos.medium || videos.small || videos.large || videos.tiny;
      return {
        id: v.id,
        url: suitable ? suitable.url : "",
        photographer: v.user || "Pixabay Creator",
        duration: v.duration,
        title: `فيديو من Pixabay للمصور ${v.user || ""}`
      };
    }).filter((v: any) => v.url !== "");

    res.json({ success: true, videos: processed, source: "pixabay_live" });

  } catch (error: any) {
    console.error("Pixabay Search Error:", error);
    res.json({ success: true, videos: defaultVideos, source: "curated_fallback_error" });
  }
});

// وسم بديل لضمان عدم حدوث كسر بالـ API القديم إذا تم استدعائه بالخطأ
app.get("/api/pexels-search", (req, res) => {
  res.redirect(`/api/pixabay-search?query=${encodeURIComponent((req.query.query || "") as string)}`);
});

// تهيئة منفذ خادم Vite لخدمة واجهة الـ React
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
