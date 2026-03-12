import { defineStore } from 'pinia'
import api from '../utils/axios'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user:  JSON.parse(localStorage.getItem('user') || 'null'),
        token: localStorage.getItem('token') || null,
    }),
    getters: {
        isLoggedIn: state => !!state.token && !!state.user,
    },
    actions: {
        // ✅ Single method to save auth state
        setAuth(token, user) {
            this.token = token
            this.user  = user
            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))
        },

        async login(email, password) {
            const res = await api.post('/auth/login', { email, password })
            // Returns: { success, data: { token, user } }
            this.setAuth(res.data.data.token, res.data.data.user)
        },

        async fetchMe() {
            try {
                const res = await api.get('/auth/me')
                // Returns: { success, data: UserResource }
                this.user = res.data.data ?? res.data
                localStorage.setItem('user', JSON.stringify(this.user))
            } catch {
                this.logout()
            }
        },

        logout() {
            api.post('/auth/logout').catch(() => {})
            this.token = null
            this.user  = null
            localStorage.removeItem('token')
            localStorage.removeItem('user')
        },
    }
})