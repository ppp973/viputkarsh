import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { axiosClient } from "../lib/axiosClient";
import { PremiumCard } from "../components/PremiumCard";
import { Skeleton } from "../components/Skeleton";
import { Breadcrumb } from "../components/Breadcrumb";
import { motion } from "motion/react";

interface CategoryType {
  id: string;
  name: string;
  image: string;
}

export function Types() {
  const { masterId } = useParams<{ masterId: string }>();
  const [types, setTypes] = useState<CategoryType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const response = await axiosClient.get(`/types?master_id=${masterId}`);
        let data = [];
        if (response.data?.data && Array.isArray(response.data.data)) {
           data = response.data.data;
        } else if (response.data && Array.isArray(response.data)) {
           data = response.data;
        }
        setTypes(data);
      } catch (error) {
        console.error("Error fetching category types:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTypes();
  }, [masterId]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-transparent pointer-events-none" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <Breadcrumb />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Select Category Type
          </h1>
          <p className="text-white/60 text-lg">
            Choose the specific domain you want to explore.
          </p>
        </motion.div>

        {loading ? (
          <Skeleton count={4} />
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {types.map((type, index) => (
              <motion.div
                key={`${type.id}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PremiumCard
                  title={type.name}
                  thumbnail={type.image}
                  link={`/type/${masterId}/${type.id}`}
                  badge="Category"
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
