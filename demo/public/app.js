const $ = id => document.getElementById(id);
const money = cents => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(cents / 100);
const products = new Map();
const cart = new Map();
let submitting = false;
let latestQuery = 0;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
async function searchCatalog() {
  const token = ++latestQuery;
  $('catalog-error').textContent = '';
  try {
    const response = await fetch('/api/products?q=' + encodeURIComponent($('search').value));
    if (!response.ok) throw new Error('Unable to load products.');
    const result = await response.json();
    if (token !== latestQuery) return;
    $('product-list').replaceChildren();
    $('product-count').textContent = result.count + (result.count === 1 ? ' product' : ' products');
    if (!result.count) $('product-list').append(element('p', 'No products match your search.'));
    for (const p of result.products) {
      products.set(p.id, p);
      const card = element('article', undefined, 'product');
      card.setAttribute('aria-label', p.name);
      const icon = element('span', p.icon, 'icon');
      icon.setAttribute('aria-hidden','true');
      const add = element('button','Add to cart','primary');
      add.type='button'; add.setAttribute('aria-label','Add to cart: '+p.name);
      add.addEventListener('click', () => {
        if (submitting) return;
        const quantity = cart.get(p.id) || 0;
        if (quantity === 5) { $('cart-status').textContent = 'Maximum quantity reached.'; return; }
        cart.set(p.id, quantity + 1);
        $('confirmation').textContent='';
        $('cart-status').textContent=p.name+' added to cart.';
        renderCart();
      });
      card.append(icon, element('h3',p.name), element('p',p.category,'category'), element('p',money(p.price),'price'), add);
      $('product-list').append(card);
    }
  } catch (error) {
    if (token === latestQuery) $('catalog-error').textContent=error.message;
  }
}
function renderCart() {
  const active = document.activeElement;
  const focusId = active?.dataset?.focusId;
  $('cart-items').replaceChildren();
  let total=0, count=0;
  for (const [id, quantity] of cart) {
    const p=products.get(id);
    total+=quantity*p.price; count+=quantity;
    const row=element('li',undefined,'cart-row');
    const details=element('div');
    details.append(element('strong',p.name),element('span',money(p.price * quantity),'line-total'));
    const remove=element('button','Remove','remove'); remove.type='button'; remove.dataset.focusId='remove-'+id;
    remove.setAttribute('aria-label','Remove '+p.name); remove.disabled=submitting;
    remove.addEventListener('click',()=>{cart.delete(id);renderCart();$('cart-heading').setAttribute('tabindex','-1');$('cart-heading').focus();$('cart-status').textContent=p.name+' removed.';});
    details.append(element('br'),remove);
    const quantityGroup=element('div');
    const label=element('label','Quantity'); label.htmlFor='qty-'+id;
    const select=element('select');select.id='qty-'+id; select.dataset.focusId='qty-'+id;select.disabled=submitting;
    select.setAttribute('aria-label','Quantity for '+p.name);
    for (let i=1;i<=5;i++){const option=element('option',String(i));option.value=String(i);option.selected=i===quantity;select.append(option);}
    select.addEventListener('change',()=>{cart.set(id,Number(select.value));renderCart();$('cart-status').textContent='Quantity updated.';});
    quantityGroup.append(label,select);row.append(details,quantityGroup);$('cart-items').append(row);
  }
  $('cart-count').textContent=String(count);
  $('subtotal').textContent=money(total);
  $('cart-empty').hidden=count!==0;
  $('checkout').hidden=count===0;
  if (focusId) [...document.querySelectorAll('[data-focus-id]')].find(node=>node.dataset.focusId===focusId)?.focus();
}
$('search').addEventListener('input',searchCatalog);
$('checkout-form').addEventListener('submit',async event=>{
  event.preventDefault();
  if(submitting||cart.size===0)return;
  submitting=true;
  $('order-error').textContent='';
  $('submit-order').disabled=true;
  $('name').disabled=true;$('email').disabled=true;
  renderCart();
  try {
    const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:$('name').value,email:$('email').value,items:[...cart].map(([id,quantity])=>({id,quantity}))})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Unable to place demo order.');
    cart.clear();$('checkout-form').reset();renderCart();
    $('confirmation').textContent='Demo order confirmed: '+data.orderId+' · '+money(data.subtotal)+'. No payment was processed.';
    $('confirmation').focus();
  } catch(error){$('order-error').textContent=error.message;}
  finally{submitting=false;$('submit-order').disabled=false;$('name').disabled=false;$('email').disabled=false;renderCart();}
});
searchCatalog();
