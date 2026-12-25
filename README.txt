KANISHKAR   /   PERSONAL PORTFOLIO

OPEN THE WEBSITE

Extract the entire ZIP, then double-click index.html in the top folder.
Keep style.css, script.js, fonts, images, viewer and the résumé together.
You can open the site without installing packages or starting a server.
External links require an internet connection.

TRY THE CHARACTER

Move your pointer or tap around the face. Choose Portrait view for the
closer likeness, or Avatar view for the more stylized version. Pause motion
holds the head still. The site respects reduced-motion preferences.

The two illustrations were made from Kanishkar’s supplied photograph.
Each uses a front-facing depth mesh, with separate landmarks for the eyes,
brow, nose, jaw, neck and hair. The head turns within a limited range.
The rendering code uses WebGL 2 when available and includes a software
renderer. There is no camera access and no live face tracking.

EXPLORE THE PAGE

• Work opens interactive case studies for NexusERP, Sony, iPhone and Titan.
  Each project includes an interactive study and an external live-app link.
• Drag the Sony model or use the arrow keys. Try Spin, Explode, zoom and
  different finishes. AR is available only in compatible mobile browsers
  and can require HTTPS and device permissions.
• Drag the globe and the nearest-neighbors ring, or use the arrow keys.
• Open Journey for education, internships and certifications.
• The résumé opens from the header. Contact includes email and social links.

EDIT THE SOURCE

Open the source folder in VS Code. Use Node.js 22.12+ and npm.
Run the following commands from that folder.

  npm ci
  npm run dev

To verify and rebuild, run

  node scripts/test-avatar.mjs
  npm run build

The build writes the updated website to source/dist. Use the entire
contents of that directory for static hosting, or copy its contents back
into the top folder to refresh the double-click version. The original
source remains in source. Do not publish source or node_modules.

Where to edit, relative to source

  src/data/profile.ts           Profile, links, education and skills
  src/data/projects.ts          Project content
  src/avatar/                   Both portrait images and their motion
  src/components/Hero.tsx       Navigation and introduction
  src/components/Work.tsx       Project cards and detail views
  src/components/Background.tsx Skills, journey and contact
  src/components/widgets.js     Globe and classification demo
  src/HeadphoneModel.js         Three.js product model
  src/styles/                   Page, hero, viewer and section CSS
  public/Kanishkar-Resume.pdf   Résumé download
  public/images/                Project visuals and logo

The production JavaScript contains both portrait textures, allowing the
offline version to draw them without cross-origin file restrictions.
Rebuild after editing the source artwork or code.

CREDITS

Design reference — Moncy Yohannan, https://www.moncy.dev
This is an independent implementation with new portrait artwork and
animation code. No model, assets or source from that portfolio are included.
Product names identify personal project studies. They do not indicate
employment or brand partnerships. See licenses.txt for other credits.
