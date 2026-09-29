import Link from "next/link";

export default function AboutTheProject() {
  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            <span>Technical Overview</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
            How Ekantik Vartalap Archive Works
          </h1>

          <p className="text-xs sm:text-sm text-orange-700 font-medium mt-2">
            यह प्रोजेक्ट तकनीकी रूप से कैसे काम करता है?
          </p>

          <p className="text-xs sm:text-sm text-gray-600 mt-3 sm:mt-4 leading-relaxed max-w-2xl mx-auto">
            Learn how this project uses semantic search to help you find
            relevant questions and moments from Maharaj Ji&apos;s original
            videos.
          </p>

          <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed max-w-2xl mx-auto">
            It does not generate spiritual answers using an AI chatbot.
            Instead, it searches existing questions and connects them with the
            corresponding YouTube videos and timestamps.
          </p>
        </section>

        {/* What happens when you search */}
        <section>
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-4 sm:p-6 lg:p-8">
            <div className="flex items-start gap-3 mb-5 sm:mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  How Search Works
                </h2>

                <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                  सर्च कैसे काम करता है?
                </p>
              </div>
            </div>

            <div className="space-y-5 sm:space-y-6">
              {[
                {
                  title: "You ask a question",
                  description:
                    "You enter a question in Hindi, English, or Hinglish.",
                  example: '"How can I deal with anxiety?"',
                },
                {
                  title: "Your question is converted into an embedding",
                  description:
                    "A Python background worker uses the embedding model to convert your question into a numerical representation of its meaning. (Currently it is being run on my laptop.)",
                },
                {
                  title: "Similar questions are found",
                  description:
                    "The embedding is compared with embeddings of existing questions stored in the database.",
                },
                {
                  title: "Relevant video moments are matched",
                  description:
                    "The most relevant questions are connected to their corresponding videos and timestamps.",
                },
                {
                  title: "Results are shown to you",
                  description:
                    "The relevant YouTube video moments are returned with their timestamps so you can directly watch the original content.",
                },
              ].map((item, index) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 sm:gap-4"
                >
                  <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>

                    {item.example && (
                      <div className="mt-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-orange-50 border border-orange-100 text-xs sm:text-sm text-gray-700 break-words">
                        {item.example}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Technology Stack */}
        <section>
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Technology Stack
              </h2>

              <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                तकनीकी संरचना
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {[
                {
                  title: "Next.js",
                  subtitle: "Full-Stack Framework",
                  description:
                    "Next.js is used as the full-stack framework for the project. It handles both the frontend website and the backend APIs.",
                },
                {
                  title: "PostgreSQL + pg_vector",
                  subtitle: "Database & Semantic Search",
                  description:
                    "PostgreSQL is used as the database, with the pg_vector extension enabled to store and search embeddings.",
                },
                {
                  title: "Python Background Worker",
                  subtitle: "Embedding & Matching",
                  description:
                    "A Python background worker creates embeddings for user queries, finds similar questions, and stores the search results in the database.",
                },
                {
                  title: "Ingestion Pipeline",
                  subtitle: "Preparing the Search Data",
                  description:
                    "An ingestion pipeline processes the existing questions, creates their embeddings, and stores them in the database for future searches.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-4 sm:p-5 rounded-xl bg-orange-50 border border-orange-100"
                >
                  <h3 className="text-sm sm:text-base font-bold text-gray-900">
                    {item.title}
                  </h3>

                  <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                    {item.subtitle}
                  </p>

                  <p className="text-xs sm:text-sm text-gray-600 mt-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ingestion Pipeline */}
        <section>
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                How Questions Are Added
              </h2>

              <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                प्रश्नों को कैसे तैयार किया जाता है?
              </p>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4 sm:mb-5">
              Before users search, the existing questions need to be prepared
              for semantic search. This is done using an ingestion pipeline.
            </p>

            <div className="space-y-2.5 sm:space-y-3">
              {[
                "Collect questions from the available Ekantik Vartalap content.",
                "Process and prepare the questions.",
                "Create embeddings for the questions.",
                "Store the embeddings in PostgreSQL.",
                "Use these embeddings for future searches.",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-start gap-3 p-3 rounded-lg bg-orange-50"
                >
                  <div className="w-6 h-6 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>

                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Python Worker */}
        <section>
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Python Background Worker
              </h2>

              <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                बैकग्राउंड प्रोसेसिंग
              </p>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4 sm:mb-5">
              The heavier embedding and matching work is handled by a Python
              background worker. This keeps the web application separate from
              the processing work.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                "Create embeddings for user queries",
                "Find similar existing questions",
                "Match questions with relevant content",
                "Store search results in PostgreSQL",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 p-3 sm:p-4 rounded-lg border border-orange-100"
                >
                  <span className="text-orange-600 mt-0.5 shrink-0">✓</span>

                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Embedding Model */}
        <section>
          <div className="rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white shadow-md p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Embedding Model
              </h2>

              <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                एम्बेडिंग मॉडल
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-white border border-orange-100">
              <p className="text-xs sm:text-sm text-gray-500">Model</p>

              <p className="text-base sm:text-lg font-bold text-gray-900 mt-1">
                bhasha-embed-v0
              </p>

              <p className="text-xs sm:text-sm text-gray-600 mt-3 leading-relaxed">
                The project currently uses bhasha-embed-v0 to create embeddings
                for questions and search queries.
              </p>

              <div className="mt-4 sm:mt-5 space-y-3">
                <div>
                  <p className="text-[11px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Model
                  </p>

                  <a
                    href="https://huggingface.co/AkshitaS/bhasha-embed-v0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm text-orange-600 hover:text-orange-700 font-medium break-all"
                  >
                    huggingface.co/AkshitaS/bhasha-embed-v0
                  </a>
                </div>

                <div>
                  <p className="text-[11px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Created by
                  </p>

                  <a
                    href="https://www.linkedin.com/in/akshita-sukhlecha/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm text-orange-600 hover:text-orange-700 font-medium break-words"
                  >
                    Akshita Sukhlecha
                  </a>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 mt-4 sm:mt-5 leading-relaxed">
              A special thanks to the creator for making this embedding model
              available.
            </p>
          </div>
        </section>

        {/* Architecture */}
        <section>
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Simple Architecture
              </h2>

              <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
                प्रोजेक्ट की संरचना
              </p>
            </div>

            <div className="flex flex-col items-center">
              {[
                "User",
                "Next.js Website",
                "Next.js Backend",
                "Search Request Queue",
                "Python Background Worker",
                "Bhasha-Embed Model",
                "PostgreSQL + pg_vector",
                "Similar Questions",
                "Video + Timestamp Results",
              ].map((item, index, items) => (
                <div
                  key={item}
                  className="flex flex-col items-center w-full"
                >
                  <div
                    className={`w-full max-w-sm px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-center text-xs sm:text-sm font-medium break-words ${
                      index === 0 || index === items.length - 1
                        ? "bg-orange-600 text-white"
                        : "bg-orange-50 border border-orange-100 text-gray-800"
                    }`}
                  >
                    {item}
                  </div>

                  {index < items.length - 1 && (
                    <div className="h-5 sm:h-6 w-px bg-orange-200" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Philosophy / Purpose */}
        <section>
          <div className="text-center rounded-xl bg-orange-50 border border-orange-100 p-4 sm:p-6 lg:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Why It Works This Way
            </h2>

            <p className="text-[11px] sm:text-xs text-orange-700 font-medium mt-1">
              इसका उद्देश्य
            </p>

            <p className="text-xs sm:text-sm text-gray-600 mt-3 sm:mt-4 leading-relaxed max-w-2xl mx-auto">
              The goal of this project is simple: help people find original
              teachings that are relevant to their questions.
            </p>

            <p className="text-xs sm:text-sm text-gray-600 mt-3 leading-relaxed max-w-2xl mx-auto">
              The website does not try to create new spiritual answers.
              Instead, it uses semantic search to help people discover
              relevant moments from the original videos.
            </p>

            <div className="mt-5 sm:mt-6 text-orange-700 font-semibold">
              राधे राधे 🙏
            </div>
          </div>
        </section>

        {/* Back to search */}
        <div className="text-center pb-2 sm:pb-4">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 active:bg-orange-800 transition"
          >
            ← Back to Search
          </Link>
        </div>
      </div>
    </main>
  );
}