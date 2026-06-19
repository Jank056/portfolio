/* Portfolio interactions: nav state, scroll-reveal, and a client-side
   retrieval-style demo assistant (no server, no API key). */

document.getElementById('yr').textContent = new Date().getFullYear();

/* nav background on scroll */
const nav = document.getElementById('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20));

/* scroll reveal */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* architecture diagram — show each block's purpose on hover/tap */
(() => {
  const info = document.getElementById('archInfo');
  if (!info) return;
  const def = info.textContent;
  document.querySelectorAll('#arch .arch-node').forEach(node => {
    const txt = node.getAttribute('data-info');
    const show = () => { info.textContent = txt; info.style.color = 'var(--text)'; };
    const reset = () => { info.textContent = def; info.style.color = 'var(--muted)'; };
    node.addEventListener('mouseenter', show);
    node.addEventListener('mouseleave', reset);
    node.addEventListener('click', show); /* mobile tap */
  });
})();

/* ----------------------------------------------------------------
   Demo "assistant" — a tiny keyword-retrieval bot over a knowledge
   base about Sebastien. Demonstrates the RAG shape (retrieve relevant
   chunk -> answer with source) without any backend.
   ---------------------------------------------------------------- */
const KB = [
  { tags: ['who','you','sebastien','about','yourself'], src: 'profile',
    a: "I'm Sebastien — an independent AI solutions engineer. I build custom AI systems end-to-end: chatbots, dashboards, and automation pipelines. My edge is making things actually work in production, especially when the stack gets messy." },
  { tags: ['build','do','services','help','offer','make'], src: 'services',
    a: "I build the whole thing: AI chatbots & assistants, retrieval/RAG over your documents, custom dashboards and internal tools, and automation pipelines that connect AI to your real workflows. From scoping to a running system." },
  { tags: ['rag','retrieval','documents','data','knowledge','search'], src: 'capability: RAG',
    a: "RAG (retrieval-augmented generation) is a core thing I build — connecting an LLM to your own documents/data so it answers from your knowledge, not the open internet. This very demo is a tiny client-side version of that pattern." },
  { tags: ['local','privacy','self-host','on-prem','offline','cost','api','private'], src: 'capability: local AI',
    a: "I specialize in running AI on your own infrastructure — local/open models (Qwen, Llama via Ollama/vLLM) instead of pay-per-token APIs. That means data privacy (nothing leaves your building) and no metered bills. Great for healthcare, legal, finance, or anyone privacy-sensitive." },
  { tags: ['stack','tools','tech','technologies','use','languages'], src: 'stack',
    a: "Python-first. LLMs (Claude/OpenAI + local models), agent orchestration (LangGraph, MCP, n8n), RAG with vector DBs (pgvector, Chroma), FastAPI backends, Streamlit/dashboards for UI, all containerized with Docker." },
  { tags: ['video','content','pipeline','automation','generate'], src: 'project: video engine',
    a: "I built a fully local pipeline that turns a topic into a finished narrated video: LLM script → neural TTS → AI image generation → GPU video assembly. Entirely on-device — a good example of stitching many AI components into one working system." },
  { tags: ['agent','agentic','autonomous','loop'], src: 'project: director agent',
    a: "I've built agentic systems — pipelines that research, decide, and self-correct in a loop rather than firing a single prompt. E.g. a 'director' agent that ingests news, runs RAG research, and makes structured editing decisions automatically." },
  { tags: ['dashboard','ui','interface','tool','internal'], src: 'capability: dashboards',
    a: "I build custom dashboards and internal tools that put AI in front of your team in a usable way — from quick Streamlit apps to proper web UIs. The point is something people can click and use, not a workflow diagram." },
  { tags: ['contact','hire','email','reach','work','available','cost','rate'], src: 'contact',
    a: "I'm available for consulting. Email me at sfregeau56@gmail.com with what you're trying to build (or what broke) and I'll tell you straight whether and how I can help." },
];

const FALLBACK = "Good question — I'd answer that properly in a real conversation. The short version: I build custom AI systems end-to-end. Try asking about RAG, local/private AI, dashboards, or what I can build — or just email sfregeau56@gmail.com.";

function retrieve(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(Boolean);
  let best = null, bestScore = 0;
  for (const item of KB) {
    let s = 0;
    for (const w of words) for (const t of item.tags) if (t.includes(w) || w.includes(t)) s++;
    if (s > bestScore) { bestScore = s; best = item; }
  }
  return bestScore > 0 ? best : null;
}

const log = document.getElementById('chatlog');
const input = document.getElementById('chatinput');

function addMsg(text, who, src) {
  const m = document.createElement('div');
  m.className = 'msg ' + who;
  m.textContent = text;
  if (src) { const s = document.createElement('span'); s.className = 'src'; s.textContent = '↳ source: ' + src; m.appendChild(s); }
  log.appendChild(m);
  log.scrollTop = log.scrollHeight;
}

function ask(q) {
  if (!q.trim()) return;
  addMsg(q, 'user');
  input.value = '';
  setTimeout(() => {
    const hit = retrieve(q);
    if (hit) addMsg(hit.a, 'bot', hit.src);
    else addMsg(FALLBACK, 'bot');
  }, 350); // tiny delay = feels like it's "thinking"
}

document.getElementById('chatsend').onclick = () => ask(input.value);
input.addEventListener('keydown', e => { if (e.key === 'Enter') ask(input.value); });

/* suggestion chips */
const SUGGEST = ['What can you build?', 'Tell me about RAG', 'Can AI run on my own servers?', 'What\'s your stack?'];
const sc = document.getElementById('suggest');
SUGGEST.forEach(q => { const b = document.createElement('button'); b.textContent = q; b.onclick = () => ask(q); sc.appendChild(b); });

/* greeting */
addEventListener('DOMContentLoaded', () => {
  setTimeout(() => addMsg("Hi — I'm a small assistant trained on Sebastien's work. Ask me what he can build, how he handles private data, or his stack. (Try a chip below.)", 'bot', 'greeting'), 400);
});
