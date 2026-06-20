export default function AboutPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-9 px-6 pb-20 pt-12 text-sm leading-relaxed text-mist [&_h2]:mt-2 [&_h2]:mb-2.5 [&_h2]:text-lg [&_h2]:font-display [&_h2]:text-cloud">
      <section>
        <h1 className="mb-4 font-display text-3xl font-bold text-cloud sm:text-4xl">About this project</h1>
        <p>
          Skyward is a full-stack weather application built as a technical assessment submission for the{' '}
          <strong className="text-gold">PM Accelerator</strong> Software Engineering Internship — covering both the
          Frontend (Tech Assessment #1) and Backend (Tech Assessment #2) requirements using the MERN stack
          (MongoDB, Express, React, Node.js).
        </p>

        <div className="my-4 rounded-md2 border border-cloud/10 bg-ink-soft px-6 py-5">
          <h2 className="!mt-0 text-xs uppercase tracking-wide !text-mist">Submitted by</h2>
          {/* TODO: Replace with your name before submitting */}
          <p className="font-display text-2xl font-bold text-cloud">[Niraj Vishwakarma]</p>
          <p className="text-xs">Full Stack Engineer Candidate</p>
        </div>

        <h2>What this app does</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Real-time current conditions and a 5-day forecast for any city, postal code, coordinate pair, or landmark, via the OpenWeatherMap API.</li>
          <li>One-tap lookup using the browser's geolocation for "my current location."</li>
          <li>Graceful error handling for invalid locations and failed API requests.</li>
          <li>A persisted "Trip Log" with full CRUD: create date-ranged weather lookups, browse and filter saved entries, edit them, and delete them — backed by MongoDB.</li>
          <li>Location validation with fuzzy matching, plus date-range validation on every write.</li>
          <li>Bonus integrations: YouTube travel videos and Google Maps data for the searched location.</li>
          <li>Data export of any saved record (or the full saved list) to JSON, CSV, XML, Markdown, or PDF.</li>
        </ul>
      </section>

      <section className="rounded-lg2 border border-cloud/10 bg-gradient-to-br from-sky/[0.08] to-coral/[0.08] p-7">
        <h2>About PM Accelerator</h2>
        <p>
          PM Accelerator is a career development company focused on product management, founded and led by Dr. Nancy Li.
          The organization runs structured, cohort-based training that helps aspiring and current product managers break
          into the field and grow into senior and AI-focused product roles, pairing practical, real-world project work
          with mentorship from experienced product leaders.
        </p>
        <p className="mt-2">
          Programs are built around hands-on product work — including AI product development alongside engineers and
          data scientists — rather than theory alone, with an emphasis on building a portfolio and network that
          translates directly into job offers.
        </p>
        <a href="https://www.linkedin.com/school/pmaccelerator/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sky hover:underline">
          View PM Accelerator on LinkedIn ↗
        </a>
      </section>

      <section>
        <h2>Tech stack</h2>
        <div className="flex flex-wrap gap-2">
          {['React (Vite)', 'TanStack Query', 'Tailwind CSS', 'Axios', 'Node.js', 'Express', 'MongoDB / Mongoose', 'OpenWeatherMap API'].map((t) => (
            <span key={t} className="rounded-full border border-cloud/10 bg-ink-soft px-3.5 py-1.5 font-mono text-xs text-cloud">
              {t}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
