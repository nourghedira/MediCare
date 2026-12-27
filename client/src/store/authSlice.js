
import { createSlice } from '@reduxjs/toolkit';

const getUserFromStorage = () => {
    try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    } catch (error) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        return null;
    }
};

const userInitial = getUserFromStorage();
const tokenInitial = localStorage.getItem('token');

const authSlice = createSlice({
    name: 'auth',

    initialState: {
        user: tokenInitial ? userInitial : null,
        token: tokenInitial,
        isAuthenticated: !!tokenInitial && !!userInitial
    },

    reducers: {
        loginSuccess: (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;

            localStorage.setItem(
                'user',
                JSON.stringify(action.payload.user)
            );

            localStorage.setItem('token', action.payload.token);
        },

        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;

            localStorage.removeItem('user');
            localStorage.removeItem('token');
        }
    }
});

export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;
