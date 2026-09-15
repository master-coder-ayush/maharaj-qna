document.getElementById('extract-btn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.innerText = 'Extracting...';

  // 1. Get the current active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url || !tab.url.includes('youtube.com/watch')) {
    status.innerText = 'Not on a YouTube video!';
    return;
  }

  // 2. Execute scraping script in the context of the YouTube page
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scrapeYouTubeChapters
    });

    const chapters = results[0]?.result;

    if (!chapters || chapters.length === 0) {
      status.innerText = 'No chapters found. Make sure the chapter panel or description is open.';
      return;
    }

    // 3. Format as formatted JSON & copy to clipboard
    const jsonOutput = JSON.stringify(chapters, null, 2);
    await navigator.clipboard.writeText(jsonOutput);

    status.innerText = `Copied ${chapters.length} chapters!`;
  } catch (err) {
    console.error(err);
    status.innerText = 'Error copying chapters.';
  }
});

/**
 * Function injected and run directly on YouTube's DOM
 */
function scrapeYouTubeChapters() {
  // 1. Prefer the full engagement panel list; fall back to the largest rendered list
  const allContainers = Array.from(document.querySelectorAll('ytd-macro-markers-list-renderer'));
  
  // Pick the container that holds the most items (the complete list)
  // Youtube has 2 containers with 2 different lists sizes, so we want the one with the most items (actual list of chapters)  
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
    const question = item.querySelector('h3.macro-markers:not([hidden])') || item.querySelector('h3.macro-markers');
    const start_time = item.querySelector('#time');

    if (question && start_time) {
      const title = (question.getAttribute('title') || question.textContent || '').trim();
      const timestamp = start_time.textContent.trim();

      // 2. Prevent duplicates if both lists are somehow captured
      if (title && timestamp && !seenTimestamps.has(timestamp)) {
        seenTimestamps.add(timestamp);
        chapterList.push({
          start_time: timestamp,
          title: title
        });
      }
    }
  });

  return chapterList;
}