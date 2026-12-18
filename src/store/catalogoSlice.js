import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    categoriaFiltro: "Todos",
    paginaActual: 1,
};

const catalogoSlice = createSlice({
    name: "catalogo",
    initialState,
    reducers: {
        setCategoriaFiltro(state, action) {
            state.categoriaFiltro = action.payload;
            state.paginaActual = 1;
        },
        setPaginaActual(state, action) {
            state.paginaActual = action.payload;
        },
        resetFiltros() {
            return initialState;
        },
    },
});

export const { setCategoriaFiltro, setPaginaActual, resetFiltros } = catalogoSlice.actions;
export default catalogoSlice.reducer;
