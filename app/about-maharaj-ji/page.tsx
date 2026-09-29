export default function AboutMaharajJi() {
  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8 lg:space-y-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl bg-linear-to-b from-orange-50/50 via-stone-50 to-white p-4 sm:p-6 lg:p-8 shadow-md border border-orange-100">
          <div className="absolute -top-16 -right-16 w-40 sm:w-56 h-40 sm:h-56 rounded-full bg-orange-100 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-36 sm:w-48 h-36 sm:h-48 rounded-full bg-amber-100 blur-2xl pointer-events-none" />

          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-900 font-medium text-[11px] sm:text-xs shadow-sm mb-3 sm:mb-4">
              <span>श्री राधा रानी की कृपा</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900 mb-2 sm:mb-3 leading-tight">
              <span className="text-orange-600">
                श्री प्रेमानंद जी महाराज
              </span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800 mb-2 sm:mb-3">
              A Life Devoted to Spirituality
            </p>

            <p className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed">
              आध्यात्मिक जीवन, भक्ति और सेवा को समर्पित एक संत का जीवन।
            </p>
          </div>
        </section>

        {/* Who is Maharaj Ji */}
        <section className="space-y-4 sm:space-y-6">
          <div className="text-center">
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-[11px] sm:text-xs">
              Who is Shri Premanandji Maharaj?
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 leading-snug">
              श्री प्रेमानंद जी महाराज कौन हैं?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
            {/* Image */}
            <div className="rounded-xl overflow-hidden border border-orange-100 shadow-md bg-orange-50">
              <img
                src="about_maharaj_ji.png"
                alt="Shri Premanandji Maharaj"
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Intro */}
            <div className="p-4 sm:p-6 rounded-xl bg-white shadow-sm border border-orange-100 space-y-4 sm:space-y-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">
                  A Life Devoted to Spirituality
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Shri Premanandji Maharaj is a Hindu spiritual guide and
                  devotee of Shri Radha Rani. His life is centered around
                  devotion, spiritual practice, simplicity, and service.
                </p>
              </div>

              <div className="border-t border-orange-100 pt-4 sm:pt-5">
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  श्री प्रेमानंद जी महाराज का जीवन भक्ति, साधना, सेवा और श्री
                  राधा रानी के प्रति समर्पण को समर्पित है। उनके सत्संग और
                  मार्गदर्शन में जीवन की समस्याओं के साथ-साथ आध्यात्मिक प्रश्नों
                  पर भी सरल भाषा में चर्चा होती है।
                </p>
              </div>

              <div className="border-t border-orange-100 pt-4 sm:pt-5">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">
                  The Spirit of Seva
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Seva, or selfless service, is an important part of his
                  spiritual life. His ashram, Shri Hit Radha Keli Kunj in
                  Vrindavan, welcomes sincere seekers and devotees.
                </p>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-3">
                  <span className="font-medium text-gray-800">सेवा:</span>{" "}
                  निःस्वार्थ सेवा आध्यात्मिक जीवन का एक महत्वपूर्ण अंग है।
                  वृंदावन स्थित श्री हित राधा केली कुंज में श्रद्धालु और साधक
                  आध्यात्मिक मार्गदर्शन के लिए आते हैं।
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Life Journey */}
        <section className="space-y-4 sm:space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-[11px] sm:text-xs">
              Life Journey
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              जीवन की प्रमुख घटनाएँ
            </h2>

            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              A journey shaped by renunciation, devotion and spiritual practice.
            </p>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {[
              {
                year: "1971",
                title: "Birth & Early Calling",
                english:
                  "Born into a devout Brahmin family in Akhri village, Kanpur. From childhood, he showed a strong inclination towards spirituality.",
                hindi:
                  "कानपुर के अखरी गाँव में एक धार्मिक परिवार में जन्म। बचपन से ही आध्यात्मिक जीवन की ओर गहरा झुकाव रहा।",
                label: "जन्म और प्रारंभिक झुकाव:",
              },
              {
                year: "1985",
                title: "The Great Renunciation",
                english:
                  "At around 13 years of age, he left home in search of spiritual realization and began a life of intense spiritual practice.",
                hindi:
                  "लगभग 13 वर्ष की आयु में आध्यात्मिक सत्य की खोज में घर छोड़ा और साधना का जीवन अपनाया।",
                label: "महान त्याग:",
              },
              {
                year: "1990s – 2000s",
                title: "Years of Spiritual Austerity",
                english:
                  "He spent years living as an ascetic, practicing meditation, austerity and spiritual disciplines along the banks of the Ganga and in surrounding regions.",
                hindi:
                  "गंगा के तट और आसपास के क्षेत्रों में साधु जीवन बिताते हुए ध्यान, तपस्या और विभिन्न आध्यात्मिक साधनाओं का अभ्यास किया।",
                label: "आध्यात्मिक साधना:",
              },
              {
                year: "2010s",
                title: "Vrindavan & Spiritual Initiation",
                english:
                  "He came to Vrindavan and became closely associated with the Radha Vallabh tradition, dedicating his life to devotion to Shri Radha Rani.",
                hindi:
                  "वृंदावन आगमन के बाद राधावल्लभ परंपरा से जुड़े और अपना जीवन श्री राधा रानी की भक्ति को समर्पित किया।",
                label: "वृंदावन और दीक्षा:",
              },
              {
                year: "2020s",
                title: "Spiritual Guidance in the Digital Age",
                english:
                  "His satsangs and Ekantik Vartalaap sessions became widely available online, allowing people across different parts of the world to listen to his spiritual guidance.",
                hindi:
                  "उनके सत्संग और एकांतिक वार्तालाप ऑनलाइन उपलब्ध होने से दुनिया के अलग-अलग स्थानों से लोग उनके आध्यात्मिक मार्गदर्शन को सुनने लगे।",
                label: "डिजिटल युग:",
              },
            ].map((item) => (
              <div
                key={item.year}
                className="p-4 sm:p-5 rounded-xl bg-white shadow-sm border border-orange-100 flex flex-col sm:flex-row gap-4"
              >
                <div className="shrink-0 w-full sm:w-20 h-12 sm:h-20 rounded-xl bg-orange-100 flex items-center justify-center">
                  <span className="text-orange-800 font-bold text-xs sm:text-sm text-center">
                    {item.year}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-gray-900">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                    {item.english}
                  </p>

                  <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                    <span className="font-medium">{item.label}</span>{" "}
                    {item.hindi}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Early Life */}
        <section className="p-4 sm:p-6 rounded-xl bg-white shadow-sm border border-orange-100 space-y-4 sm:space-y-5">
          <div>
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-[11px] sm:text-xs">
              Early Life & Renunciation
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              प्रारंभिक जीवन और त्याग
            </h2>
          </div>

          <div className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-gray-600 leading-relaxed">
            <p>
              Shri Premanand Govind Sharan Ji Maharaj was born as{" "}
              <span className="font-semibold text-gray-800">
                Aniruddh Kumar Pandey
              </span>{" "}
              into a devout Brahmin family in Uttar Pradesh. From an early age,
              he showed a strong inclination toward spiritual inquiry.
            </p>

            <p>
              At around 13 years of age, he left home in search of spiritual
              truth. He spent years living an ascetic life and practicing
              meditation and spiritual disciplines.
            </p>

            <p>
              <span className="font-medium text-gray-800">
                प्रारंभिक जीवन:
              </span>{" "}
              उनका बचपन से ही आध्यात्मिक विषयों की ओर गहरा झुकाव था। लगभग 13
              वर्ष की आयु में उन्होंने आध्यात्मिक सत्य की खोज में घर छोड़ दिया
              और साधना का जीवन अपनाया।
            </p>
          </div>
        </section>

        {/* Core Teachings */}
        <section className="space-y-4 sm:space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-[11px] sm:text-xs">
              Core Teachings
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              प्रमुख शिक्षाएँ
            </h2>

            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Simple spiritual practices and values for everyday life.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {[
              {
                icon: "ॐ",
                title: "Naam Japa",
                hindiTitle: "नाम जप",
                english:
                  'Regular and focused chanting of the holy names is emphasized as a simple spiritual practice, especially the remembrance of "Radha".',
                hindi:
                  "नियमित और एकाग्र होकर भगवान के पवित्र नाम का जप करना एक सरल आध्यात्मिक साधना के रूप में बताया जाता है।",
              },
              {
                icon: "राधा",
                title: "Radha Kripa",
                hindiTitle: "श्री राधा की कृपा",
                english:
                  "His teachings place deep devotion and complete surrender to Shri Radha Rani at the heart of spiritual life.",
                hindi:
                  "श्री राधा रानी के प्रति प्रेम, भक्ति और पूर्ण समर्पण को आध्यात्मिक जीवन का महत्वपूर्ण आधार माना जाता है।",
              },
              {
                icon: "✓",
                title: "Righteous Living",
                hindiTitle: "सदाचार और धर्मपूर्ण जीवन",
                english:
                  "His guidance emphasizes honesty, respect for parents and spouses, avoiding intoxicants, and living with integrity.",
                hindi:
                  "सत्य, ईमानदारी, माता-पिता और जीवनसाथी का सम्मान तथा नशे से दूर रहकर धर्मपूर्ण जीवन जीने पर जोर दिया जाता है।",
              },
              {
                icon: "वृ",
                title: "Vrindavan Parikrama",
                hindiTitle: "वृंदावन परिक्रमा",
                english:
                  "Vrindavan Parikrama is an important devotional practice associated with his spiritual routine.",
                hindi:
                  "वृंदावन की परिक्रमा भक्ति और साधना से जुड़ी एक महत्वपूर्ण आध्यात्मिक परंपरा है।",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-4 sm:p-6 rounded-xl bg-white shadow-sm border border-orange-100"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-orange-100 flex items-center justify-center text-orange-700 font-bold mb-3 sm:mb-4">
                  {item.icon}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {item.title}
                </h3>

                <p className="text-xs text-orange-700 font-medium mt-1">
                  {item.hindiTitle}
                </p>

                <p className="text-xs sm:text-sm text-gray-600 mt-3 leading-relaxed">
                  {item.english}
                </p>

                <p className="text-xs sm:text-sm text-gray-600 mt-3 leading-relaxed">
                  {item.hindi}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Satsang */}
        <section className="p-4 sm:p-6 lg:p-7 rounded-xl bg-linear-to-b from-orange-50 to-white border border-orange-100 shadow-sm">
          <div className="text-center max-w-2xl mx-auto">
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-[11px] sm:text-xs">
              Satsang & Ekantik Vartalaap
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              सत्संग और एकांतिक वार्तालाप
            </h2>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-3 sm:mt-4">
              Shri Hit Radha Keli Kunj in Vrindavan is associated with Maharaj
              Ji's spiritual activities. His question-and-answer sessions,
              known as Ekantik Vartalaap, cover everyday concerns as well as
              deeper questions about devotion and spiritual life.
            </p>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-3 sm:mt-4">
              वृंदावन स्थित श्री हित राधा केली कुंज उनके आध्यात्मिक जीवन से
              जुड़ा स्थान है। उनके एकांतिक वार्तालाप में पारिवारिक जीवन, मन की
              अशांति, साधना और भक्ति से जुड़े अनेक प्रश्नों पर चर्चा होती है।
            </p>
          </div>
        </section>

        {/* Closing */}
        <section className="text-center py-4 sm:py-6">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-900 text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            राधे राधे 🙏
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
            A journey of devotion, service and spiritual practice.
          </h2>

          <p className="text-xs sm:text-sm text-gray-600 mt-2">
            भक्ति, सेवा और साधना की एक आध्यात्मिक यात्रा।
          </p>
        </section>
      </div>
    </main>
  );
}