import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  UserRound,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import { Container } from "../components/common/Container";
import { PageHeaderBanner } from "../components/common/PageHeaderBanner";
import { db, firebaseReady } from "../config/firebase";
import { cloudinaryImageUrl } from "../data/imagesData";
import { useLanguage } from "../context/LanguageContext";

const labels = {
  en: {
    title: "Faculty & Staff",
    subtitle:
      "Meet our dedicated educators, pedagogy mentors, and administrative professionals.",
    educationDept: "Education (Teacher Training)",
    name: "Name",
    designation: "Designation",
    subject: "Subject",
    qualifications: "Qualifications",
    searchPlaceholder: "Search faculty by name or subject...",
    allCategories: "All Designations",
    category: "Designation",
    noFaculty: "No faculty records match your criteria.",
    loadError: "Faculty details could not be loaded. Please try again later.",
    notConfigured: "Faculty details are currently unavailable.",
    noPhoto: "Faculty member",
    photo: "Photo",
    nameAndPost: "Name and Post",
    occupation: "Occupation",
    serialNumber: "S. No.",
    personalDetails: "Name, Father/Husband Name & Date of Birth",
    netPhdUniversity: "NET / Ph.D. / University",
    experienceAndJoining: "Teaching Experience / Current Assignment",
    fatherOrHusband: "Father/Husband",
    dateOfBirth: "Date of birth",
    qualificationsLabel: "Qualifications",
    currentAssignment: "Joined current assignment",
  },
  hi: {
    title: "संकाय एवं कर्मचारी",
    subtitle:
      "हमारे समर्पित प्राध्यापकों, शिक्षाविदों और प्रशासनिक अधिकारियों का परिचय।",
    educationDept: "शिक्षक शिक्षा विभाग (Education)",
    name: "नाम (Name)",
    designation: "पदनाम (Designation)",
    subject: "विषय (Subject)",
    qualifications: "योग्यताएं",
    searchPlaceholder: "नाम या विषय से खोजें...",
    allCategories: "सभी पदनाम",
    category: "पदनाम",
    noFaculty: "कोई विवरण उपलब्ध नहीं है।",
    loadError: "संकाय विवरण लोड नहीं हो सके। कृपया बाद में पुनः प्रयास करें।",
    notConfigured: "संकाय विवरण अभी उपलब्ध नहीं हैं।",
    noPhoto: "संकाय सदस्य",
    photo: "फोटो (Photo)",
    nameAndPost: "नाम एवं पद (Name and Post)",
    occupation: "पदभार एवं संस्थान (Occupation)",
    serialNumber: "क्रम संख्या",
    personalDetails: "नाम, पिता/पति का नाम एवं जन्म तिथि",
    netPhdUniversity: "NET / Ph.D. / विश्वविद्यालय",
    experienceAndJoining: "शिक्षण अनुभव / वर्तमान नियुक्ति",
    fatherOrHusband: "पिता/पति",
    dateOfBirth: "जन्म तिथि",
    qualificationsLabel: "योग्यताएं",
    currentAssignment: "वर्तमान नियुक्ति में शामिल",
  },
};

function isNonTeaching(member) {
  return /non[\s-]*teaching|admin/i.test(member.staffType || "") ||
    /administration/i.test(member.department || "");
}

function getCategory(member) {
  return member.category || member.designation || "Faculty";
}

function getQualifications(member) {
  return member.qualifications || member.qualification || "";
}

function displayField(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "—";
  }
  return value;
}

function getPhoto(member) {
  if (!member || typeof member !== "object") return "";
  let photo =
    member.image ||
    member.imageUrl ||
    member.photo ||
    member.photoUrl ||
    member.picture ||
    member.avatar ||
    member.img ||
    member.profileImage ||
    member.profilePic ||
    "";
  if (typeof photo !== "string") return "";
  photo = photo.trim();
  if (
    photo &&
    !photo.startsWith("http://") &&
    !photo.startsWith("https://") &&
    !photo.startsWith("/") &&
    !photo.startsWith("data:")
  ) {
    photo = "/" + photo;
  }
  if (!photo) {
    const nameStr = (member.name || "").toLowerCase();
    const desigStr = (member.designation || "").toLowerCase();
    if (nameStr.includes("savita") || desigStr.includes("principal")) {
      return "/assets/people/principal-savita-rathee.png";
    }
  }
  return photo;
}

