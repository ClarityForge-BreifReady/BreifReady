import { Component } from 'react';
import { clearStoredHistory } from '../utils/history';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('UI error:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="crash">
        <div className="crash-card glass">
          <div className="crash-icon">🛠️</div>
          <h1>Something went wrong</h1>
          <p>The page hit an unexpected problem. Your saved data is safe unless you choose to reset it.</p>
          <div className="crash-actions">
            <button className="cta-btn" onClick={() => window.location.reload()}>Reload page</button>
            <button
              className="ghost-btn"
              onClick={() => {
                clearStoredHistory();
                try {
                  window.sessionStorage.clear();
                } catch {
                  /* ignore */
                }
                window.location.reload();
              }}
            >
              Reset saved data and reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}