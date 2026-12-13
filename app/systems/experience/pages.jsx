import Link from "next/link";
import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Check, Search, RotateCcw, Play, Pause, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Testimonials, LogoMarquees, TechnologyTools, TeamFeature } from './motion.jsx';
import { asset, groups, services, industries, projects, articles, SHOW_PUBLIC_TEAM } from './data.js';
import { link, Button, PageHero, ServiceCard, ServiceTabs, Presence, ProjectStories, ConsultationBanner, ArticleCard, ProjectCard, Process, FAQ, FinalCTA, NotFound } from './ui.jsx';
export function Home({onFilm,reviews=[]}) {
  return <><section className="editorial-home"><div className="wrap editorial-home-copy"><p className="eyebrow">Systems & technology · Kigali, Rwanda</p><h1>We engineer<br/>what comes next.</h1><p>We design, build and operate digital products, intelligent platforms and connected business systems.</p><div className="editorial-actions"><Button to="services">Explore our services</Button><button className="button outline" onClick={onFilm}><Play size={16}/> Watch our overview</button></div></div></section>
  <section className="wrap editorial-section"><div className="editorial-heading"><div><p className="eyebrow">What we do</p><h2>Technology for<br/>real business needs.</h2></div><p>From product design and software engineering to integrations, cloud infrastructure and practical automation.</p></div><div className="editorial-capabilities">{groups.slice(0,6).map(g=><Link key={g.id} href={link('services?group='+g.id)}><img src={asset(g.image)} alt="" loading="lazy"/><div><h3>{g.name}</h3><p>{g.intro}</p><ArrowUpRight size={20}/></div></Link>)}</div><div className="center"><Button to="services" outline>All services</Button></div></section>
  <section className="editorial-band"><div className="wrap editorial-section"><div className="editorial-heading"><div><p className="eyebrow">Selected work</p><h2>Systems in action.</h2></div><Button to="projects" outline>Explore projects</Button></div><div className="project-grid">{projects.slice(0,3).map(p=><ProjectCard key={p.id} project={p}/>)}</div><p className="quiet">Selected product directions and illustrative interface imagery.</p></div></section>
  <TechnologyTools/><LogoMarquees/><Testimonials reviews={reviews}/><section className="wrap editorial-section"><div className="editorial-heading"><div><p className="eyebrow">Thinking ahead</p><h2>Insights.</h2></div><Button to="insights" outline>All insights</Button></div><div className="insights-grid">{articles.slice(0,3).map(a=><ArticleCard key={a.id} article={a}/>)}</div></section><FinalCTA/></>;
}
export function ServicesPage() {
  return <><PageHero title={<>Our<br />Services</>} crumbs={[{
      name: 'Services'
    }]} description="Product strategy, digital design, software engineering, integrations, and support. A connected service offering from the first idea to the working system." /><div className="services-cover"><img src={asset('service-software.jpg')} alt="Software engineering and connected digital systems" /></div>{groups.map(g => <section className="service-overview-row section wrap" id={g.id} key={g.id}><div><h2>{g.name}</h2><p>{g.intro}</p></div><div className="overview-service-links">{g.items.map(i => <Link href={link('services/' + i[0])} key={i[0]}><span>{i[1]}</span><ArrowUpRight size={24} /></Link>)}</div></section>)}<ConsultationBanner /><Process /><FAQ /><FinalCTA /></>;
}
export function ServiceDetail({
  id
}) {
  const s = services.find(s => s.id === id);
  if (!s) return <NotFound />;
  return <><PageHero title={s.name} description={s.description} crumbs={[{
      name: 'Services',
      to: 'services'
    }, {
      name: s.groupName
    }]} image={s.image} /><section className="detail-intro section wrap"><div><p className="eyebrow">{s.groupName}</p><h2>Clear thinking.<br />Useful software.</h2></div><div><p>{s.intro}</p><p>We begin with your users, current workflow, existing tools, and the outcome you need. The scope, deliverables, ownership, and delivery stages are agreed before development starts.</p><h3>What this can include</h3><ul className="deliverables">{s.deliverables.map(t => <li key={t}><Check size={18} />{t}</li>)}</ul><Button to={'contact?topic=' + encodeURIComponent(s.name)} outline>Discuss this service</Button></div></section><section className="section wrap"><h2 className="section-title">Related capabilities</h2><div className="service-cards related-cards">{services.filter(x => x.group === s.group && x.id !== s.id).map(x => <ServiceCard service={x} key={x.id} />)}</div></section><Process /><FAQ /><FinalCTA /></>;
}
export function IndustriesPage() {
  return <><PageHero title={<>Technology for<br />your world.</>} description="Different organisations need different systems. We connect product design and engineering with the people, information, and workflows in your industry." crumbs={[{
      name: 'Industries'
    }]} /><section className="section wrap sector-card-grid">{industries.map(s => <Link className="image-card sector-card" href={link('industries/' + s.id)} key={s.id}><img src={asset(s.image)} alt="" /><div className="card-shade" /><div className="image-card-content"><h2>{s.name}</h2><p>{s.text}</p><ArrowUpRight size={28} /></div></Link>)}</section><FinalCTA /></>;
}
export function IndustryDetail({
  id
}) {
  const s = industries.find(x => x.id === id);
  if (!s) return <NotFound />;
  let related = projects.filter(p => p.category === s.name);
  if (!related.length) related = projects.slice(0, 3);
  return <><PageHero title={s.name} description={s.text} crumbs={[{
      name: 'Industries',
      to: 'industries'
    }, {
      name: s.name
    }]} image={s.image} /><section className="section wrap detail-intro"><div><h2>Understand the work.<br />Build the right system.</h2></div><div><p>{s.text}</p><ul className="deliverables">{s.needs.map(n => <li key={n}><ArrowUpRight size={20} />{n}</li>)}</ul></div></section><section className="section wrap"><h2 className="section-title">Capabilities for {s.name.toLowerCase()}</h2><div className="service-cards related-cards">{s.services.map(id => <ServiceCard service={services.find(s => s.id === id)} key={id} />)}</div></section><section className="section wrap"><h2 className="section-title">Explore the work</h2><div className="project-grid">{related.slice(0, 3).map(p => <ProjectCard project={p} key={p.id} />)}</div></section><FAQ /><FinalCTA /></>;
}
export function ProjectsPage() {
  const [filter, setFilter] = useState('All'),
    [page, setPage] = useState(1);
  let list = projects.filter(p => filter === 'All' || p.category === filter),
    pages = Math.ceil(list.length / 6);
  return <><PageHero title="Our Projects" description="Selected digital products, connected platforms and business systems." crumbs={[{name:"Projects"}]} cta={false}/><section className="projects-hero section wrap"><h2>Selected work.</h2><p>Explore selected IMVO product directions and demonstration concepts.</p><div className="filters" aria-label="Filter projects">{['All', ...new Set(projects.map(p => p.category))].map(f => <button key={f} className={filter === f ? 'selected' : ''} aria-pressed={filter === f} onClick={() => {
          setFilter(f);
          setPage(1);
        }}>{f}</button>)}</div><p className="project-filter-note">Product directions and concepts with illustrative interface imagery.</p></section><section className="project-list wrap"><p className="result-count" aria-live="polite">{list.length} {list.length === 1 ? 'project' : 'projects'}{filter !== 'All' ? ' · ' + filter : ''}</p><div className="project-grid">{list.slice((page - 1) * 6, page * 6).map(p => <ProjectCard project={p} key={p.id} />)}</div>{pages > 1 && <nav className="pagination" aria-label="Project pages"><button aria-label="Previous project page" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}><ChevronLeft size={18} /></button>{Array.from({
          length: pages
        }, (_, i) => <button aria-label={'Project page ' + (i + 1)} key={i} className={page === i + 1 ? 'selected' : ''} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => setPage(i + 1)}>{i + 1}</button>)}<button aria-label="Next project page" disabled={page === pages} onClick={() => setPage(Math.min(pages, page + 1))}><ChevronRight size={18} /></button></nav>}</section><ProjectStories /><FinalCTA /></>;
}
export function ProjectDetail({
  id,
  onGallery
}) {
  const p = projects.find(p => p.id === id);
  if (!p) return <NotFound />;
  let next = projects[(projects.indexOf(p) + 1) % projects.length],
    gallery = [...new Set([p.image, ...(p.gallery || [])])].filter(image => image === p.image || !projects.some(other => other.id !== p.id && (other.image === image || (other.gallery || []).includes(image))));
  return <><PageHero title={p.name} description={p.description} crumbs={[{
      name: 'Projects',
      to: 'projects'
    }, {
      name: p.category
    }]} cta="Discuss a similar project" buttonTo={'contact?topic=' + encodeURIComponent(p.name)} /><div className="project-feature wrap"><button onClick={() => onGallery(gallery, 0)} aria-label={'Open ' + p.name + ' gallery'}><img src={asset(p.image)} alt={p.name + ' — illustrative reference image'} /><span><Maximize2 size={20} /> View gallery</span></button><p className="case-image-note">Illustrative interface imagery accompanying this IMVO product direction.</p></div><section className="project-meta wrap"><div><span>Industry</span><strong>{p.category}</strong></div><div><span>Context</span><strong>{p.location}</strong></div><div><span>Presentation</span><strong>Product direction · {p.year}</strong></div><div><span>Focus</span><strong>{p.focus}</strong></div></section><section className="detail-intro section wrap"><h2>A business need.<br />A connected product.</h2><div><p>{p.description}</p><p>The product direction connects the customer experience with the team, information, and decisions behind it. Discovery, interface design, engineering, and operational thinking work together around the core journey.</p><h3>Scope explored</h3><ul className="deliverables">{p.services.map(s => <li key={s}><Check size={18} />{s}</li>)}</ul></div></section>{gallery.length > 1 && <section className="wrap project-gallery-strip" aria-label="Project image gallery">{gallery.slice(1).map((im, i) => <button key={im} onClick={() => onGallery(gallery, i + 1)} aria-label={'Open project image ' + (i + 2)}><img src={asset(im)} alt={'Illustrative product image ' + (i + 2)} /></button>)}</section>}<section className="next-project wrap"><div><span>Next project</span><h2>{next.name}</h2></div><Link href={link('projects/' + next.id)} aria-label={'Next project: ' + next.name}><ArrowRight size={35} /></Link></section><FinalCTA /></>;
}
export function About() {
 return <><PageHero title="About Us" description="The technology division of IMVO Group." crumbs={[{name:'About us'}]} cta={false}/>
 <section className="wrap editorial-section editorial-about"><img src={asset('service-software.jpg')} alt="Software engineering and digital systems" loading="eager"/><div><p className="eyebrow">About IMVO Systems</p><h2>We engineer<br/>what comes next.</h2><p>IMVO Systems is the technology division of IMVO Group. We design, develop and operate digital products, intelligent platforms and connected business systems.</p><p>Based in Kigali, our ambition is to build technology that transforms how businesses operate, grow and connect with the world.</p><Button>Contact us</Button></div></section>
 <section className="wrap editorial-section editorial-expertise"><div><p className="eyebrow">Our expertise</p><h2>Connected disciplines.</h2><p>From the first idea to the working system.</p>{[['Product design & UX','ui-ux-design'],['Software engineering','software-development'],['System integration','system-integration'],['Cloud & DevOps','devops']].map(([name,id])=><Link className="editorial-line" href={link('services/'+id)} key={id}>{name}<ArrowUpRight size={18}/></Link>)}</div><div className="editorial-values">{[['01','Purpose','Technology that solves real business problems.'],['02','Quality','Maintainable, dependable engineering.'],['03','Collaboration','Clear responsibilities and shared progress.'],['04','Ownership','Support, documentation and improvement.']].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section><Process/><FinalCTA/></>;
}
export function ProductsPage(){
 return <><PageHero title="Our Systems" description="Digital platforms and product directions built around real business needs." crumbs={[{name:'Systems'}]} cta={false}/><section className="wrap editorial-section"><div className="editorial-heading"><h2>Connected solutions.</h2><p>Explore the product directions, business workflows and platforms in our portfolio.</p></div><div className="project-grid">{projects.map(p=><ProjectCard key={p.id} project={p}/>)}</div><p className="quiet">Illustrative product imagery and concepts are identified in the project details.</p></section><FinalCTA/></>;
}
export function TechnologyPage(){
 return <><PageHero title="Our Technology" description="Modern, maintainable engineering for the systems behind your business." crumbs={[{name:'Technology'}]} cta={false}/><TechnologyTools/><Process/><FinalCTA/></>;
}
export function InsightsPage() {
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All');
  let list = articles.filter(a => (filter === 'All' || a.category === filter) && (a.title + ' ' + a.summary + ' ' + a.category + ' ' + a.id + ' ' + a.body.flat().join(' ')).toLowerCase().includes(query.toLowerCase()));
  return <><PageHero title={<>Our<br />Insights</>} crumbs={[{
      name: 'Insights'
    }]} description="Product thinking, software engineering, automation, and practical ideas for the systems behind a business." cta={false} /><section className="insights-index wrap"><label className="search-field"><span className="sr-only">Search insights</span><input placeholder="Search for insights" type="search" value={query} onChange={e => setQuery(e.target.value)} /><Search size={24} /></label><div className="filters" aria-label="Filter insights">{['All', ...new Set(articles.map(a => a.category))].map(t => <button key={t} className={filter === t ? 'selected' : ''} aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>)}</div>{!query && filter === 'All' && <div className="featured-article"><span>Featured insight</span><ArticleCard article={articles[0]} /></div>}<p className="result-count" aria-live="polite">{list.length} {list.length === 1 ? 'insight' : 'insights'}</p>{list.length ? <div className="insights-grid">{list.map(a => <ArticleCard key={a.id} article={a} />)}</div> : <div className="empty-state"><Search size={32} /><h2>No matching insights</h2><p>Try another phrase or explore all topics.</p><button className="button outline" onClick={() => {
          setQuery('');
          setFilter('All');
        }}>Clear filters<RotateCcw size={18} /></button></div>}</section><FinalCTA /></>;
}
export function ArticlePage({
  id
}) {
  const a = articles.find(a => a.id === id);
  if (!a) return <NotFound />;
  return <><PageHero title={a.title} description={a.summary} crumbs={[{
      name: 'Insights',
      to: 'insights'
    }, {
      name: a.category
    }]} cta={false} image={a.image} /><article className="article-body wrap"><aside><span>{a.category}</span><p>Systems Journal<br />IMVO Systems</p><Link href={link('insights')}><ChevronLeft size={17} />All insights</Link></aside><div>{a.body.map(p => <section key={p[0]}><h2>{p[0]}</h2><p>{p[1]}</p></section>)}<Button>Talk about your project</Button></div></article><section className="section wrap"><h2 className="section-title">Keep exploring</h2><div className="service-cards related-cards">{articles.filter(x => x.id !== a.id).slice(0, 3).map(x => <ArticleCard article={x} key={x.id} />)}</div></section><FinalCTA /></>;
}
const careerRoles = [{
  title: 'Software Engineering',
  type: 'Engineering',
  description: 'Web, mobile, backend services, integrations, and thoughtful code.'
}, {
  title: 'Product & UI/UX Design',
  type: 'Design',
  description: 'Product discovery, clear user journeys, useful interfaces, and working prototypes.'
}, {
  title: 'Cloud, Quality & Delivery',
  type: 'Delivery',
  description: 'Testing, deployment, infrastructure, documentation, and dependable operations.'
}];
export function Careers({
  onRole
}) {
  const [query, setQuery] = useState(''),
    [team, setTeam] = useState('All');
  const list = careerRoles.filter(r => (team === 'All' || r.type === team) && (r.title + ' ' + r.description).toLowerCase().includes(query.toLowerCase()));
  return <><PageHero title={<>Working at<br />IMVO Systems</>} crumbs={[{
      name: 'Careers'
    }]} description="A collaborative technology practice for curious people who care about useful products, clear communication, and dependable engineering." cta="Explore opportunities" buttonTo="careers?section=opportunities" />{SHOW_PUBLIC_TEAM && <section className="careers-images wrap"><img src={asset('/team.webp')} alt="The IMVO Group team collaborating" /><div><img src={asset('/imvo-contact-team.webp')} alt="The IMVO Group team collaborating" /><h2>Curious minds.<br />Shared purpose.</h2></div></section>}<section className="section wrap opportunities" id="opportunities"><h2>Build with IMVO Systems</h2><p>Expressions of interest for future collaboration. These are areas of work, rather than confirmed vacancies.</p><div className="careers-filters"><label className="search-field"><span className="sr-only">Search opportunities</span><input type="search" placeholder="Search for opportunities" value={query} onChange={e => setQuery(e.target.value)} /><Search size={22} /></label><label><span>Discipline</span><select value={team} onChange={e => setTeam(e.target.value)}>{['All', 'Engineering', 'Design', 'Delivery'].map(t => <option key={t}>{t}</option>)}</select></label></div><div className="role-list">{list.map(r => <button key={r.title} onClick={() => onRole(r)}><div><span>{r.type} · Kigali / Remote</span><h3>{r.title}</h3></div><ArrowUpRight size={28} /></button>)}{!list.length && <div className="empty-state"><p>No areas match this search.</p><button className="button outline" onClick={() => {
            setQuery('');
            setTeam('All');
          }}>Clear search<RotateCcw size={17} /></button></div>}</div></section><FinalCTA /></>;
}
