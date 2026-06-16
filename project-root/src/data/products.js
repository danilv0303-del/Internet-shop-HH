export const PRODUCTS = [
    { id: 1, title: 'Футболка', price: 1500, category: 'clothing', image: '../assets/images/products/Снимок экрана 2026-06-10 104324.png', description: 'Хлопковая футболка' },
    { id: 2, title: 'Лонгслив', price: 3500, category: 'clothing', image: '../assets/images/products/Снимок экрана 2026-06-10 105103.png', description: 'Классические джинсы' },
    { id: 3, title: 'Футболка', price: 7000, category: 'clothing', image: '../assets/images/products/Снимок экрана 2026-06-10 105239.png', description: 'Лёгкая ветровка' },
    { id: 4, title: 'Худи', price: 4200, category: 'clothing', image: '../assets/images/products/Снимок экрана 2026-06-10 104658.png', description: 'Толстовка с капюшоном' },
    { id: 5, title: 'Кофта', price: 2800, category: 'clothing', image: '../assets/images/products/Снимок экрана 2026-06-10 105306.png', description: 'Классическая рубашка' },
    { id: 6, title: 'Шорты', price: 5000, category: 'shoes', image: '../assets/images/products/Снимок экрана 2026-06-04 223611.png', description: 'Беговые кроссовки' },
    { id: 7, title: 'Джинсы', price: 6500, category: 'shoes', image: '../assets/images/products/Снимок экрана 2026-06-04 224525.png', description: 'Кожаные ботинки' },
    { id: 8, title: 'Клёши', price: 4000, category: 'shoes', image: '../assets/images/products/Снимок экрана 2026-06-10 110523.png', description: 'Лаковые туфли' },
    { id: 9, title: 'Джинсы клёш', price: 2000, category: 'shoes', image: '../assets/images/products/Снимок экрана 2026-06-10 104550.png', description: 'Лёгкие сандалии' },
    { id: 10, title: 'Карго', price: 3000, category: 'shoes', image: '../assets/images/products/Снимок экрана 2026-06-10 104736.png', description: 'Повседневные кеды' },
    { id: 11, title: 'Кепка', price: 8000, category: 'accessories', image: '../assets/images/products/Снимок экрана 2026-06-10 105206.png', description: 'Наручные часы' },
    { id: 12, title: 'Ремень', price: 2500, category: 'accessories', image: '../assets/images/products/Снимок экрана 2026-06-10 105331.png', description: 'Кожаный ремень' },
    { id: 13, title: 'Сумка', price: 5500, category: 'accessories', image: '../assets/images/products/Снимок экрана 2026-06-10 105039.png', description: 'Сумка-шоппер' },
    { id: 14, title: 'Ремень', price: 3500, category: 'accessories', image: '../assets/images/products/Снимок экрана 2026-06-10 105407.png', description: 'Солнцезащитные очки' },
    { id: 15, title: 'Шапка', price: 1800, category: 'accessories', image: '../assets/images/products/Снимок экрана 2026-06-10 104822.png', description: 'Вязаная шапка' },
];

export function getProductsByCategory(category) {
    return PRODUCTS.filter(p => p.category === category);
}