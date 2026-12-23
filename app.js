// Starter recipes are kept separate from visitor edits.
const seed = [
  {
    id: 'peach',
    name: 'Burrata & grilled peach',
    time: 15,
    servings: 2,
    img: 'images/burrata.webp',
    ingredients: [
      '2 ripe peaches',
      '1 ball burrata',
      'A handful of rocket',
      'Fresh basil',
      '2 tbsp olive oil',
      'Balsamic glaze, to finish',
    ],
    method: [
      'Halve the peaches and brush lightly with oil.',
      'Grill cut-side down until golden and fragrant.',
      'Scatter rocket over a serving plate; add peaches and torn burrata.',
      'Finish with fresh basil, olive oil and balsamic glaze.',
    ],
  },
  {
    id: 'chicken',
    name: 'Peri-peri chicken',
    time: 45,
    servings: 4,
    img: 'images/chicken.webp',
    ingredients: [
      '4 chicken portions',
      '3 tbsp peri-peri sauce',
      '1 tbsp olive oil',
      '1 lemon',
      '2 garlic cloves',
      'Fresh coriander',
    ],
    method: [
      'Combine peri-peri, oil, lemon and minced garlic.',
      'Coat the chicken and refrigerate until ready to cook.',
      'Grill or roast until well browned and cooked through.',
      'Rest briefly and finish with coriander and lime.',
    ],
  },
  {
    id: 'fish',
    name: 'Kingklip with lemon butter',
    time: 25,
    servings: 2,
    img: 'images/fish.webp',
    ingredients: [
      '2 kingklip fillets',
      '2 tbsp butter',
      '1 lemon',
      '1 garlic clove',
      'Fresh parsley',
      'Seasonal vegetables',
    ],
    method: [
      'Pat the fillets dry; season to taste.',
      'Sear in a hot pan with oil, turning carefully.',
      'Add butter, garlic and lemon; spoon the melted butter over the fish.',
      'Cook until fish flakes easily and serve with vegetables.',
    ],
  },
  {
    id: 'malva',
    name: 'Warm malva pudding',
    time: 55,
    servings: 6,
    img: 'images/malva.webp',
    ingredients: [
      '1 cup flour',
      '1 cup sugar',
      '1 egg',
      '1 tbsp apricot jam',
      '1 tsp baking soda',
      '1 cup milk',
      'Butter, cream and sugar for sauce',
    ],
    method: [
      'Whisk egg, sugar and jam until airy.',
      'Mix flour, baking soda and milk into the batter.',
      'Pour into a greased baking dish and bake at 180°C until set.',
      'Pour warm butter-cream sauce over the pudding; let it absorb, then serve.',
    ],
  },
];
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
// Keep changes local to this browser. The starter recipes remain intact.
const key = 'midnight-pantry-v1';
let saved = { recipes: [], edits: {}, notes: {} };
try {
  const val = JSON.parse(localStorage.getItem(key) || 'null');
  if (val && Array.isArray(val.recipes)) saved = { ...saved, ...val };
} catch {}
let recipes = [],
  current = 0,
  open = false,
  turning = false,
  fanned = false,
  editId = null,
  pendingPhoto = '',
  rx = 8,
  ry = -8;
function combine() {
  recipes = [...seed.map((r) => ({ ...r, ...saved.edits[r.id] })), ...saved.recipes];
  current = Math.min(current, recipes.length - 1);
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(saved));
    return true;
  } catch {
    toast('Storage is full. Try a smaller photo.');
    return false;
  }
}
function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $('toast').classList.remove('show'), 2300);
}
const photoHTML = (r) =>
  r.img
    ? '<img src="' + esc(r.img) + '" alt="' + esc(r.name) + ' photograph">'
    : '<div class="empty-photo">Add a photo from your kitchen</div>';
