/**
 * Модуль бесконечной карусели товаров.
 * В свёрнутом виде показывает одну карточку (превью).
 * При сворачивании сохраняет выбранный товар.
 */
import { getProductsByCategory } from '../../data/products.js';
import { showProductPopup } from '../product-card/product-card.js';

const AUTO_SCROLL_DELAY = 5000;
const AUTO_SCROLL_SPEED = 1;
const CLONE_SETS = 5;

export function initWheelAreas() {
    const areas = document.querySelectorAll('.wheel-area');
    console.log('Найдено областей:', areas.length);

    areas.forEach(area => {
        const category = area.dataset.category;
        const container = area.querySelector('.wheel-container');
        const items = getProductsByCategory(category);
        let carousel = null;
        // Товар, который показываем в свёрнутом состоянии (по умолчанию первый)
        let selectedItem = items[0];

        // ====== СОЗДАЁМ ПРЕВЬЮ ======
        createPreview(area, selectedItem);

        // ====== КЛИК ПО ОБЛАСТИ ======
        area.addEventListener('click', (e) => {
            if (e.target.closest('.carousel')) return;

            console.log('Клик по области:', category);

            areas.forEach(a => {
                if (a !== area) a.classList.remove('expanded');
            });

            area.classList.toggle('expanded');
            const isExpanded = area.classList.contains('expanded');
            console.log('Класс expanded:', isExpanded);

            if (isExpanded) {
                // Разворачиваем — создаём или показываем карусель
                if (!carousel) {
                    carousel = new InfiniteCarousel(container, items, (newSelected) => {
                        selectedItem = newSelected;
                    });
                }
                // Прокручиваем карусель к текущему выбранному товару
                const idx = items.findIndex(it => it.id === selectedItem.id);
                if (idx >= 0 && carousel) {
                    carousel.goToItem(idx);
                }
            } else {
                // Сворачиваем — обновляем превью
                updatePreview(area, selectedItem);
            }
        });
    });
}

