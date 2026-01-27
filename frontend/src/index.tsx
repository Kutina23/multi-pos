import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './assets/css/main.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';

// Handle ResizeObserver loop error (common in React apps with charts/tables)
const resizeObserverErrorHandler = (e: ErrorEvent) => {
  if (e.message === 'ResizeObserver loop completed with undelivered notifications.') {
    e.stopImmediatePropagation();
    e.preventDefault();
    return;
  }
};

// Additional error handler for unhandled promise rejections
const unhandledRejectionHandler = (event: PromiseRejectionEvent) => {
  if (event.reason && event.reason.message && 
      event.reason.message === 'ResizeObserver loop completed with undelivered notifications.') {
    event.preventDefault();
    return;
  }
};

// Console error override
const originalError = console.error;
console.error = (...args) => {
  if (args[0] && args[0].includes && args[0].includes('ResizeObserver loop completed with undelivered notifications')) {
    return;
  }
  originalError.apply(console, args);
};

window.addEventListener('error', resizeObserverErrorHandler);
window.addEventListener('unhandledrejection', unhandledRejectionHandler);

// Handle React-specific error reporting
window.onerror = function(message: string | Event, source?: string, lineno?: number, colno?: number, error?: Error) {
  if (typeof message === 'string' && message.includes('ResizeObserver loop completed with undelivered notifications')) {
    return true; // Prevent default error handling
  }
  return false; // Let default error handling handle other errors
};

// Handle React development overlay errors
if (process.env.NODE_ENV === 'development') {
  const originalDevToolsHook = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (originalDevToolsHook) {
    (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      ...originalDevToolsHook,
      onCommitFiberRoot: function(...args: any[]) {
        try {
          return originalDevToolsHook.onCommitFiberRoot?.apply(this, args);
        } catch (error: any) {
          if (error && error.message && error.message.includes('ResizeObserver loop completed with undelivered notifications')) {
            return;
          }
          throw error;
        }
      }
    };
  }
}

// Register service worker for PWA functionality
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Check for service worker updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content is available; show update notification
                if (window.confirm('New app version available. Reload to update?')) {
                  window.location.reload();
                }
              }
            });
          }
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
