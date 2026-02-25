import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { PremiumCard } from "../components/PremiumCard";
import { Skeleton } from "../components/Skeleton";
import { Breadcrumb } from "../components/Breadcrumb";
import { motion } from "motion/react";
import { Loader2, Layers } from "lucide-react";

interface Course {
  id: string;
  title: string;
  cover_image: string;
  mrp: string;
  price: string;
}

export function Courses() {
  const { typeId, subTypeId } = useParams<{ typeId: string; subTypeId: string }>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axiosClient.get(`/courses?type_id=${typeId}&sub_type_id=${subTypeId}&page=1`);
        let data = [];
        if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
           data = response.data.data.data;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
           data = response.data.data;
        } else if (response.data && Array.isArray(response.data)) {
           data = response.data;
        }
        setCourses(data);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [typeId, subTypeId]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-transparent pointer-events-none" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <Breadcrumb />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Available Courses
          </h1>
          <p className="text-white/60 text-lg">
            Select a course to view its subjects and topics.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Layers className="w-6 h-6 text-indigo-300 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">
                Loading Courses
              </p>
              <p className="text-white/20 text-xs font-medium">
                Fetching the best batches for you...
              </p>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {courses.map((course, index) => (
              <motion.div
                key={`${course.id}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PremiumCard
                  title={course.title}
                  thumbnail={course.cover_image}
                  link={`/course/${course.id}`}
                  badge="Course"
                  subtitle={`Price: ₹${course.price}`}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
