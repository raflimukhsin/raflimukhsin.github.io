/*
  All portfolio copy lives in this file.
  Values still wrapped in [square brackets] are treated as placeholders and shown as-is.
  Empty links ('') are not rendered at all.

  Images are currently loaded from the old GitHub Pages site:
  https://2500016056-web.github.io/pertemuan-6-tailwind-tekweb/
  To make the site self-contained, copy them into /public and change the paths, e.g. '/rafli.jpeg'.
*/

const OLD_SITE = 'https://2500016056-web.github.io/pertemuan-6-tailwind-tekweb'

export const profile = {
  name: 'M. Rafli Mukhsin',
  role: 'Fullstack Developer',
  status: 'Information Systems Student',
  // Shown as a badge in the hero when filled, e.g. 'Available for internships'.
  availability: '',
  location: 'Yogyakarta, Indonesia',
  photo: `${OLD_SITE}/rafliii.jpeg`,
  // Front of the About card: a black-on-white line drawing, rendered as gold lines on the
  // dark card. If the file is missing, the card shows the initials instead.
  // Flipping the card reveals the photo and skills.
  cover: {
    image: '/profile/gg.jpg',
    alt: 'Line drawing of a figure in sunglasses, a collared shirt and a tie',
  },
  intro:
    'Crafting clean, responsive, and user-centric web interfaces, then wiring them to a back end that holds up.',
  about:
    'I am an Information Systems undergraduate with a strong focus on front-end development and user interface design. I enjoy bridging the gap between clean visual aesthetics and structured, maintainable code. My workflow revolves around semantic HTML, Tailwind CSS, and JavaScript, paired with Laravel on the back end to deliver complete, end-to-end web solutions. Driven by curiosity and attention to detail, I keep refining my craft to build fast, accessible, and intuitive digital experiences.',
  email: '2500016056@webmail.uad.ac.id',
  phone: '+62 823-9843-0643',
  skills: [
    'HTML5',
    'CSS3',
    'JavaScript',
    'React',
    'Tailwind CSS',
    'Python',
    'Laravel',
    'Inertia.js',
    'Git & GitHub',
    'MySQL',
  ],
  socials: [
    { label: 'GitHub', url: 'https://github.com/2500016056-web' },
    { label: 'Instagram', url: 'https://instagram.com/raflimukhsinn' },
    { label: 'WhatsApp', url: 'https://wa.me/6282398430643' },
    // Add your LinkedIn profile URL, e.g. 'https://linkedin.com/in/your-name'
    { label: 'LinkedIn', url: '' },
  ],
}

/*
  image: path or URL of the project screenshot. Leave '' to use the built-in light cover.
  shortTitle: optional, shown on the deck card when `title` is too long to fit; the dialog
  always shows the full `title`.
  fallbackImage: optional, shown if `image` fails to load.
  year / role: optional, leave '' to hide.
  url: live demo or repository link. Leave '' if there is none yet.
*/
export const projects = [
  {
    id: 'task-tracker',
    title: 'Task Tracker Laravel',
    year: '',
    role: '',
    summary:
      'A task tracking app with full CRUD: create, edit, delete, and mark tasks as done. Built with Laravel and Blade.',
    stack: ['Laravel', 'Blade'],
    image: `${OLD_SITE}/task.png`,
    url: 'https://github.com/2500016056-web/first-project',
  },
  {
    id: 'tailwind-showcase',
    title: 'Tailwind Utility Showcase',
    year: '',
    role: '',
    summary:
      'A gallery page of Tailwind CSS utility classes: layout, typography, color, effects, and state variants in a single view.',
    stack: ['Tailwind CSS', 'HTML'],
    image: `${OLD_SITE}/tailwind.png`,
    url: 'https://github.com/2500016056-web/tailwind-utility-class-vanillla',
  },
  {
    id: 'hris-recruitment',
    title: 'BoundTech HRIS: Recruitment & Concurrency Control',
    shortTitle: 'BoundTech HRIS',
    year: '2026',
    role: 'Team lead · Fullstack',
    summary:
      'A recruitment HRIS built with Laravel, Inertia.js, React, and MySQL, featuring a 20-seat registration flash sale that runs Two-Phase Locking and Optimistic Concurrency Control side by side. A live monitoring dashboard shows data-integrity checks, per-protocol metrics, and a transaction timeline.',
    stack: ['Laravel', 'Inertia.js', 'React', 'MySQL'],
    image: '/projects/rekrutmen.png',
    fallbackImage: `${OLD_SITE}/hris.png`,
    url: 'https://github.com/2500016056-web/SBD_A_BoundTech_HRIS',
  },
]
