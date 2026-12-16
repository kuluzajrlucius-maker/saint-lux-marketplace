
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Search, ShoppingBag, Store, User, LogOut, Plus,
  Menu, X, ShieldCheck, ArrowRight, MapPin,
  Package, LayoutDashboard
} from 'lucide-react';
import { supabase } from './supabase';

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price_zmw: number | null;
  city: string;
};

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [role, setRole] = useState<'buyer' | 'supplier'>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState<'home' | 'sell'>('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');

  const userRole = session?.user?.user_metadata?.role || 'buyer';

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    );

    loadProducts();

    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name');

    if (!error && data) setProducts(data as Product[]);
  }

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              display_name: name,
              role
            }
          }
        });

        if (error) throw error;

        setMessage('Account created. Check your email to confirm your address.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    if (!session?.user) return;

    setLoading(true);
    setMessage('');

    const { error } = await supabase.from('products').insert({
      name: productName,
      category: productCategory,
      description,
      price_zmw: price ? Number(price) : null,
      city,
      supplier_id: session.user.id
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Your product has been submitted.');
      setProductName('');
      setProductCategory('');
      setDescription('');
      setPrice('');
      setCity('');
      await loadProducts();
      setPage('home');
    }

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setPage('home');
  }

  const categories = [
    'All', 'Fashion', 'Electronics', 'Home',
    'Beauty', 'Food', 'Other'
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      `${product.name} ${product.description} ${product.city}`
        .toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' ||
      product.category.toLowerCase() === category.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  if (!session) {
    return (
      <main className="auth-page">
        <style>{styles}</style>
        <div className="auth-glow" />
        <div className="auth-card">
          <div className="brand-mark">SL</div>
          <div className="eyebrow">THE MARKETPLACE</div>
          <h1>SAINT <span>LUX.</span></h1>
          <p className="muted">A new standard of buying and selling.</p>

          <div className="auth-tabs">
            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => setMode('register')}
            >Create account</button>
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
            >Sign in</button>
          </div>

          <form onSubmit={handleAuth}>
            {mode === 'register' && (
              <>
                <label>YOUR NAME</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
                <label>ACCOUNT TYPE</label>
                <div className="role-choice">
                  <button
                    type="button"
                    className={role === 'buyer' ? 'selected' : ''}
                    onClick={() => setRole('buyer')}
                  ><ShoppingBag size={17} /> Buyer</button>
                  <button
                    type="button"
                    className={role === 'supplier' ? 'selected' : ''}
                    onClick={() => setRole('supplier')}
                  ><Store size={17} /> Supplier</button>
                </div>
              </>
            )}

            <label>EMAIL ADDRESS</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />

            <label>PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={6}
              required
            />

            <button className="primary full" disabled={loading}>
              {loading ? 'PLEASE WAIT...' :
                mode === 'register' ? 'CREATE ACCOUNT' : 'SIGN IN'}
              <ArrowRight size={18} />
            </button>
          </form>

          {message && <div className="notice">{message}</div>}

          <div className="secure">
            <ShieldCheck size={16} />
            Secure account access
          </div>
          <p className="copyright">SAINT LUX © 2026</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app">
      <style>{styles}</style>

      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')}>
          <span className="brand-small">SL</span>
          <span>SAINT <b>LUX.</b></span>
        </button>

        <nav className={mobileMenu ? 'nav open' : 'nav'}>
          <button onClick={() => { setPage('home'); setMobileMenu(false); }}>
            Marketplace
          </button>
          {userRole === 'supplier' && (
            <button onClick={() => { setPage('sell'); setMobileMenu(false); }}>
              Sell a product
            </button>
          )}
          <button onClick={logout}>Sign out</button>
        </nav>

        <div className="top-actions">
          <span className="account-label">
            <User size={15} /> {session.user.email}
          </span>
          <button className="menu-button" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {page === 'home' ? (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="eyebrow">WELCOME TO A NEW STANDARD</div>
              <h1>DISCOVER MORE.<br /><span>TRADE DIFFERENT.</span></h1>
              <p>
                Explore products, discover suppliers and connect
                with businesses through SAINT LUX.
              </p>
              <button className="primary" onClick={() =>
                document.getElementById('market')?.scrollIntoView({ behavior: 'smooth' })
              }>
                EXPLORE MARKETPLACE <ArrowRight size={18} />
              </button>
            </div>
            <div className="hero-symbol">SL<span>.</span></div>
            <div className="hero-line" />
          </section>

          <section className="trust-strip">
            <div><ShieldCheck /><span>Secure accounts</span></div>
            <div><Store /><span>Business discovery</span></div>
            <div><ShoppingBag /><span>Marketplace access</span></div>
          </section>

          <section className="market-section" id="market">
            <div className="section-heading">
              <div>
                <div className="eyebrow">EXPLORE THE COLLECTION</div>
                <h2>THE <span>MARKETPLACE</span></h2>
              </div>
              <div className="product-count">{filteredProducts.length} PRODUCTS</div>
            </div>

            <div className="search-bar">
              <Search size={19} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products, places and more..."
              />
            </div>

            <div className="categories">
              {categories.map(item => (
                <button
                  key={item}
                  className={category === item ? 'chosen' : ''}
                  onClick={() => setCategory(item)}
                >{item}</button>
              ))}
            </div>

            <div className="product-grid">
              {filteredProducts.map(product => (
                <article className="product-card" key={product.id}>
                  <div className="product-art">
                    <Package size={42} />
                    <span>SAINT LUX MARKET</span>
                  </div>
                  <div className="product-info">
                    <div className="product-category">{product.category}</div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="product-bottom">
                      <strong>
                        {product.price_zmw == null
                          ? 'Price on request'
                          : `K${Number(product.price_zmw).toLocaleString()}`}
                      </strong>
                      <span><MapPin size={13} /> {product.city}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="empty">
                <ShoppingBag size={34} />
                <h3>No products found</h3>
                <p>Try another search or category. New listings will appear here.</p>
              </div>
            )}
          </section>

          {userRole === 'supplier' && (
            <section className="supplier-banner">
              <div>
                <div className="eyebrow">FOR SUPPLIERS</div>
                <h2>YOUR BUSINESS.<br /><span>YOUR SHOWCASE.</span></h2>
                <p>Bring your products to the SAINT LUX marketplace.</p>
              </div>
              <button className="primary" onClick={() => setPage('sell')}>
                LIST A PRODUCT <Plus size={18} />
              </button>
            </section>
          )}
        </>
      ) : (
        <section className="sell-section">
          <div className="eyebrow">SUPPLIER STUDIO</div>
          <h1>LIST A <span>PRODUCT.</span></h1>
          <p className="muted">Add a product to your marketplace catalogue.</p>

          <form className="sell-form" onSubmit={handleAddProduct}>
            <label>PRODUCT NAME</label>
            <input value={productName} onChange={e => setProductName(e.target.value)} required />

            <label>CATEGORY</label>
            <select value={productCategory} onChange={e => setProductCategory(e.target.value)} required>
              <option value="">Choose a category</option>
              {categories.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <label>DESCRIPTION</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} required />

            <label>PRICE IN ZMW (OPTIONAL)</label>
            <input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} />

            <label>CITY</label>
            <input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Lusaka" required />

            <button className="primary full" disabled={loading}>
              {loading ? 'SUBMITTING...' : 'PUBLISH PRODUCT'} <ArrowRight size={18} />
            </button>
            {message && <div className="notice">{message}</div>}
          </form>
        </section>
      )}

      <footer className="footer">
        <div className="footer-brand">SAINT <span>LUX.</span></div>
        <p>We Don’t Follow. We Create.</p>
        <span>© 2026 SAINT LUX MARKETPLACE</span>
      </footer>
    </main>
  );
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

:root { font-family:'DM Sans',sans-serif; color:#f5f5f5; background:#090909; }
* { box-sizing:border-box; }
body { margin:0; background:#090909; }
button,input,textarea,select { font:inherit; }
button { cursor:pointer; }
.auth-page { min-height:100vh; display:grid; place-items:center; padding:24px; position:relative; overflow:hidden; background:radial-gradient(ellipse at 50% 0%,#45101b 0%,#16090d 36%,#080808 75%); }
.auth-glow { position:absolute; width:300px; height:300px; border-radius:50%; background:#d20b38; filter:blur(150px); opacity:.17; }
.auth-card { width:100%; max-width:440px; padding:38px; border:1px solid #373033; border-radius:18px; background:#111011ee; position:relative; box-shadow:0 25px 100px #0009; }
.brand-mark { width:48px; height:48px; display:grid; place-items:center; border:1px solid #d20b38; color:#ed1748; font-family:'Space Grotesk'; font-weight:700; font-size:20px; margin-bottom:28px; }
.eyebrow { color:#e31a48; font-size:10px; font-weight:700; letter-spacing:3px; margin-bottom:12px; }
.auth-card h1,.hero h1,.sell-section h1 { font-family:'Space Grotesk',sans-serif; font-size:38px; letter-spacing:-2px; margin:0; }
h1 span,h2 span,.brand b,.footer-brand span { color:#e51b49; }
.muted { color:#929092; font-size:13px; }
.auth-tabs { display:flex; gap:8px; margin:28px 0; padding:5px; border-radius:8px; background:#1c1a1b; }
.auth-tabs button { flex:1; padding:12px 6px; color:#999; background:transparent; border:0; border-radius:6px; font-size:12px; }
.auth-tabs button.active { background:#d20b38; color:white; }
label { display:block; margin:18px 0 8px; color:#aaa; font-size:10px; font-weight:700; letter-spacing:1.5px; }
input,textarea,select { width:100%; padding:14px; color:#fff; background:#191718; border:1px solid #393336; border-radius:7px; outline:none; }
input:focus,textarea:focus,select:focus { border-color:#df1746; }
.role-choice { display:flex; gap:10px; }
.role-choice button { flex:1; display:flex; align-items:center; justify-content:center; gap:8px; padding:13px; background:#191718; color:#aaa; border:1px solid #393336; border-radius:7px; }
.role-choice button.selected { border-color:#e51b49; color:#fff; background:#39101c; }
.primary { display:inline-flex; justify-content:center; align-items:center; gap:12px; padding:15px 20px; color:white; background:#d20b38; border:1px solid #e51b49; border-radius:6px; font-size:11px; font-weight:700; letter-spacing:1px; transition:.2s; }
.primary:hover { background:#f0184c; transform:translateY(-1px); }
.primary:disabled { opacity:.6; cursor:wait; }
.full { width:100%; margin-top:24px; }
.notice { margin-top:16px; padding:12px; color:#ffb4c5; background:#35101b; border:1px solid #702039; border-radius:6px; font-size:12px; overflow-wrap:anywhere; }
.secure { display:flex; justify-content:center; align-items:center; gap:8px; margin-top:25px; color:#888; font-size:11px; }
.secure svg { color:#e51b49; }
.copyright { text-align:center; margin:28px 0 0; color:#666; font-size:9px; letter-spacing:2px; }
.topbar { min-height:76px; display:flex; align-items:center; justify-content:space-between; gap:20px; padding:0 6%; border-bottom:1px solid #292326; background:#0c0b0c; position:sticky; top:0; z-index:10; }
.brand { display:flex; align-items:center; gap:12px; background:none; border:0; color:white; font-family:'Space Grotesk'; font-size:17px; font-weight:700; letter-spacing:1px; }
.brand-small { display:grid; place-items:center; width:34px; height:34px; border:1px solid #d20b38; color:#e51b49; }
.nav { display:flex; align-items:center; gap:28px; }
.nav button { background:none; border:0; color:#aaa; font-size:12px; }
.nav button:hover { color:#ed1748; }
.top-actions { display:flex; align-items:center; gap:14px; }
.account-label { display:flex; align-items:center; gap:7px; color:#aaa; font-size:10px; max-width:180px; overflow:hidden; }
.menu-button { display:none; background:none; color:white; border:0; }
.hero { min-height:440px; padding:100px 9%; position:relative; overflow:hidden; background:linear-gradient(100deg,#100b0d 0%,#1b0a10 55%,#090909 100%); }
.hero-content { position:relative; z-index:2; max-width:600px; }
.hero h1 { font-size:clamp(38px,7vw,66px); line-height:1.04; margin:20px 0; }
.hero p { max-width:440px; color:#aaa; font-size:14px; line-height:1.8; margin-bottom:28px; }
.hero-symbol { position:absolute; right:10%; top:50%; transform:translateY(-50%); font-family:'Space Grotesk'; font-size:clamp(130px,25vw,300px); font-weight:700; color:#ffffff08; letter-spacing:-20px; }
.hero-symbol span { color:#e51b491a; }
.hero-line { position:absolute; width:2px; height:70%; right:8%; top:15%; background:linear-gradient(transparent,#d20b38,transparent); }
.trust-strip { display:flex; justify-content:center; flex-wrap:wrap; gap:50px; padding:22px; border-top:1px solid #292326; border-bottom:1px solid #292326; background:#101010; }
.trust-strip div { display:flex; align-items:center; gap:10px; color:#aaa; font-size:11px; }
.trust-strip svg { width:17px; color:#e51b49; }
.market-section { padding:75px 8%; }
.section-heading { display:flex; justify-content:space-between; align-items:end; gap:20px; margin-bottom:28px; }
.section-heading h2,.supplier-banner h2 { margin:0; font-family:'Space Grotesk'; font-size:30px; letter-spacing:-1px; }
.product-count { color:#888; font-size:10px; letter-spacing:1px; }
.search-bar { display:flex; align-items:center; gap:12px; padding:0 16px; border:1px solid #373033; background:#151314; border-radius:7px; }
.search-bar svg { color:#e51b49; flex-shrink:0; }
.search-bar input { border:0; background:transparent; padding:16px 0; }
.categories { display:flex; flex-wrap:wrap; gap:9px; margin:20px 0 30px; }
.categories button { padding:9px 16px; border:1px solid #383235; border-radius:30px; color:#aaa; background:#141213; font-size:11px; }
.categories button.chosen { color:white; background:#d20b38; border-color:#d20b38; }
.product-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; }
.product-card { border:1px solid #302a2d; border-radius:9px; overflow:hidden; background:#121112; }
.product-art { height:170px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; color:#e51b49; background:radial-gradient(circle at center,#35101c,#171114 65%,#101010); }
.product-art span { font-size:8px; letter-spacing:3px; color:#9a737d; }
.product-info { padding:18px; }
.product-category { color:#e51b49; font-size:9px; text-transform:uppercase; letter-spacing:2px; }
.product-info h3 { font-family:'Space Grotesk'; font-size:17px; margin:9px 0; }
.product-info p { min-height:36px; color:#999; font-size:11px; line-height:1.6; }
.product-bottom { display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:14px; border-top:1px solid #302a2d; }
.product-bottom strong { color:#fff; font-size:13px; }
.product-bottom span { display:flex; align-items:center; gap:4px; color:#999; font-size:10px; }
.empty { padding:60px 20px; text-align:center; color:#888; }
.empty svg { color:#d20b38; }
.empty h3 { color:#eee; }
.empty p { font-size:12px; }
.supplier-banner { display:flex; align-items:center; justify-content:space-between; gap:20px; margin:0 8% 70px; padding:38px; border:1px solid #5a1b2d; border-radius:10px; background:linear-gradient(110deg,#240b13,#121011); }
.supplier-banner p { color:#aaa; font-size:12px; }
.sell-section { max-width:650px; margin:70px auto; padding:0 24px; }
.sell-section h1 { font-size:42px; }
.sell-form { margin-top:30px; padding:28px; border:1px solid #393033; border-radius:10px; background:#121112; }
.sell-form textarea { min-height:110px; resize:vertical; }
.footer { padding:35px 8%; border-top:1px solid #292326; text-align:center; color:#777; }
.footer-brand { color:#eee; font-family:'Space Grotesk'; font-size:19px; font-weight:700; letter-spacing:2px; }
.footer p { font-size:12px; }
.footer span { font-size:9px; letter-spacing:2px; }
@media(max-width:760px) {
  .auth-card { padding:27px 22px; }
  .topbar { padding:0 18px; }
  .account-label { display:none; }
  .menu-button { display:block; }
  .nav { display:none; position:absolute; top:75px; left:0; right:0; padding:20px; flex-direction:column; align-items:stretch; gap:20px; background:#111; border-bottom:1px solid #393033; }
  .nav.open { display:flex; }
  .nav button { text-align:left; padding:8px; }
  .hero { min-height:390px; padding:80px 7%; }
  .hero-symbol { right:-5%; opacity:.6; }
  .trust-strip { gap:18px; justify-content:flex-start; padding:20px 7%; }
  .market-section { padding:55px 6%; }
  .section-heading { align-items:start; flex-direction:column; }
  .product-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .product-art { height:125px; }
  .product-info { padding:12px; }
  .product-info h3 { font-size:14px; }
  .product-bottom { align-items:flex-start; flex-direction:column; }
  .supplier-banner { margin:0 6% 50px; padding:25px; align-items:flex-start; flex-direction:column; }
}
@media(max-width:420px) {
  .product-grid { grid-template-columns:1fr; }
  .product-art { height:155px; }
  .hero h1 { font-size:37px; }
}
`;
