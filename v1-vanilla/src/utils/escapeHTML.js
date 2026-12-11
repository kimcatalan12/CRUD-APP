// makes text safe to put inside HTML (use on text people type or import)
export function escapeHTML(text) {
  return (
    String(text)
      // & first, or the & inside &lt; etc. would be changed again
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;")
  );
}
