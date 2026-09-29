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
    <main className="min-h-screen bg-white px-4 py-4">
      <div className="mx-auto max-w-4xl space-y-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl bg-linear-to-b from-orange-50/50 via-stone-50 to-white p-8 shadow-md border border-orange-100">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-100 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-amber-100 blur-2xl pointer-events-none" />

          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 font-medium text-xs shadow-sm mb-4">
              <span>राधे राधे 🙏</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 mb-3">
              <span className="text-orange-600">Contact Us</span>
            </h1>

            <p className="text-xl font-semibold text-gray-800">
              हमसे संपर्क करें
            </p>

            <p className="text-sm sm:text-base text-gray-600 mt-3 leading-relaxed max-w-2xl mx-auto">
              Have a question, suggestion, or feedback about this website? Feel
              free to reach out to us.
            </p>

            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              वेबसाइट से जुड़ा कोई प्रश्न, सुझाव या प्रतिक्रिया हो तो हमसे
              संपर्क करें।
            </p>
          </div>
        </section>

        {/* Contact information + form */}
        <section className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Contact information */}
          <div className="md:col-span-2 space-y-6">
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100">
              <span className="font-semibold uppercase tracking-wider text-orange-600 text-xs">
                Get In Touch
              </span>

              <h2 className="text-2xl font-bold text-gray-900 mt-1">
                संपर्क करें
              </h2>

              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                We would be happy to hear from you. You can send us your
                question or feedback using the form.
              </p>

              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                आप नीचे दिए गए फॉर्म के माध्यम से अपना प्रश्न या सुझाव हमें भेज
                सकते हैं।
              </p>
            </div>
            {/* Email */}
            <div className="p-6 rounded-xl bg-orange-50 border border-orange-100">
              <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-orange-700 mb-4">
                ✉
              </div>

              <h3 className="text-lg font-bold text-gray-900">Email</h3>

              <p className="text-xs text-orange-700 font-medium mt-1">ईमेल</p>

              <a
                href="mailto:guptaayush212004@gmail.com"
                className="inline-block text-sm text-gray-700 hover:text-orange-600 break-all mt-3 transition-colors"
              >
                guptaayush212004@gmail.com
              </a>
            </div>
            {/* Social Links */}
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100">
              <h3 className="text-lg font-bold text-gray-900">
                Connect With Us
              </h3>
              <p className="text-xs text-orange-700 font-medium mt-1">
                सोशल मीडिया
              </p>
              <div className="mt-4 space-y-3">
                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com/in/ayush-gupta-0a7126211/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-gray-700 hover:text-orange-600 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center text-orange-700 font-bold">
                    in
                  </span>
                  <span>LinkedIn</span>
                </a>
                {/* Reddit */}
                <a
                  href="https://www.reddit.com/user/One_Bumblebee_3189/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-gray-700 hover:text-orange-600 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center text-orange-700 font-bold">
                    r/
                  </span>
                  <span>Reddit</span>
                </a>
              </div>
            </div>
            {/* Purpose */}
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100">
              <h3 className="text-lg font-bold text-gray-900">
                Your Questions Matter
              </h3>

              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Whether you have a technical issue, a suggestion for the
                website, or something you would like us to know, feel free to
                reach out.
              </p>

              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                वेबसाइट में कोई समस्या, सुझाव या अन्य कोई बात साझा करनी हो, तो
                निःसंकोच हमें लिखें।
              </p>
            </div>
            {/* Free Service & Support */}
            {/* <div className="p-6 rounded-xl bg-orange-50 border border-orange-100">
              
              <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center text-orange-700 mb-4">
                
                🙏
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                
                A Free Service
              </h3>
              <p className="text-xs text-orange-700 font-medium mt-1">
                
                यह सेवा निःशुल्क है
              </p>
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                
                This website is created and maintained as a free service to help
                people easily find relevant spiritual teachings from Maharaj
                Ji's original videos.
              </p>
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                
                यह वेबसाइट लोगों को महाराज जी के मूल वीडियो में प्रासंगिक
                आध्यात्मिक शिक्षाएँ आसानी से खोजने में सहायता करने के लिए
                निःशुल्क सेवा के रूप में बनाई और संचालित की गई है।
              </p>
              <div className="mt-4 pt-4 border-t border-orange-200">
                
                <p className="text-sm text-gray-700 leading-relaxed">
                  
                  If you would like to support this service through a donation
                  or contribute in any way, please contact us using the
                  form.
                </p>
                <p className="text-sm text-gray-700 mt-2 leading-relaxed">
                  
                  यदि आप इस सेवा के लिए किसी प्रकार का सहयोग या दान देना चाहते
                  हैं, तो कृपया नीचे दिए गए फॉर्म के माध्यम से हमसे संपर्क
                  करें।
                </p>
              </div>
            </div> */}
          </div>

          {/* Contact form */}
          <div className="md:col-span-3">
            <div className="p-6 sm:p-8 rounded-xl bg-white shadow-md border border-orange-100">
              <div className="mb-6">
                <span className="font-semibold uppercase tracking-wider text-orange-600 text-xs">
                  Send a Message
                </span>

                <h2 className="text-2xl font-bold text-gray-900 mt-1">
                  अपना संदेश भेजें
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  Fill in the details below and we will receive your message.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-800 mb-1.5"
                  >
                    Name
                    <span className="text-gray-500 font-normal"> (नाम)</span>
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    disabled={loading}
                    maxLength={100}
                    className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 disabled:bg-gray-50"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-800 mb-1.5"
                  >
                    Phone Number
                    <span className="text-gray-500 font-normal">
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
                    className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 disabled:bg-gray-50"
                  />
                </div>

                {/* Query */}
                <div>
                  <label
                    htmlFor="query"
                    className="block text-sm font-medium text-gray-800 mb-1.5"
                  >
                    Your Query
                    <span className="text-gray-500 font-normal">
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
                    className="w-full resize-none rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 disabled:bg-gray-50"
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="rounded-xl bg-green-50 border border-green-100 px-4 py-3 text-sm text-green-700">
                    {success}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={
                    loading || !name.trim() || !phone.trim() || !query.trim()
                  }
                  className="w-full h-12 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
              <p className="text-xs text-gray-500 mt-4 text-center leading-relaxed">
                Your contact details are used only to respond to your message and are not
                published on this website.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom message */}
        <section className="text-center py-6">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-900 text-sm font-medium">
            राधे राधे 🙏
          </div>

          <p className="text-sm text-gray-500 mt-3">
            Thank you for visiting and supporting this service.
          </p>

          <p className="text-sm text-gray-500 mt-1">
            इस सेवा से जुड़ने और अपना समय देने के लिए धन्यवाद।
          </p>
        </section>
      </div>
    </main>
  );
}
