import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Box, Check, CircleUserRound,
  Clock3, Coffee, CreditCard, Leaf, LogOut, Menu, Minus, Package, Plus, Search, ShieldCheck,
  ShoppingBag, Sparkles, Sprout, Trash2, Truck, Users, X,
} from './icons.jsx';
import api, { assetUrl, messageFrom } from './api.js';
import teaLogo from '../Images/WhatsApp Image 2026-12-08 at 2.45.01 PM.jpeg';

const money = (value) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(value || 0);
const photo = (url) => assetUrl(url);
const initialProduct = { name: '', category: '', description: '', price: '', stock: '', weight: '', imageUrl: '' };
const authSlides = [
  {
    eyebrow: 'CEYLON / FIELD NOTES 01',
    title: 'Find your own kind of calm.',
    text: 'A thoughtful cup begins with leaves grown slowly in the highlands.',
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=85',
  },
  {
    eyebrow: 'CEYLON / FIELD NOTES 02',
    title: 'Rooted in the green hills.',
    text: 'Meet small-batch teas, gathered with care and packed close to the source.',
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=1400&q=85',
  },
  {
    eyebrow: 'CEYLON / FIELD NOTES 03',
    title: 'Make room for a better ritual.',
    text: 'Choose a blend for the morning, the pause, and everything in between.',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1400&q=85',
  },
];

