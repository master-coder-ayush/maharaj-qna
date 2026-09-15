// --- Helper to execute code on active YouTube tab ---
async function runOnActiveTab(func) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.includes('youtube.com/watch')) {
    throw new Error('Please open a YouTube video watch page.');
  }
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: func
  });
  return results[0]?.result;
}

// 1. Copy Chapters Only
document.getElementById('extract-chapters-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('status');
  statusEl.innerText = 'Extracting chapters...';
  try {
    const chapters = await runOnActiveTab(scrapeYouTubeChapters);
    if (!chapters || chapters.length === 0) {
      statusEl.innerText = 'No chapters found.';
      return;
    }
    await navigator.clipboard.writeText(JSON.stringify(chapters, null, 2));
    statusEl.innerText = `Copied ${chapters.length} chapters!`;
  } catch (err) {
    statusEl.innerText = err.message || 'Error extracting chapters.';
  }
});

// 2. Copy Transcript Only
document.getElementById('extract-transcript-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('status');
  statusEl.innerText = 'Extracting transcript...';
  try {
    const transcript = await runOnActiveTab(scrapeYouTubeTranscriptJSON);
    if (!transcript || transcript.length === 0) {
      statusEl.innerText = 'Transcript not found. Open "Show transcript" first.';
      return;
    }
    await navigator.clipboard.writeText(JSON.stringify(transcript, null, 2));
    statusEl.innerText = `Copied ${transcript.length} transcript lines!`;
  } catch (err) {
    statusEl.innerText = err.message || 'Error extracting transcript.';
  }
});

// 3. Copy Complete Nested JSON
document.getElementById('extract-complete-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('status');
  statusEl.innerText = 'Building full JSON...';

  try {
    const completeData = await runOnActiveTab(scrapeCompleteYouTubeData);
    if (!completeData) {
      statusEl.innerText = 'Failed to extract. Ensure video and transcript are loaded.';
      return;
    }
    await navigator.clipboard.writeText(JSON.stringify(completeData, null, 2));
    statusEl.innerText = `Copied video data with ${completeData.chapters.length} chapters!`;
  } catch (err) {
    statusEl.innerText = err.message || 'Error building JSON.';
  }
});

// ==========================================
// INJECTED FUNCTIONS (Runs in YouTube DOM)
// ==========================================

function scrapeYouTubeChapters() {
  const allContainers = Array.from(document.querySelectorAll('ytd-macro-markers-list-renderer'));
  let targetContainer = document;
  if (allContainers.length > 0) {
    targetContainer = allContainers.reduce((prev, curr) => {
      const p = prev.querySelectorAll('ytd-macro-markers-list-item-renderer').length;
      const c = curr.querySelectorAll('ytd-macro-markers-list-item-renderer').length;
      return c > p ? curr : prev;
    });
  }

  const items = targetContainer.querySelectorAll('ytd-macro-markers-list-item-renderer');
  const list = [];
  const seen = new Set();

  items.forEach((item) => {
    const titleEl = item.querySelector('h3.macro-markers:not([hidden])') || item.querySelector('h3.macro-markers');
    const timeEl = item.querySelector('#time');

    if (titleEl && timeEl) {
      const title = (titleEl.getAttribute('title') || titleEl.textContent || '').trim();
      const timestamp = timeEl.textContent.trim();
      if (title && timestamp && !seen.has(timestamp)) {
        seen.add(timestamp);
        list.push({ timestamp, title });
      }
    }
  });

  return list;
}

function scrapeYouTubeTranscriptJSON() {
  const segments = document.querySelectorAll('transcript-segment-view-model, ytd-transcript-segment-renderer');
  if (!segments || segments.length === 0) return null;

  const result = [];
  segments.forEach((seg) => {
    const timeEl = seg.querySelector('.ytwTranscriptSegmentViewModelTimestamp') || seg.querySelector('.segment-timestamp');
    const textEl = seg.querySelector('.ytAttributedStringHost') || seg.querySelector('span[role="text"]') || seg.querySelector('.segment-text');
    if (textEl && timeEl) {
      const timestamp = timeEl.textContent.trim();
      const text = textEl.textContent.trim();
      if (text) result.push({ timestamp, text });
    }
  });
  return result;
}

/**
 * Builds the complete unified JSON format:
 * {
 *   youtube_video_id: "...",
 *   title: "...",
 *   chapters: [
 *     { question_start_time, question_end_time, question_text, answer: [...] }
 *   ]
 * }
 */
