const databaseName = 'verdant-tea-local';
const defaultAdminEmail = 'admin@gmail.com';
const defaultAdminPassword = 'admin12345';
const stores = ['products', 'orders', 'users', 'sessions', 'settings'];
const starterTeas = [
  {
    id: 'starter-nuwara-eliya-pekoe',
    name: 'Nuwara Eliya Pekoe',
    category: 'Black tea',
    description: 'A light, floral high-grown Ceylon tea with a bright, delicate finish.',
    price: 1450,
    stock: 24,
    weight: '100 g',
    colors: ['#e7ebd8', '#214b36', '#173c2c', '#c9aa68'],
  },
  {
    id: 'starter-uva-highlands-op',
    name: 'Uva Highlands OP',
    category: 'Black tea',
    description: 'A brisk, aromatic black tea from Uva with a clean, lightly citrus finish.',
    price: 1250,
    stock: 24,
    weight: '100 g',
    colors: ['#e9e1c5', '#70482f', '#3e3025', '#d4b46f'],
  },
  {
    id: 'starter-dimbula-breakfast',
    name: 'Dimbula Breakfast Blend',
    category: 'Black tea',
    description: 'A bright, full-bodied breakfast tea inspired by the Dimbula highlands.',
    price: 1150,
    stock: 24,
    weight: '100 g',
    colors: ['#dfe7db', '#31565a', '#203e42', '#d0aa5f'],
  },
  {
    id: 'starter-kandy-mid-grown',
    name: 'Kandy Mid-Grown BOP',
    category: 'Black tea',
    description: 'A brisk, coppery mid-grown tea with a smooth and balanced cup.',
    price: 1050,
    stock: 24,
    weight: '100 g',
    colors: ['#e9dfd5', '#78523b', '#463225', '#d1b06b'],
  },
  {
    id: 'starter-ruhuna-low-grown',
    name: 'Ruhuna Low-Grown OP',
    category: 'Black tea',
    description: 'A deep-coloured low-grown Ceylon tea with a rounded, mellow finish.',
    price: 1100,
    stock: 24,
    weight: '100 g',
    colors: ['#e5ddca', '#7a3f3c', '#522c33', '#cfab68'],
  },
  {
    id: 'starter-ceylon-green',
    name: 'Ceylon Green Tea',
    category: 'Green tea',
    description: 'A fresh, clean green tea with gentle grassy notes and soft sweetness.',
    price: 1300,
    stock: 24,
    weight: '100 g',
    colors: ['#dfe9d8', '#638453', '#36543c', '#b9a756'],
  },
  {
    id: 'starter-ceylon-earl-grey',
    name: 'Ceylon Earl Grey',
    category: 'Flavoured tea',
    description: 'A classic Ceylon black tea lifted with a bright bergamot-citrus aroma.',
    price: 1450,
    stock: 24,
    weight: '100 g',
    colors: ['#e1e3e8', '#48536b', '#2d344b', '#c8af70'],
  },
];
let databasePromise;