// Rebuild the visible recipe spread whenever the active recipe changes.
function render() {
  combine();
  const r = recipes[current];
  if (!r) return;
  $('leftPage').innerHTML =
    '<p class="page-kicker">FROM THE KITCHEN · RECIPE ' +
    String(current + 1).padStart(2, '0') +
    '</p><h2>' +
    esc(r.name) +
    '</h2><div class="meta"><span>' +
    r.time +
    ' min</span><span>Serves ' +
    r.servings +
    '</span></div><figure class="photo-frame">' +
    photoHTML(r) +
    '<figcaption>Kitchen archive · ' +
    esc(r.name) +
    '</figcaption></figure><h3>Ingredients</h3><ul>' +
    r.ingredients.map((x) => '<li>' + esc(x) + '</li>').join('') +
    '</ul><button class="paper-btn" id="editRecipe">Edit recipe / photo</button>';
  $('rightPage').innerHTML =
    '<p class="page-kicker">METHOD & PERSONAL NOTES</p><h3>Make it slowly.</h3><ol class="method">' +
    r.method.map((x) => '<li>' + esc(x) + '</li>').join('') +
    '</ol><div class="note"><label for="notes">A note to remember</label><textarea id="notes" rows="3" maxlength="1500" placeholder="What would you change next time?">' +
    esc(saved.notes[r.id] || '') +
    '</textarea><button class="paper-btn" id="saveNote">Save note</button></div><div class="edge">MIDNIGHT PANTRY · ' +
    (current + 1) +
    '</div>';
  $('editRecipe').onclick = () => edit(r.id);
  $('saveNote').onclick = () => {
    saved.notes[r.id] = $('notes').value;
    if (persist()) toast('Note saved to your binder');
  };
  $('pageNum').textContent = open ? 'Recipe ' + (current + 1) + ' / ' + recipes.length : 'Closed';
  $('prev').disabled = !open || current === 0 || turning;
  $('next').disabled = !open || current === recipes.length - 1 || turning;
  $('status').textContent = fanned ? 'PAGES FANNED' : open ? 'BINDER OPEN' : 'BINDER CLOSED';
  $('toggleView').textContent = open ? 'Close binder' : 'Open binder';
  $('hint').textContent = open
    ? 'Use Previous / Next, swipe, or the recipe index'
    : 'Drag or tap the cover to open';
  $('binder').classList.toggle('open', open);
  $('binder').classList.toggle('closed', !open);
  $('cover').hidden = open;
  $('leftPage').inert = !open;
  $('rightPage').inert = !open;
  $('fan').disabled = !open;
}
// Binder cover, page-turn and fan interactions.
function openBook() {
  if (open) return;
  open = true;
  $('cover').hidden = false;
  $('binder').classList.remove('closed');
  $('binder').classList.add('open');
  $('cover').style.setProperty('--cover-angle', '-176deg');
  setTimeout(() => {
    $('cover').style.removeProperty('--cover-angle');
    render();
  }, 450);
  $('status').textContent = 'BINDER OPEN';
  render();
  $('cover').hidden = false;
  setTimeout(() => {
    $('cover').hidden = true;
  }, 600);
}
function closeBook() {
  open = false;
  fanned = false;
  $('fanDeck').classList.remove('fanned');
  $('fan').setAttribute('aria-pressed', 'false');
  $('cover').style.removeProperty('--cover-angle');
  render();
}
function go(n, animate = true) {
  if (n < 0 || n >= recipes.length || turning) return;
  if (!open) openBook();
  if (n === current) return;
  fanned = false;
  $('fanDeck').classList.remove('fanned');
  $('fan').setAttribute('aria-pressed', 'false');
  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    current = n;
    render();
    return;
  }
  turning = true;
  let flip = $('flip');
  flip.className = 'flip turning' + (n < current ? ' previous' : '');
  current = n;
  render();
  setTimeout(() => {
    flip.className = 'flip';
    turning = false;
    render();
  }, 530);
}
function fan() {
  if (!open) return;
  fanned = !fanned;
  $('fan').setAttribute('aria-pressed', String(fanned));
  $('fanDeck').innerHTML = recipes
    .slice(0, 8)
    .map(
      (r, i) =>
        '<div class="fan-leaf" style="--angle:' +
        (-20 - i * 15) +
        'deg;--z:' +
        (28 + i * 2) +
        'px"><span>' +
        esc(r.name) +
        '</span></div>',
    )
    .join('');
  $('fanDeck').classList.toggle('fanned', fanned);
  $('status').textContent = fanned ? 'PAGES FANNED' : 'BINDER OPEN';
  $('hint').textContent = fanned
    ? 'Tap Fan pages again to return to your recipe'
    : 'Use Previous / Next, swipe, or the recipe index';
}
// Support both click and pointer gestures on the cover.
let start = null;
$('cover').addEventListener('pointerdown', (e) => {
  start = { x: e.clientX, y: e.clientY };
  $('cover').setPointerCapture(e.pointerId);
});
$('cover').addEventListener('pointermove', (e) => {
  if (start) {
    const d = Math.abs(e.clientX - start.x);
    $('cover').style.setProperty('--cover-angle', -Math.min(115, d * 0.7) + 'deg');
  }
});
$('cover').addEventListener('pointerup', (e) => {
  let d = start ? Math.abs(e.clientX - start.x) : 0;
  start = null;
  if (d > 25) openBook();
  else $('cover').style.removeProperty('--cover-angle');
});
$('cover').addEventListener('pointercancel', () => {
  start = null;
  $('cover').style.removeProperty('--cover-angle');
});
$('cover').onclick = openBook;
$('toggleView').onclick = () => (open ? closeBook() : openBook());
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);
$('fan').onclick = fan;
// A flat view is more readable on narrow screens.
function angle() {
  if (innerWidth < 761) {
    $('scene').style.setProperty('--rx', '0deg');
    $('scene').style.setProperty('--ry', '0deg');
    return;
  }
  $('scene').style.setProperty('--rx', rx + 'deg');
  $('scene').style.setProperty('--ry', ry + 'deg');
}
let drag = null;
$('rotatePad').onpointerdown = (e) => {
  drag = { x: e.clientX, y: e.clientY, rx, ry };
  $('rotatePad').setPointerCapture(e.pointerId);
};
$('rotatePad').onpointermove = (e) => {
  if (drag) {
    rx = Math.max(-20, Math.min(27, drag.rx + (e.clientY - drag.y) * 0.18));
    ry = Math.max(-35, Math.min(35, drag.ry + (e.clientX - drag.x) * 0.32));
    angle();
  }
};
$('rotatePad').onpointerup = $('rotatePad').onpointercancel = () => (drag = null);
$('reset').onclick = () => {
  rx = 8;
  ry = -8;
  angle();
};
addEventListener('resize', angle);
let touchX = 0,
  touchY = 0;
