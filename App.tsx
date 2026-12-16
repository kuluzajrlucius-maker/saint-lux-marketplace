import { useMemo, useState } from 'react';
import { Search, ShoppingBag, Store, Plus, ArrowUpRight, MapPin, Menu, X, ShieldCheck, Package, MessageCircle, Globe2 } from 'lucide-react';

type Product = { id: number; name: string; category: string; price: string; location: string; supplier: string; phone: string; description: string; badge?: string };
const starterProducts: Product[] = [
  { id: 1, name: 'Wireless headphones', category: 'Electronics', price: 'K350', location: 'Kitwe', supplier: 'Copperbelt Tech Hub', phone: '', description: 'Demo listing. Confirm availability and final price with supplier.', badge: 'Popular' },
  { id: 2, name: 'Unisex everyday sneakers', category: 'Fashion', price: 'K420', location: 'Lusaka', supplier: 'Urban Stock Zambia', phone: '', description: 'Demo listing. Ask supplier about sizes and wholesale rates.' },
  { id: 3, name: 'Fresh soya beans (per 50kg)', category: 'Agriculture', price: 'Contact supplier', location: 'Ndola', supplier: 'GreenFields Produce', phone: '', description: 'Demo listing. Price and quantity require confirmation.' },
  { id: 4, name: 'Portland cement (50kg)', category: 'Construction', price: 'K185', location: 'Kitwe', supplier: 'BuildRight Supplies', phone: '', description: 'Demo listing. Confirm brand, stock and delivery.' },
  { id: 5, name: 'Two-seater sofa', category: 'Home & Furniture', price: 'K2,800', location: 'Lusaka', supplier: 'HomeForm Furnishers', phone: '', description: 'Demo listing. Request photos and delivery details.' },
  { id: 6, name: 'Vehicle service kit', category: 'Vehicles & Parts', price: 'K650', location: 'Kitwe', supplier: 'AutoLink Parts', phone: '', description: 'Demo listing. Confirm vehicle compatibility before ordering.' }
];
const categories = ['All categories', 'Electronics', 'Fashion', 'Agriculture', 'Construction', 'Home & Furniture', 'Vehicles & Parts', 'Other'];

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try { const saved = localStorage.getItem('slx-products'); return saved ? [...JSON.parse(saved), ...starterProducts] : starterProducts; } catch { return starterProducts; }
  });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [location, setLocation] = useState('All Zambia');
  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', category: 'Electronics', price: '', location: 'Kitwe', supplier: '', phone: '', description: '' });

  const filtered = useMemo(() => products.filter(p =>
    (category === 'All categories' || p.category === category) &&
    (location === 'All Zambia' || p.location.toLowerCase().includes(location.toLowerCase())) &&
    `${p.name} ${p.category} ${p.supplier} ${p.location}`.toLowerCase().includes(query.toLowerCase())
  ), [products, category, location, query]);

  function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.supplier.trim() || !form.phone.trim()) { setNotice('Please add a product name, supplier name and contact number.'); return; }
    const item: Product = { ...form, id: Date.now(), price: form.price.trim() || 'Contact supplier', description: form.description.trim() || 'Contact supplier for details.' };
    const next = [item, ...products]; setProducts(next);
    try { localStorage.setItem('slx-products', JSON.stringify(next.filter(p => !starterProducts.some(s => s.id === p.id)))); } catch {}
    setShowForm(false); setForm({ name: '', category: 'Electronics', price: '', location: 'Kitwe', supplier: '', phone: '', description: '' });
    setNotice('Your demo listing has been added on this device. It is not yet public online.');
  }

  function contact(p: Product) {
    const digits = p.phone.replace(/\D/g, '');
    if (!digits) { setNotice(`No contact number has been provided for ${p.supplier}. This sample listing is for demonstration only.`); return; }
    const text = encodeURIComponent(`Hello ${p.supplier}, I found your ${p.name} listing on SAINT LUX Marketplace. Is it available?`);
    window.open(`https://wa.me/${digits}?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home"><span className="crest">SL</span><span>SAINT <b>LUX</b><small>MARKETPLACE</small></span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}><a href="#market" onClick={() => setMobileMenu(false)}>Explore</a><a href="#how" onClick={() => setMobileMenu(false)}>How it works</a><a href="#suppliers" onClick={() => {setShowForm(true);setMobileMenu(false)}}>Sell with us</a></nav>
      <div className="top-actions"><button className="sell-btn" onClick={() => setShowForm(true)}><Plus size={16}/> List a product</button><button className="menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>

    <main id="home">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Globe2 size={14}/> ZAMBIA FIRST. CONNECTING EVERYWHERE.</div><h1>Find the right<br/><em>connection.</em></h1><p>Discover products, meet suppliers and grow business connections. One marketplace, many possibilities.</p><div className="hero-actions"><a className="primary-btn" href="#market">Explore marketplace <ArrowUpRight size={17}/></a><button className="secondary-btn" onClick={() => setShowForm(true)}>Become a supplier</button></div><div className="hero-note"><ShieldCheck size={15}/> Start with direct supplier enquiries. No checkout or payments in this first demo.</div></div>
        <div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="gold-emblem">SL<span>✦</span></div><div className="floating-card card-top"><Package size={17}/><span><b>Many categories</b><small>One place to discover</small></span></div><div className="floating-card card-bottom"><Store size={17}/><span><b>Supplier network</b><small>Built on connections</small></span></div></div>
      </section>

      <section className="trust-strip"><div><b>01</b><span>Discover products</span></div><div><b>02</b><span>Connect with suppliers</span></div><div><b>03</b><span>Agree directly</span></div><div><b>04</b><span>Grow together</span></div></section>

      <section className="market-section" id="market"><div className="section-heading"><div><div className="eyebrow">THE MARKETPLACE</div><h2>Explore what's available</h2><p>Search the catalogue or browse by category.</p></div><span className="demo-tag">EARLY DEMO · SAMPLE LISTINGS</span></div>
        <div className="search-panel"><div className="search-input"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, suppliers or keywords..." /></div><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter category">{categories.map(c => <option key={c}>{c}</option>)}</select><select value={location} onChange={e => setLocation(e.target.value)} aria-label="Filter location">{['All Zambia','Kitwe','Lusaka','Ndola'].map(c => <option key={c}>{c}</option>)}</select></div>
        <div className="category-pills">{categories.map(c => <button key={c} className={category === c ? 'pill active' : 'pill'} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{filtered.map((p, i) => <article className="product-card" key={p.id}><div className={`product-visual visual-${i % 6}`}><span className="visual-symbol">{p.category === 'Electronics' ? '⌁' : p.category === 'Fashion' ? '◇' : p.category === 'Agriculture' ? '✳' : p.category === 'Construction' ? '▧' : p.category === 'Home & Furniture' ? '⌂' : '⚙'}</span>{p.badge && <span className="product-badge">{p.badge}</span>}<span className="category-label">{p.category}</span></div><div className="product-info"><div className="product-meta"><span><MapPin size={12}/>{p.location}</span><span>Supplier listing</span></div><h3>{p.name}</h3><p className="supplier-name">{p.supplier}</p><div className="product-bottom"><b>{p.price}</b><button onClick={() => contact(p)} className="contact-btn"><MessageCircle size={15}/> Enquire</button></div></div></article>)}</div>
        {filtered.length === 0 && <div className="empty"><ShoppingBag size={30}/><h3>No matching listings</h3><p>Try another search or category.</p><button className="secondary-btn" onClick={() => {setQuery('');setCategory('All categories');setLocation('All Zambia')}}>Clear filters</button></div>}
      </section>

      <section className="supplier-banner" id="suppliers"><div><div className="eyebrow">FOR BUSINESSES & INDEPENDENT SELLERS</div><h2>Have products to sell?</h2><p>Put your products in front of potential buyers. Start by submitting a listing and connecting directly.</p></div><button className="primary-btn" onClick={() => setShowForm(true)}>List your product <ArrowUpRight size={17}/></button></section>
      <section className="how-section" id="how"><div className="eyebrow">SIMPLE BY DESIGN</div><h2>Commerce starts with a connection.</h2><div className="steps"><div><span>01</span><h3>Find</h3><p>Browse categories and discover products from suppliers.</p></div><div><span>02</span><h3>Connect</h3><p>Send an enquiry and discuss availability, price and terms.</p></div><div><span>03</span><h3>Agree</h3><p>Buyer and supplier arrange the transaction directly.</p></div></div></section>
    </main>

    <footer><a className="brand" href="#home"><span className="crest">SL</span><span>SAINT <b>LUX</b><small>MARKETPLACE</small></span></a><p>We Don't Follow. We Create.</p><small>© 2026 SAINT LUX Marketplace · Prototype</small></footer>

    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><section className="listing-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowForm(false)} aria-label="Close"><X/></button><div className="eyebrow">SUPPLIER CENTRE</div><h2>Submit a product listing</h2><p className="modal-intro">This prototype saves your listing on this device only. Public supplier accounts and cloud publishing come in the next development stage.</p><form onSubmit={publish}><label>Product name<input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="e.g. Solar panels"/></label><div className="form-row"><label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.slice(1).map(c => <option key={c}>{c}</option>)}</select></label><label>Price (ZMW)<input value={form.price} onChange={e => setForm({...form,price:e.target.value})} placeholder="e.g. K1,200"/></label></div><div className="form-row"><label>Supplier / business name<input required value={form.supplier} onChange={e => setForm({...form,supplier:e.target.value})} placeholder="Business name"/></label><label>Town / city<input value={form.location} onChange={e => setForm({...form,location:e.target.value})} placeholder="e.g. Kitwe"/></label></div><label>WhatsApp number<input required value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} placeholder="Include country code, e.g. 260..."/></label><label>Product details<textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="Condition, quantity, delivery options..." rows={3}/></label><button className="primary-btn submit-btn" type="submit">Add demo listing <ArrowUpRight size={17}/></button></form></section></div>}
  </div>;
}