function starterImageUrl(tea) {
  const [background, pouch, label, foil] = tea.colors;
  const name = tea.name.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 720">
    <rect width="640" height="720" fill="${background}"/>
    <circle cx="488" cy="142" r="52" fill="${foil}" opacity=".72"/>
    <path d="M0 450Q140 360 272 442T640 412V720H0Z" fill="${pouch}" opacity=".14"/>
    <path d="M0 535Q145 448 302 527T640 495V720H0Z" fill="${label}" opacity=".12"/>
    <path d="M188 112H452L475 171V594Q320 625 165 594V171Z" fill="${pouch}" stroke="${foil}" stroke-width="5"/>
    <path d="M188 112H452L465 151H175Z" fill="${label}" opacity=".78"/>
    <path d="M165 177H475" stroke="${foil}" stroke-width="3"/>
    <path d="M183 206H457V492H183Z" fill="${label}" stroke="${foil}" stroke-width="2"/>
    <g fill="none" stroke="${foil}" stroke-width="3" stroke-linecap="round">
      <path d="M320 233c-3-24 2-38 17-54"/>
      <path d="M327 220c-23-1-35-10-42-25 20-2 34 6 42 25Z"/>
      <path d="M331 207c4-19 15-30 32-35-1 18-11 30-32 35Z"/>
    </g>
    <text x="320" y="286" fill="${foil}" font-family="Georgia,serif" font-size="19" letter-spacing="3" text-anchor="middle">CEYLON CROWN</text>
    <path d="M220 303H420" stroke="${foil}" stroke-width="1" opacity=".8"/>
    <text x="320" y="360" fill="#fffdf3" font-family="Georgia,serif" font-size="25" text-anchor="middle" textLength="232" lengthAdjust="spacingAndGlyphs">${name}</text>
    <text x="320" y="398" fill="${foil}" font-family="Arial,sans-serif" font-size="12" letter-spacing="2.5" text-anchor="middle">${tea.category.toUpperCase()}</text>
    <path d="M253 425H387" stroke="${foil}" stroke-width="1" opacity=".8"/>
    <text x="320" y="458" fill="#f3efdf" font-family="Arial,sans-serif" font-size="12" letter-spacing="2" text-anchor="middle">CEYLON TEA · LOOSE LEAF</text>
    <text x="320" y="552" fill="${foil}" font-family="Georgia,serif" font-size="16" letter-spacing="2" text-anchor="middle">LOOSE LEAF  ·  100 g</text>
    <path d="M193 575Q320 600 447 575" fill="none" stroke="${foil}" stroke-width="2" opacity=".7"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function makeStarterProducts() {
  const createdAt = new Date().toISOString();
  return starterTeas.map((tea) => ({
    _id: tea.id,
    name: tea.name,
    category: tea.category,
    description: tea.description,
    price: tea.price,
    stock: tea.stock,
    weight: tea.weight,
    imageUrl: starterImageUrl(tea),
    createdAt,
    updatedAt: createdAt,
  }));
}

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('This browser does not support local shop storage.'));
        return;
      }
      const request = window.indexedDB.open(databaseName, 2);
      request.onupgradeneeded = () => {
        const database = request.result;
        stores.forEach((store) => {
          if (!database.objectStoreNames.contains(store)) {
            const keyPath = store === 'sessions' ? 'token' : store === 'settings' ? 'key' : '_id';
            database.createObjectStore(store, { keyPath });
          }
        });
        const transaction = request.transaction;
        const settingsStore = transaction.objectStore('settings');
        const seedMarker = settingsStore.get('starter-catalog-v1');
        seedMarker.onsuccess = () => {
          if (seedMarker.result) return;
          const productStore = transaction.objectStore('products');
          const existingProducts = productStore.getAll();
          existingProducts.onsuccess = () => {
            const existingIds = new Set(existingProducts.result.map((product) => product._id));
            const room = Math.max(0, starterTeas.length - existingProducts.result.length);
            makeStarterProducts()
              .filter((product) => !existingIds.has(product._id))
              .slice(0, room)
              .forEach((product) => productStore.add(product));
            settingsStore.put({ key: 'starter-catalog-v1', seededAt: new Date().toISOString() });
          };
        };
      };
      let blocked = false;
      request.onblocked = () => {
        blocked = true;
        databasePromise = null;
        reject(new Error('Close other Ceylon Crown Tea tabs and reload to update local shop storage.'));
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => database.close();
        if (blocked) {
          database.close();
          return;
        }
        resolve(database);
      };
      request.onerror = () => {
        databasePromise = null;
        reject(request.error || new Error('Could not open local shop storage.'));
      };
    });
  }
  return databasePromise;
}

function databaseRequest(storeName, method, ...args) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const mode = ['get', 'getAll', 'count'].includes(method) ? 'readonly' : 'readwrite';
    const transaction = database.transaction(storeName, mode);
    const request = transaction.objectStore(storeName)[method](...args);
    let result;
    request.onsuccess = () => { result = request.result; };
    request.onerror = () => reject(request.error || new Error('Local shop storage request failed.'));
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error || new Error('Local shop storage transaction failed.'));
    transaction.onabort = () => reject(transaction.error || new Error('Local shop storage transaction was cancelled.'));
  }));
}

const getAll = (store) => databaseRequest(store, 'getAll');
const getById = (store, id) => databaseRequest(store, 'get', id);
const save = (store, record) => databaseRequest(store, 'put', record);
const remove = (store, id) => databaseRequest(store, 'delete', id);

function makeId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) throw new Error('Secure browser storage is unavailable. Use a modern browser over HTTPS.');
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function currentUser() {
  const token = localStorage.getItem('verdant-token');
  if (!token) return null;
  const session = await getById('sessions', token);
  const user = session ? await getById('users', session.userId) : null;
  if (!user) {
    localStorage.removeItem('verdant-token');
    localStorage.removeItem('verdant-user');
    return null;
  }
  return user;
}

async function createSession(user) {
  const token = makeId();
  await save('sessions', { token, userId: user._id });
  return { token, user: publicUser(user) };
}

