// --- Helper to execute code on the active YouTube tab ---
async function runOnActiveTab(func) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.includes('youtube.com/watch')) {
    throw new Error('Please navigate to an active YouTube video watch page.');
  }
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: func
  });
  return results[0]?.result;
}

// --- 1. Chapter Extraction Handler ---
document.getElementById('extract-chapters-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('status');
  statusEl.innerText = 'Extracting chapters...';

  try {
    const chapters = await runOnActiveTab(scrapeYouTubeChapters);

    if (!chapters || chapters.length === 0) {
      statusEl.innerText = 'No chapters found. Make sure the chapter panel or description is open.';
      return;
    }

    await navigator.clipboard.writeText(JSON.stringify(chapters, null, 2));
    statusEl.innerText = `Copied ${chapters.length} chapters!`;
  } catch (err) {
    statusEl.innerText = err.message || 'Error extracting chapters.';
  }
});

// --- 2. Transcript Extraction Handler (JSON) ---
document.getElementById('extract-transcript-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('status');
  statusEl.innerText = 'Extracting transcript...';

  try {
    const transcriptData = await runOnActiveTab(scrapeYouTubeTranscriptJSON);

    if (!transcriptData || transcriptData.length === 0) {
      statusEl.innerText = 'Transcript not found. Make sure the "Show transcript" panel is open.';
      return;
    }

    await navigator.clipboard.writeText(JSON.stringify(transcriptData, null, 2));
    statusEl.innerText = `Copied ${transcriptData.length} lines to JSON!`;
  } catch (err) {
    statusEl.innerText = err.message || 'Error extracting transcript.';
  }
});

// ==========================================
// INJECTED FUNCTIONS (Runs in YouTube's DOM)
// ==========================================

/**
 * Scrapes chapters and deduplicates against carousel / hidden instances.
 */
function scrapeYouTubeChapters() {
  const allContainers = Array.from(document.querySelectorAll('ytd-macro-markers-list-renderer'));
  let targetContainer = document;
  if (allContainers.length > 0) {
    targetContainer = allContainers.reduce((prev, curr) => {
      const prevCount = prev.querySelectorAll('ytd-macro-markers-list-item-renderer').length;
      const currCount = curr.querySelectorAll('ytd-macro-markers-list-item-renderer').length;
      return currCount > prevCount ? curr : prev;
    });
  }

  const items = targetContainer.querySelectorAll('ytd-macro-markers-list-item-renderer');
  const chapterList = [];
  const seenTimestamps = new Set();

  items.forEach((item) => {
    const titleEl = item.querySelector('h3.macro-markers:not([hidden])') || item.querySelector('h3.macro-markers');
    const timeEl = item.querySelector('#time');

    if (titleEl && timeEl) {
      const title = (titleEl.getAttribute('title') || titleEl.textContent || '').trim();
      const timestamp = timeEl.textContent.trim();

      if (title && timestamp && !seenTimestamps.has(timestamp)) {
        seenTimestamps.add(timestamp);
        chapterList.push({ timestamp, title });
      }
    }
  });

  return chapterList;
}

/**
 * Scrapes transcript segments as a JSON array of objects:
 * [
 *   {
 *     "timestamp": "34:14",
 *     "text": "प्रवीण कुमार शर्मा जी...",
 *     "chapter": "Chapter 14: एक मन भजन करना चाहता है..." (if applicable)
 *   },
 *   ...
 * ]
 */
function scrapeYouTubeTranscriptJSON() {
  const segments = document.querySelectorAll('transcript-segment-view-model, ytd-transcript-segment-renderer');
  
  if (!segments || segments.length === 0) {
    return null;
  }

  const transcriptList = [];

  segments.forEach((seg) => {
    // Timestamp
    const timeEl =
      seg.querySelector('.ytwTranscriptSegmentViewModelTimestamp') ||
      seg.querySelector('.segment-timestamp');

    // Text snippet
    const textEl =
      seg.querySelector('.ytAttributedStringHost') ||
      seg.querySelector('span[role="text"]') ||
      seg.querySelector('.segment-text');

    // Optional: Detect parent chapter title if grouped by yt-item-section-renderer
    const sectionRenderer = seg.closest('yt-item-section-renderer');
    const chapterEl = sectionRenderer ? sectionRenderer.querySelector('.ytwTimelineChapterViewModelTitle') : null;
    const chapter = chapterEl ? chapterEl.textContent.trim() : null;

    if (textEl) {
      const timestamp = timeEl ? timeEl.textContent.trim() : '';
      const text = textEl.textContent.trim();

      if (text) {
        const item = { timestamp, text };
        if (chapter) {
          item.chapter = chapter;
        }
        transcriptList.push(item);
      }
    }
  });

  return transcriptList;
}