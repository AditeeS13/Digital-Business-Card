import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  ArrowDown,
  ArrowUpRight,
  Moon,
  Sun,
  Sparkles,
  Mail,
  Phone,
  Globe,
  Linkedin,
  Instagram,
  Plus,
  Download,
  Pencil,
  Trash2
} from 'lucide-react';

const empty = {
  name: '',
  title: '',
  email: '',
  phone: '',
  website: '',
  linkedin: '',
  instagram: '',
  bio: '',
  availability: true
};

const readCards = () => {
  try {
    return JSON.parse(localStorage.getItem('digicard-cards') || '[]');
  } catch {
    return [];
  }
};

function Card({ data, back = false, id }) {
  const initials = (data.name || 'Your Name')
    .split(/\s+/)
    .filter(Boolean)
    .map(x => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article className={'business-card ' + (back ? 'card-back' : '')} id={id}>
      {!back ? (
        <>
          <div className="card-top">
            <span className="eyebrow">DIGITAL PROFILE</span>
            <span className="status">
              <i /> {data.availability ? 'AVAILABLE FOR WORK' : 'NOT AVAILABLE'}
            </span>
          </div>

          <div className="avatar">{initials || 'YN'}</div>
          <div className="eyebrow hello">HELLO, I'M</div>
          <h2>{data.name || 'Your Name'}</h2>
          <p className="card-role">{data.title || 'Your professional title'}</p>
          <p className="card-bio">
            {data.bio ||
              'I build thoughtful digital experiences and turn ideas into useful, intuitive products.'}
          </p>

          <div className="card-rule" />

          <div className="card-contact">
            <span className="contact-icon">
              <Mail size={15} />
            </span>
            <div>
              <small>EMAIL ME</small>
              <strong>{data.email || 'you@example.com'}</strong>
            </div>
            <ArrowUpRight className="contact-arrow" />
          </div>

          <div className="card-cta">
            LET’S CONNECT <ArrowUpRight size={20} />
          </div>

          <div className="card-bottom">
            <span>DIGICARD / 2026</span>
            <span>01 — 01</span>
          </div>
        </>
      ) : (
        <>
          <div className="card-top">
            <span className="eyebrow">LET’S CONNECT</span>
            <Sparkles size={18} />
          </div>

          <h2>{data.name || 'Your Name'}</h2>
          <p className="card-role">{data.title || 'Your professional title'}</p>

          <div className="back-contacts">
            {data.email && <p><Mail size={15} />{data.email}</p>}
            {data.phone && <p><Phone size={15} />{data.phone}</p>}
            {data.website && <p><Globe size={15} />{data.website}</p>}
            {data.linkedin && <p><Linkedin size={15} />{data.linkedin}</p>}
            {data.instagram && <p><Instagram size={15} />{data.instagram}</p>}
          </div>

          <div className="card-bottom">
            <span>DIGICARD / 2026</span>
            <span>02 — 02</span>
          </div>
        </>
      )}
    </article>
  );
}

