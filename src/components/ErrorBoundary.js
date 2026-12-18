import { Component } from 'react';

/**
 * ErrorBoundary – a CLASS component.
 *
 * Most of this app uses functional components with hooks, but error
 * boundaries can still only be written as classes (there is no hook for
 * componentDidCatch). It is a good real-world example of the
 * "functional vs class components" topic from Week 7.
 *
 * If any child throws while rendering, we show a fallback screen
 * instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('TaskFlow crashed:', error, info.componentStack);
  }

  handleReset = () => {
    // Most crashes come from corrupted saved data – offer a clean start
    localStorage.removeItem('tasks');
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="crash" role="alert">
          <h1>Something went wrong 😕</h1>
          <p>The app hit an unexpected error. Your saved data may be damaged.</p>
          <div className="crash-actions">
            <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>
              Reload
            </button>
            <button type="button" className="btn btn-primary" onClick={this.handleReset}>
              Reset tasks &amp; continue
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
