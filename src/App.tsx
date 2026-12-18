import { About } from './components/About'
import { ComponentExplorer } from './components/ComponentExplorer'
import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { site } from './data/site'

const navItems = [
  { href: '#explorer', label: 'Explorer' },
  { href: '#projects', label: 'Projects' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a className="brand" href="#hero">
          {site.name}
        </a>
        <nav aria-label="Main">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main">
        <Hero />
        <ComponentExplorer />
        <Projects />
        <About />
        <Contact />
      </main>
      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
      </footer>
    </>
  )
}
