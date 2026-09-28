import Link from "next/link";

export default function AboutTheProject() {
  return (
    <main className="min-h-screen bg-white px-4 py-6 sm:py-10">
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <section className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-sm font-medium mb-4">
            <span>Technical Overview</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            How This Project Works
          </h1>

          <p className="text-sm sm:text-base text-orange-700 font-medium mt-2">
            यह प्रोजेक्ट तकनीकी रूप से कैसे काम करता है?
          </p>

          <p className="text-sm sm:text-base text-gray-600 mt-4 leading-relaxed max-w-2xl mx-auto">
            This website helps you find relevant moments from Maharaj Ji&apos;s
            original videos based on the question you ask.
          </p>

          <p className="text-sm text-gray-600 mt-2 leading-relaxed max-w-2xl mx-auto">
            Instead of generating an answer using an AI chatbot, the system
            searches through existing questions and their corresponding video
            timestamps to find relevant content.
          </p>
        </section>

        {/* What happens when you search */}
        <section className="mb-8">
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                🔍
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  How Search Works
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  सर्च कैसे काम करता है?
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                  1
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    You ask a question
                  </h3>

                  <p className="text-sm text-gray-600 mt-1">
                    You enter a question in Hindi, English, or Hinglish.
                  </p>

                  <div className="mt-3 px-4 py-3 rounded-lg bg-orange-50 border border-orange-100 text-sm text-gray-700">
                    &quot;How can I deal with anxiety?&quot;
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                  2
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Your question is converted into an embedding
                  </h3>

                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    A Python background worker uses the embedding model to
                    convert your question into a numerical representation of
                    its meaning. (Currently it is being run on my laptop.)
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                  3
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Similar questions are found
                  </h3>

                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    The embedding is compared with embeddings of existing
                    questions stored in the database.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                  4
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Relevant video moments are matched
                  </h3>

                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    The most relevant questions are connected to their
                    corresponding videos and timestamps.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-full bg-orange-600 text-white flex items-center justify-center text-sm font-bold">
                  5
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Results are shown to you
                  </h3>

                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    The relevant YouTube video moments are returned with their
                    timestamps so you can directly watch the original content.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Technology Stack */}
        <section className="mb-8">
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                🛠️
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Technology Stack
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  तकनीकी संरचना
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Next.js */}
              <div className="p-5 rounded-xl bg-orange-50 border border-orange-100">
                <h3 className="font-bold text-gray-900">Next.js</h3>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  Full-Stack Framework
                </p>

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  Next.js is used as the full-stack framework for the project.
                  It handles both the frontend website and the backend APIs.
                </p>
              </div>

              {/* PostgreSQL */}
              <div className="p-5 rounded-xl bg-orange-50 border border-orange-100">
                <h3 className="font-bold text-gray-900">
                  PostgreSQL + pg_vector
                </h3>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  Database & Semantic Search
                </p>

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  PostgreSQL is used as the database, with the pg_vector
                  extension enabled to store and search embeddings.
                </p>
              </div>

              {/* Python */}
              <div className="p-5 rounded-xl bg-orange-50 border border-orange-100">
                <h3 className="font-bold text-gray-900">
                  Python Background Worker
                </h3>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  Embedding & Matching
                </p>

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  A Python background worker creates embeddings for user
                  queries, finds similar questions, and stores the search
                  results in the database.
                </p>
              </div>

              {/* Ingestion */}
              <div className="p-5 rounded-xl bg-orange-50 border border-orange-100">
                <h3 className="font-bold text-gray-900">
                  Ingestion Pipeline
                </h3>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  Preparing the Search Data
                </p>

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  An ingestion pipeline processes the existing questions,
                  creates their embeddings, and stores them in the database
                  for future searches.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Ingestion Pipeline */}
        <section className="mb-8">
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                📥
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  How Questions Are Added
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  प्रश्नों को कैसे तैयार किया जाता है?
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-5">
              Before users search, the existing questions need to be prepared
              for semantic search. This is done using an ingestion pipeline.
            </p>

            <div className="space-y-3">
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

                  <p className="text-sm text-gray-700 leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Python Worker */}
        <section className="mb-8">
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                🐍
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Python Background Worker
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  बैकग्राउंड प्रोसेसिंग
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-5">
              The heavier embedding and matching work is handled by a Python
              background worker. This keeps the web application separate from
              the processing work.
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                "Create embeddings for user queries",
                "Find similar existing questions",
                "Match questions with relevant content",
                "Store search results in PostgreSQL",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 p-4 rounded-lg border border-orange-100"
                >
                  <span className="text-orange-600 mt-0.5">✓</span>

                  <p className="text-sm text-gray-700">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Embedding Model */}
        <section className="mb-8">
          <div className="rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                🧠
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Embedding Model
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  एम्बेडिंग मॉडल
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border border-orange-100">
              <p className="text-sm text-gray-500">Model</p>

              <p className="text-lg font-bold text-gray-900 mt-1">
                bhasha-embed-v0
              </p>

              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                The project currently uses bhasha-embed-v0 to create
                embeddings for questions and search queries.
              </p>

              <div className="mt-5 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Model
                  </p>

                  <a
                    href="https://huggingface.co/AkshitaS/bhasha-embed-v0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium break-all"
                  >
                    huggingface.co/AkshitaS/bhasha-embed-v0
                  </a>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Created by
                  </p>

                  <a
                    href="https://www.linkedin.com/in/akshita-sukhlecha/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Akshita Sukhlecha
                  </a>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-600 mt-5 leading-relaxed">
              A special thanks to the creator for making this embedding model
              available.
            </p>
          </div>
        </section>

        {/* Architecture */}
        <section className="mb-8">
          <div className="bg-white rounded-xl border border-orange-100 shadow-md p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              {/* <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                🏗️
              </div> */}

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Simple Architecture
                </h2>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  प्रोजेक्ट की संरचना
                </p>
              </div>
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
                <div key={item} className="flex flex-col items-center w-full">
                  <div
                    className={`w-full max-w-sm px-4 py-3 rounded-xl text-center text-sm font-medium ${
                      index === 0 || index === items.length - 1
                        ? "bg-orange-600 text-white"
                        : "bg-orange-50 border border-orange-100 text-gray-800"
                    }`}
                  >
                    {item}
                  </div>

                  {index < items.length - 1 && (
                    <div className="h-6 w-px bg-orange-200" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Philosophy / Purpose */}
        <section className="mb-10">
          <div className="text-center rounded-xl bg-orange-50 border border-orange-100 p-6 sm:p-8">
            {/* <div className="text-3xl mb-3">🙏</div> */}

            <h2 className="text-xl font-bold text-gray-900">
              Why It Works This Way
            </h2>

            <p className="text-xs text-orange-700 font-medium mt-1">
              इसका उद्देश्य
            </p>

            <p className="text-sm text-gray-600 mt-4 leading-relaxed max-w-2xl mx-auto">
              The goal of this project is simple: help people find original
              teachings that are relevant to their questions.
            </p>

            <p className="text-sm text-gray-600 mt-3 leading-relaxed max-w-2xl mx-auto">
              The website does not try to create new spiritual answers.
              Instead, it uses semantic search to help people discover
              relevant moments from the original videos.
            </p>

            <div className="mt-6 text-orange-700 font-semibold">
              राधे राधे 🙏
            </div>
          </div>
        </section>

        {/* Back to search */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-orange-600 text-white font-semibold hover:bg-orange-700 transition"
          >
            ← Back to Search
          </Link>
        </div>
      </div>
    </main>
  );
}