$('scene').addEventListener(
  'touchstart',
  (e) => {
    if (e.target.closest('textarea,button,input')) return;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  },
  { passive: true },
);
$('scene').addEventListener(
  'touchend',
  (e) => {
    if (e.target.closest('textarea,button,input')) return;
    let x = e.changedTouches[0].clientX - touchX,
      y = e.changedTouches[0].clientY - touchY;
    if (open && Math.abs(x) > 75 && Math.abs(x) > Math.abs(y) * 1.4) go(current + (x < 0 ? 1 : -1));
  },
  { passive: true },
);
// Search names and ingredients, but retain the original page index.
function renderIndex() {
  const q = $('search').value.toLowerCase().trim();
  $('indexList').innerHTML =
    recipes
      .map((r, i) => ({ r, i }))
      .filter(
        ({ r }) =>
          r.name.toLowerCase().includes(q) || r.ingredients.join(' ').toLowerCase().includes(q),
      )
      .map(
        ({ r, i }) =>
          '<button class="index-row" data-index="' +
          i +
          '"><span>' +
          esc(r.name) +
          '</span><span>' +
          r.time +
          ' min · ' +
          String(i + 1).padStart(2, '0') +
          '</span></button>',
      )
      .join('') || '<p>No matching recipes.</p>';
}
$('indexBtn').onclick = () => {
  $('search').value = '';
  renderIndex();
  $('indexDialog').showModal();
};
$('search').oninput = renderIndex;
$('indexList').onclick = (e) => {
  const b = e.target.closest('[data-index]');
  if (b) {
    $('indexDialog').close();
    go(Number(b.dataset.index), false);
  }
};
function edit(id) {
  editId = id;
  const r = recipes.find((x) => x.id === id);
  $('editTitle').textContent = r ? 'Edit recipe' : 'New recipe';
  $('name').value = r?.name || '';
  $('time').value = r?.time || 30;
  $('servings').value = r?.servings || 2;
  $('ingredients').value = r?.ingredients.join('\n') || '';
  $('method').value = r?.method.join('\n') || '';
  $('photo').value = '';
  pendingPhoto = r?.img || '';
  $('photoInfo').textContent = pendingPhoto
    ? 'A photograph is attached.'
    : 'No photograph attached.';
  $('removePhoto').hidden = !pendingPhoto;
  $('deleteRecipe').hidden = !r || seed.some((s) => s.id === id);
  $('editor').showModal();
}
$('newBtn').onclick = () => edit(null);
$('removePhoto').onclick = () => {
  pendingPhoto = '';
  $('photo').value = '';
  $('photoInfo').textContent = 'Photo removed.';
  $('removePhoto').hidden = true;
};
// Resize photographs before storing them to reduce localStorage usage.
$('photo').onchange = () => {
  const f = $('photo').files[0];
  if (!f) return;
  if (f.size > 10 * 1024 * 1024) {
    $('photoInfo').textContent = 'Please select an image under 10 MB.';
    $('photo').value = '';
    return;
  }
  const u = URL.createObjectURL(f),
    im = new Image();
  $('photoInfo').textContent = 'Preparing photograph…';
  im.onload = () => {
    const canvas = document.createElement('canvas'),
      scale = Math.min(1, 820 / Math.max(im.width, im.height));
    canvas.width = Math.max(1, Math.round(im.width * scale));
    canvas.height = Math.max(1, Math.round(im.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    pendingPhoto = canvas.toDataURL('image/jpeg', 0.8);
    URL.revokeObjectURL(u);
    $('photoInfo').textContent = 'Photograph ready. Save the recipe to keep it.';
    $('removePhoto').hidden = false;
  };
  im.onerror = () => {
    URL.revokeObjectURL(u);
    $('photoInfo').textContent = 'Could not read the selected image.';
  };
  im.src = u;
};
// Roll back in-memory edits if browser storage is full.
$('recipeForm').onsubmit = (e) => {
  e.preventDefault();
  const ingredients = $('ingredients')
      .value.split('\n')
      .map((x) => x.trim())
      .filter(Boolean),
    method = $('method')
      .value.split('\n')
      .map((x) => x.trim())
      .filter(Boolean),
    name = $('name').value.trim();
  if (!name || !ingredients.length || !method.length) return;
  const id = editId || 'recipe-' + Date.now();
  const r = {
    id,
    name,
    time: +$('time').value,
    servings: +$('servings').value,
    img: pendingPhoto,
    ingredients,
    method,
  };
  const old = JSON.parse(JSON.stringify(saved));
  if (seed.some((s) => s.id === id)) saved.edits[id] = r;
  else {
    const idx = saved.recipes.findIndex((s) => s.id === id);
    if (idx >= 0) saved.recipes[idx] = r;
    else saved.recipes.push(r);
  }
  if (!persist()) {
    saved = old;
    return;
  }
  combine();
  current = recipes.findIndex((s) => s.id === id);
  $('editor').close();
  if (!open) openBook();
  render();
  toast('Recipe saved');
};
$('deleteRecipe').onclick = () => {
  if (!editId || seed.some((s) => s.id === editId)) return;
  if (!confirm('Delete this recipe from your local binder?')) return;
  const old = JSON.parse(JSON.stringify(saved));
  saved.recipes = saved.recipes.filter((r) => r.id !== editId);
  delete saved.notes[editId];
  if (!persist()) {
    saved = old;
    return;
  }
  $('editor').close();
  combine();
  render();
  toast('Recipe deleted');
};
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.x').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  });
}
document.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.target.closest('textarea,input,button')) return;
  if (e.key === 'ArrowRight' && open) {
    e.preventDefault();
    go(current + 1);
  }
  if (e.key === 'ArrowLeft' && open) {
    e.preventDefault();
    go(current - 1);
  }
});
combine();
angle();
render();
