"use client";

import Script from "next/script";
import { useEffect } from "react";

import { recordVisit } from "@/lib/analytics";

const GA_ID = "G-2SRBDL37XC";
const POSTHOG_KEY = "phc_D2tBcnce8yL9MSQVDJ4WquvqoVBkVra9G3pC6UZQvtSg";
const POSTHOG_HOST = "https://us.i.posthog.com";

export default function AnalyticsTracker() {
  useEffect(() => {
    recordVisit();
  }, []);

  return (
    <>
      {/* Google Analytics */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />

      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>

      {/* PostHog */}
      <Script id="posthog-init" strategy="afterInteractive">
        {`
          !function(t,e){
            var o,n,p,r;
            e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){
              function g(t,e){
                var o=e.split(".");
                2==o.length&&(t=t[o[0]],e=o[1]),
                t[e]=function(){
                  t.push([e].concat(Array.prototype.slice.call(arguments,0)))
                }
              }

              p||(
                (p=t.createElement("script")).type="text/javascript",
                p.crossOrigin="anonymous",
                p.async=!0,
                p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",
                p.onerror=function(){p=null},
                (r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r)
              );

              var u=e;

              for(
                void 0!==a?u=e[a]=[]:a="posthog",
                u.people=u.people||[],
                Object.defineProperty(u,"toString",{
                  configurable:!0,
                  enumerable:!0,
                  writable:!0,
                  value:function(t){
                    var e="posthog";
                    return "posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e
                  }
                }),
                Object.defineProperty(u.people,"toString",{
                  configurable:!0,
                  enumerable:!0,
                  writable:!0,
                  value:function(){
                    return u.toString(1)+" (stub)"
                  }
                }),
                o="gu mu yu bu ku init Vu Gu zu Uu Ku el Wu Yu ju rh oh ah uh hh dh capture getExtension Zu fu gh calculateEventProperties ph register register_once register_for_session unregister unregister_for_session Hu mh getFeatureFlag getFeatureFlagPayload getFeatureFlagResult getAllFeatureFlags isFeatureEnabled reloadFeatureFlags updateFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSurveysLoaded onSessionId getSurveys getActiveMatchingSurveys onActiveMatchingSurveysChanged renderSurvey displaySurvey cancelPendingSurvey canRenderSurvey canRenderSurveyAsync identify setPersonProperties unsetPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset kh shutdown setIdentity clearIdentity get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException addExceptionStep captureLog startExceptionAutocapture stopExceptionAutocapture loadToolbar get_property getSessionProperty yh ih createPersonProfile setInternalOrTestUser bh Su xu opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing get_explicit_consent_status is_capturing clear_opt_in_out_capturing th debug il Os captureTraceFeedback captureTraceMetric Du".split(" "),
                n=0;
                n<o.length;
                n++
              )g(u,o[n]);

              e._i.push([i,s,a])
            },
            e.__SV=1
          }(document,window.posthog||[]);

          posthog.init('${POSTHOG_KEY}', {
            api_host: '${POSTHOG_HOST}',
            defaults: '2026-05-30',
            person_profiles: 'identified_only',
          });
        `}
      </Script>
    </>
  );
}
