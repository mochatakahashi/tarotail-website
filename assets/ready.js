// Pictures stay where they are: nobody can drag them off the page, or drag a link by the picture in it.
// (Files can still be picked for the bug report, and words can still be selected and copied.)
addEventListener('dragstart', (event) => {
  const from = event.target;
  if (from.closest?.('img, svg, canvas') || from.querySelector?.('img, svg, canvas')) event.preventDefault();
}, true);

// Keep this file as a plain script in the <head>: it makes the browser wait for site.css before it draws the next page.
// Without it, the fade between pages is often skipped.
