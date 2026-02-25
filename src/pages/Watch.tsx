import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { Loader2, AlertCircle, RotateCcw, ArrowLeft } from "lucide-react";

interface VideoMeta {
  id: string;
  title: string;
  video_url: string;
  description?: string;
  thumbnail?: string;
  bitrate_urls?: { title: string; url: string }[];
}

export function Watch() {
  const { courseId, itemId, tileId } = useParams<{ courseId: string; itemId: string; tileId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideoMeta = async () => {
      if (!itemId || !courseId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await axiosClient.get(`/videoMeta?user_id=1&item_id=${itemId}&course_id=${courseId}&tile_id=${tileId || 0}`);
        
        const rawData = response.data;
        let videoData = rawData?.data?.data || rawData?.data || rawData;
        
        if (Array.isArray(videoData)) {
          videoData = videoData[0];
        }

        // Preference: HLS link if available, else bitrate_urls
        let videoUrl = videoData.link || "";
        const bitrateUrls = Array.isArray(videoData.bitrate_urls) ? videoData.bitrate_urls : [];
        
        if (!videoUrl && bitrateUrls.length > 0) {
          const p720 = bitrateUrls.find((b: any) => b.title === "720p" || b.name === "720p" || b.sort === 720);
          videoUrl = p720?.url || bitrateUrls[0]?.url || "";
        }

        if (!videoUrl) {
          throw new Error("No video source found");
        }

        // Open the external player in a new tab
        const externalPlayerUrl = `https://utkarsh-player.netlify.app/player?url=${encodeURIComponent(videoUrl)}`;
        window.open(externalPlayerUrl, "_blank");
        
        // Go back to the previous page since we opened it in a new tab
        navigate(-1);

      } catch (err) {
        console.error("Error fetching video meta:", err);
        setError("Failed to load video.");
        setLoading(false);
      }
    };

    fetchVideoMeta();
  }, [courseId, itemId, tileId, navigate]);

  return (
    <div className="fixed inset-0 bg-[#050505] text-white flex flex-col overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-transparent pointer-events-none" />
      
      {/* Top Bar */}
      <div className="h-20 flex items-center px-6 md:px-12 bg-black/40 backdrop-blur-xl border-b border-white/5 z-50">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-3 text-white/50 hover:text-white transition-all bg-white/5 px-5 py-2.5 rounded-2xl border border-white/5 hover:border-white/10"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">Return</span>
        </button>
      </div>

      {/* Main Area */}
      <div className="flex-1 relative flex items-center justify-center p-4 md:p-12">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-white/40 font-medium">Opening video in new tab...</p>
          </div>
        ) : error ? (
          <div className="text-center space-y-8 max-w-md bg-white/5 p-12 rounded-[3rem] border border-white/10 backdrop-blur-2xl shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mx-auto animate-pulse">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-black tracking-tight">Playback Error</h2>
              <p className="text-white/40 text-sm leading-relaxed">{error}</p>
            </div>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-5 bg-white text-black font-black rounded-2xl hover:bg-white/90 transition-all flex items-center justify-center gap-3 shadow-xl"
              >
                <RotateCcw className="w-5 h-5" />
                <span className="uppercase tracking-widest text-xs">Retry Loading</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
