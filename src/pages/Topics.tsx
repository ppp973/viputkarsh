import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { Breadcrumb } from "../components/Breadcrumb";
import { motion } from "motion/react";
import { List, ChevronRight, Loader2 } from "lucide-react";

interface Topic {
  id: string;
  title: string;
}

export function Topics() {
  const { courseId, subjectId } = useParams<{ courseId: string; subjectId: string }>();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        setError(null);
        const response = await axiosClient.get(`/layer2?combo_course_id=${courseId}&subject_id=${subjectId}`);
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
        setTopics(data);
      } catch (error) {
        console.error("Error fetching topics:", error);
        setError("Failed to load topics. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, [courseId, subjectId]);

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
            Subject Topics
          </h1>
          <p className="text-white/60 text-lg">
            Select a topic to view its lectures.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <List className="w-6 h-6 text-indigo-300 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">
                Loading Topics
              </p>
              <p className="text-white/20 text-xs font-medium">
                Organizing your lectures...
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
        ) : topics.length === 0 ? (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-white/60">No topics found for this subject.</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-3"
          >
            {topics.map((topic, index) => (
              <motion.div
                key={`${topic.id}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link
                  to={`/topic/${courseId}/${subjectId}/${topic.id}`}
                  className="group block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-5 transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <List className="w-5 h-5 text-indigo-400" />
                      <h3 className="text-lg font-medium text-white/90 group-hover:text-white transition-colors">
                        {topic.title}
                      </h3>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/30 group-hover:text-white/70 transition-colors group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