function App() {
  const [user, setUser] = useState(null);
  const [adminSetupAvailable, setAdminSetupAvailable] = useState(false);
  const [authEmail, setAuthEmail] = useState('admin@gmail.com');
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('verdant-cart') || '[]');
      return Array.isArray(saved) ? saved.filter((item) => item?._id && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    } catch { return []; }
  });
  const [page, setPage] = useState('shop');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ products: 0, pendingOrders: 0, customers: 0 });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [selected, setSelected] = useState(null);
  const [checkout, setCheckout] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All teas');
  const [productForm, setProductForm] = useState(initialProduct);
  const [productImage, setProductImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [editingId, setEditingId] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);

  const notify = (message) => { setError(''); setNotice(message); window.setTimeout(() => setNotice(''), 3500); };
  const report = (problem) => { setNotice(''); setError(problem); window.setTimeout(() => setError(''), 6000); };
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    localStorage.setItem('verdant-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let active = true;
    api.get('/auth/session')
      .then(({ data }) => {
        if (!active) return;
        setUser(data.user);
        setAdminSetupAvailable(data.adminSetupAvailable);
      })
      .catch((problem) => {
        if (active) report(messageFrom(problem));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!productImage) {
      setImagePreview('');
      return undefined;
    }
    const previewUrl = URL.createObjectURL(productImage);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [productImage]);

  const loadProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data.products);
    } catch (problem) {
      setProducts([]);
      report(messageFrom(problem));
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [overview, ordersResponse, usersResponse] = await Promise.all([
        api.get('/admin/overview'), api.get('/orders'), api.get('/admin/users'),
      ]);
      setStats(overview.data.stats);
      setOrders(ordersResponse.data.orders);
      setUsers(usersResponse.data.users);
    } catch (problem) {
      report(messageFrom(problem));
    }
  }, []);

  const loadCustomerOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/orders/mine');
      setOrders(data.orders);
    } catch (problem) {
      report(messageFrom(problem));
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);
  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') loadAdminData();
    if (user.role === 'customer') loadCustomerOrders();
  }, [user, loadAdminData, loadCustomerOrders]);

  const displayedProducts = products;
  const categories = useMemo(() => ['All teas', ...new Set(displayedProducts.map((item) => item.category).filter(Boolean))], [displayedProducts]);
  const filteredProducts = displayedProducts.filter((product) =>
    (category === 'All teas' || product.category === category)
      && `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query.toLowerCase()));

  const addToCart = (product, quantity) => {
    if (user?.role === 'admin') {
      report('Administrator accounts cannot add tea to a cart.');
      return;
    }
    const alreadyInCart = cart.some((item) => item._id === product._id);
    if (!alreadyInCart && cart.length >= 25) {
      report('A cart can contain up to 25 different tea packets.');
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => item._id === product._id);
      const nextQuantity = Math.min(product.stock, (existing?.quantity || 0) + quantity);
      if (existing) return current.map((item) => item._id === product._id ? { ...product, quantity: nextQuantity } : item);
      return [...current, { ...product, quantity: nextQuantity }];
    });
    setSelected(null);
    notify(`${product.name} added to your cart.`);
  };

  const changeCartQuantity = (productId, quantity) => {
    setCart((current) => current.map((item) => item._id === productId
      ? { ...item, quantity: Math.max(1, Math.min(item.stock, quantity)) }
      : item));
  };

  const removeFromCart = (productId) => {
    setCart((current) => current.filter((item) => item._id !== productId));
  };

  const proceedToCheckout = () => {
    if (user?.role === 'admin') {
      setCartOpen(false);
      report('Administrator accounts cannot place customer orders.');
      return;
    }
    if (!cart.length) return;
    setCartOpen(false);
    setCheckout(true);
    nav('checkout');
  };

  const logout = () => {
    localStorage.removeItem('verdant-token');
    localStorage.removeItem('verdant-user');
    setUser(null);
    setCart([]);
    setPage('shop');
    setOrders([]);
    setUsers([]);
    setCheckout(false);
    setCartOpen(false);
    setSelected(null);
    setAuthOpen(false);
    notify('You have been signed out.');
  };

  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const payload = { email: form.get('email'), password: form.get('password') };
      if (authMode !== 'login') payload.name = form.get('name');
      const route = authMode === 'admin-setup' ? 'admin-setup' : authMode;
      const { data } = await api.post(`/auth/${route}`, payload);
      localStorage.setItem('verdant-token', data.token);
      localStorage.setItem('verdant-user', JSON.stringify(data.user));
      setUser(data.user);
      if (data.user.role === 'admin') setAdminSetupAvailable(false);
      setPage(data.user.role === 'admin' ? 'admin' : checkout && cart.length ? 'checkout' : 'shop');
      setAuthOpen(false);
      notify(`Welcome${data.user.name ? `, ${data.user.name.split(' ')[0]}` : ''}!`);
    } catch (problem) {
      report(messageFrom(problem));
    } finally { setBusy(false); }
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      await api.post('/orders', {
        items: cart.map((item) => ({ productId: item._id, quantity: item.quantity })),
        shippingAddress: form.get('address'),
        ...(!customer ? {
          guest: {
            name: form.get('name'),
            phone: form.get('phone'),
            email: form.get('email'),
          },
        } : {}),
      });
      setCart([]);
      setCheckout(false);
      if (customer) {
        setPage('orders');
        await Promise.all([loadProducts(), loadCustomerOrders()]);
      } else {
        setPage('shop');
        await loadProducts();
      }
      notify('Order placed! Payment is due on delivery.');
    } catch (problem) {
      report(messageFrom(problem));
    } finally { setBusy(false); }
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = new FormData();
    ['name', 'category', 'description', 'price', 'stock', 'weight'].forEach((field) => {
      payload.append(field, productForm[field]);
    });
    if (productImage) payload.append('image', productImage);
    try {
      if (editingId) await api.patch(`/products/${editingId}`, payload);
      else await api.post('/products', payload);
      setProductForm(initialProduct);
      setProductImage(null);
      setEditingId('');
      await Promise.all([loadProducts(), loadAdminData()]);
      notify(editingId ? 'Tea packet updated.' : 'Tea packet added to the collection.');
    } catch (problem) {
      report(messageFrom(problem));
    } finally { setBusy(false); }
  };

  const editProduct = (product) => {
    setProductForm({
      name: product.name, category: product.category, description: product.description,
      price: product.price, stock: product.stock, weight: product.weight, imageUrl: product.imageUrl || '',
    });
    setProductImage(null);
    setEditingId(product._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectProductImage = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > 5 * 1024 * 1024) {
      report('Choose an image that is 5 MB or smaller.');
      event.target.value = '';
      return;
    }
    setProductImage(file);
  };

  const removeProduct = async (id) => {
    if (!window.confirm('Remove this tea packet from the shop?')) return;
    try {
      await api.delete(`/products/${id}`);
      await Promise.all([loadProducts(), loadAdminData()]);
      notify('Tea packet removed.');
    } catch (problem) { report(messageFrom(problem)); }
  };

  const updateOrder = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      await Promise.all([loadAdminData(), loadProducts()]);
      notify(status === 'accepted' ? 'Order accepted.' : 'Order cancelled and reserved stock released.');
    } catch (problem) { report(messageFrom(problem)); }
  };

  const removeUser = async (id) => {
    if (!window.confirm('Remove this customer account? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      await loadAdminData();
      notify('Customer account removed.');
    } catch (problem) { report(messageFrom(problem)); }
  };

  const nav = (nextPage) => {
    const adminPages = ['admin', 'admin-orders', 'manage', 'customers'];
    if (nextPage === 'orders' && user?.role !== 'customer') {
      if (!user) {
        setAuthMode('login');
        setAuthOpen(true);
      } else {
        report('Customer accounts are required to view order history.');
      }
      return;
    }
    if (nextPage === 'checkout' && user?.role === 'admin') {
      report('Administrator accounts cannot place customer orders.');
      return;
    }
    if (adminPages.includes(nextPage) && user?.role !== 'admin') {
      if (!user) {
        setAuthMode('login');
        setAuthOpen(true);
      } else {
        report('Administrator access is required.');
      }
      return;
    }
    setPage(nextPage);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const customer = user?.role === 'customer';
  const admin = user?.role === 'admin';
  const isRegistering = authMode === 'register';
  const isAdminSetup = authMode === 'admin-setup';

  return (
    <div className="app-shell">
      <div className="announcement"><Sprout size={14} /> Small-batch teas, thoughtfully packed at the source <span>Free delivery on orders over LKR 1,500</span></div>
      <header className="site-header">
        <button className="brand" onClick={() => nav('shop')} aria-label="Ceylon Crown Tea home">
          <img className="brand-logo" src={teaLogo} alt="Ceylon Crown Tea" />
        </button>
        <nav className={`main-nav ${mobileMenu ? 'nav-open' : ''}`}>
          <button className={page === 'shop' ? 'active' : ''} onClick={() => nav('shop')}>The collection</button>
          {customer && <button className={page === 'orders' ? 'active' : ''} onClick={() => nav('orders')}>My orders</button>}
          {admin && <>
            <button className={page === 'admin' ? 'active' : ''} onClick={() => nav('admin')}>Overview</button>
            <button className={page === 'manage' ? 'active' : ''} onClick={() => nav('manage')}>Tea packets</button>
            <button className={page === 'admin-orders' ? 'active' : ''} onClick={() => nav('admin-orders')}>Orders {stats.pendingOrders > 0 && <span className="nav-count">{stats.pendingOrders}</span>}</button>
            <button className={page === 'customers' ? 'active' : ''} onClick={() => nav('customers')}>Customers</button>
          </>}
        </nav>
        <div className="header-actions">
          {(customer || !user) && <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}><ShoppingBag size={17} /><span>Cart</span><strong>{cartCount}</strong></button>}
          {user ? <><span className="user-greeting"><CircleUserRound size={17} /> {user.name.split(' ')[0]}</span><button className="icon-btn" onClick={logout} title="Sign out"><LogOut size={18} /></button></>
            : <button className="login-link" onClick={() => { setAuthMode('login'); setAuthOpen(true); }}>Sign in <ArrowRight size={15} /></button>}
        </div>
        <button className="mobile-toggle" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle navigation">{mobileMenu ? <X /> : <Menu />}</button>
      </header>

      <main>
        {page === 'shop' && <>
          <section className="hero">
            <div className="hero-art" aria-hidden="true">
              <span className="hero-coordinate">06° 55' N <i> / </i> 80° 45' E</span>
              <span className="hero-orbit hero-orbit-one" />
              <span className="hero-orbit hero-orbit-two" />
              <span className="hero-sun" />
              <div className="tea-tin">
                <span className="tea-tin-lid" />
                <div className="tea-tin-label">
                  <small>CEYLON CROWN</small>
                  <strong>NO. 07</strong>
                  <span>HIGH-GROWN<br />BLACK TEA</span>
                  <i>FIELD HARVEST</i>
                </div>
              </div>
              <span className="hero-leaf hero-leaf-one" />
              <span className="hero-leaf hero-leaf-two" />
              <span className="hero-art-note">HARVEST<br />01 / 26</span>
            </div>
            <div className="hero-content">
              <span className="eyebrow"><span /> A little more ritual, every day</span>
              <h1>Good tea.<br /><em>Good things.</em></h1>
              <p>Picked with care. Packed at the source.<br />Made for the moments that matter.</p>
              <button className="button button-cream" onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}>Explore our teas <ArrowDown size={16} /></button>
              <div className="hero-note"><span className="note-line" /> FROM GARDEN TO CUP, ALWAYS</div>
            </div>
            <div className="hero-stamp"><Leaf size={16} /> ROOTED IN THE HIGHLANDS <span>·</span> MADE WITH INTENTION</div>
          </section>
          <section className="promise-row">
            <div><Sprout /><span><b>Grown with care</b><small>From gardens we know</small></span></div>
            <div><Sparkles /><span><b>Fresh, always</b><small>Packed in small batches</small></span></div>
            <div><Truck /><span><b>At your doorstep</b><small>Thoughtful delivery</small></span></div>
            <div><BadgeCheck /><span><b>Good by nature</b><small>Nothing unnecessary</small></span></div>
          </section>
          <section className="collection section-wrap" id="collection">
            <div className="section-heading">
              <div><span className="eyebrow dark-eyebrow">THE CEYLON CROWN COLLECTION</span><h2>Find your <em>favourite.</em></h2></div>
              <p>From first-light brews to winding-down cups.<br />There is a little something for every kind of day.</p>
            </div>
            <div className="collection-tools">
              <div className="category-list">{categories.map((item) => <button key={item} className={category === item ? 'category active-category' : 'category'} onClick={() => setCategory(item)}>{item}</button>)}</div>
              <label className="search-box"><Search size={16} /><input placeholder="Find your tea..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            </div>
            <div className="product-grid">
              {filteredProducts.map((product, index) => <article className="product-card" key={product._id}>
                <button className="product-photo" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}>
                  {photo(product.imageUrl) ? <img src={photo(product.imageUrl)} alt={product.name} loading="lazy" /> : <div className={`photo-placeholder tint-${index % 3}`}><Leaf size={48} /></div>}
                  <span className="product-tag">{product.category}</span>
                  {product.stock === 0 && <span className="sold-out-tag">Sold out</span>}
                  <span className="photo-arrow"><ArrowRight size={17} /></span>
                </button>
                <div className="product-copy"><div><h3>{product.name}</h3><span>{product.weight} <i>·</i> {product.category}</span></div><b>{money(product.price)}</b></div>
                <p className="product-description">{product.description}</p>
                <button className="text-link" onClick={() => setSelected(product)} disabled={product.stock === 0}>Discover this tea <ArrowRight size={15} /></button>
              </article>)}
              {!filteredProducts.length && <div className="empty-state">{products.length ? 'No teas match that search. Try another blend.' : 'The tea shelf is being prepared. Check back soon for the first fresh harvest.'}</div>}
            </div>
            <div className="collection-foot"><span>MADE IN SMALL BATCHES, JUST FOR YOU</span><span>{displayedProducts.length} thoughtfully chosen blends</span></div>
          </section>
          <section className="story-banner">
            <div className="story-photo" aria-hidden="true">
              <span className="story-coordinate">FIELD NOTES / 06.55 N</span>
              <span className="story-contour contour-one" />
              <span className="story-contour contour-two" />
              <span className="story-leaf-mark" />
              <span className="story-edition">CEYLON<br />FIELD ATLAS<br /><b>VOL. 01</b></span>
            </div>
            <div><span className="eyebrow dark-eyebrow">A BETTER KIND OF CUP</span><h2>From the hills.<br /><em>With heart.</em></h2><p>We work with growers who believe the best things take time. Every leaf tells a story of the hands, the soil and the season behind it.</p><button className="text-link" onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}>Find your next cup <ArrowRight size={15} /></button></div>
          </section>
        </>}

        {page === 'checkout' && checkout && <section className="page-section checkout-page">
          <button className="back-link" onClick={() => { setCheckout(false); setPage('shop'); }}><ArrowLeft size={16} /> Back to the collection</button>
          <div className="checkout-layout">
            <div><span className="eyebrow dark-eyebrow">ONE LAST THING</span><h1>Make it <em>yours.</em></h1><p className="muted-intro">A few details and your next favourite cup is on its way.</p>
              <form className="panel-form" onSubmit={submitOrder}>
                {!customer && <>
                  <label>Your name<input name="name" required minLength="2" maxLength="80" autoComplete="name" placeholder="Full name" /></label>
                  <label>Contact phone<input name="phone" type="tel" required maxLength="30" autoComplete="tel" placeholder="+94 77 123 4567" /></label>
                  <label>Email address <span className="optional">optional</span><input name="email" type="email" maxLength="254" autoComplete="email" placeholder="you@example.com" /></label>
                </>}
                <label>Delivery address<textarea name="address" placeholder="Street, area, city, PIN code" required minLength="8" rows="4" /></label>
                <div className="payment-choice"><span className="payment-icon"><CreditCard size={19} /></span><span><b>Cash on delivery</b><small>Pay in cash when your tea arrives</small></span><Check size={18} /></div>
                <button className="button button-green full-button" disabled={busy}>{busy ? 'Placing your order…' : 'Place my order'} <ArrowRight size={16} /></button>
                <p className="fine-print"><ShieldCheck size={14} /> Your order is reserved securely. No payment is collected online.</p>
              </form>
            </div>
            <aside className="order-summary"><span className="eyebrow dark-eyebrow">YOUR LITTLE PARCEL</span>{cart.map((item) => <div className="checkout-cart-item" key={item._id}><div className="summary-product">{photo(item.imageUrl) ? <img src={photo(item.imageUrl)} alt="" /> : <div className="summary-placeholder"><Leaf /></div>}<div><b>{item.name}</b><small>{item.weight} · {money(item.price)} each</small></div></div><div className="quantity-stepper"><span>Quantity</span><div><button disabled={item.quantity <= 1} onClick={() => changeCartQuantity(item._id, item.quantity - 1)}><Minus size={14} /></button><b>{item.quantity}</b><button disabled={item.quantity >= item.stock} onClick={() => changeCartQuantity(item._id, item.quantity + 1)}><Plus size={14} /></button></div></div><button className="remove-cart-item" onClick={() => removeFromCart(item._id)}>Remove</button></div>)}<div className="summary-total"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><p>Delivery charges calculated at the door, where applicable.</p></aside>
          </div>
        </section>}

        {page === 'orders' && <section className="page-section customer-account-page">
          <div className="dashboard-title"><span className="eyebrow dark-eyebrow">YOUR TEA, ON ITS WAY</span><h1>My <em>orders.</em></h1><p>Keep an eye on your parcels, from our packing table to your doorstep.</p></div>
          <div className="customer-profile-card">
            <div className="customer-profile-avatar" aria-hidden="true">{(user?.name?.trim()?.[0] || user?.email?.trim()?.[0] || 'T').toUpperCase()}</div>
            <div className="customer-profile-main"><span className="profile-kicker">YOUR PROFILE</span><h2>{user?.name || 'Tea customer'}</h2><div className="customer-profile-email"><span>EMAIL ADDRESS</span><strong>{user?.email || 'Email address not available'}</strong></div></div>
            <div className="customer-profile-note"><span>ACCOUNT TYPE</span><strong>Ceylon Crown customer</strong><small>Your tea orders, all in one place.</small></div>
          </div>
          <div className="customer-orders-heading"><div><span className="eyebrow dark-eyebrow">YOUR ORDER HISTORY</span><h2>Parcels you've placed</h2></div><span className="customer-orders-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
          <OrderList orders={orders} admin={false} onUpdate={updateOrder} />
        </section>}

        {page === 'admin' && <section className="page-section admin-page">
          <div className="dashboard-title admin-title"><div><span className="eyebrow dark-eyebrow">YOUR LITTLE TEA EMPIRE</span><h1>Good morning, <em>{user?.name.split(' ')[0]}.</em></h1><p>Here is what is happening at the shop today.</p></div><button className="button button-green" onClick={() => { setProductForm(initialProduct); setProductImage(null); setEditingId(''); nav('manage'); }}> <Plus size={17} /> Add a tea packet</button></div>
          <div className="stat-grid"><Stat icon={<Package />} label="Tea packets" value={stats.products} detail="In the collection" /><Stat icon={<Clock3 />} label="Pending orders" value={stats.pendingOrders} detail="Ready for your review" warm /><Stat icon={<Users />} label="Customers" value={stats.customers} detail="Growing with every cup" /></div>
          <div className="table-panel"><div className="table-heading"><div><span className="eyebrow dark-eyebrow">FRESH OFF THE PRESS</span><h2>Recent orders</h2></div><button className="text-link" onClick={() => nav('admin-orders')}>All orders <ArrowRight size={15} /></button></div><OrderList orders={orders.slice(0, 5)} admin onUpdate={updateOrder} compact /></div>
          <div className="admin-shortcuts"><button onClick={() => nav('manage')}><span><Box /></span><b>Manage tea packets</b><small>Add, edit or update stock</small><ArrowRight /></button><button onClick={() => nav('customers')}><span><Users /></span><b>Your customers</b><small>View and manage accounts</small><ArrowRight /></button></div>
        </section>}

        {page === 'admin-orders' && <section className="page-section"><div className="dashboard-title"><span className="eyebrow dark-eyebrow">THE SHOP FLOOR</span><h1>Order <em>book.</em></h1><p>Review incoming orders, and decide what ships next.</p></div><OrderList orders={orders} admin onUpdate={updateOrder} /></section>}

        {page === 'manage' && <section className="page-section">
          <div className="dashboard-title"><span className="eyebrow dark-eyebrow">THE TEA SHELF</span><h1>Tea <em>packets.</em></h1><p>Every blend has a story. Keep yours fresh and up to date.</p></div>
          <div className="manage-layout">
            <form className="product-editor" onSubmit={saveProduct}><div className="table-heading"><div><span className="eyebrow dark-eyebrow">{editingId ? 'MAKE IT JUST RIGHT' : 'A NEW FAVOURITE'}</span><h2>{editingId ? 'Edit tea packet' : 'Add a tea packet'}</h2></div>{editingId && <button className="icon-btn" type="button" onClick={() => { setEditingId(''); setProductForm(initialProduct); setProductImage(null); }}><X size={17} /></button>}</div>
              <label>Tea name<input required maxLength="100" value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} placeholder="e.g. Highland Breakfast" /></label>
              <div className="form-two"><label>Category<input required value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} placeholder="e.g. Black tea" /></label><label>Packet size<input required value={productForm.weight} onChange={(event) => setProductForm({ ...productForm, weight: event.target.value })} placeholder="e.g. 100 g" /></label></div>
              <div className="form-two"><label>Price (LKR)<input type="number" min="1" step="1" required value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} placeholder="480" /></label><label>Stock (packets)<input type="number" min="0" step="1" required value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} placeholder="32" /></label></div>
              <label>Tea image <span className="optional">optional · JPEG, PNG or WebP, up to 5 MB</span><input className="image-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={selectProductImage} /></label>
              {(imagePreview || photo(productForm.imageUrl)) && <div className="image-preview"><img src={imagePreview || photo(productForm.imageUrl)} alt="Tea packet preview" /><span>{productImage?.name || 'Current product image'}</span></div>}
              <label>The story behind it<textarea required rows="4" maxLength="1000" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} placeholder="A few words about what makes this tea special…" /></label>
              <button className="button button-green full-button" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Add to the collection'} <ArrowRight size={16} /></button>
            </form>
            <div className="managed-products"><div className="table-heading"><div><span className="eyebrow dark-eyebrow">ON THE SHELF TODAY</span><h2>{products.length} tea packet{products.length === 1 ? '' : 's'}</h2></div><button className="icon-btn" onClick={() => { loadProducts(); loadAdminData(); }} title="Refresh"><ArrowDown size={17} /></button></div>
              {products.map((product) => <div className="managed-product" key={product._id}>{photo(product.imageUrl) ? <img src={photo(product.imageUrl)} alt="" /> : <div className="managed-thumb"><Leaf /></div>}<div className="managed-info"><b>{product.name}</b><small>{product.category} · {product.weight} · {money(product.price)}</small><small className={product.stock < 5 ? 'low-stock' : ''}>{product.stock} packets in stock</small></div><div className="managed-actions"><button onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`}>Edit</button><button className="delete-action" onClick={() => removeProduct(product._id)} aria-label={`Delete ${product.name}`}><Trash2 size={16} /></button></div></div>)}
              {!products.length && <div className="empty-state">Your shelf is ready for its first tea. Add one on the left.</div>}
            </div>
          </div>
        </section>}

        {page === 'customers' && <section className="page-section"><div className="dashboard-title"><span className="eyebrow dark-eyebrow">THE PEOPLE BEHIND THE CUPS</span><h1>Your <em>customers.</em></h1><p>People who have made a little room for Ceylon Crown in their day.</p></div><div className="customer-list">{users.map((person) => <div className="customer-row" key={person._id}><span className="avatar">{person.name.charAt(0).toUpperCase()}</span><div><b>{person.name}</b><small>{person.email}</small></div><span className="joined-date">Joined {new Date(person.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span><button className="delete-action" onClick={() => removeUser(person._id)} aria-label={`Remove ${person.name}`}><Trash2 size={17} /></button></div>)}{!users.length && <div className="empty-state">No customer accounts yet.</div>}</div></section>}
      </main>

      <footer className="site-footer"><div className="footer-main"><div><button className="brand footer-brand" onClick={() => nav('shop')} aria-label="Ceylon Crown Tea home"><img className="brand-logo" src={teaLogo} alt="Ceylon Crown Tea" /></button><p>A slower, more thoughtful cup.<br />From our gardens to your table.</p></div><div><span className="footer-label">COME ON IN</span><button onClick={() => nav('shop')}>The collection</button>{customer && <button onClick={() => nav('orders')}>My orders</button>}</div><div><span className="footer-label">MADE WITH CARE</span><p>Small batch. Grown with care.<br />Always, always brewed with love.</p></div></div><p className="local-data-note">Accounts, products and orders are saved only in this browser and are not shared with other visitors.</p><div className="footer-bottom"><span>© {new Date().getFullYear()} Ceylon Crown Tea</span><span>GOOD TEA, GOOD THINGS <Leaf size={13} /></span></div></footer>

      {cartOpen && (customer || !user) && <div className="modal-backdrop cart-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart"><div className="cart-drawer-heading"><div><span className="eyebrow dark-eyebrow">YOUR LITTLE COLLECTION</span><h2>Your cart <span>({cartCount})</span></h2></div><button className="modal-close" onClick={() => setCartOpen(false)} aria-label="Close cart"><X /></button></div>{cart.length ? <><div className="cart-lines">{cart.map((item) => <div className="cart-line" key={item._id}>{photo(item.imageUrl) ? <img src={photo(item.imageUrl)} alt="" /> : <div className="cart-line-placeholder"><Leaf /></div>}<div className="cart-line-info"><b>{item.name}</b><small>{item.weight} · {money(item.price)}</small><div className="cart-line-controls"><button disabled={item.quantity <= 1} onClick={() => changeCartQuantity(item._id, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={13} /></button><span>{item.quantity}</span><button disabled={item.quantity >= item.stock} onClick={() => changeCartQuantity(item._id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={13} /></button><button className="remove-cart-item" onClick={() => removeFromCart(item._id)}>Remove</button></div></div><b className="cart-line-total">{money(item.price * item.quantity)}</b></div>)}</div><div className="cart-drawer-footer"><div className="summary-total"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><p>Delivery charges calculated at the door, where applicable.</p><button className="button button-green full-button" onClick={proceedToCheckout}>Proceed to checkout <ArrowRight size={16} /></button><button className="continue-shopping" onClick={() => setCartOpen(false)}>Continue shopping</button></div></> : <div className="cart-empty"><ShoppingBag size={30} /><p>Your cart is waiting for a little tea.</p><button className="text-link" onClick={() => { setCartOpen(false); nav('shop'); }}>Browse the collection <ArrowRight size={15} /></button></div>}</aside></div>}

      {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><div className="product-modal"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close"><X /></button><div className="modal-photo">{photo(selected.imageUrl) ? <img src={photo(selected.imageUrl)} alt={selected.name} /> : <div className="photo-placeholder tint-1"><Leaf size={58} /></div>}</div><div className="modal-copy"><span className="eyebrow dark-eyebrow">{selected.category} · {selected.weight}</span><h2>{selected.name}</h2><p>{selected.description}</p><div className="modal-price">{money(selected.price)} <small>per packet</small></div><div className="modal-availability"><span className={selected.stock > 0 ? 'stock-dot' : 'stock-dot out'} />{selected.stock > 0 ? `${selected.stock} packets ready to ship` : 'Currently out of stock'}</div>{(customer || !user) ? <div className="modal-quantity"><span>How many?</span><QuantityChooser max={Math.max(0, selected.stock - (cart.find((item) => item._id === selected._id)?.quantity || 0))} onOrder={(quantity) => addToCart(selected, quantity)} /></div> : <p className="purchase-note">Sign in with a customer account to add this tea to your cart.</p>}</div></div></div>}

      {authOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setAuthOpen(false); if (!user) setCheckout(false); } }}>
        <div className="auth-modal">
          <AuthSlideshow authMode={authMode} onModeSwitch={() => setAuthMode((mode) => mode === 'login' ? 'register' : 'login')} />
          <div className="auth-panel">
            <button className="modal-close" onClick={() => { setAuthOpen(false); if (!user) setCheckout(false); }} aria-label="Close"><X /></button>
            <div className="auth-icon"><Leaf /></div>
            <span className="eyebrow dark-eyebrow">{authMode === 'login' ? 'GOOD TO HAVE YOU BACK' : isAdminSetup ? 'THIS BROWSER ONLY' : 'A LITTLE MORE GOODNESS'}</span>
            <h2>{authMode === 'login' ? 'Welcome back.' : isAdminSetup ? 'Set up local admin.' : 'Join the table.'}</h2>
            <p>{authMode === 'login' ? 'Sign in to find your next favourite cup.' : isAdminSetup ? 'Create the administrator account for this browser.' : 'Create an account to keep your order history in this browser.'}</p>
            {authMode === 'login' && <p className="local-admin-note">Default admin: admin@gmail.com / admin12345. These public credentials let anyone sign in as admin; data remains local to this browser.</p>}
            <form className="auth-form" onSubmit={signIn}>
              {(isRegistering || isAdminSetup) && <label>Your name<input name="name" required minLength="2" maxLength="80" autoComplete="name" placeholder="Your name" /></label>}
              <label>Email address<input name="email" type="email" required autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" /></label>
              <label>Password<input name="password" type="password" required minLength={authMode === 'login' ? 1 : 8} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} placeholder={authMode === 'login' ? 'Your password' : 'At least 8 characters'} /></label>
              <button className="button button-green full-button" disabled={busy}>{busy ? 'One moment…' : authMode === 'login' ? 'Sign in' : isAdminSetup ? 'Create local admin' : 'Create my account'} <ArrowRight size={16} /></button>
            </form>
            <div className="auth-switch">{authMode === 'login' ? 'New to Ceylon Crown?' : 'Already part of the table?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
            {adminSetupAvailable && authMode === 'login' && <button className="text-link local-admin-link" onClick={() => { setAuthEmail('admin@gmail.com'); setAuthMode('admin-setup'); }}>Set up this browser's administrator</button>}
            {isAdminSetup && <p className="local-admin-note">Suggested email: admin@gmail.com. Choose a private password; local administrator access is not secure and applies only to this browser.</p>}
          </div>
        </div>
      </div>}

      {(notice || error) && <div className={`toast ${error ? 'toast-error' : ''}`} role="status">{error ? <X size={16} /> : <Check size={16} />}{error || notice}<button onClick={() => { setNotice(''); setError(''); }}><X size={15} /></button></div>}
    </div>
  );
}

function AuthSlideshow({ authMode, onModeSwitch }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = authSlides[activeSlide];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % authSlides.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeSlide]);

  return (
    <section className="auth-slideshow" aria-label="Ceylon Crown tea stories">
      <div className="auth-slide-image" key={slide.image} style={{ backgroundImage: `url("${slide.image}")` }} />
      <div className="auth-slide-shade" />
      <div className="auth-slide-copy" key={slide.eyebrow}>
        <span className="auth-slide-eyebrow">{slide.eyebrow}</span>
        <h2>{slide.title}</h2>
        <p>{slide.text}</p>
        <button className="auth-slide-cta" onClick={onModeSwitch}>
          {authMode === 'login' ? 'Create your account' : 'Back to sign in'}
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="auth-slideshow-footer">
        <div className="auth-progress" role="group" aria-label="Choose a tea story">
          {authSlides.map((item, index) => (
            <button
              key={item.eyebrow}
              className={index === activeSlide ? 'active' : ''}
              aria-label={`Show slide ${index + 1}: ${item.eyebrow}`}
              aria-pressed={index === activeSlide}
              onClick={() => setActiveSlide(index)}
            >
              <span />
            </button>
          ))}
        </div>
        <span className="auth-slide-count">{String(activeSlide + 1).padStart(2, '0')} / 03</span>
      </div>
      <span className="auth-photo-caption">GROWN WITH CARE · PACKED AT SOURCE</span>
    </section>
  );
}

function QuantityChooser({ max, onOrder }) {
  const [quantity, setQuantity] = useState(1);
  return <div className="quantity-chooser"><div><button disabled={quantity <= 1} onClick={() => setQuantity((value) => value - 1)}><Minus size={15} /></button><b>{quantity}</b><button disabled={quantity >= max} onClick={() => setQuantity((value) => value + 1)}><Plus size={15} /></button></div><button className="button button-green" disabled={!max} onClick={() => onOrder(quantity)}>Add to cart <ShoppingBag size={15} /></button></div>;
}

function Stat({ icon, label, value, detail, warm }) {
  return <div className={`stat-card ${warm ? 'stat-warm' : ''}`}><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}

function OrderList({ orders, admin, onUpdate, compact = false }) {
  if (!orders.length) return <div className={`empty-state ${admin ? '' : 'customer-empty-orders'}`}>{admin ? 'No orders just yet. Your first parcel is around the corner.' : 'You have no orders yet. Your next favourite cup is waiting.'}</div>;
  return <div className={`order-list ${compact ? 'compact-orders' : ''} ${admin ? 'admin-order-list' : 'customer-order-list'}`}>{orders.map((order) => {
    const pending = order.status === 'pending';
    const customerName = order.customer?.name || order.guest?.name || 'Guest';
    const customerContact = order.customer?.email || [order.guest?.email, order.guest?.phone].filter(Boolean).join(' · ');
    const items = order.items?.length
      ? order.items
      : (order.productName ? [{ productName: order.productName, quantity: order.quantity, unitPrice: order.unitPrice }] : []);
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);
    if (!admin) {
      const orderDate = new Date(order.createdAt).toLocaleDateString('en-LK', { day: 'numeric', month: 'long', year: 'numeric' });
      return <article className="customer-order-card" key={order._id}>
        <div className="customer-order-header">
          <div className="customer-order-placed"><span>ORDER PLACED</span><strong>{orderDate}</strong></div>
          <div className="customer-order-badges"><span className={`status-pill status-${order.status}`}>{order.status}</span><span className="customer-order-item-count">{itemCount} packet{itemCount === 1 ? '' : 's'}</span></div>
        </div>
        <div className="customer-order-content">
          <div className="customer-order-items">{items.map((item, index) => <div className="customer-order-item" key={`${order._id}-${index}`}>
            <span className="customer-order-item-icon"><Coffee size={19} /></span>
            <div className="customer-order-item-copy"><b>{item.productName}</b><small>{item.quantity} packet{item.quantity === 1 ? '' : 's'} · {money(item.unitPrice)} each</small></div>
            <strong>{money(item.lineTotal ?? item.unitPrice * item.quantity)}</strong>
          </div>)}</div>
          <aside className="customer-order-summary">
            <div className="customer-order-payment"><span>Payment method</span><strong>Cash on delivery</strong></div>
            <div className="customer-order-total"><span>Total due</span><strong>{money(order.total)}</strong></div>
          </aside>
        </div>
      </article>;
    }
    return <article className="order-card" key={order._id}>
      <div className="order-icon"><Coffee size={20} /></div>
      <div className="order-main"><div className="order-title"><b>{items.map((item) => `${item.productName} ×${item.quantity}`).join(', ')}</b><span className={`status-pill status-${order.status}`}>{order.status}</span></div><small>{admin ? `${customerName}${customerContact ? ` · ${customerContact}` : ''}` : new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {itemCount} packet{itemCount === 1 ? '' : 's'} · Cash on delivery</small>{admin && !compact && <small className="address-line">{order.shippingAddress}</small>}</div>
      <div className="order-total"><b>{money(order.total)}</b><small>Order total</small></div>
      {admin && pending && <div className="order-actions"><button className="accept-button" onClick={() => onUpdate(order._id, 'accepted')}><Check size={15} /> Accept</button><button className="cancel-button" onClick={() => onUpdate(order._id, 'cancelled')}>Cancel</button></div>}
    </article>;
  })}</div>;
}

export default App;
