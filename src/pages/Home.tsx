import { useEffect, useState } from "react";
import { axiosClient } from "../lib/axiosClient";
import { PremiumCard } from "../components/PremiumCard";
import { Skeleton } from "../components/Skeleton";
import { motion, AnimatePresence } from "motion/react";
import { LayoutGrid, Layers, Heart, Home as HomeIcon, Loader2, Search, X } from "lucide-react";

interface MasterCategory {
  id: string;
  cat: string;
  image: string;
}

interface Course {
  id: string;
  title: string;
  cover_image: string;
  mrp: string;
  price: string;
}

export function Home() {
  const [categories, setCategories] = useState<MasterCategory[]>([]);
  const [allBatches, setAllBatches] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeSection, setActiveSection] = useState<'categories' | 'batches' | 'favorites'>('categories');
  const [favorites, setFavorites] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Pagination state for All Batches
  const [subCatQueue, setSubCatQueue] = useState<{masterId: string, typeId: string, subId: string}[]>([]);
  const [processedSubCats, setProcessedSubCats] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('favorites_data');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }

    const fetchInitialData = async () => {
      try {
        setLoading(true);
        // 1. Fetch categories
        const catResponse = await axiosClient.get("/master");
        const catData = catResponse.data?.data || catResponse.data || [];
        setCategories(catData);

        // 2. Start building the subcategory queue for "All Batches"
        const queue: {masterId: string, typeId: string, subId: string}[] = [];
        
        // Fetch types and subcats for ALL categories
        const fetchAllSubCats = async () => {
          for (const cat of catData) {
            try {
              const typesRes = await axiosClient.get(`/types?master_id=${cat.id}`);
              const types = typesRes.data?.data || typesRes.data || [];
              for (const type of types) {
                const subRes = await axiosClient.get(`/subcat?master_id=${cat.id}&type_id=${type.id}`);
                const subs = subRes.data?.data || subRes.data || [];
                for (const sub of subs) {
                  queue.push({ masterId: cat.id, typeId: type.id, subId: sub.id });
                }
              }
              // Update queue state as we find more
              setSubCatQueue([...queue]);
            } catch (e) {
              console.error("Error building queue for cat", cat.id, e);
            }
          }
        };
        
        // Start fetching in background
        fetchAllSubCats();
        
        // 3. Wait a bit for the first few to be found
        await new Promise(r => setTimeout(r, 1000));
        
        if (queue.length > 0) {
          const firstBatch = await fetchCoursesFromQueue(queue.slice(0, 10));
          setAllBatches(firstBatch);
          setProcessedSubCats(10);
        }

      } catch (error) {
        console.error("Error fetching initial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const fetchCoursesFromQueue = async (items: {masterId: string, typeId: string, subId: string}[]) => {
    const results: Course[] = [];
    const seenIds = new Set(allBatches.map(b => b.id));
    
    for (const item of items) {
      try {
        const res = await axiosClient.get(`/courses?type_id=${item.typeId}&sub_type_id=${item.subId}`);
        const courses = res.data?.data?.data || res.data?.data || res.data || [];
        for (const course of courses) {
          if (!seenIds.has(course.id)) {
            results.push(course);
            seenIds.add(course.id);
          }
        }
      } catch (e) {
        console.error("Error fetching courses for sub", item.subId, e);
      }
    }
    return results;
  };

  const loadMoreBatches = async () => {
    if (loadingMore || !hasMore || activeSection !== 'batches' || searchQuery.length > 0) return;
    
    setLoadingMore(true);
    try {
      const nextItems = subCatQueue.slice(processedSubCats, processedSubCats + 5);
      if (nextItems.length === 0) {
        setHasMore(false);
        return;
      }
      
      const newCourses = await fetchCoursesFromQueue(nextItems);
      setAllBatches(prev => [...prev, ...newCourses]);
      setProcessedSubCats(prev => prev + 5);
      
      if (processedSubCats + 5 >= subCatQueue.length) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more batches:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Infinite scroll listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 500) {
        loadMoreBatches();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [processedSubCats, loadingMore, hasMore, activeSection, subCatQueue, searchQuery]);

  const toggleFavorite = (course: Course) => {
    const isFav = favorites.some(f => f.id === course.id);
    let newFavorites;
    if (isFav) {
      newFavorites = favorites.filter(f => f.id !== course.id);
    } else {
      newFavorites = [...favorites, course];
    }
    
    setFavorites(newFavorites);
    localStorage.setItem('favorites_data', JSON.stringify(newFavorites));
  };

  const filteredBatches = allBatches.filter(batch => 
    batch.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFavorites = favorites.filter(batch => 
    batch.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-indigo-500/30 pb-32">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/50 mb-4">
            VIP Study
          </h1>
          <p className="text-sm md:text-base text-white/40 max-w-xl mx-auto font-medium">
            {activeSection === 'categories' && "Premium category selection."}
            {activeSection === 'batches' && "All elite batches in one place."}
            {activeSection === 'favorites' && "Your personalized study list."}
          </p>
        </motion.div>

        {/* Section Switcher - Smaller and Higher */}
        <div className="flex flex-col items-center gap-6 mb-10 sticky top-20 z-40">
          <div className="bg-black/40 backdrop-blur-2xl p-1 rounded-2xl border border-white/5 flex gap-1 shadow-2xl scale-90 md:scale-100">
            <button
              onClick={() => setActiveSection('categories')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeSection === 'categories' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="font-bold text-xs">Categories</span>
            </button>
            <button
              onClick={() => setActiveSection('batches')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeSection === 'batches' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="font-bold text-xs">Batches</span>
            </button>
            <button
              onClick={() => setActiveSection('favorites')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeSection === 'favorites' 
                  ? 'bg-red-600 text-white shadow-lg shadow-red-500/20' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span className="font-bold text-xs">Favorites</span>
            </button>
          </div>

          {/* Search Bar */}
          {(activeSection === 'batches' || activeSection === 'favorites') && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md relative group"
            >
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
              </div>
              <input
                type="text"
                placeholder={`Search in ${activeSection === 'batches' ? 'all batches' : 'favorites'}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-11 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all placeholder:text-white/20"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-4 flex items-center text-white/20 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Skeleton count={8} />
            </motion.div>
          ) : (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"
            >
              {activeSection === 'categories' && categories.map((cat, index) => (
                <motion.div
                  key={`${cat.id}-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <PremiumCard
                    title={cat.cat}
                    thumbnail={cat.image}
                    link={`/master/${cat.id}`}
                    badge="Premium"
                    variant="circle"
                  />
                </motion.div>
              ))}

              {activeSection === 'batches' && (
                filteredBatches.length > 0 ? (
                  filteredBatches.map((batch, index) => (
                    <motion.div
                      key={`${batch.id}-${index}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: (index % 10) * 0.05 }}
                    >
                      <PremiumCard
                        title={batch.title}
                        thumbnail={batch.cover_image}
                        link={`/course/${batch.id}`}
                        badge="Batch"
                        subtitle={`Price: ₹${batch.price}`}
                        variant="rectangle"
                        isFavorite={favorites.some(f => f.id === batch.id)}
                        onFavoriteToggle={() => toggleFavorite(batch)}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <Loader2 className="w-12 h-12 text-indigo-500/20 mx-auto animate-spin" />
                  </div>
                )
              )}

              {activeSection === 'favorites' && (
                filteredFavorites.length > 0 ? (
                  filteredFavorites.map((batch, index) => (
                    <motion.div
                      key={`${batch.id}-${index}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                    >
                      <PremiumCard
                        title={batch.title}
                        thumbnail={batch.cover_image}
                        link={`/course/${batch.id}`}
                        badge="Saved"
                        subtitle={`Price: ₹${batch.price}`}
                        variant="rectangle"
                        isFavorite={true}
                        onFavoriteToggle={() => toggleFavorite(batch)}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <Heart className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-white/40">
                      {searchQuery ? "No matching favorites" : "No favorites yet"}
                    </h3>
                    <p className="text-white/20 mt-1">
                      {searchQuery ? "Try a different search term." : "Save your favorite batches to see them here."}
                    </p>
                  </div>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {activeSection === 'batches' && loadingMore && !searchQuery && (
          <div className="flex flex-col items-center justify-center mt-12 space-y-4">
            <div className="relative">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
              </div>
            </div>
            <p className="text-indigo-400/50 text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
              Loading More Batches
            </p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] px-4 pb-6 pointer-events-none">
        <div className="max-w-xs mx-auto bg-black/80 backdrop-blur-2xl border border-white/10 rounded-full p-1.5 flex items-center justify-around shadow-2xl pointer-events-auto">
          <button
            onClick={() => {
              setActiveSection('categories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-full transition-all ${
              activeSection === 'categories' ? 'text-indigo-400 bg-white/5' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <HomeIcon className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-widest">Home</span>
          </button>
          <button
            onClick={() => {
              setActiveSection('batches');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-full transition-all ${
              activeSection === 'batches' ? 'text-indigo-400 bg-white/5' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-widest">Batches</span>
          </button>
          <button
            onClick={() => {
              setActiveSection('favorites');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-full transition-all ${
              activeSection === 'favorites' ? 'text-red-400 bg-white/5' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-widest">Saved</span>
          </button>
        </div>
      </div>
    </div>
  );
}