async function createAccount(payload, role) {
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = payload.password;
  if (name.length < 2 || name.length > 80) fail('Enter your name (2 to 80 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Enter a valid email address.');
  if (typeof password !== 'string' || password.length < 8) fail('Password must be at least 8 characters.');

  const salt = makeId();
  const passwordHash = await hashPassword(password, salt);
  const database = await openDatabase();
  let user;
  let failure;
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('users', 'readwrite');
    const request = transaction.objectStore('users').getAll();
    request.onsuccess = () => {
      try {
        const existingUsers = request.result;
        if (existingUsers.some((existing) => existing.email === email)) {
          fail('An account with that email already exists.', 409);
        }
        if (role === 'admin' && existingUsers.some((existing) => existing.role === 'admin')) {
          fail('A local administrator has already been set up.', 409);
        }
        user = {
          _id: makeId(),
          name,
          email,
          passwordHash,
          passwordSalt: salt,
          role,
          createdAt: new Date().toISOString(),
        };
        transaction.objectStore('users').add(user);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    request.onerror = () => {
      failure = request.error || new Error('Could not check local accounts.');
      transaction.abort();
    };
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(failure || transaction.error || new Error('Account creation failed.'));
    transaction.onerror = () => reject(failure || transaction.error || new Error('Account creation failed.'));
  });
  return createSession(user);
}

async function ensureDefaultAdmin() {
  const passwordSalt = 'verdant-default-admin-v1';
  const passwordHash = await hashPassword(defaultAdminPassword, passwordSalt);
  const database = await openDatabase();
  let admin;
  let failure;
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('users', 'readwrite');
    const store = transaction.objectStore('users');
    const request = store.getAll();
    request.onsuccess = () => {
      try {
        const existing = request.result.find((user) => user.email === defaultAdminEmail);
        const now = new Date().toISOString();
        admin = {
          ...(existing || {}),
          _id: existing?._id || makeId(),
          name: 'Administrator',
          email: defaultAdminEmail,
          passwordHash,
          passwordSalt,
          role: 'admin',
          createdAt: existing?.createdAt || now,
        };
        store.put(admin);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    request.onerror = () => {
      failure = request.error || new Error('Could not check the local administrator account.');
      transaction.abort();
    };
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(failure || transaction.error || new Error('Local administrator setup failed.'));
    transaction.onerror = () => reject(failure || transaction.error || new Error('Local administrator setup failed.'));
  });
  return admin;
}

async function signIn(payload) {
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = payload.password;
  if (!email || typeof password !== 'string') fail('Enter your email and password.');
  await ensureDefaultAdmin();
  const users = await getAll('users');
  const user = users.find((existing) => existing.email === email);
  if (!user || (await hashPassword(password, user.passwordSalt)) !== user.passwordHash) {
    fail('The email or password is incorrect.', 401);
  }
  return createSession(user);
}

