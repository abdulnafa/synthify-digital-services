import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Mail, MapPin, Menu, Minus, Phone, Plus, X } from 'lucide-react'
import { profile, projects, services } from './content'
import './style.css'

const media = (name) => import.meta.env.BASE_URL + 'media/' + name
const inquiry = 'Start a project'
const external = { target: '_blank', rel: 'noopener noreferrer' }

function Brand() {
  return <a className="brand" href="#top" aria-label="Synthify Digital home">
    <img width="40" height="40" src={media('synthify-mark.png')} alt="" />
    <span>Synthify<span className="brand-light"> Digital</span></span>
  </a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const header = useRef(null)

  useEffect(() => {
    if (!open) return
    const escape = (event) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    const outside = (event) => { if (!header.current?.contains(event.target)) setOpen(false) }
    const desktop = window.matchMedia('(min-width: 761px)')
    const resize = () => { if (desktop.matches) setOpen(false) }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    desktop.addEventListener('change', resize)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
      desktop.removeEventListener('change', resize)
    }
  }, [open])

  return <header ref={header} className="site-header"><div className="wrap masthead">
    <Brand />
    <button className="menu-toggle" type="button" ref={trigger} aria-controls="main-nav" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-nav" aria-label="Primary" className={open ? 'nav is-open' : 'nav'}>
      <a href="#services" onClick={() => setOpen(false)}>Services</a>
      <a href="#work" onClick={() => setOpen(false)}>Selected work</a>
      <a className="contact-nav" href="#contact" onClick={() => setOpen(false)}>Contact <ArrowUpRight size={16} /></a>
    </nav>
  </div></header>
}

const easing = [0.22, 1, 0.36, 1]
function Hero() {
  const reduced = useReducedMotion()
  return <section className="hero" aria-labelledby="hero-title"><div className="wrap hero-layout">
    <div className="hero-copy">
      <p className="role"><span aria-hidden="true" />Web development by Abdul Nafa</p>
      <h1 id="hero-title">{['Websites, stores', '& web apps.'].map((line, i) =>
        <span className="line-mask" key={line}><motion.span initial={reduced ? false : { y: '65%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .72, delay: i * .09, ease: easing }}>{line}</motion.span></span>
      )}</h1>
      <p className="hero-intro">I build WordPress websites, online stores and custom applications for businesses that need more from the web.</p>
      <div className="hero-actions">
        <a className="button primary" href="#services">Explore services <ArrowDown size={17} /></a>
        <a className="text-action" href="#work">View work <ArrowRight size={17} /></a>
      </div>
    </div>
    <motion.div className="hero-visual" aria-hidden="true" initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .95, ease: easing }}>
      <img src={media('studio-form.webp')} fetchPriority="high" alt="" width="1374" height="1145" />
    </motion.div>
  </div></section>
}

function Services() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  return <section className="section services" id="services" aria-labelledby="services-title"><div className="wrap service-layout">
    <div className="service-intro">
      <p className="section-label">Services</p>
      <h2 id="services-title">What I build.</h2>
      <p>From a first website to a custom platform, find the right approach for your project.</p>
      <a className="inline-link" href="#contact">Discuss your project <ArrowUpRight size={17} /></a>
    </div>
    <div className="service-list">{services.map(({ name, icon: Icon, detail, tags }, i) => {
      const selected = i === active
      return <div key={name} className={'service-row' + (selected ? ' active' : '')}>
        <h3><button id={'service-trigger-' + i} type="button" aria-expanded={selected} aria-controls={'service-panel-' + i} onClick={() => setActive(selected ? -1 : i)}>
          <Icon className="service-icon" size={23} strokeWidth={1.6} /><span>{name}</span>{selected ? <Minus className="toggle-icon" size={20} /> : <Plus className="toggle-icon" size={20} />}
        </button></h3>
        <div id={'service-panel-' + i} role="region" aria-labelledby={'service-trigger-' + i} aria-hidden={!selected}>
          <AnimatePresence initial={false}>{selected && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .26, ease: easing }} className="panel-clip">
            <div className="service-detail"><p>{detail}</p><ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>
          </motion.div>}</AnimatePresence>
        </div>
      </div>
    })}</div>
  </div></section>
}

function Work() {
  return <section id="work" className="section work" aria-labelledby="work-title"><div className="wrap">
    <div className="work-heading"><div><p className="section-label">Portfolio</p><h2 id="work-title">Selected work.</h2></div>
      <a className="inline-link" {...external} href={profile.portfolio}>View full portfolio <ArrowUpRight size={17} /></a>
    </div>
    <div className="projects">{projects.map(project => <article className="project" key={project.name}>
      <a className="project-link" {...external} href={project.url} aria-label={'Visit ' + project.name + ' website'}>
        <div className={'project-preview ' + project.palette}>
          <div className="browser-frame"><div className="browser-bar" aria-hidden="true"><i/><i/><i/></div><img width="640" height="360" loading="lazy" src={media(project.image)} alt={project.name + ' homepage preview'} /></div>
        </div>
        <div className="project-caption"><p>{project.field}</p><h3>{project.name}</h3><ArrowUpRight className="project-arrow" size={21} /></div>
      </a><p className="project-description">{project.description}</p>
    </article>)}</div>
  </div></section>
}

function Contact() {
  return <section className="contact" id="contact" aria-labelledby="contact-title"><div className="wrap contact-layout">
    <div><p className="section-label">Get in touch</p><h2 id="contact-title">Have a project<br />in mind?</h2></div>
    <div className="contact-action"><p>Tell our UAE team what you’re building and when you’d like to launch.</p>
      <a className="button light" {...external} href={profile.contact}>{inquiry} <ArrowUpRight size={18} /></a>
      <address className="contact-details">
        <a href={'mailto:' + profile.email}><Mail size={17} aria-hidden="true" />{profile.email}</a>
        <a href={'tel:' + profile.phone.replaceAll(' ', '')}><Phone size={17} aria-hidden="true" />{profile.phone}</a>
        <span><MapPin size={17} aria-hidden="true" />{profile.location}</span>
      </address>
    </div>
  </div></section>
}

function App() {
  return <MotionConfig reducedMotion="user"><a className="skip" href="#main">Skip to content</a><div id="top"><Header /></div>
    <main id="main"><Hero /><Services /><Work /><Contact /></main>
    <footer><div className="wrap foot"><Brand /><span>Web development by Abdul Nafa</span><a href="#top" className="back">Back to top <ArrowUp size={15}/></a></div></footer>
  </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App />)
