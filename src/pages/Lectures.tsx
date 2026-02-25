import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { Breadcrumb } from "../components/Breadcrumb";
import { motion } from "motion/react";
import { PlayCircle, Clock, FileText, Video, Loader2 } from "lucide-react";

interface Lecture {
  id: string;
  title: string;
  duration?: string;
  file_url?: string;
  payload?: {
    tile_id: string;
    tile_type: string;
  };
}

export function Lectures() {
  const { courseId, subjectId, topicId } = useParams<{ courseId: string; subjectId: string; topicId: string }>();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'video' | 'pdf'>('video');

  useEffect(() => {
    const fetchLectures = async () => {
      try {
        setError(null);
        const response = await axiosClient.get(`/layer3?course_id=${courseId}&subject_id=${subjectId}&topic_id=${topicId}`);
        let data = [];
        if (response.data?.data?.data?.list && Array.isArray(response.data.data.data.list)) {
           data = response.data.data.data.list;
        } else if (response.data?.data?.list && Array.isArray(response.data.data.list)) {
           data = response.data.data.list;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
           data = response.data.data;
        } else if (response.data && Array.isArray(response.data)) {
           data = response.data;
        }
        setLectures(data);
      } catch (error) {
        console.error("Error fetching lectures:", error);
        setError("Failed to load lectures. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchLectures();
  }, [courseId, subjectId, topicId]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumb />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Lectures & Resources
          </h1>
          <p className="text-white/60 text-lg mb-8">
            Start learning by watching the lectures or reading the PDFs in this topic.
          </p>

          <div className="flex space-x-4 border-b border-white/10 pb-4">
            <button
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'video' 
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <Video className="w-5 h-5" />
              <span className="font-medium">Videos</span>
            </button>
            <button
              onClick={() => setActiveTab('pdf')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'pdf' 
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="font-medium">PDFs</span>
            </button>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Video className="w-6 h-6 text-indigo-300 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">
                Loading Lectures
              </p>
              <p className="text-white/20 text-xs font-medium">
                Getting your videos ready...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-red-400 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        ) : lectures.length === 0 ? (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-white/60">No lectures found for this topic.</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            {lectures
              .filter(l => activeTab === 'video' ? l.payload?.tile_type === 'video' : l.payload?.tile_type === 'pdf')
              .map((lecture, index) => {
                const isVideo = activeTab === 'video';
                const linkTo = isVideo 
                  ? `/watch/${courseId}/${lecture.id}/${lecture.payload?.tile_id || 0}`
                  : lecture.file_url || '#';

                return (
                  <motion.div
                    key={`${lecture.id}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                  >
                    <Link
                      to={linkTo}
                      state={{ title: lecture.title }}
                      target={!isVideo ? "_blank" : undefined}
                      rel={!isVideo ? "noopener noreferrer" : undefined}
                      className="group block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-5 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/10"
                    >
                      <div className="flex items-center gap-6">
                        <div className="text-white/30 font-mono text-xl font-bold w-8 text-center">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-white/90 group-hover:text-white transition-colors">
                            {lecture.title}
                          </h3>
                          {isVideo && (
                            <div className="flex items-center gap-2 mt-2 text-sm text-white/50">
                              <Clock className="w-4 h-4" />
                              <span>{lecture.duration || "45:00"}</span>
                            </div>
                          )}
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 group-hover:bg-indigo-500 group-hover:scale-110 transition-all duration-300">
                          {isVideo ? (
                            <PlayCircle className="w-5 h-5 text-indigo-300 group-hover:text-white" />
                          ) : (
                            <FileText className="w-5 h-5 text-indigo-300 group-hover:text-white" />
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
            })}
            
            {lectures.filter(l => activeTab === 'video' ? l.payload?.tile_type === 'video' : l.payload?.tile_type === 'pdf').length === 0 && (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-white/60">No {activeTab}s found for this topic.</p>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
