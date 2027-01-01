import {
  LayoutDashboard, Video, CreditCard, ClipboardList, Files, ChartNoAxesColumn, Bot,
  Settings, QrCode, Users, UserPlus, BookOpenCheck, FilePlus2, FilePenLine, Receipt, ScanLine
} from 'lucide-react'

// The same destinations drive the sidebar and dashboard shortcuts.
const learning = {
  'Primary learning': [
    ['Live classes', 'live-classes', Video, 'Join live lessons and revisit recordings.'],
    ['Daily worksheets', 'daily-worksheet', Files, 'Open practice sheets and submit your work.'],
    ['Spot tests', 'spot-test', ClipboardList, 'Find assigned tests and timed assessments.'],
    ['Physical results', 'results', ChartNoAxesColumn, 'Review exam scores and leaderboards.'],
  ],
  'Additional tools': [
    ['AI tutor', 'ai-chatbot', Bot, 'Ask questions about chemistry.'],
    ['Online payments', 'online-payments', CreditCard, 'Manage class fees and payment slips.'],
    ['My QR code', 'qr', QrCode, 'Generate your student code.'],
  ],
}
const guestAccess = {
  'Guest access': [
    ['QR scanner', 'qr-scanner', ScanLine, 'Scan QR codes with your camera or upload an image.'],
  ],
}
const teaching = {
  'Academic management': [
    ['Live classes', 'live-classes', Video, 'Manage sessions, recordings and access.'],
    ['Worksheets', 'manage-daily-worksheet', Files, 'Review submissions and upload answers.'],
    ['Spot tests', 'manage-spot-test', ClipboardList, 'Publish tests and review submissions.'],
    ['Exam results', 'manage-results', ChartNoAxesColumn, 'Enter marks and manage results.'],
  ],
  'Student management': [
    ['Students', 'students', Users, 'Find students and review their progress.'],
    ['QR scanner', 'qr-scanner', ScanLine, 'Scan or enter a student index number.'],
  ],
  'Financial management': [
    ['Payment slips', 'payment-slips', Receipt, 'Review bank transfer receipts.'],
    ['Payment settings', 'payment-settings', CreditCard, 'Set fees and bank details.'],
  ],
  'Additional tools': [
    ['AI assistant', 'chat-with-ai', Bot, 'Ask a question or revisit a conversation.'],
    ['Knowledge base', 'manage-knowledge', BookOpenCheck, 'Manage reference documents for the assistant.'],
  ],
}
const shortcuts = [
  ['Upload worksheet', 'daily-worksheet', FilePlus2],
  ['Create spot test', 'spot-test/create', FilePenLine],
  ['Create account', 'signup', UserPlus],
]

export function currentUser() {
  try { return JSON.parse(sessionStorage.getItem('user')) || {} }
  catch { return {} }
}

export function navigation(admin, guest) {
  const home = admin ? '/admin' : '/student'
  const link = ([title, slug, icon, description]) => ({ title, to: home + '/' + slug, icon, description })
  const source = admin ? teaching : guest ? guestAccess : learning
  const groups = Object.entries(source).map(([title, items]) => ({
    title,
    links: items.map(link),
  }))
  const settings = guest ? null : {title:'Account settings', to:'/settings', icon:Settings, description:'Manage your profile.'}
  if (admin && settings) groups.at(-1).links.push(settings)
  return {
    home,
    overview: { title:'Dashboard', to:home, icon:LayoutDashboard },
    groups,
    modules: groups.flatMap(group => group.links),
    shortcuts: admin ? shortcuts.map(link) : [],
    settings,
  }
}
