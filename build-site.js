// Transforms the Claude design-clay (.dc.html) source into clean, standalone
// static HTML. Run: node build-site.js
// Keeps the design markup verbatim; only rewrites the design-clay bindings
// (ref/onClick/sc-if/{{ }}/x-import) into plain DOM hooks that app.js drives.
const fs = require('fs');
const path = require('path');

const DESIGN = path.join(__dirname, 'design');
const OUT = __dirname;

function sliceBody(src) {
  const open = /<x-dc(?:\s[^>]*)?>/.exec(src);
  const close = src.lastIndexOf('</x-dc>');
  let inner = src.slice(open.index + open[0].length, close);
  // The <helmet> block lives inside <x-dc>; we rebuild <head> ourselves.
  inner = inner.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
  return inner.trim();
}

function transform(inner) {
  return inner
    // refs -> stable hooks
    .replace(/\sref="\{\{ progressRef \}\}"/g, ' id="scroll-progress"')
    .replace(/\sref="\{\{ heroRef \}\}"/g, ' data-hero')
    .replace(/\sref="\{\{ paintCanvasRef \}\}"/g, ' id="paint-canvas"')
    .replace(/\sref="\{\{ nameRef \}\}"/g, ' id="f-name" name="name"')
    .replace(/\sref="\{\{ emailRef \}\}"/g, ' id="f-email" name="email"')
    .replace(/\sref="\{\{ phoneRef \}\}"/g, ' id="f-phone" name="phone"')
    .replace(/\sref="\{\{ ageRef \}\}"/g, ' id="f-age" name="age"')
    .replace(/\sref="\{\{ interestRef \}\}"/g, ' id="f-interest" name="interest"')
    .replace(/\sref="\{\{ msgRef \}\}"/g, ' id="f-msg" name="message"')
    // handlers -> data-action hooks
    .replace(/onClick="\{\{ pickSummer \}\}"/g, 'data-action="pick-summer"')
    .replace(/onClick="\{\{ pickAfterSchool \}\}"/g, 'data-action="pick-after-school"')
    .replace(/onClick="\{\{ resetForm \}\}"/g, 'data-action="reset-form"')
    .replace(/onSubmit="\{\{ submitForm \}\}"/g, 'id="enquiry-form"')
    // React-ism on the select; first option is already the intended default
    .replace(/\sdefaultValue="Summer Art Camp"/g, '')
    // conditional panels -> toggled divs
    .replace(/<sc-if value="\{\{ sent \}\}"[^>]*>/g, '<div data-panel="sent" style="display: none;">')
    .replace(/<sc-if value="\{\{ notSent \}\}"[^>]*>/g, '<div data-panel="form">')
    .replace(/<\/sc-if>/g, '</div>')
    // interpolations inside the contact area
    .replace(/\{\{ sentName \}\}/g, '<span data-sent-name>friend</span>')
    .replace(/href="\{\{ mailtoHref \}\}"/g, 'href="#" data-mailto-link')
    .replace(/href="\{\{ emailHref \}\}"/g, 'href="#" data-email-link')
    .replace(/\{\{ emailText \}\}/g, '<span data-email-text>email us</span>')
    // photo drop-slots -> on-brand placeholders (swap for real photos later)
    .replace(
      /<x-import\b[^>]*?\bid="(moment-\d)"[^>]*?\bplaceholder="([^"]*)"[^>]*?><\/x-import>/g,
      (m, id, ph) =>
        `<div class="photo-slot" data-slot="${id}" style="width: 100%; height: 280px; border-radius: 8px;">` +
        `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>` +
        `<span>${ph}</span></div>`
    )
    // cross-page links
    .replace(/Heart%20behind%20the%20Art\.dc\.html/g, 'heart.html')
    .replace(/Playdate%20Home\.dc\.html/g, 'index.html')
    // logo: full lockup in the hero (the big 400px one), house-only mark elsewhere
    .replace(/assets\/logo\.png(" alt="[^"]*" style="width: 400px)/g, 'assets/logo-hero.webp$1')
    .replace(/assets\/logo\.png/g, 'assets/logo-mark.png')
    // founder photo still a placeholder until the real photo is supplied
    .replace(/assets\/priyanka\.png/g, 'assets/founder.svg')
    // house style: no em dashes in prose (en dashes in date/time ranges stay)
    .replace(/ — /g, ', ');
}

function head(title, description) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#FAF1E6">
<link rel="icon" type="image/png" href="assets/favicon.png">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://playdate-burlington.vercel.app/assets/logo.png">
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&family=Caveat:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
</head>
<body>`;
}

function build(srcName, outName, title, description) {
  const src = fs.readFileSync(path.join(DESIGN, srcName), 'utf8');
  const body = transform(sliceBody(src));
  const html = `${head(title, description)}\n${body}\n<script src="app.js" defer></script>\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(OUT, outName), html);
  console.log('wrote', outName, '(' + html.length + ' chars)');
}

build(
  'Playdate Home.dc.html',
  'index.html',
  'Play Date · Children’s Art Studio & Camps in Burlington, ON',
  'A warm, welcoming art studio in Burlington where kids explore creativity through art, craft and play. Summer camps, monthly art camps and after-school care.'
);
// heart.html is hand-authored (the source came back inline, not as a file).
