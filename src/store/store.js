import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "./catalogoSlice";

export function createStore() {
    return configureStore({
        reducer: {
            catalogo: catalogoReducer,
        },
    });
}

export const store = createStore();
