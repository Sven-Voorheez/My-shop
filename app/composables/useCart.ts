export interface CartItem {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
    quantity: number;
}

export const useCart = () => {
    const cart = useState<CartItem[]>('cart', () => []);

    if (import.meta.client) {
        const savedCart = localStorage.getItem('cart');

        if (savedCart) {
            cart.value = JSON.parse(savedCart);
        }

        watch(cart, (newCart) => {
            localStorage.setItem('cart', JSON.stringify(newCart));
        }, { deep: true });
    }

    function addToCart(product: Omit<CartItem, 'quantity'>) {
        const existing = cart.value.find(item => item.id === product.id);

        if (existing) {
            existing.quantity++;
        } else {
            cart.value.push({
                ...product,
                quantity: 1,
            });
        }
    }

    function removeFromCart(id: number) {
        cart.value = cart.value.filter(item => item.id !== id);
    }

    function updateQuantity(id: number, quantity: number) {
        const item = cart.value.find(item => item.id === id);

        if (item && quantity >= 1) {
            item.quantity = quantity;
        }
    }

    const total = computed(() =>
        cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
    );

    return { cart, addToCart, removeFromCart, updateQuantity, total };
};