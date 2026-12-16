import { Braces, Gauge, Layers3, PanelsTopLeft, ShoppingBag, WandSparkles } from 'lucide-react'

export const profile = {
  portfolio: 'https://abdulnafaportfolio.online/portfolio',
  contact: 'https://synthify.ae/contact-us/',
  email: 'info@synthify.ae',
  phone: '+971 56 196 2029',
  location: 'Dubai, UAE',
}

export const services = [
  { name: 'WordPress & Elementor', icon: PanelsTopLeft, detail: 'A company website or landing page with reusable layouts your team can edit in WordPress.', tags: ['Business websites', 'Landing pages', 'Elementor'] },
  { name: 'WooCommerce & Shopify', icon: ShoppingBag, detail: 'An online store with product pages, organized collections and a clear path from browsing to checkout.', tags: ['Storefronts', 'Product catalogs', 'Checkout'] },
  { name: 'Laravel & PHP', icon: Braces, detail: 'A custom web application for the work a standard website can’t handle, from a client portal to an internal dashboard.', tags: ['Web applications', 'Dashboards', 'Backend development'] },
  { name: 'Responsive frontend', icon: Layers3, detail: 'We build interactive websites and dashboards that adapt to phones, tablets and wide desktop screens.', tags: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Next.js'] },
  { name: 'SEO & performance', icon: Gauge, detail: 'A technical review of page speed, site structure and search visibility, with fixes that help people find and use your site.', tags: ['Technical SEO', 'Page speed', 'Site structure'] },
  { name: 'AI-assisted workflows', icon: WandSparkles, detail: 'We automate handoffs between apps, such as sending a form inquiry to your CRM. Claude and Codex support planning, development and testing, with developer review at each stage.', tags: ['Planning', 'Development', 'Testing', 'n8n'] },
]

export const projects = [
  { name: 'InsureHire GCC', field: 'Recruitment', description: 'A Next.js recruitment website for insurance careers and executive search across the Gulf.', image: 'insurehire.webp', url: 'https://insurehire.ae/', palette: 'glacier' },
  { name: 'Amari Boutique Hotel', field: 'Hospitality', description: 'A hospitality website for a boutique hotel in Sayulita, Mexico.', image: 'amarisayulita.webp', url: 'https://amarisayulita.com/', palette: 'sand' },
  { name: 'Caledonia Solar', field: 'Renewable energy', description: 'A solar energy website that introduces customers to installation services in Scotland.', image: 'caledoniasolar.webp', url: 'https://caledoniasolar.co.uk/', palette: 'sage' },
]
