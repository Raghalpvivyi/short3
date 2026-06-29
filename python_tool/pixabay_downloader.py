# -*- coding: utf-8 -*-
"""
موديول تحميل الفيديوهات من Pixabay API
هذا الملف مسؤول عن البحث والتحميل التلقائي للفيديوهات العمودية بجودة عالية من Pixabay.
"""

import os
import requests
from dotenv import load_dotenv

# تحميل المتغيرات البيئية
load_dotenv()

class PixabayDownloader:
    def __init__(self, api_key=None):
        # Pixabay يتطلب مفتاح API للوصول إلى الخدمات
        self.api_key = api_key or os.getenv("PIXABAY_API_KEY")
        self.base_url = "https://pixabay.com/api/videos/"
        
        if not self.api_key:
            print("[تحذير] لم يتم العثور على مفتاح PIXABAY_API_KEY في البيئة.")

    def search_videos(self, query, limit=5):
        """
        البحث عن فيديوهات عمودية (vertical) من Pixabay بناءً على كلمة مفتاحية
        """
        if not self.api_key:
            raise ValueError("مفتاح Pixabay API مطلوب لإجراء عملية البحث.")

        # بارامترات الاستعلام الخاصة بـ Pixabay
        params = {
            "key": self.api_key,
            "q": query,
            "orientation": "vertical",  # تصفية الفيديوهات لتكون عمودية لـ Reels & TikTok
            "per_page": limit,
            "video_type": "film"
        }

        try:
            print(f"[Pixabay] جاري البحث عن فيديوهات للوسم: '{query}'...")
            response = requests.get(self.base_url, params=params)
            response.raise_for_status()
            
            data = response.json()
            hits = data.get("hits", [])
            
            if not hits:
                print(f"[Pixabay] لم يتم العثور على فيديوهات تطابق البحث: '{query}'")
                return []
                
            processed_videos = []
            for item in hits:
                # Pixabay يعطينا كائن يحتوي على روابط بجودات مختلفة: large, medium, small, tiny
                videos_obj = item.get("videos", {})
                
                # نفضل جودة medium أو small لسهولة المعالجة والسرعة
                selected_resolution = videos_obj.get("medium") or videos_obj.get("small") or videos_obj.get("large")
                
                if selected_resolution and selected_resolution.get("url"):
                    processed_videos.append({
                        "id": item.get("id"),
                        "url": selected_resolution.get("url"),
                        "width": selected_resolution.get("width"),
                        "height": selected_resolution.get("height"),
                        "duration": item.get("duration"),
                        "photographer": item.get("user")
                    })
            
            print(f"[Pixabay] تم العثور على {len(processed_videos)} فيديو بجودة عمودية مناسبة.")
            return processed_videos

        except Exception as e:
            print(f"[خطأ Pixabay] فشل البحث عن الفيديوهات: {str(e)}")
            return []

    def download_video(self, video_url, output_path):
        """
        تحميل الفيديو من الرابط المباشر وحفظه محلياً
        """
        try:
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            print(f"[Pixabay] جاري تحميل الفيديو من الرابط المباشر...")
            
            response = requests.get(video_url, stream=True)
            response.raise_for_status()
            
            with open(output_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
                        
            print(f"[نجاح] تم حفظ الفيديو بنجاح في المسار: {output_path}")
            return True
        except Exception as e:
            print(f"[خطأ تحميل] فشل تحميل الفيديو من Pixabay: {str(e)}")
            return False

if __name__ == "__main__":
    # تجربة سريعة للتحقق
    downloader = PixabayDownloader()
    # vids = downloader.search_videos("cute baby")
