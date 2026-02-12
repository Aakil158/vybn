"use client";
import React, { useState, useEffect, useRef } from "react";

interface TOCItem {
  id: string;
  title: string;
}

export default function SectionSidebar({ toc = [] }: { toc?: TOCItem[] }) {
  const [activeId, setActiveId] = useState<string>("");
  
  // Use a ref to prevent observer logic from running on every render
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    // 1. Define the observer logic
    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        // When a section enters the top 30% of the screen
        if (entry.isIntersecting) {
          setActiveId(entry.target.id);
        }
      });
    };

    // rootMargin: "0px 0px -70% 0px" triggers when the section reaches the top 30% of the screen
    observerRef.current = new IntersectionObserver(handleIntersect, {
      rootMargin: "0px 0px -70% 0px",
      threshold: 0.1,
    });

    // 2. Start observing all elements that match the IDs in our TOC
    toc.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observerRef.current?.observe(element);
    });

    // 3. Initial check for hash in URL
    const hash = window.location.hash.replace("#", "");
    if (hash) setActiveId(hash);

    // Cleanup on unmount
    return () => observerRef.current?.disconnect();
  }, [toc]);

  return (
    <aside className="md:w-1/4">
      <div className="md:sticky md:top-24"> {/* Increased top for better sticky positioning */}
        <h3 className="text-sm font-bold mb-4 text-gray-900 uppercase tracking-widest border-b pb-2">
          Articles in this section
        </h3>
        <ul className="space-y-1">
          {toc.map((item) => {
            const isActive = activeId === item.id;

            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`
                    block py-2 px-3 text-sm rounded-md
                    transition-all duration-300 ease-in-out
                    border-l-2
                    ${
                      isActive
                        ? "bg-black text-white border-black pl-5 font-semibold"
                        : "text-gray-500 border-transparent hover:bg-gray-50 hover:text-black hover:border-black hover:pl-5"
                    }
                  `}
                >
                  {item.title.replace(/^\d+\.\s*/, "")}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}