async function loadAuthSession() {
  await ensureDefaultAdmin();
  const user = await currentUser();
  const users = await getAll('users');
  return {
    user: user ? publicUser(user) : null,
    adminSetupAvailable: !users.some((existing) => existing.role === 'admin'),
  };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

async function productFromPayload(payload, existing) {
  const formValues = payload instanceof FormData ? Object.fromEntries(payload.entries()) : payload;
  const image = payload instanceof FormData ? payload.get('image') : null;
  const name = typeof formValues.name === 'string' ? formValues.name.trim() : '';
  const category = typeof formValues.category === 'string' ? formValues.category.trim() : '';
  const description = typeof formValues.description === 'string' ? formValues.description.trim() : '';
  const weight = typeof formValues.weight === 'string' ? formValues.weight.trim() : '';
  const price = Number(formValues.price);
  const stock = Number(formValues.stock);
  if (!name || !category || !description || !weight) fail('Complete all required product fields.');
  if (!Number.isFinite(price) || price <= 0) fail('Price must be greater than zero.');
  if (!Number.isInteger(stock) || stock < 0) fail('Stock must be a whole number of zero or more.');

  let imageUrl = existing?.imageUrl || '';
  if (image instanceof Blob && image.size) imageUrl = await readFileAsDataUrl(image);
  return {
    ...(existing || {}),
    _id: existing?._id || makeId(),
    name,
    category,
    description,
    price,
    stock,
    weight,
    imageUrl,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

async function saveProduct(payload, id) {
  const user = await currentUser();
  if (user?.role !== 'admin') fail('Administrator access is required.', 403);
  const existing = id ? await getById('products', id) : null;
  if (id && !existing) fail('Tea packet not found.', 404);
  const product = await productFromPayload(payload, existing);
  await save('products', product);
  return product;
}

async function placeOrder(payload) {
  const user = await currentUser();
  if (user?.role === 'admin') fail('Administrator accounts cannot place customer orders.', 403);
  const items = payload.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 25) {
    fail('A cart must contain between 1 and 25 tea packets.');
  }
  const itemIds = new Set();
  for (const item of items) {
    if (typeof item?.productId !== 'string' || !Number.isInteger(Number(item.quantity))
      || Number(item.quantity) < 1 || Number(item.quantity) > 10000 || itemIds.has(item.productId)) {
      fail('Choose valid tea packets and quantities. A packet can only appear once in the cart.');
    }
    itemIds.add(item.productId);
  }
  if (typeof payload.shippingAddress !== 'string'
    || payload.shippingAddress.trim().length < 8 || payload.shippingAddress.trim().length > 500) {
    fail('Enter a complete delivery address.');
  }

  let guest;
  if (!user) {
    const name = typeof payload.guest?.name === 'string' ? payload.guest.name.trim() : '';
    const phone = typeof payload.guest?.phone === 'string' ? payload.guest.phone.trim() : '';
    const email = typeof payload.guest?.email === 'string' ? payload.guest.email.trim().toLowerCase() : '';
    const digits = phone.replace(/\D/g, '');
    if (name.length < 2 || name.length > 80) fail('Enter your name (2 to 80 characters).');
    if (digits.length < 7 || digits.length > 15 || phone.length > 30) fail('Enter a valid contact phone number.');
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      fail('Enter a valid email address.');
    }
    guest = { name, phone, ...(email ? { email } : {}) };
  }

  const database = await openDatabase();
  let order;
  let failure;
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(['products', 'orders'], 'readwrite');
    const productStore = transaction.objectStore('products');
    const request = productStore.getAll();
    request.onsuccess = () => {
      try {
        const products = new Map(request.result.map((product) => [product._id, product]));
        const reserved = items.map((item) => {
          const product = products.get(item.productId);
          const quantity = Number(item.quantity);
          if (!product) fail('A tea packet in your cart is no longer available.', 404);
          if (product.stock < quantity) fail('There is not enough stock for a tea packet in your cart.', 409);
          return { product, quantity };
        });
        const orderItems = reserved.map(({ product, quantity }) => ({
          product: product._id,
          productName: product.name,
          unitPrice: product.price,
          quantity,
          lineTotal: Number((product.price * quantity).toFixed(2)),
        }));
        order = {
          _id: makeId(),
          ...(user ? {
            customerId: user._id,
            customerSnapshot: { name: user.name, email: user.email },
          } : { guest }),
          items: orderItems,
          total: Number(orderItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)),
          paymentMethod: 'cash_on_delivery',
          status: 'pending',
          shippingAddress: payload.shippingAddress.trim(),
          createdAt: new Date().toISOString(),
        };
        reserved.forEach(({ product, quantity }) => {
          productStore.put({ ...product, stock: product.stock - quantity, updatedAt: new Date().toISOString() });
        });
        transaction.objectStore('orders').add(order);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    request.onerror = () => {
      failure = request.error || new Error('Could not check local inventory.');
      transaction.abort();
    };
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(failure || transaction.error || new Error('Order could not be saved locally.'));
    transaction.onerror = () => reject(failure || transaction.error || new Error('Order could not be saved locally.'));
  });
  return order;
}

async function updateOrder(id, status) {
  const user = await currentUser();
  if (user?.role !== 'admin') fail('Administrator access is required.', 403);
  if (!['accepted', 'cancelled'].includes(status)) fail('Choose accepted or cancelled.');
  const database = await openDatabase();
  let order;
  let failure;
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(['orders', 'products'], 'readwrite');
    const orderStore = transaction.objectStore('orders');
    const request = orderStore.get(id);
    request.onsuccess = () => {
      try {
        order = request.result;
        if (!order) fail('Order not found.', 404);
        if (order.status !== 'pending') fail('Only pending orders can be updated.', 409);
        order.status = status;
        orderStore.put(order);
        if (status === 'cancelled') {
          const productStore = transaction.objectStore('products');
          order.items.forEach((item) => {
            const productRequest = productStore.get(item.product);
            productRequest.onsuccess = () => {
              const product = productRequest.result;
              if (product) productStore.put({ ...product, stock: product.stock + item.quantity });
            };
          });
        }
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    request.onerror = () => {
      failure = request.error || new Error('Could not load the order.');
      transaction.abort();
    };
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(failure || transaction.error || new Error('Order status could not be updated.'));
    transaction.onerror = () => reject(failure || transaction.error || new Error('Order status could not be updated.'));
  });
  return order;
}

