import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, X } from "lucide-react";
import { CollegiatePageLayout } from "../components/common/CollegiatePageLayout";
import { getGovernanceSidebarConfig } from "../data/navigationConfig";
import { useLanguage } from "../context/LanguageContext";

const disclosureSections = [
  {
    id: "A",
    title: "A. Institute Information",
  },
  {
    id: "B",
    title: "B. Details of Academic Programmes :-",
    children: [
      "B(a). Details of Academic Year",
      "B(b). Faculty List",
      "B(c). Timetable",
    ],
  },
  {
    id: "1",
    title: "1. Status of Accreditation",
  },
  {
    id: "2",
    title: "2. Status of Teachers Availability",
    children: [
      "2(a). List of Students (session 2025-2027)",
      "2(b). List of Students (session 2026-2028)",
      "2(c). Faculty List",
    ],
  },
  {
    id: "3",
    title: "3. Quality of teachers and training",
    children: [
      "3(a). No. of teachers with Ph.D 2026",
      "3(b). Publications of the Faculty audit 2025-27 - Paper (August 2026)",
      "3(b). Publications of the Faculty audit 2025-27 - Certificate (August 2026)",
      "3(c). Publications of the Faculty audit 2025-27 - Paper (September 2026)",
      "3(c). Publications of the Faculty audit 2025-27 - Certificate (September 2026)",
      "3(d). Publications of the Faculty audit 2025-27",
      "3(e). Course teaching plan",
      "3(f). No of Courses on LMS",
      "3(g). Classrooms available with mounted projectors and ict facilities",
      "3(h). Teachers using ICT",
    ],
  },
  {
    id: "4",
    title: "4. Institutional Support for Faculty Development",
    children: [
      "4(a). Documentary evidence of Awards",
      "4(b). Documentary evidence of mechanisms for study leave grant",
      "4(c). Documentary evidence of Grant of Funds",
      "4(d). Individual computing facilities with internet",
    ],
  },
  {
    id: "5",
    title: "5. SGRC Report",
    documents: [
      { title: "5(a). SGRC Committee Members", file: "5 point.pdf" },
      {
        title: "5(b). Grievance Notices and In-charges",
        file: "5 (a & b).pdf",
      },
      {
        title: "5(c). Feedback Form Response Charts",
        file: "5(f) (1).pdf",
      },
      {
        title: "5(d). Feedback Form Submission Evidence",
        file: "5 (f) (2).pdf",
      },
    ],
  },
  {
    id: "6",
    title: "6. Institutional Support for University Examinations",
    children: ["6(a). Institutional Support Evidence"],
  },
  {
    id: "7",
    title: "7. Status of Library",
    children: [
      "7(a). Status of Library (Photographs)",
      "7(b). Library Status",
      "7(c). Library Bills",
      "7(d). Delnet Certificate",
    ],
  },
  {
    id: "8",
    title: "8. Status of Labs",
    children: ["8(a). Status of Labs (Photographs)"],
  },
  {
    id: "9",
    title:
      "9. Co-Curricular Activities Conducted by the Institution (Assessment Year)",
    children: [
      "9(a). CCA Evidence",
      "9(b). Seminar on Glimpses on multiple childhood",
      "9(c). Faculty Development Programme 10-14 Nov 2025",
      "9(d). Workshop (22-08-2026)",
      "9(d). Workshop (22-08-2026) - Photos",
      "9(e). Value Added Courses",
      "9(f). Reports of Guest Lecture (09-10-25)",
      "9(f). Reports of Guest Lecture (09-10-25) - Extension",
      "9(f). Reports of Guest Lecture (12-03-26)",
      "9(f). Reports of Guest Lecture (12-03-26) - Extension",
      "9(f). Reports of Guest Lecture (08-04-26)",
      "9(f). Reports of Guest Lecture (08-04-26) - Extension",
    ],
  },
  {
    id: "10",
    title: "10. Publications of the Institutions",
    children: [
      "10(a). Magazine",
      "10(b). Newsletter Latest SLCHE Chronicle 2025 - 26",
    ],
  },
  {
    id: "11",
    title: "11. Students’ Personality Development Activities",
    children: [
      "11(a). Activities",
      "11(b). Personality development labs, Provisions for trained faculty to conduct practical sessions and existence of qualified student counsellors",
      "11(c). Sports facilities in the Institutions",
    ],
  },
  {
    id: "12",
    title: "12. Status of Placement",
    children: [
      "12(a). Placement list for Assessment year",
      "12(b). Placement Cell",
    ],
  },
  {
    id: "13",
    title: "13. General parameters about the Institution (Format)",
    children: ["13(a). General Parameters about the Institution (Evidence)"],
  },
  {
    id: "14",
    title: "14. Feedback from Faculty and Students",
    children: [
      "14(a). Feedback Analysis",
      "14(b). Feedback Analysis",
    ],
  },
];

