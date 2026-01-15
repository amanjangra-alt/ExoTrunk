import React, { Component } from 'react';
import { Button, Result } from 'antd';

/**
 * Error Boundary Component
 * Catches JavaScript errors anywhere in child component tree
 * and displays a fallback UI instead of crashing
 */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { 
            hasError: false, 
            error: null, 
            errorInfo: null 
        };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // Log error to console (could send to error reporting service)
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({ errorInfo });
        
        // Optional: Send to error tracking service
        // errorTrackingService.log({ error, errorInfo });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        // Optionally reload or navigate
        if (this.props.onReset) {
            this.props.onReset();
        }
    };

    handleGoBack = () => {
        window.history.back();
    };

    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return this.props.fallback(this.state.error, this.handleReset);
            }

            // Default fallback UI
            return (
                <div className="error-boundary-container">
                    <Result
                        status="error"
                        title="Something went wrong"
                        subTitle={
                            <div className="error-details">
                                <p>We're sorry, but something unexpected happened.</p>
                                {process.env.NODE_ENV === 'development' && this.state.error && (
                                    <details className="error-stack">
                                        <summary>Error Details (Development Only)</summary>
                                        <pre>{this.state.error.toString()}</pre>
                                        {this.state.errorInfo && (
                                            <pre>{this.state.errorInfo.componentStack}</pre>
                                        )}
                                    </details>
                                )}
                            </div>
                        }
                        extra={[
                            <Button key="retry" type="primary" onClick={this.handleReset}>
                                Try Again
                            </Button>,
                            <Button key="back" onClick={this.handleGoBack}>
                                Go Back
                            </Button>,
                        ]}
                    />
                </div>
            );
        }

        return this.props.children;
    }
}

/**
 * HOC to wrap components with ErrorBoundary
 */
export const withErrorBoundary = (WrappedComponent, fallback) => {
    return function WithErrorBoundary(props) {
        return (
            <ErrorBoundary fallback={fallback}>
                <WrappedComponent {...props} />
            </ErrorBoundary>
        );
    };
};

export default ErrorBoundary;