async function adminOrders() {
  const [orders, users] = await Promise.all([getAll('orders'), getAll('users')]);
  const usersById = new Map(users.map((user) => [user._id, publicUser(user)]));
  return orders
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map((order) => ({
      ...order,
      customer: order.customerId ? usersById.get(order.customerId) || order.customerSnapshot : null,
    }));
}

async function deleteCustomer(id) {
  const user = await currentUser();
  if (user?.role !== 'admin') fail('Administrator access is required.', 403);
  const target = await getById('users', id);
  if (!target || target.role !== 'customer') fail('Customer not found.', 404);
  await remove('users', id);
  const sessions = await getAll('sessions');
  await Promise.all(sessions.filter((session) => session.userId === id).map((session) => remove('sessions', session.token)));
  return { message: 'Customer account removed.' };
}

async function request(method, path, payload) {
  const route = path.split('?')[0].replace(/\/+$/, '') || '/';
  const parts = route.split('/').filter(Boolean);

  if (method === 'GET' && route === '/auth/session') return loadAuthSession();
  if (method === 'GET' && route === '/products') {
    const products = await getAll('products');
    return { products: products.sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)) };
  }
  if (method === 'POST' && route === '/auth/register') {
    return createAccount(payload, 'customer');
  }
  if (method === 'POST' && route === '/auth/admin-setup') {
    return createAccount(payload, 'admin');
  }
  if (method === 'POST' && route === '/auth/login') return signIn(payload);
  if (method === 'POST' && route === '/orders') return { order: await placeOrder(payload) };
  if (method === 'GET' && route === '/orders/mine') {
    const user = await currentUser();
    if (user?.role !== 'customer') fail('Please sign in with a customer account.', 401);
    const orders = await getAll('orders');
    return {
      orders: orders
        .filter((order) => order.customerId === user._id)
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    };
  }
  if (method === 'GET' && route === '/orders') {
    const user = await currentUser();
    if (user?.role !== 'admin') fail('Administrator access is required.', 403);
    return { orders: await adminOrders() };
  }
  if (method === 'GET' && route === '/admin/overview') {
    const user = await currentUser();
    if (user?.role !== 'admin') fail('Administrator access is required.', 403);
    const [products, orders, users] = await Promise.all([getAll('products'), adminOrders(), getAll('users')]);
    return {
      stats: {
        products: products.length,
        pendingOrders: orders.filter((order) => order.status === 'pending').length,
        customers: users.filter((item) => item.role === 'customer').length,
      },
      recentOrders: orders.slice(0, 5),
    };
  }
  if (method === 'GET' && route === '/admin/users') {
    const user = await currentUser();
    if (user?.role !== 'admin') fail('Administrator access is required.', 403);
    const users = await getAll('users');
    return {
      users: users.filter((item) => item.role === 'customer')
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
        .map((item) => ({ ...publicUser(item), _id: item._id, createdAt: item.createdAt })),
    };
  }
  if (method === 'PATCH' && parts.length === 3 && parts[0] === 'orders' && parts[2] === 'status') {
    return { order: await updateOrder(parts[1], payload.status) };
  }
  if (method === 'DELETE' && parts.length === 3 && parts[0] === 'admin' && parts[1] === 'users') {
    return deleteCustomer(parts[2]);
  }
  if (parts[0] === 'products' && parts.length === 1 && method === 'POST') {
    return { product: await saveProduct(payload) };
  }
  if (parts[0] === 'products' && parts.length === 2 && method === 'PATCH') {
    return { product: await saveProduct(payload, parts[1]) };
  }
  if (parts[0] === 'products' && parts.length === 2 && method === 'DELETE') {
    const user = await currentUser();
    if (user?.role !== 'admin') fail('Administrator access is required.', 403);
    if (!await getById('products', parts[1])) fail('Tea packet not found.', 404);
    await remove('products', parts[1]);
    return { message: 'Tea packet removed.' };
  }
  fail('This local shop action is not available.');
}

const api = {
  get: async (path) => ({ data: await request('GET', path) }),
  post: async (path, payload) => ({ data: await request('POST', path, payload) }),
  patch: async (path, payload) => ({ data: await request('PATCH', path, payload) }),
  delete: async (path) => ({ data: await request('DELETE', path) }),
};

export function messageFrom(error) {
  return error?.message || 'Could not save your changes in this browser.';
}

export function assetUrl(path) {
  return path || '';
}

export default api;
