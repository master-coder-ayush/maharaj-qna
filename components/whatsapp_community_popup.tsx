"use client";

import { useEffect, useState } from "react";

type WhatsAppCommunityPopupProps = {
  open: boolean;
  onClose: () => void;
};

const countries = [
  { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { name: "Canada", code: "+1", flag: "🇨🇦" },
  { name: "Australia", code: "+61", flag: "🇦🇺" },
  { name: "United Arab Emirates", code: "+971", flag: "🇦🇪" },
  { name: "Singapore", code: "+65", flag: "🇸🇬" },
  { name: "Nepal", code: "+977", flag: "🇳🇵" },
  { name: "Germany", code: "+49", flag: "🇩🇪" },
  { name: "France", code: "+33", flag: "🇫🇷" },
];

export default function WhatsAppCommunityPopup({
  open,
  onClose,
}: WhatsAppCommunityPopupProps) {
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [totalUsers, setTotalUsers] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const fetchCount = async () => {
      try {
        const response = await fetch("/api/whatsapp-community");
        const data = await response.json();

        if (data.success) {
          setTotalUsers(data.total);
        }
      } catch (error) {
        console.error(
          "Failed to fetch WhatsApp community count:",
          error
        );
      }
    };

    fetchCount();
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phone.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/whatsapp-community", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode,
          phoneNumber: phone.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong");
      }

      setTotalUsers(data.total);
      setSubmitted(true);
    } catch (error) {
      console.error(error);

      setError("Unable to save your number. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-orange-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Join WhatsApp Community
              </h2>

              <p className="mt-1 text-xs sm:text-sm text-orange-700">
                WhatsApp Community में जुड़ें
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-orange-50 hover:text-orange-600 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          {!submitted ? (
            <>
              {/* Community Count */}
              <div className="mb-4 text-center">
                {totalUsers !== null && (
                  <p className="text-xs sm:text-sm font-medium text-orange-700">
                    {totalUsers}{" "}
                    {totalUsers === 1
                      ? "person has"
                      : "people have"}{" "}
                    joined the list
                  </p>
                )}
              </div>

              {/* Information */}
              <div className="rounded-xl bg-orange-50 p-3 sm:p-4">
                <p className="text-xs sm:text-sm leading-5 sm:leading-6 text-gray-700">
                  We are planning to create a WhatsApp community for
                  people interested in Ekantik Vartalap.
                </p>

                <p className="mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-gray-700">
                  The community will be created once enough people share
                  their phone numbers.
                </p>

                <p className="mt-3 text-xs sm:text-sm leading-5 sm:leading-6 text-gray-700">
                  हम एक WhatsApp Community बनाने की योजना बना रहे हैं।
                  पर्याप्त लोगों के नंबर मिलने के बाद Community बनाई जाएगी।
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-4 sm:mt-5">
                <label
                  htmlFor="whatsapp-phone"
                  className="mb-2 block text-xs sm:text-sm font-medium text-gray-800"
                >
                  WhatsApp Number
                </label>

                {/* Phone Input */}
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-[90px] sm:w-[125px] shrink-0 rounded-xl border border-gray-200 bg-white px-2 sm:px-3 py-2.5 sm:py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    aria-label="Country code"
                  >
                    {countries.map((country) => (
                      <option
                        key={`${country.name}-${country.code}`}
                        value={country.code}
                      >
                        {country.flag} {country.code}
                      </option>
                    ))}
                  </select>

                  <input
                    id="whatsapp-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Phone number"
                    className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 sm:px-4 py-2.5 sm:py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    required
                  />
                </div>

                <p className="mt-2 text-[11px] sm:text-xs leading-4 sm:leading-5 text-gray-500">
                  आपका नंबर केवल WhatsApp Community से जुड़ी जानकारी
                  के लिए लिया जाएगा।
                </p>

                {error && (
                  <p className="mt-3 text-xs sm:text-sm text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 sm:mt-5 w-full rounded-xl bg-orange-600 px-4 py-2.5 sm:py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Saving..." : "Join the List"}
                </button>
              </form>
            </>
          ) : (
            /* Success */
            <div className="py-4 sm:py-6 text-center">
              <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-orange-100 text-xl sm:text-2xl">
                ✓
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                Thank you!
              </h3>

              <p className="mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-gray-600">
                Your number has been added to the list. We will share the
                WhatsApp community details once it is created.
              </p>

              <p className="mt-3 text-xs sm:text-sm leading-5 sm:leading-6 text-gray-600">
                आपका नंबर सूची में जोड़ दिया गया है। Community बनने के
                बाद आपको इसकी जानकारी दी जाएगी।
              </p>

              {totalUsers !== null && (
                <p className="mt-4 text-xs sm:text-sm font-medium text-orange-700">
                  {totalUsers}{" "}
                  {totalUsers === 1
                    ? "person has"
                    : "people have"}{" "}
                  joined so far.
                </p>
              )}

              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}