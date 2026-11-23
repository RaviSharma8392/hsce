import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  Instagram,
  Facebook,
  Linkedin,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { imageData } from "../../data/imagesData";
import { collegeInfo as defaultCollegeInfo } from "../../data/siteData";

const LOGO_SRC = imageData.collegeLogo;
const LOGO_FALLBACK = imageData.legacyCollegeLogo;

const CURRENT_YEAR = new Date().getFullYear();

const normalizePhone = (phone) => String(phone || "").replace(/[^\d+]/g, "");

function CollegeLogo() {
  const [logoSrc, setLogoSrc] = useState(LOGO_SRC);
  const [logoFailed, setLogoFailed] = useState(false);

  const handleLogoError = () => {
    if (logoSrc !== LOGO_FALLBACK) {
      setLogoSrc(LOGO_FALLBACK);
    } else {
      setLogoFailed(true);
    }
  };

  if (logoFailed) {
    return (
      <div className="flex h-16 w-16 items-center justify-center rounded bg-white text-center text-xs font-bold text-gray-800">
        HSCE
      </div>
    );
  }

  return (
    <img
      src={logoSrc}
      width="432"
      height="432"
      onError={handleLogoError}
      alt="Haryana Shakti College of Education logo"
      className="block h-16 w-auto max-w-full object-contain"
    />
  );
}

