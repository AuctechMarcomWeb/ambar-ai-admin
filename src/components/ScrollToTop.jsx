// src/components/common/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top whenever route changes
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant", // instant scroll for better UX
    });

    // Also scroll the main content area if it exists
    const mainContent = document.querySelector(".wrapper");
    if (mainContent) {
      mainContent.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }

    // Scroll any scrollable container
    const scrollableContent = document.querySelector(".main-content");
    if (scrollableContent) {
      scrollableContent.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }
  }, [pathname]);

  return null;
}
