/**
 * 301 judeforall.com → judecoffee.com when this Pages project
 * receives traffic for the old host (after DNS is pointed here).
 *
 * Client decks expire after ~7 days — update DECKS when shipping a new one.
 */
const DECKS = {
  "/lrh-deck": { expires: "2026-12-07T23:59:59-05:00" },
  "/lrh-deck.html": { expires: "2026-12-07T23:59:59-05:00" },
};

function expiredDeckResponse() {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Link expired — Jude Coffee</title>
  <style>
    html,body{height:100%;margin:0;background:#000;color:#f5f5f0;font-family:Inter,Helvetica,Arial,sans-serif}
    main{min-height:100%;display:grid;place-items:center;padding:2rem;text-align:center}
    h1{margin:0 0 .75rem;font-size:clamp(1.5rem,4vw,2.25rem);font-weight:600;letter-spacing:-.02em}
    p{margin:0;color:rgba(245,245,240,.6);font-size:.95rem}
    a{color:#69966b;text-decoration:none}
    a:hover{text-decoration:underline}
  </style>
</head>
<body>
  <main>
    <div>
      <h1>This link has expired</h1>
      <p>Reach out at <a href="mailto:info@judecoffee.com">info@judecoffee.com</a></p>
    </div>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 410,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();
  const path = url.pathname.replace(/\/$/, "") || "/";

  if (host === "judeforall.com" || host === "www.judeforall.com") {
    url.protocol = "https:";
    url.hostname = "judecoffee.com";
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }

  const deck = DECKS[path];
  if (deck) {
    const expiresAt = Date.parse(deck.expires);
    if (!Number.isNaN(expiresAt) && Date.now() > expiresAt) {
      return expiredDeckResponse();
    }
  }

  return context.next();
}
