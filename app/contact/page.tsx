"use client";

import { FormEvent, useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!name.trim() || !phone.trim() || !query.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          query: query.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setSuccess("Thank you for reaching out. Your message has been received.");

      setName("");
      setPhone("");
      setQuery("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-4 sm:p-6 lg:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-orange-100 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 sm:h-40 sm:w-40 rounded-full bg-amber-100 blur-2xl" />

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900 shadow-sm">
              <span>राधे राधे 🙏</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-tight tracking-tight text-gray-900">
              <span className="text-orange-600">Contact Us</span>
            </h1>

            <p className="mt-2 text-lg sm:text-xl font-semibold text-gray-800">
              हमसे संपर्क करें
            </p>

            <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-[15px] leading-7 text-gray-600">
              Have a question, suggestion, or feedback about this website? Feel
              free to reach out to us.
            </p>

            <p className="mt-2 text-sm sm:text-[15px] leading-7 text-gray-600">
              वेबसाइट से जुड़ा कोई प्रश्न, सुझाव या प्रतिक्रिया हो तो हमसे
              संपर्क करें।
            </p>
          </div>
        </section>

        {/* Contact information + form */}
        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-5 md:gap-6">
          {/* Contact information */}
          <div className="space-y-4 sm:space-y-5 md:col-span-2">
            {/* Intro */}
            <div className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
                Get In Touch
              </span>

              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">
                संपर्क करें
              </h2>

              <p className="mt-3 text-sm sm:text-[15px] leading-7 text-gray-600">
                We would be happy to hear from you. You can send us your
                question or feedback using the form.
              </p>

              <p className="mt-3 text-sm sm:text-[15px] leading-7 text-gray-600">
                आप नीचे दिए गए फॉर्म के माध्यम से अपना प्रश्न या सुझाव हमें भेज
                सकते हैं।
              </p>
            </div>

            {/* Email */}
            <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 sm:p-5">
              <div className="mb-3 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                ✉
              </div>

              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Email
              </h3>

              <p className="mt-1 text-xs font-medium text-orange-700">ईमेल</p>

              <a
                href="mailto:guptaayush212004@gmail.com"
                className="mt-2 inline-block text-sm sm:text-[15px] text-gray-700 hover:text-orange-600 break-all transition-colors"
              >
                guptaayush212004@gmail.com
              </a>
            </div>

            {/* Social Links */}
            <div className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Connect With Us
              </h3>

              <p className="mt-1 text-xs font-medium text-orange-700">
                सोशल मीडिया
              </p>

              <div className="mt-3 space-y-2">
                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com/in/ayush-gupta-0a7126211/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-10 items-center gap-3 rounded-lg px-1 text-sm sm:text-[15px] text-gray-700 hover:text-orange-600 transition-colors"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 font-bold text-orange-700">
                    in
                  </span>
                  <span>LinkedIn</span>
                </a>

                {/* Reddit */}
                <a
                  href="https://www.reddit.com/user/One_Bumblebee_3189/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-10 items-center gap-3 rounded-lg px-1 text-sm sm:text-[15px] text-gray-700 hover:text-orange-600 transition-colors"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 font-bold text-orange-700">
                    r/
                  </span>
                  <span>Reddit</span>
                </a>
              </div>
            </div>

            {/* Purpose */}
            <div className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Your Questions Matter
              </h3>

              <p className="mt-2 text-sm sm:text-[15px] leading-7 text-gray-600">
                Whether you have a technical issue, a suggestion for the
                website, or something you would like us to know, feel free to
                reach out.
              </p>

              <p className="mt-3 text-sm sm:text-[15px] leading-7 text-gray-600">
                वेबसाइट में कोई समस्या, सुझाव या अन्य कोई बात साझा करनी हो, तो
                निःसंकोच हमें लिखें।
              </p>
            </div>
          </div>

          {/* Contact form */}
          <div className="md:col-span-3">
            <div className="rounded-xl border border-orange-100 bg-white p-4 sm:p-6 lg:p-7 shadow-md">
              <div className="mb-5 sm:mb-6">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
                  Send a Message
                </span>

                <h2 className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">
                  अपना संदेश भेजें
                </h2>

                <p className="mt-2 text-sm sm:text-[15px] leading-6 text-gray-500">
                  Fill in the details below and we will receive your message.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-sm font-medium text-gray-800"
                  >
                    Name
                    <span className="font-normal text-gray-500"> (नाम)</span>
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    disabled={loading}
                    maxLength={100}
                    autoComplete="name"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 sm:px-4 py-3 text-sm sm:text-[15px] text-gray-900 placeholder:text-gray-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 disabled:bg-gray-50"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-sm font-medium text-gray-800"
                  >
                    Phone Number
                    <span className="font-normal text-gray-500">
                      {" "}
                      (फोन नंबर)
                    </span>
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    disabled={loading}
                    maxLength={20}
                    autoComplete="tel"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 sm:px-4 py-3 text-sm sm:text-[15px] text-gray-900 placeholder:text-gray-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 disabled:bg-gray-50"
                  />
                </div>

                {/* Query */}
                <div>
                  <label
                    htmlFor="query"
                    className="mb-1.5 block text-sm font-medium text-gray-800"
                  >
                    Your Query
                    <span className="font-normal text-gray-500">
                      {" "}
                      (आपका प्रश्न)
                    </span>
                  </label>

                  <textarea
                    id="query"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Write your question or message..."
                    disabled={loading}
                    maxLength={5000}
                    rows={6}
                    className="w-full resize-none rounded-xl border border-orange-200 bg-white px-3.5 sm:px-4 py-3 text-sm sm:text-[15px] text-gray-900 placeholder:text-gray-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 disabled:bg-gray-50"
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-xl border border-red-100 bg-red-50 px-3.5 sm:px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="rounded-xl border border-green-100 bg-green-50 px-3.5 sm:px-4 py-3 text-sm text-green-700">
                    {success}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={
                    loading || !name.trim() || !phone.trim() || !query.trim()
                  }
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 text-sm font-medium text-white shadow-md transition-colors hover:bg-orange-700 active:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>

              <p className="mt-4 text-center text-[11px] sm:text-xs leading-relaxed text-gray-500">
                Your contact details are used only to respond to your message
                and are not published on this website.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom message */}
        <section className="py-2 sm:py-3 text-center">
          <div className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900">
            राधे राधे 🙏
          </div>

          <p className="mt-3 text-sm sm:text-[15px] leading-6 text-gray-500">
            Thank you for visiting and supporting this service.
          </p>

          <p className="mt-1 text-sm sm:text-[15px] leading-6 text-gray-500">
            इस सेवा से जुड़ने और अपना समय देने के लिए धन्यवाद।
          </p>
        </section>
      </div>
    </main>
  );
}