function App() {
  const [dark, setDark] = useState(
    () => localStorage.getItem('digicard-theme') !== 'light'
  );
  const [cards, setCards] = useState(readCards);
  const [form, setForm] = useState(empty);
  const [active, setActive] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('digicard-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('digicard-cards', JSON.stringify(cards));
  }, [cards]);

  const create = () => {
    setForm(empty);
    setActive(null);
    navigate('/create');
  };

  const edit = card => {
    setForm({ ...empty, ...card });
    setActive(card.id);
    navigate('/create');
  };

  const save = e => {
    e.preventDefault();

    const card = { ...form, id: active || Date.now() };

    setCards(prev =>
      active
        ? prev.map(c => (c.id === active ? card : c))
        : [card, ...prev]
    );

    setActive(card.id);
    navigate('/cards');
  };

  const del = id => {
    setCards(prev => prev.filter(c => c.id !== id));

    if (active === id) {
      setActive(null);
    }
  };

  const selected = cards.find(c => c.id === active) || cards[0];

  // Capture a card element by its ID.
  const captureCard = async id => {
    const element = document.getElementById(id);

    if (!element) {
      throw new Error(`Could not find card element: ${id}`);
    }

    return await html2canvas(element, {
      scale: 3,
      useCORS: true,
      backgroundColor: null,
      logging: false
    });
  };

  // Download the captured card as a PNG image.
  const downloadPNG = async id => {
    try {
      const canvas = await captureCard(id);
      const link = document.createElement('a');

      link.download = 'digicard.png';
      link.href = canvas.toDataURL('image/png');

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('PNG download error:', error);
      alert('PNG download failed. Please try again.');
    }
  };

  // Download the visible front and back previews as a two-page PDF.
  const downloadPDF = async () => {
    try {
      const frontCanvas = await captureCard('download-front');
      const backCanvas = await captureCard('download-back');

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: [900, 510]
      });

      pdf.addImage(
        frontCanvas.toDataURL('image/png'),
        'PNG',
        0,
        0,
        900,
        510
      );

      pdf.addPage([900, 510], 'landscape');

      pdf.addImage(
        backCanvas.toDataURL('image/png'),
        'PNG',
        0,
        0,
        900,
        510
      );

      pdf.save('digicard.pdf');
    } catch (error) {
      console.error('PDF download error:', error);
      alert('PDF download failed. Please try again.');
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Sparkles size={22} fill="currentColor" />
          </span>
          <b>DigiCard<span>.</span></b>
        </Link>

        <nav>
          <NavLink to="/create">Create card</NavLink>
          <NavLink to="/cards">My cards</NavLink>

          <button
            className="theme-toggle"
            onClick={() => setDark(v => !v)}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <section className="hero">
                <div className="hero-copy">
                  <p className="eyebrow pink">YOUR DIGITAL IDENTITY</p>
                  <h1>
                    Make your first<br />
                    impression<br />
                    <em>count.</em>
                  </h1>
                  <p className="hero-sub">
                    Your work, your story, your next opportunity — all in one place.
                  </p>
                  <Link to="/create" className="text-link">
                    Explore my card <ArrowDown size={17} />
                  </Link>
                </div>

                <div className="hero-card">
                  <Card
                    data={
                      cards[0] || {
                        name: 'Aditee Sable',
                        title: 'Full Stack Developer',
                        email: 'aditee@example.com',
                        bio: 'I build thoughtful digital experiences and turn ideas into useful, intuitive products.'
                      }
                    }
                  />
                </div>
              </section>
            }
          />

          <Route
            path="/create"
            element={
              <section className="page">
                <div className="page-heading">
                  <p className="eyebrow pink">MAKE IT YOURS</p>
                  <h1>{active ? 'Edit your card' : 'Create your digital card'}</h1>
                  <p>Fill in your details. Your preview updates as you type.</p>
                </div>

                <div className="editor-grid">
                  <form className="form-panel" onSubmit={save}>
                    <div className="form-title">Your details</div>

                    <div className="fields">
                      <label>
                        Full name
                        <input
                          required
                          value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          placeholder="e.g. Aditee Sable"
                        />
                      </label>

                      <label>
                        Professional title
                        <input
                          required
                          value={form.title}
                          onChange={e => setForm({ ...form, title: e.target.value })}
                          placeholder="e.g. Full Stack Developer"
                        />
                      </label>

                      <label>
                        Email address
                        <input
                          type="email"
                          value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                          placeholder="you@example.com"
                        />
                      </label>

                      <label>
                        Phone number
                        <input
                          value={form.phone}
                          onChange={e => setForm({ ...form, phone: e.target.value })}
                          placeholder="+91 00000 00000"
                        />
                      </label>

                      <label>
                        Website
                        <input
                          value={form.website}
                          onChange={e => setForm({ ...form, website: e.target.value })}
                          placeholder="yourwebsite.com"
                        />
                      </label>

                      <label>
                        LinkedIn
                        <input
                          value={form.linkedin}
                          onChange={e => setForm({ ...form, linkedin: e.target.value })}
                          placeholder="linkedin.com/in/you"
                        />
                      </label>

                      <label>
                        Instagram
                        <input
                          value={form.instagram}
                          onChange={e => setForm({ ...form, instagram: e.target.value })}
                          placeholder="@yourhandle"
                        />
                      </label>

                      <label className="wide">
                        Short introduction
                        <textarea
                          rows="3"
                          value={form.bio}
                          onChange={e => setForm({ ...form, bio: e.target.value })}
                          placeholder="A short introduction about what you do…"
                        />
                      </label>
                    </div>

                    <label className="availability">
                      <input
                        type="checkbox"
                        checked={form.availability}
                        onChange={e =>
                          setForm({ ...form, availability: e.target.checked })
                        }
                      />
                      Available for work
                    </label>

                    <button className="primary-btn" type="submit">
                      {active ? 'Update card' : 'Generate my card'}
                      <ArrowUpRight size={18} />
                    </button>
                  </form>

                  <div className="preview-panel">
                    <div className="preview-title">
                      Live preview <span>FRONT</span>
                    </div>
                    <Card data={form} />
                    <div className="preview-note">
                      Your card design stays in the DigiCard signature style.
                    </div>
                  </div>
                </div>
              </section>
            }
          />

          <Route
            path="/cards"
            element={
              <section className="page">
                <div className="page-heading heading-row">
                  <div>
                    <p className="eyebrow pink">YOUR COLLECTION</p>
                    <h1>Generated business cards</h1>
                    <p>Preview, edit, or download your cards in PNG or PDF.</p>
                  </div>

                  <button className="primary-btn" onClick={create}>
                    <Plus size={18} /> Create new
                  </button>
                </div>

                {!cards.length ? (
                  <div className="empty-state">
                    <div className="empty-icon"><Sparkles /></div>
                    <h2>No cards yet</h2>
                    <p>Create your first digital business card to see it here.</p>
                    <button className="primary-btn" onClick={create}>
                      Create a card <ArrowUpRight size={18} />
                    </button>
                  </div>
                ) : (
                  <div className="cards-layout">
                    <div className="saved-list">
                      {cards.map(c => (
                        <button
                          className={
                            'saved-item ' +
                            (selected?.id === c.id ? 'selected' : '')
                          }
                          key={c.id}
                          onClick={() => setActive(c.id)}
                        >
                          <span className="mini-avatar">
                            {c.name
                              .split(/\s+/)
                              .map(x => x[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </span>

                          <span>
                            <b>{c.name}</b>
                            <small>{c.title}</small>
                          </span>

                          <ArrowUpRight size={16} />
                        </button>
                      ))}
                    </div>

                    <div className="download-area">
                      {selected && (
                        <>
                          <div className="card-pair">
                            <div>
                              <div className="preview-title">FRONT</div>
                              <Card data={selected} id="download-front" />
                            </div>

                            <div>
                              <div className="preview-title">BACK</div>
                              <Card
                                data={selected}
                                back
                                id="download-back"
                              />
                            </div>
                          </div>

                          <div className="download-actions">
                            <button
                              className="primary-btn"
                              onClick={() => downloadPNG('download-front')}
                            >
                              <Download size={17} /> Download PNG
                            </button>

                            <button
                              className="secondary-btn"
                              onClick={downloadPDF}
                            >
                              <Download size={17} /> Download PDF
                            </button>

                            <button
                              className="secondary-btn"
                              onClick={() => edit(selected)}
                            >
                              <Pencil size={16} /> Edit
                            </button>

                            <button
                              className="icon-btn"
                              aria-label="Delete card"
                              onClick={() => del(selected.id)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>
            }
          />
        </Routes>
      </main>

      <footer>
        <span>DIGICARD / YOUR DIGITAL IDENTITY</span>
        <span>MADE TO MAKE AN IMPRESSION</span>
      </footer>
    </div>
  );
}

export default App;