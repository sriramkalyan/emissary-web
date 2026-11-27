import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { apiUrl, crateUrl, install, manifest, pages, repoUrl } from './guides';
import { CheckpointFigure, Icon } from './Drawing';

const byId = Object.fromEntries(pages.map(page => [page.id, page]));
const groups = [...new Set(pages.map(page => page.group))];
const route = () => location.hash.replace(/^#\/?/, '') || 'overview';
const local = id => '#/' + id;
const docIndex = pages.map(page => ({
  page, terms: [page.title, page.group, page.description, ...page.sections.flatMap(section => [
    section.title, ...section.blocks.map(b => b.text || b.label || b.value || '')
  ])].join(' ').toLowerCase()
}));
function Wordmark() {
  return <a className="brand" href="#/overview" aria-label="Emissary documentation home"><img src="./mark.png" width="32" height="32" alt="" /><span>Emissary</span></a>;
}
function Sidebar({ page, close }) {
  return <>
    <div className="side-body"><div className="side-title"><Icon name="book" size={16}/> Documentation</div>
      <nav aria-label="Documentation topics">{groups.map(group => <div className="nav-group" key={group}>
        <div className="nav-label">{group}</div>
        {pages.filter(item => item.group === group).map(item => <a key={item.id} className="nav-link" href={local(item.id)}
          onClick={close} aria-current={page?.id === item.id ? 'page' : undefined}><Icon name={item.icon} size={16}/>{item.title}</a>)}
      </div>)}</nav>
    </div>
    <a className="side-release" href={crateUrl}><div className="release-icon"><Icon name="cube" size={20}/></div><span><small>Crate release</small><strong>v0.2.0</strong></span><Icon name="external" size={15}/></a>
  </>;
}
function CopyCode({ value }) {
  const [status,setStatus] = useState('');
  const timer=useRef(0);
  useEffect(()=>{setStatus('');return ()=>clearTimeout(timer.current);},[value]);
  async function copy() {
    let success=false;
    try {await navigator.clipboard.writeText(value);success=true;} catch {
      const field=document.createElement('textarea');field.value=value;field.className='clipboard-fallback';
      const active=document.activeElement;document.body.append(field);field.select();
      try {success=document.execCommand('copy');} catch {} finally {field.remove();active?.focus();}
    }
    setStatus(success?'Copied':'Select code to copy');clearTimeout(timer.current);timer.current=setTimeout(()=>setStatus(''),3500);
  }
  return <button className="copy" type="button" onClick={copy} aria-label="Copy code"><Icon name={status==='Copied'?'check':'copy'} size={14}/><span aria-live="polite">{status||'Copy'}</span></button>;
}
function CodeText({ value }) {
  const parts=value.split(/("(?:\\.|[^"\\])*"|\b(?:use|pub|let|mut|async|await|fn|impl|struct|match|if|else|return|while|cargo)\b)/g);
  return <code>{parts.map((part,i)=>i%2?<span key={i} className={part.startsWith('"')?'token-string':'token-key'}>{part}</span>:part)}</code>;
}
function Code({ language, value }) {
  return <div className="code-block"><div className="code-head"><span><Icon name="code" size={14}/>{language}</span><CopyCode value={value}/></div><pre tabIndex="0"><CodeText value={value}/></pre></div>;
}
function InstallBar() {
  const [cli,setCli]=useState(true);
  const value=cli?install:manifest;
  return <section className="install" aria-labelledby="install-title">
    <div className="section-heading"><div><span className="eyeline"/><h2 id="install-title">Install the SDK</h2></div><a className="text-link" href="#/installation">Installation guide <Icon name="right" size={15}/></a></div>
    <div className="code-block install-code"><div className="code-head"><div className="switch" role="group" aria-label="Installation format">{['Cargo CLI','Cargo.toml'].map((name,i)=><button key={name} type="button" aria-pressed={cli===(i===0)} onClick={()=>setCli(i===0)}>{i===0&&<Icon name="terminal" size={14}/>} {name}</button>)}</div><CopyCode value={value}/></div><pre tabIndex="0">{cli&&<span aria-hidden="true" className="prompt">$ </span>}<CodeText value={value}/></pre></div>
  </section>;
}
const paths = [
  ['graphs','State graphs','Connect async nodes, route state, and run parallel branches.'],
  ['checkpoints','Checkpoints','Save progress and recover a thread from a durable snapshot.'],
  ['streaming','Streaming','Observe task events and state updates as a workflow runs.'],
  ['subgraphs','Subagents','Delegate work to a child graph and follow its execution.'],
];
function Overview() {
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="kicker"><span className="kicker-line"/> Rust workflow SDK</div>
      <h1 tabIndex="-1">Durable workflows<br/><em>in Rust.</em></h1>
      <p>Build stateful agents that run in parallel, pause for human input, and resume from a checkpoint.</p>
      <a className="primary" href="#/quickstart">Start the quickstart <Icon name="right" size={16}/></a></div>
      <CheckpointFigure/>
    </section>
    <InstallBar/>
    <section className="explore"><div className="section-heading"><div><span className="eyeline"/><h2>Explore the SDK</h2></div></div>
    <div className="paths">{paths.map(([id,name,desc])=><a href={local(id)} key={id} className="path"><div className="path-icon"><Icon name={byId[id].icon} size={20}/></div><div><h3>{name}</h3><p>{desc}</p></div><Icon name="right" size={16}/></a>)}</div></section>
  </>;
}
function Guide({ page }) {
  const index=pages.indexOf(page), previous=pages[index-1], next=pages[index+1];
  return <article className="guide">
    <header className="guide-title"><div className="kicker"><span className="kicker-line"/>{page.group}</div><h1 tabIndex="-1">{page.title}</h1><p>{page.description}</p></header>
    <div className="guide-body">{page.sections.map(({title,blocks})=><section key={title}><h2>{title}</h2>{blocks.map((b,i)=>
      b.text?<p key={i}>{b.text}</p>:b.language?<Code key={i} {...b}/>:<a key={i} className="guide-link" href={b.href}>{b.label}<Icon name={b.href.startsWith('#')?'right':'external'} size={15}/></a>
    )}</section>)}</div>
    <nav className="pager" aria-label="Adjacent guides">{previous&&<a href={local(previous.id)}><small>Previous</small><span><Icon name="left" size={15}/>{previous.title}</span></a>}{next&&<a href={local(next.id)}><small>Next</small><span>{next.title}<Icon name="right" size={15}/></span></a>}</nav>
  </article>;
}
function Search({ close }) {
  const [query,setQuery]=useState('');
  const ref=useRef(null), queryInput=useRef(null);
  useEffect(()=>{ref.current.showModal();queryInput.current.focus();},[]);
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits=docIndex.filter(({ terms })=>words.every(w=>terms.includes(w))).sort((a,b)=>{
    const score = x => words.filter(w=>x.page.title.toLowerCase().includes(w)).length;
    return score(b)-score(a);
  });
  return <dialog ref={ref} className="search-modal" aria-label="Search documentation" onCancel={close}
    onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="search-inner"><div className="search-input"><Icon name="search" size={21}/><input ref={queryInput} aria-label="Search the documentation" placeholder="Search the documentation…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{
      if(e.key==='Enter'&&hits.length){location.hash=local(hits[0].page.id);close();}
      if(e.key==='ArrowDown'){e.preventDefault();ref.current.querySelector('.result')?.focus();}
    }}/><button type="button" aria-label="Close search" onClick={close}><Icon name="close" size={17}/></button></div>
    <p className="result-count" role="status">{words.length?hits.length+' matching '+(hits.length===1?'guide':'guides'):'Browse guides'}</p>
    <div className="results">{hits.map(({page})=><a key={page.id} className="result" href={local(page.id)} onClick={close} onKeyDown={e=>{
      if(e.key==='ArrowDown'){e.preventDefault();e.currentTarget.nextElementSibling?.focus();}
      if(e.key==='ArrowUp'){e.preventDefault();(e.currentTarget.previousElementSibling||queryInput.current).focus();}
    }}><Icon name={page.icon} size={17}/><span><strong>{page.title}</strong><small>{page.group}</small></span><Icon name="right" size={15}/></a>)}
    {!hits.length&&<div className="empty">Try a topic like “checkpoint”, “SQLite”, or “tool”.</div>}</div></div>
  </dialog>;
}
function MobileNav({ page, close }) {
  const dialog=useRef(null);
  useEffect(()=>{dialog.current.showModal();},[]);
  return <dialog ref={dialog} aria-label="Documentation navigation" className="mobile-dialog" onCancel={close}
    onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="drawer"><button type="button" onClick={close} className="drawer-close" aria-label="Close navigation"><Icon name="close"/></button><Sidebar page={page} close={close}/></div>
  </dialog>;
}
function App() {
  const [id,setId]=useState(route),[overlay,setOverlay]=useState(null);
  const focusSource=useRef(null),lastPage=useRef(id);
  const page=byId[id];
  function show(name) { focusSource.current=document.activeElement;setOverlay(name); }
  function close() {
    document.querySelector('dialog[open]')?.close();
    setOverlay(null);
    focusSource.current?.focus();
  }
  useEffect(()=>{
    const listen=()=>{setId(route());setOverlay(null);};
    const keys=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.querySelector('dialog[open]'))show('search');}};
    window.addEventListener('hashchange',listen);window.addEventListener('keydown',keys);
    return ()=>{window.removeEventListener('hashchange',listen);window.removeEventListener('keydown',keys);};
  },[]);
  useEffect(()=>{
    document.title=(page?.title||'Guide not found')+' · Emissary Docs';
    if(lastPage.current!==id){window.scrollTo(0,0);document.querySelector('main h1')?.focus({preventScroll:true});lastPage.current=id;}
  },[id,page]);
  return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.querySelector('main').focus();}}>Skip to content</a>
    <header className="topbar"><div className="brand-row"><Wordmark/><span className="brand-divider"/><span className="docs-label">Docs</span></div>
      <div className="header-actions"><button className="search-trigger" onClick={()=>show('search')} aria-label="Search documentation"><Icon name="search" size={17}/><span>Search docs…</span><kbd>Ctrl K</kbd></button><span className="header-separator"/><a className="github" href={repoUrl}>GitHub <Icon name="external" size={14}/></a><button className="nav-toggle" aria-label="Open navigation" onClick={()=>show('nav')}><Icon name="menu" size={21}/></button></div>
    </header>
    <div className="layout"><aside className="sidebar"><Sidebar page={page}/></aside>
    <main id="main" tabIndex="-1"><div className="main-inner">
    <nav className="crumbs" aria-label="Breadcrumb"><a href="#/overview">Docs</a><Icon name="chevron" size={11}/>{page&&<><span>{page.group}</span><Icon name="chevron" size={11}/></>}<strong>{page?.title||'Unknown guide'}</strong></nav>
    {!page?<article className="guide"><h1 tabIndex="-1">Guide not found</h1><p>This address does not match a documentation page.</p><a className="text-link" href="#/overview">Return to overview <Icon name="right"/></a></article>:id==='overview'?<Overview/>:<Guide key={id} page={page}/>}
    <footer><span>Emissary <span className="footer-slash">/</span> Rust SDK</span><a href={apiUrl}>Rust API <Icon name="external" size={13}/></a></footer>
    </div></main></div>
    {overlay==='search'&&<Search close={close}/>} {overlay==='nav'&&<MobileNav page={page} close={close}/>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);