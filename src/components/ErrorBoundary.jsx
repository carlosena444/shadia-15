import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-2xl bg-white p-6 rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Se produjo un error</h2>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
              {String(this.state.error)}
            </pre>
            <p className="mt-2 text-sm text-gray-600">
              Revisa la consola para más detalles.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