/** Создаёт превью-карточку внутри свёрнутой области */
function createPreview(area, item) {
    // Удаляем старое превью если есть
    const old = area.querySelector('.wheel-area__preview');
    if (old) old.remove();

    const preview = document.createElement('div');
    preview.className = 'wheel-area__preview';
    preview.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="wheel-area__preview-img">
        <div class="wheel-area__preview-info">
            <p class="wheel-area__preview-title">${item.title}</p>
            <p class="wheel-area__preview-price">${item.price.toLocaleString('ru-RU')} ₽</p>
            <p class="wheel-area__preview-hint">▼ нажми чтобы выбрать ▼</p>
        </div>
    `;
    area.appendChild(preview);
}

/** Обновляет превью после сворачивания */
function updatePreview(area, item) {
    const preview = area.querySelector('.wheel-area__preview');
    if (!preview) {
        createPreview(area, item);
        return;
    }
    const img = preview.querySelector('.wheel-area__preview-img');
    const title = preview.querySelector('.wheel-area__preview-title');
    const price = preview.querySelector('.wheel-area__preview-price');
    if (img) img.src = item.image;
    if (title) title.textContent = item.title;
    if (price) price.textContent = item.price.toLocaleString('ru-RU') + ' ₽';
}

// ==================== КЛАСС КАРУСЕЛИ ====================
class InfiniteCarousel {
    constructor(container, items, onSelect) {
        this.container = container;
        this.items = items;
        this.onSelect = onSelect; // колбэк при выборе товара
        this.cards = [];
        this.currentOffset = 0;
        this.cardWidth = 200;
        this.gap = 20;
        this.step = this.cardWidth + this.gap;
        this.isDragging = false;
        this.startX = 0;
        this.dragStartOffset = 0;
        this.lastInteraction = Date.now();
        this.autoScrolling = false;
        this.animId = null;
        this._lastClickOffset = 0;
        this.middleSetIndex = Math.floor(CLONE_SETS / 2);
        this.selectedItem = items[0];

        this.build();
        this.bindEvents();
        this.startAutoCheck();
    }

    build() {
        this.container.innerHTML = `
            <div class="carousel">
                <button class="carousel__btn carousel__btn--prev">◀</button>
                <div class="carousel__viewport">
                    <div class="carousel__track"></div>
                </div>
                <button class="carousel__btn carousel__btn--next">▶</button>
                <div class="carousel__dots"></div>
            </div>
        `;

        this.track = this.container.querySelector('.carousel__track');
        this.dotsContainer = this.container.querySelector('.carousel__dots');
        this.prevBtn = this.container.querySelector('.carousel__btn--prev');
        this.nextBtn = this.container.querySelector('.carousel__btn--next');

        this.createCardElements();
        this.updateTrackWidth();
        this.centerView();
        this.updateCardScales();
    }

    createCardElements() {
        this.track.innerHTML = '';

        const templates = this.items.map((item, i) => {
            const card = document.createElement('div');
            card.className = 'carousel__card';
            card.dataset.originalIndex = i;
            card.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="carousel__card-img">
                <div class="carousel__card-info">
                    <h3 class="carousel__card-title">${item.title}</h3>
                    <p class="carousel__card-price">${item.price.toLocaleString('ru-RU')} ₽</p>
                </div>
            `;
            card.addEventListener('click', (e) => {
                if (this.isDragging || Math.abs(this.currentOffset - this._lastClickOffset) > 15) return;
                const idx = parseInt(card.dataset.originalIndex);
                this.selectedItem = this.items[idx];
                if (this.onSelect) this.onSelect(this.selectedItem);
                showProductPopup(this.items[idx]);
            });
            return card;
        });

        for (let set = 0; set < CLONE_SETS; set++) {
            templates.forEach((tpl, i) => {
                const clone = tpl.cloneNode(true);
                clone.dataset.originalIndex = i;
                clone.dataset.setIndex = set;
                clone.addEventListener('click', (e) => {
                    if (this.isDragging || Math.abs(this.currentOffset - this._lastClickOffset) > 15) return;
                    this.selectedItem = this.items[i];
                    if (this.onSelect) this.onSelect(this.selectedItem);
                    showProductPopup(this.items[i]);
                });
                this.track.appendChild(clone);
                this.cards.push(clone);
            });
        }

        if (this.cards.length > 0) {
            this.cardWidth = this.cards[0].getBoundingClientRect().width || 200;
        }
        this.step = this.cardWidth + this.gap;
    }

    updateTrackWidth() {
        const totalWidth = this.cards.length * this.step;
        this.track.style.width = totalWidth + 'px';
    }

    centerView() {
        const centerIndex = this.middleSetIndex * this.items.length;
        this.currentOffset = -(centerIndex * this.step - this.cardWidth * 1.5 - this.gap);
        this.applyOffset(false);
        this._lastClickOffset = this.currentOffset;
    }

    applyOffset(animate = true) {
        if (!animate) {
            this.track.style.transition = 'none';
        } else {
            this.track.style.transition = 'transform 0.3s ease';
        }
        this.track.style.transform = `translateX(${this.currentOffset}px)`;
        this.updateDots();
        this.updateCardScales();
        // Обновляем выбранный товар при перемещении
        const activeIdx = this.getActiveOriginalIndex();
        this.selectedItem = this.items[activeIdx];
        if (this.onSelect) this.onSelect(this.selectedItem);
    }

    updateCardScales() {
        if (this.cards.length === 0) return;
        const viewportCenter = -this.currentOffset + this.cardWidth * 1.5 + this.gap;

        this.cards.forEach((card, i) => {
            const cardCenter = i * this.step + this.cardWidth / 2;
            const distance = Math.abs(cardCenter - viewportCenter);

            if (distance < this.step * 1.5) {
                const scale = 1.15 - (distance / this.step) * 0.25;
                card.style.transform = `scale(${Math.max(0.9, scale)})`;
                card.style.zIndex = '2';
                card.style.opacity = '1';
            } else if (distance < this.step * 2.5) {
                card.style.transform = 'scale(0.9)';
                card.style.zIndex = '1';
                card.style.opacity = '0.6';
            } else {
                card.style.transform = 'scale(0.9)';
                card.style.zIndex = '0';
                card.style.opacity = '0';
            }
            card.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        });
    }

    updateDots() {
        this.dotsContainer.innerHTML = '';
        this.items.forEach((_, i) => {
            const dot = document.createElement('span');
            dot.className = 'carousel__dot';
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.lastInteraction = Date.now();
                this.autoScrolling = false;
                this.goToItem(i);
            });
            this.dotsContainer.appendChild(dot);
        });

        const activeIndex = this.getActiveOriginalIndex();
        const dots = this.dotsContainer.querySelectorAll('.carousel__dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('carousel__dot--active', i === activeIndex);
        });
    }

    getActiveOriginalIndex() {
        const viewportCenter = -this.currentOffset + this.cardWidth * 1.5 + this.gap;
        const totalOriginalWidth = this.items.length * this.step;
        let pos = viewportCenter - (this.middleSetIndex * this.items.length * this.step);
        pos = ((pos % totalOriginalWidth) + totalOriginalWidth) % totalOriginalWidth;
        const index = Math.floor(pos / this.step);
        return index % this.items.length;
    }

    goToItem(originalIndex) {
        const centerIndex = this.middleSetIndex * this.items.length + originalIndex;
        this.currentOffset = -(centerIndex * this.step - this.cardWidth * 1.5 - this.gap);
        this.applyOffset(true);
        this._lastClickOffset = this.currentOffset;
    }

    next() {
        this.currentOffset -= this.step;
        this.checkWrap();
        this.applyOffset(true);
        this._lastClickOffset = this.currentOffset;
    }

    prev() {
        this.currentOffset += this.step;
        this.checkWrap();
        this.applyOffset(true);
        this._lastClickOffset = this.currentOffset;
    }

    checkWrap() {
        const centerStart = this.middleSetIndex * this.items.length * this.step;
        const halfTrack = (this.items.length * this.step) * 1.5;
        const minOffset = -(centerStart + halfTrack);
        const maxOffset = -(centerStart - halfTrack);

        if (this.currentOffset < minOffset) {
            this.currentOffset += this.items.length * this.step;
            this.applyOffset(false);
        } else if (this.currentOffset > maxOffset) {
            this.currentOffset -= this.items.length * this.step;
            this.applyOffset(false);
        }
    }

    startAutoCheck() {
        const loop = () => {
            if (!this.isDragging) {
                const elapsed = Date.now() - this.lastInteraction;
                if (elapsed > AUTO_SCROLL_DELAY) {
                    this.autoScrolling = true;
                    this.currentOffset -= AUTO_SCROLL_SPEED;
                    this.checkWrap();
                    this.applyOffset(false);
                    this._lastClickOffset = this.currentOffset;
                } else {
                    this.autoScrolling = false;
                }
            }
            this.animId = requestAnimationFrame(loop);
        };
        this.animId = requestAnimationFrame(loop);
    }

    bindEvents() {
        this.prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.lastInteraction = Date.now();
            this.autoScrolling = false;
            this.prev();
        });
        this.nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.lastInteraction = Date.now();
            this.autoScrolling = false;
            this.next();
        });

        this.track.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.startX = e.clientX;
            this.dragStartOffset = this.currentOffset;
            this.track.style.transition = 'none';
            this.lastInteraction = Date.now();
            this.autoScrolling = false;
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            const dx = e.clientX - this.startX;
            this.currentOffset = this.dragStartOffset + dx;
            this.checkWrap();
            this.track.style.transform = `translateX(${this.currentOffset}px)`;
            this.updateDots();
            this.updateCardScales();
        });

        window.addEventListener('mouseup', () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            const dragged = this.currentOffset - this.dragStartOffset;
            if (Math.abs(dragged) > 60) {
                if (dragged > 0) this.prev();
                else this.next();
            } else {
                this.snapToNearest();
            }
            this._lastClickOffset = this.currentOffset;
        });

        this.track.addEventListener('touchstart', (e) => {
            this.isDragging = true;
            this.startX = e.touches[0].clientX;
            this.dragStartOffset = this.currentOffset;
            this.track.style.transition = 'none';
            this.lastInteraction = Date.now();
            this.autoScrolling = false;
        });

        window.addEventListener('touchmove', (e) => {
            if (!this.isDragging) return;
            const dx = e.touches[0].clientX - this.startX;
            this.currentOffset = this.dragStartOffset + dx;
            this.checkWrap();
            this.track.style.transform = `translateX(${this.currentOffset}px)`;
            this.updateDots();
            this.updateCardScales();
        });

        window.addEventListener('touchend', () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            const dragged = this.currentOffset - this.dragStartOffset;
            if (Math.abs(dragged) > 40) {
                if (dragged > 0) this.prev();
                else this.next();
            } else {
                this.snapToNearest();
            }
            this._lastClickOffset = this.currentOffset;
        });

        this.container.addEventListener('mousemove', () => {
            this.lastInteraction = Date.now();
        });
    }

    snapToNearest() {
        const viewportCenter = -this.currentOffset + this.cardWidth * 1.5 + this.gap;
        const nearestIndex = Math.round(viewportCenter / this.step);
        this.currentOffset = -(nearestIndex * this.step - this.cardWidth * 1.5 - this.gap);
        this.checkWrap();
        this.applyOffset(true);
    }

    destroy() {
        cancelAnimationFrame(this.animId);
    }
}