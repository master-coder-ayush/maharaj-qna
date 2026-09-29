export async function recordVisit() {
  try {
    let ipapi = null;

    try {
      const ipResponse = await fetch("https://ipapi.co/json/");

      if (ipResponse.ok) {
        ipapi = await ipResponse.json();
      }
    } catch (error) {
      console.error("IPAPI failed:", error);
    }

    let visitorId = localStorage.getItem("visitor_id");

    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("visitor_id", visitorId);
    }

    let sessionId = sessionStorage.getItem("session_id");

    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem("session_id", sessionId);
    }

    // Read UTM parameters from the current page URL
    const params = new URLSearchParams(window.location.search);

    const utmSource = params.get("utm_source");
    const utmMedium = params.get("utm_medium");
    const utmCampaign = params.get("utm_campaign");
    const utmTerm = params.get("utm_term");
    const utmContent = params.get("utm_content");

    const payload = {
      ipapi,

      pagePath: window.location.pathname,
      referrer: document.referrer || null,

      // UTM tracking
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,

      visitorId,
      sessionId,

      language: navigator.language || null,
      languages: navigator.languages?.join(",") || null,
      platform: navigator.platform || null,

      screenWidth: window.screen.width,
      screenHeight: window.screen.height,

      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,

      devicePixelRatio: window.devicePixelRatio || 1,

      deviceType: getDeviceType(),
    };

    await fetch("/api/analytics/visit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch (error) {
    // Analytics must NEVER break the actual website
    console.error("Analytics error:", error);
  }
}

function getDeviceType() {
  const width = window.innerWidth;

  if (width < 768) {
    return "mobile";
  }

  if (width < 1024) {
    return "tablet";
  }

  return "desktop";
}
