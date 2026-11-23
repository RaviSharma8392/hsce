import { PageHeaderBanner } from "../components/common/PageHeaderBanner";
import { Container } from "../components/common/Container";

export default function WebsiteDeveloperPage() {
  return (
    <>
      <PageHeaderBanner
        title="Ravi Sharma | Website Developer"
        subtitle="Websites and applications for educational institutions and businesses."
        breadcrumbs={[{ label: "Website Developer" }]}
      />
      <main className="bg-slate-50 py-10 sm:py-14">
        <Container className="max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-[#1c3274] sm:text-2xl">
                Website design and development
              </h2>
              <p className="mt-4 leading-7 text-gray-700">
                I’m Ravi Sharma, a website developer working with educational
                institutions and businesses. I designed and developed the
                Haryana Shakti College of Education website and build
                responsive websites, React applications and Firebase-powered
                solutions.
              </p>
              <p className="mt-4 leading-7 text-gray-700">
                Get in touch to discuss a website project, a redesign, or a
                custom web application.
              </p>
            </article>

            <aside className="h-fit rounded-xl bg-[#1c3274] p-6 text-white shadow-sm sm:p-8">
              <h2 className="text-xl font-bold">Contact Ravi</h2>
              <p className="mt-2 text-sm leading-6 text-white/85">
                Based in Bhimtal, Uttarakhand, India
              </p>
              <div className="mt-6 grid gap-3">
                <a
                  className="rounded-lg bg-white px-4 py-3 text-center font-semibold text-[#1c3274] hover:bg-blue-50"
                  href="https://wa.me/918392856993"
                  target="_blank"
                  rel="noopener noreferrer">
                  WhatsApp: +91 83928 56993
                </a>
                <a
                  className="rounded-lg border border-white/40 px-4 py-3 text-center font-semibold text-white hover:bg-white/10"
                  href="mailto:ravisharmabhimtal@gmail.com">
                  Email Ravi
                </a>
                <a
                  className="rounded-lg border border-white/40 px-4 py-3 text-center font-semibold text-white hover:bg-white/10"
                  href="https://www.instagram.com/raviiiiii._0/"
                  target="_blank"
                  rel="noopener noreferrer">
                  Instagram
                </a>
                <a
                  className="rounded-lg border border-white/40 px-4 py-3 text-center font-semibold text-white hover:bg-white/10"
                  href="https://www.linkedin.com/in/ravi-sharma-13031b312"
                  target="_blank"
                  rel="noopener noreferrer">
                  LinkedIn
                </a>
              </div>
            </aside>
          </div>
        </Container>
      </main>
    </>
  );
}
