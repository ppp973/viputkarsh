/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { Types } from "./pages/Types";
import { SubCategories } from "./pages/SubCategories";
import { Courses } from "./pages/Courses";
import { Subjects } from "./pages/Subjects";
import { ComboSubjects } from "./pages/ComboSubjects";
import { Topics } from "./pages/Topics";
import { Lectures } from "./pages/Lectures";
import { Watch } from "./pages/Watch";
import { CommunityPopup } from "./components/CommunityPopup";
import { SecurityGuard } from "./components/SecurityGuard";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="h-full w-full"
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  useEffect(() => {
    // Show popup on every navigation
    const timer = setTimeout(() => {
      setIsPopupOpen(true);
    }, 1500); // Slight delay for better UX

    return () => clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    // Listen for manual trigger
    const handleTrigger = () => setIsPopupOpen(true);
    window.addEventListener("trigger-whatsapp-popup", handleTrigger);
    return () => window.removeEventListener("trigger-whatsapp-popup", handleTrigger);
  }, []);

  return (
    <SecurityGuard>
      <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
              <Route path="/master/:masterId" element={<PageWrapper><Types /></PageWrapper>} />
              <Route path="/type/:masterId/:typeId" element={<PageWrapper><SubCategories /></PageWrapper>} />
              <Route path="/courses/:typeId/:subTypeId" element={<PageWrapper><Courses /></PageWrapper>} />
              <Route path="/course/:courseId" element={<PageWrapper><Subjects /></PageWrapper>} />
              <Route path="/combo/:courseId/:subCourseId" element={<PageWrapper><ComboSubjects /></PageWrapper>} />
              <Route path="/subject/:courseId/:subjectId" element={<PageWrapper><Topics /></PageWrapper>} />
              <Route path="/topic/:courseId/:subjectId/:topicId" element={<PageWrapper><Lectures /></PageWrapper>} />
              <Route path="/watch/:courseId/:itemId/:tileId" element={<PageWrapper><Watch /></PageWrapper>} />
            </Routes>
          </AnimatePresence>
        </div>
        <CommunityPopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
      </div>
    </SecurityGuard>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
