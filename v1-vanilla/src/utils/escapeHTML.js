// makes text safe to put inside HTML (innerHTML or a template string)
// the browser shows these codes as the normal letter, but doesn't treat them as HTML:
//   & → &amp;   < → &lt;   > → &gt;   " → &quot;   ' → &#39;
// ex: Pen "Gel" <Blue> → Pen &quot;Gel&quot; &lt;Blue&gt;
// use it on text people type or import (name, sku, category), not on HTML you wrote yourself
export function escapeHTML(text) {
  // String() = numbers work too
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
