// Minimal JS for slider, cart, testimonials, feedback, checkout.
// Data: sample 5 products
const products = [
  {id:1,name:"Bloom Charm",variant:"Pastel Blue • 16cm",price:85000,svg:"images/bracelet1.svg"},
  {id:2,name:"Cloud Loop",variant:"Cream • 17cm",price:95000,svg:"images/bracelet2.svg"},
  {id:3,name:"Peony Dots",variant:"Pink • 16.5cm",price:90000,svg:"images/bracelet3.svg"},
  {id:4,name:"Aurora Strand",variant:"Blue-Pink Mix • 18cm",price:120000,svg:"images/bracelet4.svg"},
  {id:5,name:"Sunny Knot",variant:"Cream-Pastel • 15.5cm",price:80000,svg:"images/bracelet5.svg"},
];

let currentIndex = 0;
const slider = document.getElementById('productSlider');

function renderSlide(index){
  slider.innerHTML = '';
  const slide = document.createElement('div');
  slide.className='slide';
  // show up to 3 cards inside slide for nicer view
  for(let i=0;i<products.length;i++){
    if(i < products.length){
      const p = products[(index + i) % products.length];
      const card = document.createElement('div');
      card.className='slide-card';
      card.innerHTML = `
        <img src="${p.svg}" alt="${p.name}" />
        <h4>${p.name}</h4>
        <div class="variant">${p.variant}</div>
        <div style="margin-top:8px;font-weight:600">Rp ${p.price.toLocaleString('id')}</div>
        <div style="margin-top:8px;display:flex;gap:8px;justify-content:center">
          <button class="addCart" data-id="${p.id}">Tambahkan ke Keranjang</button>
          <button class="checkoutNow" data-id="${p.id}">Checkout</button>
        </div>
      `;
      slide.appendChild(card);
      if(slide.children.length >= 3) break;
    }
  }
  slider.appendChild(slide);
}

document.getElementById('prevSlide').addEventListener('click',()=>{
  currentIndex = (currentIndex - 1 + products.length) % products.length;
  renderSlide(currentIndex);
});
document.getElementById('nextSlide').addEventListener('click',()=>{
  currentIndex = (currentIndex + 1) % products.length;
  renderSlide(currentIndex);
});

// Cart functionality
let cart = JSON.parse(localStorage.getItem('uf_cart') || '[]');
function updateCartUI(){
  document.getElementById('cartCount').textContent = cart.reduce((s,i)=>s+i.qty,0);
}
function saveCart(){ localStorage.setItem('uf_cart', JSON.stringify(cart)); updateCartUI(); renderCartItems(); }

function addToCart(id){
  const prod = products.find(p=>p.id==id);
  const exists = cart.find(i=>i.id==id);
  if(exists) exists.qty++;
  else cart.push({id:prod.id,name:prod.name,price:prod.price,qty:1,svg:prod.svg});
  saveCart();
  alert(prod.name + " ditambahkan ke keranjang");
}

document.addEventListener('click', (e)=>{
  if(e.target.matches('.addCart')) addToCart(parseInt(e.target.dataset.id));
  if(e.target.matches('.checkoutNow')) {
    // quick add then open checkout
    addToCart(parseInt(e.target.dataset.id));
    openCheckout();
  }
});

// Cart modal
const cartModal = document.getElementById('cartModal');
const checkoutModal = document.getElementById('checkoutModal');

document.getElementById('cartBtn').addEventListener('click', ()=> openCart());
document.getElementById('closeCart').addEventListener('click', ()=> closeCart());
document.getElementById('closeCheckout').addEventListener('click', ()=> closeCheckout());
document.getElementById('proceedCheckout').addEventListener('click', ()=> { closeCart(); openCheckout(); });

function openCart(){ cartModal.setAttribute('aria-hidden','false'); renderCartItems(); }
function closeCart(){ cartModal.setAttribute('aria-hidden','true'); }
function openCheckout(){ checkoutModal.setAttribute('aria-hidden','false'); }
function closeCheckout(){ checkoutModal.setAttribute('aria-hidden','true'); }

function renderCartItems(){
  const el = document.getElementById('cartItems');
  if(!el) return;
  if(cart.length===0){ el.innerHTML = '<p>Keranjang kosong</p>'; return; }
  el.innerHTML = cart.map(i=>`
    <div class="cart-item">
      <div style="display:flex;gap:8px;align-items:center">
        <img src="${i.svg}" alt="${i.name}" style="width:56px;height:56px;object-fit:contain;border-radius:8px" />
        <div>
          <div style="font-weight:600">${i.name}</div>
          <div style="font-size:13px">Rp ${i.price.toLocaleString('id')} × ${i.qty}</div>
        </div>
      </div>
      <div>
        <button class="inc" data-id="${i.id}">+</button>
        <button class="dec" data-id="${i.id}">−</button>
      </div>
    </div>
  `).join('');
}

// quantity buttons
document.addEventListener('click', (e)=>{
  if(e.target.matches('.inc') || e.target.matches('.dec')){
    const id = parseInt(e.target.dataset.id);
    const item = cart.find(c=>c.id===id);
    if(!item) return;
    if(e.target.matches('.inc')) item.qty++;
    else item.qty = Math.max(0, item.qty-1);
    cart = cart.filter(i=>i.qty>0);
    saveCart();
  }
});

// checkout form
document.getElementById('checkoutForm').addEventListener('submit', (ev)=>{
  ev.preventDefault();
  const name = document.getElementById('name').value;
  alert('Terima kasih '+name+'. Pesananmu telah diterima (demo).');
  cart = []; saveCart(); closeCheckout();
});

// Testimonials (persist in localStorage)
const testiKey = 'uf_testimonials';
function loadTestimonials(){
  return JSON.parse(localStorage.getItem(testiKey) || '[]');
}
function renderTestimonials(){
  const list = loadTestimonials();
  const el = document.getElementById('testiList');
  if(list.length===0) el.innerHTML = '<p>Belum ada testimoni — jadilah yang pertama!</p>';
  else el.innerHTML = list.map(t=>`<div class="testi"><strong>${t.name}</strong><p>${t.text}</p></div>`).join('');
}
document.getElementById('testiForm').addEventListener('submit',(e)=>{
  e.preventDefault();
  const name = document.getElementById('testiName').value || 'Anonim';
  const text = document.getElementById('testiText').value;
  const arr = loadTestimonials();
  arr.unshift({name,text,date:Date.now()});
  localStorage.setItem(testiKey, JSON.stringify(arr));
  document.getElementById('testiForm').reset();
  renderTestimonials();
});

// Feedback form
document.getElementById('feedbackForm').addEventListener('submit',(e)=>{
  e.preventDefault();
  const name = document.getElementById('fbName').value || 'Anonim';
  const text = document.getElementById('fbText').value;
  // For demo we store feedback locally
  const fb = JSON.parse(localStorage.getItem('uf_feedback')||'[]');
  fb.unshift({name,text,date:Date.now()});
  localStorage.setItem('uf_feedback', JSON.stringify(fb));
  alert('Terima kasih atas kritik & saranmu — kami akan membacanya.');
  document.getElementById('feedbackForm').reset();
});

// Photo grid
function renderPhotoGrid(){
  const grid = document.getElementById('photoGrid');
  grid.innerHTML = products.map(p=>`<img src="${p.svg}" alt="${p.name}" />`).join('');
}

// initial render
renderSlide(0);
updateCartUI();
renderTestimonials();
renderPhotoGrid();
