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
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/master/:masterId" element={<Types />} />
            <Route path="/type/:masterId/:typeId" element={<SubCategories />} />
            <Route path="/courses/:typeId/:subTypeId" element={<Courses />} />
            <Route path="/course/:courseId" element={<Subjects />} />
            <Route path="/combo/:courseId/:subCourseId" element={<ComboSubjects />} />
            <Route path="/subject/:courseId/:subjectId" element={<Topics />} />
            <Route path="/topic/:courseId/:subjectId/:topicId" element={<Lectures />} />
            <Route path="/watch/:courseId/:itemId/:tileId" element={<Watch />} />
          </Routes>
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