function compareCreatedAt(first, second) {
  const getTime = (value) => {
    if (typeof value?.toDate === "function") return value.toDate().getTime();
    const parsed = Date.parse(value || "");
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  return getTime(first.createdAt) - getTime(second.createdAt);
}

function compareFacultyOrder(first, second) {
  const firstSerial = Number(first.serialNo);
  const secondSerial = Number(second.serialNo);
  if (Number.isFinite(firstSerial) && Number.isFinite(secondSerial)) {
    return firstSerial - secondSerial;
  }
  if (Number.isFinite(firstSerial)) return -1;
  if (Number.isFinite(secondSerial)) return 1;
  return compareCreatedAt(first, second);
}

/* ============================================================== */

/* ============================================================== */
/* TEACHING FACULTY ROW (Desktop Table)                           */
/* ============================================================== */
function FacultyTableRow({ member, text }) {
  const [failedPhoto, setFailedPhoto] = useState("");
  const photo = getPhoto(member);
  const isImageFailed = failedPhoto === photo;

  const post = member.post || member.designation || member.category || "Faculty";
  const qualifications = getQualifications(member);
  const netPhdDetails = member.netPhdUniversity || qualifications;

  return (
    <tr className="border-b border-gray-200/80 transition-colors hover:bg-slate-50/70">
      <td className="border-r border-gray-200/80 px-3 py-4 align-top text-center">
        {displayField(member.serialNo)}
      </td>
      <td className="break-words border-r border-gray-200/80 px-2 py-4 align-top">
        <h4 className="font-bold leading-snug text-[#1E242C]">{member.name}</h4>
        <p className="mt-2 text-xs text-slate-600">
          <span className="font-semibold">{text.fatherOrHusband}: </span>
          {displayField(member.fatherOrHusbandName)}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          <span className="font-semibold">{text.dateOfBirth}: </span>
          {displayField(member.dateOfBirth)}
        </p>
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            className="mt-2 block break-all text-xs text-[#2E3A8C] hover:underline"
          >
            {member.email}
          </a>
        )}
      </td>
      <td className="border-r border-gray-200/80 px-3 py-4 align-top">
        <div className="h-28 w-20 overflow-hidden rounded border border-gray-300 bg-white p-1">
          {photo && !isImageFailed ? (
            <img
              src={cloudinaryImageUrl(photo, 400)}
              width="400"
              height="500"
              alt={member.name || text.noPhoto}
              loading="lazy"
              className="h-full w-full object-cover object-top"
              onError={() => setFailedPhoto(photo)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400">
              <UserRound size={28} className="text-[#363991]" strokeWidth={1.5} />
              <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                HSCE
              </span>
            </div>
          )}
        </div>
      </td>
      <td className="break-words border-r border-gray-200/80 px-2 py-4 align-top">
        {post}
      </td>
      <td className="break-words border-r border-gray-200/80 px-2 py-4 align-top">
        <p className="whitespace-pre-line">{displayField(netPhdDetails)}</p>
        {member.netPhdUniversity && qualifications && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
            <GraduationCap size={14} className="mt-0.5 shrink-0 text-[#2E3A8C]" />
            <span>{qualifications}</span>
          </p>
        )}
      </td>
      <td className="break-words border-r border-gray-200/80 px-2 py-4 align-top">
        {displayField(member.subject)}
      </td>
      <td className="break-words px-2 py-4 align-top">
        <p>{displayField(member.experience)}</p>
        {member.currentAssignmentDate && (
          <p className="mt-2 text-xs text-slate-600">
            <span className="font-semibold">{text.currentAssignment}: </span>
            {member.currentAssignmentDate}
          </p>
        )}
      </td>
    </tr>
  );
}

