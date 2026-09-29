import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-orange-500 px-4 py-6 text-white">
      <div className="mx-auto flex min-h-[85vh] max-w-2xl flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">
          This page could not be found
        </h1>

        <p className="mt-1.5 text-sm text-orange-50">
          But you can still find the answers you are looking for.
        </p>

        <div className="mt-5 w-full max-w-xl rounded-xl bg-white p-4 text-gray-900 shadow-lg sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
            AI-Powered Semantic Search
          </p>

          <h2 className="mt-2 text-xl font-bold sm:text-2xl">
            राधे राधे | एकांतिक वार्तालाप खोज
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-700">
            Ask your spiritual or life questions in Hindi, English, or Hinglish.
            Our tool searches through Ekantik Vartalap and finds relevant
            moments where Pujya Maharaj Ji has answered questions similar to
            yours.
          </p>

          <p className="mt-2.5 text-sm leading-6 text-gray-700">
            We do not generate AI answers. We only help you find the true words
            of Maharaj Ji from the original videos, along with the relevant
            video moment and timestamp.
          </p>

          <p className="mt-2.5 text-sm font-medium leading-6 text-gray-800">
            क्योंकि महाराज जी के शब्दों जैसा उत्तर कोई AI कभी नहीं दे सकता।
          </p>

          <Link
            href="/"
            className="mt-4 inline-flex rounded-full bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Ask a Question →
          </Link>
        </div>

        <div className="mt-5 max-w-xl text-orange-50">
          <p className="text-sm font-semibold">राधे राधे 🙏</p>

          <p className="mt-1.5 text-xs leading-5 sm:text-sm">
            अपना प्रश्न हिंदी, अंग्रेज़ी या हिंग्लिश में पूछें और महाराज जी के
            एकांतिक वार्तालाप में उसी विषय से संबंधित उत्तर खोजें।
          </p>
        </div>
      </div>
    </main>
  );
}
