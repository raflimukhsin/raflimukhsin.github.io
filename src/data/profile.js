/*
  All portfolio copy lives in this file.
  Values still wrapped in [square brackets] are treated as placeholders and shown as-is.
  Empty links ('') are not rendered at all.

  Copy rule: describe the work in plain words for people who do not write code. Tool names
  belong only in the skill list, the project stack tags and `mainTools`.
*/

const OLD_SITE = 'https://2500016056-web.github.io/pertemuan-6-tailwind-tekweb'

export const profile = {
  name: 'M. Rafli Mukhsin',
  role: 'Fullstack Developer',
  status: 'Information Systems Student',
  // Shown as a badge in the hero when filled, e.g. 'Available for internships'.
  availability: '',
  location: 'Yogyakarta, Indonesia',
  city: 'Yogyakarta',
  education: 'Information Systems, Universitas Ahmad Dahlan',
  educationShort: 'Information Systems, UAD',
  workArea: 'Websites & web apps',
  mainTools: 'Laravel · React',
  // Hero: background removed and graded to black and cream (see the redesign spec).
  portrait: '/profile/rafli-hero.webp',
  portraitSmall: '/profile/rafli-hero-600.webp',
  // Back of the About card: the original colour photo.
  photo: '/profile/rafli.webp',
  photoSmall: '/profile/rafli-600.webp',
  // Front of the About card: a black-on-white line drawing, rendered as gold lines on the
  // dark card. If the file is missing, the card shows the initials instead.
  cover: {
    image: '/profile/gg.jpg',
    alt: 'Line drawing of a figure in sunglasses, a collared shirt and a tie',
  },
  heroLine: 'Fullstack developer building websites and web applications.',
  intro: 'From the screens people use to the system that runs behind them.',
  about:
    'I am a third-semester Information Systems student at Universitas Ahmad Dahlan in Yogyakarta. I build websites and web applications, both the part people see and the system that runs behind it. In 2026 I led the team that built BoundTech HRIS, a hiring system that keeps registrations accurate even when many people sign up at the same moment. Outside class, I served on the core committee of CREATE-IN 6.0, the competition held by the Information Systems student association at UAD.',
  // Underlined with a gold scribble inside the About text.
  aboutHighlight: 'Universitas Ahmad Dahlan',
  cta: {
    heading: 'Have a project in mind?',
    // Set in the gold italic serif inside the heading.
    accent: 'project',
    body: 'I build websites and web applications, from the first screen to a working product.',
    button: 'Start a conversation',
  },
  email: '2500016056@webmail.uad.ac.id',
  phone: '+62 823-9843-0643',
  skills: [
    'React',
    'Laravel',
    'Tailwind CSS',
    'Inertia.js',
    'MySQL',
    'JavaScript',
    'HTML5',
    'CSS3',
    'Python',
    'Git & GitHub',
  ],
  // `handle` is what the contact list shows next to the label.
  socials: [
    { label: 'WhatsApp', handle: '+62 823-9843-0643', url: 'https://wa.me/6282398430643' },
    { label: 'GitHub', handle: '2500016056-web', url: 'https://github.com/2500016056-web' },
    { label: 'Instagram', handle: '@raflimukhsinn', url: 'https://instagram.com/raflimukhsinn' },
    // Add your LinkedIn profile URL, e.g. 'https://linkedin.com/in/your-name'
    { label: 'LinkedIn', handle: '', url: '' },
  ],
}

/*
  image: path or URL of the project screenshot. Leave '' to use the built-in light cover.
  shortTitle: optional, shown on the deck card when `title` is too long to fit; the dialog
  always shows the full `title`.
  imagePosition: optional CSS object-position for the screenshot, e.g. 'left top' for a wide
  screenshot whose title sits at the left.
  fallbackImage: optional, shown if `image` fails to load.
  year / role: optional, leave '' to hide.
  url: live demo or repository link. Leave '' if there is none yet.
  icon: card icon, one of 'people', 'checklist', 'palette'.
*/
export const projects = [
  {
    id: 'hris-recruitment',
    icon: 'people',
    title: 'BoundTech HRIS: Recruitment & Concurrency Control',
    shortTitle: 'BoundTech HRIS',
    year: '2026',
    role: 'Team lead · Fullstack',
    summary:
      'A hiring system that keeps sign-ups accurate when many people register for the same 20 seats at once.',
    stack: ['Laravel', 'Inertia.js', 'React', 'MySQL'],
    image: '/projects/rekrutmen.png',
    fallbackImage: `${OLD_SITE}/hris.png`,
    url: 'https://github.com/2500016056-web/SBD_A_BoundTech_HRIS',
  },
  {
    id: 'task-tracker',
    icon: 'checklist',
    title: 'Task Tracker Laravel',
    year: '',
    role: '',
    summary:
      'A simple app for keeping track of tasks: add them, change them, and tick them off when they are done.',
    stack: ['Laravel', 'Blade'],
    image: '/projects/task.png',
    imagePosition: 'left top',
    url: 'https://github.com/2500016056-web/first-project',
  },
  {
    id: 'tailwind-showcase',
    icon: 'palette',
    title: 'Tailwind Utility Showcase',
    year: '',
    role: '',
    summary:
      'One page that lays out the building blocks of a website’s look, from layout and text to colour and effects, side by side.',
    stack: ['Tailwind CSS', 'HTML'],
    image: '/projects/tailwind.png',
    url: 'https://github.com/2500016056-web/tailwind-utility-class-vanillla',
  },
]
