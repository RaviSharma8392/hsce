import React from "react";

/** Subtle institutional print attribution. */
export default function WebsiteWatermark() {
  return (
    <div className="hidden print:block fixed bottom-2 inset-x-0 text-center text-[9px] font-mono text-gray-600 select-none pointer-events-none">
      Haryana Shakti College of Education • Official Portal
    </div>
  );
}