export function Footer({
  collegeInfo = {},
  displayedName,
  displayedAffiliation,
}) {
  const { t } = useLanguage();

  // Site settings are loaded by the shared layout and passed into the footer.
  const [liveInfo, setLiveInfo] = useState({ ...defaultCollegeInfo, ...collegeInfo });
  const prevCollegeInfoRef = useRef(collegeInfo);

  useEffect(() => {
    if (prevCollegeInfoRef.current !== collegeInfo) {
      prevCollegeInfoRef.current = collegeInfo;
      setLiveInfo((prev) => ({ ...prev, ...collegeInfo }));
    }
  }, [collegeInfo]);

  const primaryPhone = liveInfo.phone || "9953155054";
  const alternatePhone = liveInfo.alternatePhone || "8056777077";
  const contactEmail = liveInfo.email || "hsce.kanjhawala@gmail.com";
  const locationText = liveInfo.address || "Kanjhawala, Delhi – 110081";
  const societyText = liveInfo.society || "Haryana Shakti Education Society";

  const collegeName = displayedName || liveInfo.name || "Haryana Shakti College of Education";
  const affiliationText = displayedAffiliation || liveInfo.affiliation || "Affiliated to Guru Gobind Singh Indraprastha University (GGSIPU)";

  const topLinks = [
    ["/course", "navAcademics", "Academics"],
    ["/admissions", "navAdmissions", "Admissions"],
    ["/gallery", "gallery", "Photo Gallery"],
    ["/faculty", "navFaculty", "Faculty"],
    ["/notices", "navNotices", "Notices"],
    ["/contact", "navContact", "Contact Us"],
  ];

  const linkColumns = [
    [
      ["/about", "aboutOverview", "About the College"],
      ["/about/history", "aboutHistory", "History & Genesis"],
      ["/about/chairman", "aboutChairman", "Chairman's Desk"],
      ["/about/manager", "aboutManager", "Manager's Desk"],
      ["/about/principal", "aboutPrincipal", "Principal's Desk"],
      ["/course", "bedCourse", "B.Ed. Programme"],
      ["/syllabus", "curriculumPedagogy", "B.Ed. Syllabus"],
    ],
    [
      ["/admissions", "navAdmissions", "Admissions"],
      ["/committees", "footerGrievances", "Student Grievance & Complaint Lodging"],
      ["/contact/enquiry", "sendAnEnquiry", "Send an Enquiry"],
      ["/book-a-tour", "bookTour", "Book a Campus Tour"],
      ["/faculty", "facultyStaff", "Faculty & Staff"],
    ],
    [
      ["/gallery", "gallery", "Photo Gallery"],
      ["/notices", "footerNoticeBoard", "Notices & Circulars"],
      ["/mandatory-disclosure", "navDisclosure", "Mandatory Disclosure"],
      ["/privacy", "footerPrivacyPolicy", "Privacy Policy"],
    ],
  ];

  // Social links strictly Facebook, Instagram, and LinkedIn as requested
  const socialLinks = [
    {
      name: "Facebook",
      url: liveInfo.facebook,
      Icon: Facebook,
      className: "text-[#1877F2]",
    },
    {
      name: "Instagram",
      url: liveInfo.instagram,
      Icon: Instagram,
      className: "text-[#E1306C]",
    },
    {
      name: "LinkedIn",
      url: liveInfo.linkedin,
      Icon: Linkedin,
      className: "text-[#0077B5]",
    },
  ].filter((socialLink) => Boolean(socialLink.url));

  const renderLink = ([path, key, fallback]) => (
    <Link
      key={path}
      to={path}
      className="transition-colors duration-200 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
      {t(key, fallback)}
    </Link>
  );

  return (
    <footer className="bg-[#1f2026] font-sans text-white border-t border-slate-800">
      <div className="mx-auto max-w-[1400px] px-6 py-10 sm:py-12 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-12">
          {/* College information */}
          <div className="w-full lg:w-1/4 lg:max-w-[300px]">
            <div className="mb-7">
              <div className="inline-flex min-h-[70px] max-w-full items-center justify-start">
                <CollegeLogo />
              </div>

              <h2 className="mt-4 text-base font-bold leading-snug text-white">
                {collegeName}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {affiliationText}
              </p>
            </div>

            <address className="space-y-3.5 text-sm not-italic leading-relaxed text-gray-300">
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                {locationText}
              </p>

              {primaryPhone && (
                <a
                  href={`tel:${normalizePhone(primaryPhone)}`}
                  className="flex items-center gap-3 break-all transition hover:text-[#FBDD23] text-xs sm:text-sm">
                  <Phone size={15} aria-hidden="true" className="shrink-0 text-[#FBDD23]" />
                  <span>{primaryPhone}</span>
                </a>
              )}

              {alternatePhone && (
                <a
                  href={`tel:${normalizePhone(alternatePhone)}`}
                  className="flex items-center gap-3 break-all transition hover:text-[#FBDD23] text-xs sm:text-sm">
                  <Phone
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-[#FBDD23]"
                  />
                  <span>{alternatePhone}</span>
                </a>
              )}

              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-3 break-all transition hover:text-[#FBDD23] text-xs sm:text-sm">
                  <Mail size={15} aria-hidden="true" className="shrink-0 text-[#FBDD23]" />
                  <span>{contactEmail}</span>
                </a>
              )}
            </address>

            <div className="mt-8 h-px w-full bg-gray-800 lg:hidden" />
          </div>

          {/* Navigation and footer links */}
          <div className="min-w-0 flex-1">
            <nav
              aria-label="Main footer navigation"
              className="hidden flex-wrap gap-x-7 gap-y-4 border-b border-gray-800 pb-6 text-sm font-medium md:flex">
              {topLinks.map(renderLink)}
            </nav>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 pt-2 text-sm text-gray-300 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:pt-8">
              {linkColumns.map((column, index) => (
                <nav
                  key={index}
                  aria-label={`Footer links ${index + 1}`}
                  className="flex flex-col items-start gap-3.5 text-xs sm:text-sm">
                  {column.map(renderLink)}
                </nav>
              ))}

              {/* Governance, Management & Social Links */}
              <div className="col-span-2 sm:col-span-1 md:col-span-1 lg:col-span-1 flex flex-col items-start gap-5 text-xs text-gray-400">
                <div>
                  <p className="font-semibold text-white">
                    &copy; {CURRENT_YEAR} {collegeName}
                  </p>
                  <p className="mt-0.5 text-gray-400 text-[11px]">
                    {t("footerRightsReserved", "All Rights Reserved.")}
                  </p>
                </div>

                {/* Sponsoring Society */}
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 w-full space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Governance &amp; Administration
                  </p>
                  <p className="font-semibold text-xs text-white">
                    {societyText}
                  </p>
                </div>

                {/* Social Media Links */}
                {socialLinks.length > 0 && (
                  <nav aria-label="Social media links">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {socialLinks.map(({ name, url, Icon, className }) => (
                        <a
                          key={name}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={name}
                          title={name}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white transition duration-200 hover:-translate-y-0.5 hover:bg-gray-100 shadow-sm">
                          <Icon
                            size={16}
                            className={className}
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  </nav>
                )}
              </div>
            </div>

            {/* Mobile top navigation */}
            <nav
              aria-label="Additional footer navigation"
              className="mt-9 flex flex-wrap gap-x-5 gap-y-4 border-t border-gray-800 pt-6 text-xs sm:text-sm font-medium md:hidden">
              {topLinks.map(renderLink)}
            </nav>
          </div>
        </div>

        <section
          aria-label="Website development services"
          className="mt-10 rounded-2xl border border-white/15 bg-white/5 px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FBDD23]">
                Website design &amp; development
              </p>
              <h3 className="mt-2 text-lg font-bold text-white sm:text-xl">
                Need a website for your institution or business?
              </h3>
              <p className="mt-1 text-sm text-gray-300">
                Built by Ravi Sharma, developer of the HSCE website.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                to="/website-developer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/40 px-4 py-3 text-sm font-semibold text-white transition hover:border-[#FBDD23] hover:text-[#FBDD23]">
                View developer profile
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href="https://wa.me/918392856993?text=Hi%20Ravi%2C%20I%20would%20like%20to%20discuss%20a%20website%20project."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-[#FBDD23] px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300">
                Discuss a project
              </a>
            </div>
          </div>
        </section>

        {/* Bottom Sub-bar with Copyright Claim */}
        <div className="mt-10 pt-6 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-3">
          <p className="text-center sm:text-left text-[11px] sm:text-xs text-gray-400">
            &copy; {CURRENT_YEAR} Haryana Shakti College of Education. All Rights Reserved. Content &amp; Media Protected by Copyright.
          </p>
          <p className="text-center sm:text-right text-[11px] sm:text-xs text-gray-400">
            Approved by NCTE &bull; Affiliated to GGSIPU, Delhi &bull; Established 2012
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
