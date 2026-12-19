import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import Home from "./pages/Home";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ui/ErrorBoundary";

const Admin = lazy(() => import("./pages/Admin"));
const Login = lazy(() => import("./pages/Login"));
const CertificateDetail = lazy(() => import("./pages/CertificateDetail"));
const ClientFeedback = lazy(() => import("./pages/ClientFeedback"));
const ErrorPage = lazy(() => import("./pages/ErrorPage"));

const RouteFallback = () => (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-additional/30 border-t-additional rounded-full animate-spin" />
    </div>
);

const App = () => {
    const routerBase = import.meta.env.BASE_URL;

    return (
        <ErrorBoundary>
            <I18nextProvider i18n={i18n}>
                <Router basename={routerBase}>
                    <Suspense fallback={<RouteFallback />}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/certificate/:id" element={<CertificateDetail />} />
                            <Route path="/feedback/:token" element={<ClientFeedback />} />
                            <Route path="/0/admin" element={<Admin />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="*" element={<ErrorPage code="404" />} />
                        </Routes>
                    </Suspense>
                    <ScrollToTop />
                </Router>
            </I18nextProvider>
        </ErrorBoundary>
    );
};

export default App;
