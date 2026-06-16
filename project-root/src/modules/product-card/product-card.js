export function showProductPopup(product) {
    const old = document.querySelector('.product-popup');
    if (old) old.remove();

    const popup = document.createElement('div');
    popup.className = 'product-popup';
    popup.innerHTML = `
        <div class="product-popup__overlay"></div>
        <div class="product-popup__card">
            <button class="product-popup__close">&times;</button>
            <div class="product-popup__image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-popup__info">
                <h2 class="product-popup__title">${product.title}</h2>
                <p class="product-popup__price">${product.price.toLocaleString('ru-RU')} ₽</p>
                <p class="product-popup__desc">${product.description || ''}</p>
                <div class="product-popup__actions">
                    <button class="product-popup__btn product-popup__btn--cart" data-id="${product.id}">🛒 В корзину</button>
                    <button class="product-popup__btn product-popup__btn--fav" data-id="${product.id}">♡ Избранное</button>
                </div>
            </div>
        </div>
    `;

    popup.querySelector('.product-popup__close').addEventListener('click', () => popup.remove());
    popup.querySelector('.product-popup__overlay').addEventListener('click', () => popup.remove());

    popup.querySelector('.product-popup__btn--cart').addEventListener('click', () => {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existing = cart.find(i => i.id === product.id);
        if (existing) existing.quantity++;
        else cart.push({ id: product.id, quantity: 1 });
        localStorage.setItem('cart', JSON.stringify(cart));
        const countEl = document.getElementById('cart-count');
        if (countEl) countEl.textContent = cart.reduce((s, i) => s + i.quantity, 0);
    });

    popup.querySelector('.product-popup__btn--fav').addEventListener('click', (e) => {
        let favs = JSON.parse(localStorage.getItem('favorites')) || [];
        if (favs.includes(product.id)) {
            favs = favs.filter(id => id !== product.id);
            e.target.textContent = '♡ Избранное';
        } else {
            favs.push(product.id);
            e.target.textContent = '♥ В избранном';
        }
        localStorage.setItem('favorites', JSON.stringify(favs));
    });

    document.body.appendChild(popup);
    requestAnimationFrame(() => popup.classList.add('product-popup--visible'));
}