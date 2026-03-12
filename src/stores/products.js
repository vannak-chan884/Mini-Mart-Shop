import { defineStore } from 'pinia'
import api from '../utils/axios'

export const useProductStore = defineStore('products', {
    state: () => ({
        products:   [],
        categories: [],
        loading:    false,
    }),
    actions: {
        async fetchProducts(params = {}) {
            this.loading = true
            try {
                const res = await api.get('/products', { params })
                this.products = res.data.data
            } finally {
                this.loading = false
            }
        },
        async fetchCategories() {
            const res = await api.get('/categories')
            this.categories = res.data.data
        },
    }
})
