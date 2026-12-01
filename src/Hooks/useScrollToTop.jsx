import { useEffect } from "react";

/**
 * Custom Hook: Scroll to top on component mount or when dependency changes
 * Usage: useScrollToTop() - scrolls on mount
 *        useScrollToTop(activeTab) - scrolls when activeTab changes
 */
export const useScrollToTop = (dependency = null) => {
  useEffect(() => {
    // Scroll window to top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    // Scroll wrapper if exists
    const wrapper = document.querySelector(".wrapper");
    if (wrapper) {
      wrapper.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }

    // Scroll main content if exists
    const mainContent = document.querySelector(".main-content");
    if (mainContent) {
      mainContent.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }

    // Scroll any ant-tabs-content if exists
    const tabContent = document.querySelector(".ant-tabs-content");
    if (tabContent) {
      tabContent.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }
  }, [dependency]);
};

/**
 * Function: Manually trigger scroll to top
 * Usage: scrollToTop() in your component
 */
export const scrollToTop = () => {
  // Scroll window
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "smooth",
  });

  // Scroll wrapper
  const wrapper = document.querySelector(".wrapper");
  if (wrapper) {
    wrapper.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }

  // Scroll main content
  const mainContent = document.querySelector(".main-content");
  if (mainContent) {
    mainContent.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }

  // Scroll tab content
  const tabContent = document.querySelector(".ant-tabs-content");
  if (tabContent) {
    tabContent.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }
};

export default useScrollToTop;