const sessions = ["2025-2026", "2024-2025"];
const grievanceDocumentUrls = {
  "5 point.pdf": "/documents/mandatory-disclosure/5-sgrc-report/5-point.pdf",
  "5 (a & b).pdf": "/documents/mandatory-disclosure/5-sgrc-report/5-a-b.pdf",
  "5(f) (1).pdf": "/documents/mandatory-disclosure/5-sgrc-report/5-f-1.pdf",
  "5 (f) (2).pdf": "/documents/mandatory-disclosure/5-sgrc-report/5-f-2.pdf",
};

export default function MandatoryDisclosurePage() {
  const { isHindi } = useLanguage();
  const sidebarConfig = getGovernanceSidebarConfig(isHindi);

  const [selectedSession, setSelectedSession] = useState(sessions[0]);
  const [pdfViewer, setPdfViewer] = useState(null);
  const session = selectedSession;
  const activeSections = disclosureSections;

  useEffect(() => {
    if (!pdfViewer) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setPdfViewer(null);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pdfViewer]);

  const handleDocumentClick = (event, title, url) => {
    if (!url.toLowerCase().endsWith(".pdf")) {
      return;
    }

    event.preventDefault();
    setPdfViewer({ title, url });
  };

  const getDocumentUrl = (title) => {
    const normalized = String(title || "").toLowerCase();
    if (grievanceDocumentUrls[normalized]) {
      return grievanceDocumentUrls[normalized];
    }
    if (
      normalized.includes("b(a)") &&
      normalized.includes("details of academic year")
    ) {
      return "/documents/mandatory-disclosure/B-details-of-academic-programmes/details-of-academic-year.pdf";
    }
    if (
      (normalized.includes("b(b)") || normalized.includes("2(c)") ) &&
      normalized.includes("faculty list")
    ) {
      return "/documents/mandatory-disclosure/B-details-of-academic-programmes/faculty-list.pdf";
    }
    if (normalized.includes("hsce college brochure")) {
      return `/documents/mandatory-disclosure/${session}/A-institute-information/hsce-college-brochure.pdf`;
    }
    if (normalized.includes("status of accreditation")) {
      const pdfName =
        session === "2024-2025" ? "noc-2024.pdf" : "nrcapp-81.pdf";
      return `/documents/mandatory-disclosure/${session}/1-status-of-accreditation/${pdfName}`;
    }
    if (normalized.includes("nrcapp")) {
      return `/documents/mandatory-disclosure/${session}/1-status-of-accreditation/nrcapp-81.pdf`;
    }
    if (normalized.includes("noc 2024")) {
      return `/documents/mandatory-disclosure/${session}/1-status-of-accreditation/noc-2024.pdf`;
    }
    if (
      normalized.includes("2(a)") &&
      normalized.includes("2025-2027")
    ) {
      return "/documents/mandatory-disclosure/2-status-of-teachers-availability/list-of-students-2025-2027.pdf";
    }
    if (
      normalized.includes("2(b)") &&
      normalized.includes("2026-2028")
    ) {
      return "/documents/mandatory-disclosure/2-status-of-teachers-availability/list-of-students-2026-2028.pdf";
    }
    if (
      normalized.includes("3(a)") &&
      normalized.includes("ph.d")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/teachers-with-phd-2026.pdf";
    }
    if (
      normalized.includes("3(b)") &&
      normalized.includes("publications of the faculty") &&
      normalized.includes("certificate") &&
      normalized.includes("august 2026")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/publications-faculty-certificate-august-2026.pdf";
    }
    if (
      normalized.includes("3(c)") &&
      normalized.includes("publications of the faculty") &&
      normalized.includes("certificate") &&
      normalized.includes("september 2026")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/publications-faculty-certificate-september-2026.pdf";
    }
    if (
      normalized.includes("3(d)") &&
      normalized.includes("publications of the faculty")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/publications-faculty-2025-2026.pdf";
    }
    if (
      normalized.includes("3(c)") &&
      normalized.includes("publications of the faculty") &&
      normalized.includes("paper") &&
      normalized.includes("september 2026")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/publications-faculty-paper-september-2026.pdf";
    }
    if (
      normalized.includes("3(g)") &&
      normalized.includes("classrooms available with mounted projectors and ict facilities")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/classrooms-with-mounted-projectors-ict.pdf";
    }
    if (
      normalized.includes("3(b)") &&
      normalized.includes("publications of the faculty") &&
      normalized.includes("paper") &&
      normalized.includes("august 2026")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/publications-faculty-paper-august-2026.pdf";
    }
    if (
      normalized.includes("3(e)") &&
      normalized.includes("course teaching plan")
    ) {
      return "/documents/mandatory-disclosure/3-quality-of-teachers-and-training/course-teaching-plan-2025-2027.docx";
    }
    if (
      normalized.includes("4(a)") &&
      normalized.includes("documentary evidence of awards")
    ) {
      return "/documents/mandatory-disclosure/4-institutional-support-for-faculty-development/documentary-evidence-of-awards.pdf";
    }
    if (
      normalized.includes("4(c)") &&
      normalized.includes("documentary evidence of grant of funds")
    ) {
      return "/documents/mandatory-disclosure/4-institutional-support-for-faculty-development/documentary-evidence-of-grant-of-funds.pdf";
    }
    if (
      normalized.includes("9(d)") &&
      normalized.includes("workshop") &&
      normalized.includes("22-08-2026") &&
      normalized.includes("photos")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/workshop-photos-2026-08-22.pdf";
    }
    if (
      normalized.includes("9(d)") &&
      normalized.includes("workshop") &&
      normalized.includes("22-08-2026")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/workshop-2026-08-22.docx";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("12-03-26") &&
      normalized.includes("extension")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-image-2026-03-12.pdf";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("09-10-25") &&
      normalized.includes("extension")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-report-2025-10-09.pdf";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("09-10-25")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-report-2025-10-09.docx";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("12-03-26")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-report-2026-03-12.docx";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("08-04-26") &&
      normalized.includes("extension")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-image-2026-04-08.pdf";
    }
    if (
      normalized.includes("9(f)") &&
      normalized.includes("reports of guest lecture") &&
      normalized.includes("08-04-26")
    ) {
      return "/documents/mandatory-disclosure/9-co-curricular-activities/guest-lecture-report-2026-04-08.docx";
    }
    if (
      normalized === "7. status of library"
    ) {
      return "/documents/mandatory-disclosure/7-status-of-library/library-pictures.pdf";
    }
    if (
      normalized.includes("7(a)") &&
      normalized.includes("status of library")
    ) {
      return "/documents/mandatory-disclosure/7-status-of-library/library-document.pdf";
    }
    if (
      normalized.includes("7(b)") &&
      normalized.includes("library status")
    ) {
      return "/documents/mandatory-disclosure/7-status-of-library/library-status.pdf";
    }
    if (
      normalized.includes("8(a)") &&
      normalized.includes("status of labs")
    ) {
      return "/documents/mandatory-disclosure/8-status-of-labs/status-of-labs-8a-b.pdf";
    }
    if (
      normalized.includes("11(a)") &&
      normalized.includes("activities")
    ) {
      return "/documents/mandatory-disclosure/11-students-personality-development-activities/competition-prize-distribution.pdf";
    }
    if (
      normalized.includes("11(c)") &&
      normalized.includes("sports facilities")
    ) {
      return "/documents/mandatory-disclosure/11-students-personality-development-activities/sports-facilities.pdf";
    }
    if (
      normalized.includes("14(a)") &&
      normalized.includes("feedback analysis")
    ) {
      return "/documents/mandatory-disclosure/14-feedback-from-faculty-and-students/feedback-analysis-14a.pdf";
    }
    if (
      normalized.includes("14(b)") &&
      normalized.includes("feedback analysis")
    ) {
      return "/documents/mandatory-disclosure/14-feedback-from-faculty-and-students/feedback-analysis-14b.pdf";
    }
    if (normalized.includes("institute information")) {
      return `/documents/mandatory-disclosure/${session}/A-institute-information/hsce-college-brochure.pdf`;
    }
    return "";
  };

  const totalTitles = activeSections.reduce(
    (count, section) =>
      count +
      1 +
      (section.children?.length || 0) +
      (section.documents?.length || 0),
    0,
  );

  const labels = {
    eyebrow: isHindi ? "सार्वजनिक दस्तावेज़" : "PUBLIC DISCLOSURES",
    heading: isHindi
      ? "अनिवार्य प्रकटीकरण (NCTE & GGSIPU)"
      : "Mandatory Disclosure (NCTE & GGSIPU)",
    description: isHindi
      ? "राष्ट्रीय अध्यापक शिक्षा परिषद एवं विश्वविद्यालय के मानकों के अनुसार संस्थागत अनिवार्य प्रकटीकरण प्रपत्र।"
      : "Official statutory disclosures, institutional compliance parameters, and regulatory reports organized by academic session.",
    session: isHindi ? "शैक्षणिक सत्र" : "Academic Session",
    listed: isHindi ? "दस्तावेज़ उपलब्ध" : "documents listed",
    openDocument: isHindi ? "दस्तावेज़ खोलें" : "Open document",
  };

  return (
    <>
    <CollegiatePageLayout
      bannerTitle={isHindi ? "अनिवार्य प्रकटीकरण" : "Mandatory Disclosure"}
      bannerSubtitle={
        isHindi
          ? "राष्ट्रीय अध्यापक शिक्षा परिषद (NCTE) के वैधानिक प्रकटीकरण नियम एवं संस्थागत अभिलेख।"
          : "Regulatory transparency documents and annual institutional disclosures as prescribed by NCTE."
      }
      breadcrumbs={[
        { label: isHindi ? "वैधानिक प्रकटीकरण" : "Governance" },
        { label: isHindi ? "अनिवार्य प्रकटीकरण" : "Mandatory Disclosure" },
      ]}
      sidebarTitle={sidebarConfig.title}
      sidebarItems={sidebarConfig.items}
      quickActions={sidebarConfig.quickActions}>
      <div className="overflow-hidden rounded-md border border-gray-200/90 bg-white shadow-xs">
        <header className="border-b border-gray-200/80 bg-[#E4E7F5] px-6 py-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E3A8C]">
            {labels.eyebrow}
          </span>
          <h2 className="font-serif text-xl font-bold tracking-tight text-[#1E242C] sm:text-2xl">
            {labels.heading}
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {labels.description}
          </p>
        </header>

        <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-slate-50 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <CalendarDays size={17} className="text-[#2E3A8C]" />
            <span>{labels.session}:</span>
          </div>
          <div className="flex gap-2">
            {sessions.map((item) => {
              const isActive = item === session;
              return (
                <button
                  key={item}
                  type="button"
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => setSelectedSession(item)}
                  className={`rounded border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isActive
                      ? "border-[#2E3A8C] bg-[#2E3A8C] text-white"
                      : "border-gray-300 bg-white text-slate-700 hover:border-[#2E3A8C] hover:text-[#2E3A8C]"
                  }`}>
                  {item.replace("-", "–")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-[32rem]">
          <section className="min-w-0">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-5 py-4">
              <div>
                <h1 className="font-serif text-xl font-bold text-slate-900">
                  {isHindi ? "दस्तावेज़" : "Documents"}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">
                  Session {session.replace("-", "–")}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {session.replace("-", "–")} · {totalTitles} {labels.listed}
              </span>
            </header>

            <div className="divide-y divide-gray-200">
              {activeSections.map((category) => {
                const categoryUrl = getDocumentUrl(category.title);
                const categoryIsPdf =
                  categoryUrl?.toLowerCase().endsWith(".pdf") ?? false;
                return (
                <section key={category.id} className="px-5 py-4 sm:px-6">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-5 w-1 rounded-full bg-[#D59A24]" />
                    {categoryUrl ? (
                      <a
                        href={categoryUrl}
                        target={categoryIsPdf ? undefined : "_blank"}
                        rel={categoryIsPdf ? undefined : "noopener noreferrer"}
                        onClick={(event) =>
                          handleDocumentClick(event, category.title, categoryUrl)
                        }
                        aria-haspopup={categoryIsPdf ? "dialog" : undefined}
                        className="group flex min-w-0 items-center gap-1.5 font-serif text-sm font-bold text-slate-900 hover:text-[#2E3A8C]">
                        <span>{category.title}</span>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-slate-400 group-hover:text-[#2E3A8C]"
                        />
                      </a>
                    ) : (
                      <h2 className="font-serif text-sm font-bold text-slate-900">
                        {category.title}
                      </h2>
                    )}
                  </div>
                  {category.children?.length > 0 && (
                    <ul className="ml-2 space-y-1 border-l border-slate-200 pl-4 sm:ml-3 sm:pl-5">
                      {category.children.map((title) => {
                        const url = getDocumentUrl(title);
                        const isPdf =
                          url?.toLowerCase().endsWith(".pdf") ?? false;
                        return (
                          <li
                            key={title}
                            className="break-words rounded px-2 py-1.5 text-sm leading-relaxed">
                            {url ? (
                              <a
                                href={url}
                                target={isPdf ? undefined : "_blank"}
                                rel={isPdf ? undefined : "noopener noreferrer"}
                                onClick={(event) =>
                                  handleDocumentClick(event, title, url)
                                }
                                aria-haspopup={isPdf ? "dialog" : undefined}
                                className="group flex items-start gap-1.5 text-slate-700 hover:text-[#2E3A8C] hover:underline">
                                <span>{title}</span>
                                <ArrowUpRight
                                  size={13}
                                  className="mt-0.5 shrink-0 text-slate-400 group-hover:text-[#2E3A8C]"
                                />
                              </a>
                            ) : (
                              <span className="text-slate-700">{title}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {category.documents?.length > 0 && (
                    <div
                      className="ml-2 mt-3 border-l border-slate-200 pl-4 sm:ml-3 sm:pl-5">
                      <ul className="space-y-1">
                        {category.documents.map(({ title, file }) => {
                          const url = getDocumentUrl(file);
                          const isPdf =
                            url?.toLowerCase().endsWith(".pdf") ?? false;
                          return (
                            <li
                              key={file}
                              className="break-words rounded px-2 py-1.5 text-sm leading-relaxed">
                              <a
                                href={url}
                                target={isPdf ? undefined : "_blank"}
                                rel={isPdf ? undefined : "noopener noreferrer"}
                                onClick={(event) =>
                                  handleDocumentClick(event, title, url)
                                }
                                aria-haspopup={isPdf ? "dialog" : undefined}
                                className="group flex items-start gap-1.5 text-slate-700 hover:text-[#2E3A8C] hover:underline">
                                <span>{title}</span>
                                <ArrowUpRight
                                  size={13}
                                  className="mt-0.5 shrink-0 text-slate-400 group-hover:text-[#2E3A8C]"
                                />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </section>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </CollegiatePageLayout>
    {pdfViewer && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-2 sm:p-6"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setPdfViewer(null);
          }
        }}>
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-viewer-title"
          className="flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
          <header className="flex min-h-14 items-center justify-between gap-4 border-b border-slate-200 px-4">
            <h2
              id="pdf-viewer-title"
              className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {pdfViewer.title}
            </h2>
            <button
              type="button"
              onClick={() => setPdfViewer(null)}
              aria-label="Close PDF viewer"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
              <X size={20} />
            </button>
          </header>
          <iframe
            src={`${pdfViewer.url}?viewer=v2`}
            title={pdfViewer.title}
            className="min-h-0 flex-1 border-0"
          />
        </section>
      </div>
    )}
    </>
  );
}
