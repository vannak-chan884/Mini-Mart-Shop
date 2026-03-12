import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
    state: () => ({
        items: JSON.parse(localStorage.getItem('cart') || '[]'),
    }),

    getters: {
        count:    state => state.items.reduce((sum, i) => sum + i.qty, 0),
        total:    state => state.items.reduce((sum, i) => sum + i.qty * parseFloat(i.sell_price), 0),
        isEmpty:  state => state.items.length === 0,
    },

    actions: {
        save() {
            localStorage.setItem('cart', JSON.stringify(this.items))
        },

        addItem(product) {
            const existing = this.items.find(i => i.id === product.id)
            if (existing) {
                // Don't exceed stock
                if (existing.qty < product.stock) {
                    existing.qty++
                }
            } else {
                this.items.push({ ...product, qty: 1 })
            }
            this.save()
        },

        removeItem(productId) {
            this.items = this.items.filter(i => i.id !== productId)
            this.save()
        },

        updateQty(productId, qty) {
            const item = this.items.find(i => i.id === productId)
            if (!item) return
            if (qty < 1) {
                this.removeItem(productId)
                return
            }
            // Clamp to stock
            item.qty = Math.min(qty, item.stock)
            this.save()
        },

        clearCart() {
            this.items = []
            this.save()
        },
    }
})