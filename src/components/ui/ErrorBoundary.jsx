/* eslint-disable react/prop-types */
import { Component } from "react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught application error:", error, errorInfo);
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-stone-950 text-stone-200 flex items-center justify-center p-6 font-Archivo">
                    <div className="max-w-md w-full bg-stone-900/60 border border-white/10 rounded-2xl p-8 text-center space-y-4">
                        <h1 className="text-2xl font-semibold text-white">Something went wrong</h1>
                        <p className="text-sm text-stone-400">
                            An unexpected error occurred while rendering this page.
                        </p>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="px-5 py-2.5 rounded-xl bg-additional text-stone-950 text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;

