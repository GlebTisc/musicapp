'use client'

import { Provider } from "react-redux"
import { store } from "@/store";
import ToastProvider from "./ToastProvider";
import { AuthInitializer } from "./AuthInitializer";

export default function Providers({ children }: { children: React.ReactNode }) {
    return (<Provider store={store}>
        <AuthInitializer />
        <ToastProvider>
            {children}
        </ToastProvider>
    </Provider>);
}