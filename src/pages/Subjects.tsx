import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { Breadcrumb } from "../components/Breadcrumb";
import { Skeleton } from "../components/Skeleton";
import { motion } from "motion/react";
import { BookOpen, ChevronRight, Loader2 } from "lucide-react";

interface Subject {
  id: string;
  title: string;
  image?: string;
  cover_image?: string;
}

export function Subjects() {
  const { courseId } = useParams<{ courseId: string }>();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setError(null);
        let data: Subject[] = [];
        // Try tiles first
        try {
          const response = await axiosClient.get(`/tiles?course_id=${courseId}`);
          if (response.data?.data?.data?.list && Array.isArray(response.data.data.data.list)) {
             data = response.data.data.data.list;
          } else if (response.data?.data?.list && Array.isArray(response.data.data.list)) {
             data = response.data.data.list;
          } else if (response.data?.data && Array.isArray(response.data.data)) {
             data = response.data.data;
          } else if (response.data && Array.isArray(response.data)) {
             data = response.data;
          }
        } catch (e) {
          console.log("tiles API failed, trying comboTiles", e);
        }

        // If no data or 500, try comboTiles API
        if (data.length === 0) {
          try {
            const response = await axiosClient.get(`/comboTiles?combo_course_id=${courseId}`);
            if (response.data?.data?.data?.list && Array.isArray(response.data.data.data.list)) {
               data = response.data.data.data.list;
            } else if (response.data?.data?.list && Array.isArray(response.data.data.list)) {
               data = response.data.data.list;
            } else if (response.data?.data && Array.isArray(response.data.data)) {
               data = response.data.data;
            } else if (response.data && Array.isArray(response.data)) {
               data = response.data;
            }
          } catch (e) {
            console.error("comboTiles also failed", e);
          }
        }
        
        setSubjects(data);
      } catch (error) {
        console.error("Error fetching subjects:", error);
        setError("Failed to load modules. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [courseId]);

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
            Course Modules
          </h1>
          <p className="text-white/60 text-lg">
            Select a module to view its subjects.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-indigo-300 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">
                Fetching Modules
              </p>
              <p className="text-white/20 text-xs font-medium">
                Preparing your elite study materials...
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
        ) : subjects.length === 0 ? (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-white/60">No modules found for this course.</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            {subjects.map((subject, index) => {
              const isSubCourse = !!subject.cover_image;
              const linkTo = isSubCourse 
                ? `/combo/${courseId}/${subject.id}` 
                : `/subject/${courseId}/${subject.id}`;

              return (
                <motion.div
                  key={`${subject.id}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link
                    to={linkTo}
                    className="group block bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/10"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 group-hover:bg-indigo-500/30 transition-colors overflow-hidden shrink-0">
                          {subject.cover_image ? (
                            <img src={subject.cover_image} alt={subject.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <BookOpen className="w-6 h-6 text-indigo-300" />
                          )}
                        </div>
                        <h3 className="text-xl font-semibold text-white/90 group-hover:text-white transition-colors">
                          {subject.title}
                        </h3>
                      </div>
                      <ChevronRight className="w-6 h-6 text-white/30 group-hover:text-white/70 transition-colors group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </main>
    </div>
  );
}