/* ============================================================== */
/* TEACHING FACULTY CARD (Compact and mobile layouts)              */
/* ============================================================== */
function FacultyMobileCard({ member, text }) {
  const [failedPhoto, setFailedPhoto] = useState("");
  const photo = getPhoto(member);
  const isImageFailed = failedPhoto === photo;

  const post = member.post || member.designation || member.category || "Faculty";
  const qualifications = getQualifications(member);
  const particulars = [
    [text.fatherOrHusband, member.fatherOrHusbandName],
    [text.dateOfBirth, member.dateOfBirth],
    [text.netPhdUniversity, member.netPhdUniversity || qualifications],
    [text.subject, member.subject],
    [text.experienceAndJoining, member.experience],
    [text.currentAssignment, member.currentAssignmentDate],
  ];

  return (
    <div className="rounded-lg border border-gray-200/90 bg-white p-4 shadow-xs space-y-3">
      <div className="flex items-start gap-3.5">
        <div className="h-24 w-20 shrink-0 overflow-hidden rounded border border-gray-200 bg-white p-1 shadow-2xs">
          {photo && !isImageFailed ? (
            <img
              src={cloudinaryImageUrl(photo, 400)}
              width="400"
              height="500"
              alt={member.name || text.noPhoto}
              loading="lazy"
              className="h-full w-full object-cover object-top"
              onError={() => setFailedPhoto(photo)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400">
              <UserRound size={24} className="text-[#363991]" strokeWidth={1.5} />
              <span className="mt-1 text-[8px] font-bold uppercase tracking-wider text-slate-400">
                HSCE
              </span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-sans text-base font-bold text-[#1E242C] leading-snug">
            {member.name}
          </h4>
          <p className="mt-0.5 text-xs font-semibold text-[#2E3A8C]">
            {post}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {text.serialNumber}: {displayField(member.serialNo)}
          </p>
        </div>
      </div>

      {member.occupation && (
        <p className="text-xs text-slate-600 font-normal leading-relaxed">
          {member.occupation}
        </p>
      )}

      <dl className="grid grid-cols-1 gap-2 border-t border-gray-100 pt-3 text-xs sm:grid-cols-2">
        {particulars.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="font-semibold text-slate-500">{label}</dt>
            <dd className="mt-0.5 whitespace-pre-line text-slate-800">
              {displayField(value)}
            </dd>
          </div>
        ))}
      </dl>

      {qualifications && (
        <div className="flex items-start gap-1.5 rounded border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
          <GraduationCap size={14} className="mt-0.5 shrink-0 text-[#2E3A8C]" />
          <span className="font-medium">{qualifications}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-[#2E3A8C] transition-colors break-all">
            <Mail size={13} className="shrink-0 text-[#2E3A8C]" />
            <span>{member.email}</span>
          </a>
        )}
        {(member.phone || member.mobile) && (
          <a
            href={`tel:${member.phone || member.mobile}`}
            className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline">
            <span>📞</span>
            <span>{member.phone || member.mobile}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function TeachingFacultyTable({ staffList, text }) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    setCurrentPage(1);
  }, [staffList.length]);

  const totalPages = Math.max(1, Math.ceil(staffList.length / ITEMS_PER_PAGE));
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return staffList.slice(start, start + ITEMS_PER_PAGE);
  }, [staffList, currentPage]);

  return (
    <div className="overflow-hidden rounded-md border border-gray-200/90 bg-white shadow-xs">
      {/* Compact cards avoid horizontal scrolling below desktop width. */}
      <div className="p-3.5 space-y-3 bg-slate-50/50 xl:hidden">
        {paginatedList.map((member) => (
          <FacultyMobileCard
            key={member.id || member.name}
            member={member}
            text={text}
          />
        ))}
      </div>

      {/* Full particulars table; Aadhaar numbers are intentionally not published. */}
      <div className="hidden xl:block">
        <table className="w-full table-fixed border-collapse text-left text-xs font-sans">
          <thead>
            <tr className="bg-[#1F242C] text-white">
              {[
                { label: text.serialNumber, width: "w-[5%]" },
                { label: text.personalDetails, width: "w-[20%]" },
                { label: text.photo, width: "w-[10%]" },
                { label: text.designation, width: "w-[13%]" },
                { label: text.netPhdUniversity, width: "w-[21%]" },
                { label: text.subject, width: "w-[15%]" },
                { label: text.experienceAndJoining, width: "w-[16%]" },
              ].map((heading) => (
                <th
                  key={heading.label}
                  className={`${heading.width} break-words border-r border-[#333a44] px-2 py-3.5 align-top text-[11px] font-bold tracking-wide last:border-r-0`}
                >
                  {heading.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/80 bg-white">
            {paginatedList.map((member) => (
              <FacultyTableRow
                key={member.id || member.name}
                member={member}
                text={text}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar (5 members per page) */}
      {staffList.length > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-t border-gray-200 text-xs text-slate-600">
          <div className="font-medium">
            Showing <span className="font-bold text-slate-900">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
            <span className="font-bold text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, staffList.length)}</span> of{" "}
            <span className="font-bold text-slate-900">{staffList.length}</span> teaching faculty members
            <span className="ml-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-[#2E3A8C] font-bold text-[10px]">
              5 members per page
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 bg-white font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft size={13} />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`h-7 min-w-[28px] px-1 text-xs font-bold rounded transition cursor-pointer ${
                    currentPage === num
                      ? "bg-[#2E3A8C] text-white shadow-xs"
                      : "border border-gray-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 bg-white font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================== */
/* ADMINISTRATION TABLE (Matching Reference Image 1)              */
/* ============================================================== */
function AdministrationTable({ staffList, text, isHindi }) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    setCurrentPage(1);
  }, [staffList.length]);

  const totalPages = Math.max(1, Math.ceil(staffList.length / ITEMS_PER_PAGE));
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return staffList.slice(start, start + ITEMS_PER_PAGE);
  }, [staffList, currentPage]);

  return (
    <div className="overflow-hidden rounded-md border border-gray-200/90 bg-white shadow-xs">
      {/* Soft Purple/Lavender Header Bar (Image 1 Style) */}
      <div className="bg-[#E4E7F5] px-6 py-4 border-b border-gray-200/80">
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1E242C] tracking-tight">
          {isHindi ? "प्रशासनिक कर्मचारी (Administration)" : "Administration"}
        </h3>
      </div>

      {/* Mobile Card List (sm:hidden) */}
      <div className="sm:hidden p-3.5 space-y-3 bg-slate-50/50">
        {paginatedList.map((staff) => {
          const qual = getQualifications(staff);
          const dept = staff.department && staff.department !== "Administration" ? staff.department : "";
          return (
            <div
              key={staff.id || staff.name}
              className="rounded-lg border border-gray-200/90 bg-white p-3.5 shadow-xs space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{staff.name}</h4>
                  <p className="text-xs font-semibold text-[#2E3A8C] mt-0.5">{staff.designation}</p>
                </div>
                {staff.subject && (
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded shrink-0">
                    {staff.subject}
                  </span>
                )}
              </div>
              {qual && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600 pt-0.5">
                  <GraduationCap size={13} className="text-[#363991] shrink-0" />
                  <span>{qual}</span>
                </div>
              )}
              {dept && <p className="text-xs text-slate-500">{dept}</p>}
              {staff.email && (
                <div className="pt-1 border-t border-gray-100">
                  <a href={`mailto:${staff.email}`} className="text-xs text-blue-700 hover:underline break-all">
                    {staff.email}
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Zebra-Striped Table (hidden sm:block) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm font-sans">
          <thead>
            <tr className="bg-[#1F242C] text-white">
              <th className="py-3.5 px-6 font-bold text-sm tracking-wide border-r border-[#333a44] w-1/3">
                {text.name}
              </th>
              <th className="py-3.5 px-6 font-bold text-sm tracking-wide border-r border-[#333a44] w-1/3">
                {text.designation}
              </th>
              <th className="py-3.5 px-6 font-bold text-sm tracking-wide w-1/3">
                {isHindi ? "योग्यता एवं विवरण" : "Department & Qualifications"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/80">
            {paginatedList.map((staff, idx) => {
              const qual = getQualifications(staff);
              const dept = staff.department && staff.department !== "Administration" ? staff.department : "";
              return (
                <tr
                  key={staff.id || staff.name}
                  className={`transition-colors hover:bg-blue-50/50 ${
                    idx % 2 === 1 ? "bg-[#F9FAFB]" : "bg-white"
                  }`}>
                  <td className="py-3.5 px-6 font-medium text-slate-800 border-r border-gray-200/80">
                    <span className="font-bold text-slate-900 block">{staff.name}</span>
                    {staff.email && (
                      <a href={`mailto:${staff.email}`} className="text-xs text-blue-700 hover:underline">
                        {staff.email}
                      </a>
                    )}
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 font-semibold border-r border-gray-200/80">
                    <span>{staff.designation}</span>
                    {staff.subject && (
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">{staff.subject}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 text-xs">
                    {qual && (
                      <span className="font-medium text-slate-800 flex items-center gap-1">
                        <GraduationCap size={13} className="text-[#363991]" />
                        <span>{qual}</span>
                      </span>
                    )}
                    {dept && <span className="block text-slate-500 mt-0.5">{dept}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar (5 members per page) */}
      {staffList.length > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-t border-gray-200 text-xs text-slate-600">
          <div className="font-medium">
            Showing <span className="font-bold text-slate-900">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
            <span className="font-bold text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, staffList.length)}</span> of{" "}
            <span className="font-bold text-slate-900">{staffList.length}</span> staff members
            <span className="ml-1.5 px-2 py-0.5 rounded-full bg-purple-100 text-[#363991] font-bold text-[10px]">
              5 members per page
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 bg-white font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft size={13} />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`h-7 min-w-[28px] px-1 text-xs font-bold rounded transition cursor-pointer ${
                    currentPage === num
                      ? "bg-[#363991] text-white shadow-xs"
                      : "border border-gray-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 bg-white font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================== */
/* MAIN FACULTY PAGE COMPONENT                                    */
/* ============================================================== */
export default function FacultyPage() {
  const { isHindi } = useLanguage();
  const text = isHindi ? labels.hi : labels.en;
  const [searchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const initialView =
    tabParam === "teaching" || tabParam === "admin" ? tabParam : "all";

  const [faculty, setFaculty] = useState([]);
  const [currentView, setCurrentView] = useState(initialView); // "all" | "teaching" | "admin"
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(firebaseReady);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (tabParam === "teaching") setCurrentView("teaching");
    else if (tabParam === "admin") setCurrentView("admin");
    else if (tabParam === "all" || !tabParam) setCurrentView("all");
  }, [tabParam]);

  useEffect(() => {
    if (!firebaseReady) {
      setFaculty([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const facultyQuery = query(
      collection(db, "faculty"),
      where("isPublished", "==", true),
    );

    // Pure dynamic Firestore data - no hardcoded data shown on frontend
    const unsubscribe = onSnapshot(
      facultyQuery,
      (snapshot) => {
        const records = snapshot.docs
          .map((record) => ({ id: record.id, ...record.data() }))
          .sort(compareFacultyOrder);
        setFaculty(records);
        setLoadError(false);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load published faculty records.", error);
        setFaculty([]);
        setLoadError(false);
        setLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  // Split into Teaching and Administrative Staff
  const teachingStaff = useMemo(
    () => faculty.filter((member) => !isNonTeaching(member)),
    [faculty],
  );

  const adminStaff = useMemo(
    () => faculty.filter((member) => isNonTeaching(member)),
    [faculty],
  );

  // Filtered lists based on search and category
  const filteredTeachingStaff = useMemo(() => {
    return teachingStaff.filter((member) => {
      const matchesSearch =
        !searchTerm ||
        (member.name &&
          member.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (member.subject &&
          member.subject.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (member.designation &&
          member.designation.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory =
        !activeCategory || getCategory(member) === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [teachingStaff, searchTerm, activeCategory]);

  const filteredAdminStaff = useMemo(() => {
    return adminStaff.filter((member) => {
      const matchesSearch =
        !searchTerm ||
        (member.name &&
          member.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (member.designation &&
          member.designation.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesSearch;
    });
  }, [adminStaff, searchTerm]);

  // Designations / Categories for filter dropdown
  const categories = useMemo(() => {
    return [...new Set(teachingStaff.map(getCategory))].sort((a, b) =>
      a.localeCompare(b),
    );
  }, [teachingStaff]);

  return (
    <>
      <PageHeaderBanner
        title={text.title}
        subtitle={text.subtitle}
        breadcrumbs={[
          { label: isHindi ? "अकादमिक" : "Academics", href: "/course" },
          { label: isHindi ? "संकाय" : "Faculty" },
        ]}
      />

      <main className="bg-[#F4F6FA] py-8 sm:py-12 font-sans border-b border-gray-200/90">
        <Container>
          <div className="space-y-8">
            <section className="space-y-6 sm:space-y-8">
              {/* Filter and Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-md border border-gray-200/90 bg-white p-4 shadow-xs">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={text.searchPlaceholder}
                    className="w-full rounded-md border border-gray-200 py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-800 placeholder:text-gray-400 focus:border-[#2E3A8C] focus:outline-none"
                  />
                </div>

                {/* Category filter dropdown (only for teaching staff views) */}
                {currentView !== "admin" && categories.length > 0 && (
                  <div className="shrink-0">
                    <select
                      value={activeCategory}
                      onChange={(e) => setActiveCategory(e.target.value)}
                      className="w-full sm:w-auto rounded-md border border-gray-200 py-2 px-3 text-xs sm:text-sm font-medium text-slate-700 bg-white focus:border-[#2E3A8C] focus:outline-none">
                      <option value="">{text.allCategories}</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* State Handling: Loading, Error */}
              {loading && (
                <div className="rounded-md border border-gray-200 bg-white p-12 text-center text-sm text-slate-500">
                  {isHindi ? "संकाय विवरण लोड हो रहे हैं..." : "Loading faculty profiles..."}
                </div>
              )}

              {loadError && (
                <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
                  {text.loadError}
                </div>
              )}

              {!loading && !loadError && (
                <>
                  {/* VIEW: TEACHING FACULTY (or ALL) */}
                  {(currentView === "all" || currentView === "teaching") && (
                    <div className="space-y-6">
                      {/* Department Heading with Solid Blue Underline (Image 2) */}
                      <div>
                        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E293B]">
                          {text.educationDept}
                        </h2>
                        {/* Blue Underline Accent Bar (Image 2) */}
                        <div className="mt-2.5 h-1 w-16 bg-[#3B82F6] rounded-full" />
                      </div>

                      {filteredTeachingStaff.length > 0 ? (
                        <TeachingFacultyTable
                          staffList={filteredTeachingStaff}
                          text={text}
                        />
                      ) : (
                        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-slate-500">
                          {text.noFaculty}
                        </div>
                      )}
                    </div>
                  )}

                  {/* VIEW: ADMINISTRATION (or ALL) */}
                  {(currentView === "all" || currentView === "admin") && (
                    <div className="space-y-6 pt-4">
                      {/* Administration Table (Image 1) */}
                      <AdministrationTable
                        staffList={filteredAdminStaff}
                        text={text}
                        isHindi={isHindi}
                      />
                    </div>
                  )}
                </>
              )}

            </section>

            <div className="rounded-md border border-gray-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-3 mb-2">
                <span className="h-0.5 w-5 bg-[#FBDD23]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#2E3A8C]">
                  {isHindi ? "वैधानिक मान्यता" : "Statutory Standard"}
                </span>
              </div>

              <h4 className="font-serif text-base font-bold text-slate-900 leading-snug">
                NCTE Approved & GGSIPU Affiliated
              </h4>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 font-normal">
                {isHindi
                  ? "हरियाणा शक्ति कॉलेज ऑफ एजुकेशन में सभी शिक्षक एवं प्राध्यापक एनसीटीई एवं जीजीएसआईपीयू मानकों के अनुरूप विधिवत अनुमोदित हैं।"
                  : "All faculty appointments adhere strictly to qualifications and standards prescribed by NCTE and Guru Gobind Singh Indraprastha University."}
              </p>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#2E3A8C]">
                <span>Code: 147</span>
                <span>50 B.Ed. Seats</span>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}