function scrapeCompleteYouTubeData() {
  // 1. Video ID
  const urlParams = new URLSearchParams(window.location.search);
  const videoId = urlParams.get('v') || '';

  // 2. Video Title
  const titleEl = document.querySelector('h1.ytd-watch-metadata yt-formatted-string');
  const videoTitle = titleEl ? (titleEl.getAttribute('title') || titleEl.textContent || '').trim() : document.title;

  // 3. Helper to convert "HH:MM:SS" or "MM:SS" to total seconds
  const toSeconds = (str) => {
    if (!str) return 0;
    const parts = str.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return 0;
  };

  // Helper to format video duration
  const getVideoDurationFormatted = () => {
    const video = document.querySelector('video');
    if (video && video.duration && !isNaN(video.duration)) {
      const totalSec = Math.floor(video.duration);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      if (h > 0) {
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      return `${m}:${String(s).padStart(2, '0')}`;
    }
    return '';
  };

  // 4. Method A: Extract directly from Chaptered Transcript Sections (if transcript is open)
  const transcriptSections = document.querySelectorAll('yt-item-section-renderer:has(transcript-segment-view-model)');
  
  if (transcriptSections && transcriptSections.length > 0) {
    const structuredChapters = [];

    transcriptSections.forEach((section) => {
      // Find chapter header
      const chapterHeaderEl = section.querySelector('.ytwTimelineChapterViewModelTitle');
      let rawTitle = chapterHeaderEl ? chapterHeaderEl.textContent.trim() : 'Intro';
      // Clean leading "Chapter X: " prefix if present
      rawTitle = rawTitle.replace(/^Chapter\s+\d+:\s*/i, '');

      // Collect all segments in this chapter section
      const segments = section.querySelectorAll('transcript-segment-view-model');
      const answer = [];

      segments.forEach((seg) => {
        const timeEl = seg.querySelector('.ytwTranscriptSegmentViewModelTimestamp');
        const textEl = seg.querySelector('.ytAttributedStringHost') || seg.querySelector('span[role="text"]');
        if (timeEl && textEl) {
          const timestamp = timeEl.textContent.trim();
          const text = textEl.textContent.trim();
          if (text) answer.push({ timestamp, text });
        }
      });

      const startTime = answer.length > 0 ? answer[0].timestamp : '0:00';

      structuredChapters.push({
        question_start_time: startTime,
        question_end_time: '', // will calculate next
        question_text: rawTitle,
        answer: answer
      });
    });

    // Populate question_end_time from next chapter's question_start_time
    const videoDuration = getVideoDurationFormatted();
    for (let i = 0; i < structuredChapters.length; i++) {
      if (i < structuredChapters.length - 1) {
        structuredChapters[i].question_end_time = structuredChapters[i + 1].question_start_time;
      } else {
        const lastAnswer = structuredChapters[i].answer;
        structuredChapters[i].question_end_time = videoDuration || (lastAnswer.length > 0 ? lastAnswer[lastAnswer.length - 1].timestamp : structuredChapters[i].question_start_time);
      }
    }

    return {
      youtube_video_id: videoId,
      title: videoTitle,
      chapters: structuredChapters
    };
  }

  // 5. Method B: Fallback - Combine Chapters list + Flat Transcript list by timestamp ranges
  const rawChapters = scrapeYouTubeChapters();
  const rawTranscript = scrapeYouTubeTranscriptJSON() || [];

  if (rawChapters.length === 0) {
    return null;
  }

  const videoDuration = getVideoDurationFormatted();
  const structuredChapters = rawChapters.map((ch, idx) => {
    const nextChapter = rawChapters[idx + 1];
    const endTime = nextChapter ? nextChapter.timestamp : (videoDuration || (rawTranscript.length > 0 ? rawTranscript[rawTranscript.length - 1].timestamp : ch.timestamp));
    
    const startSec = toSeconds(ch.timestamp);
    const endSec = toSeconds(endTime);

    // Filter transcript segments belonging to this chapter window
    const answer = rawTranscript.filter((t) => {
      const sec = toSeconds(t.timestamp);
      return sec >= startSec && (nextChapter ? sec < endSec : sec <= endSec);
    });

    return {
      question_start_time: ch.timestamp,
      question_end_time: endTime,
      question_text: ch.title.replace(/^Chapter\s+\d+:\s*/i, ''),
      answer: answer
    };
  });

  return {
    youtube_video_id: videoId,
    title: videoTitle,
    chapters: structuredChapters
  };
}