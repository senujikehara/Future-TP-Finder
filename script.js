// Take Profit Calculator JavaScript

class TakeProfitCalculator {
    constructor() {
        this.form = document.getElementById('tpForm');
        this.resultsSection = document.getElementById('results');
        this.clearBtn = document.getElementById('clearBtn');
        this.formulaDisplay = document.getElementById('formulaDisplay');
        
        this.initializeEventListeners();
        this.updateFormula(); // Set initial formula
    }

    initializeEventListeners() {
        // Form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.calculateTakeProfit();
        });

        // Clear button
        this.clearBtn.addEventListener('click', () => {
            this.clearForm();
        });

        // Position toggle change
        const positionRadios = document.querySelectorAll('input[name="position"]');
        positionRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                this.updateFormula();
                this.clearResults(); // Clear results when position changes
            });
        });

        // Real-time validation
        const inputs = this.form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.validateInput(input);
            });
        });

        // Enter key support
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.calculateTakeProfit();
                }
            });
        });
    }

    updateFormula() {
        const position = document.querySelector('input[name="position"]:checked').value;
        
        if (position === 'long') {
            this.formulaDisplay.textContent = 'Formula: TP = Average Price × (1 + Take Profit% / 100)';
            this.formulaDisplay.style.borderLeftColor = '#28a745'; // Green for long
        } else {
            this.formulaDisplay.textContent = 'Formula: TP = Average Price × (1 - Take Profit% / 100)';
            this.formulaDisplay.style.borderLeftColor = '#dc3545'; // Red for short
        }
    }

    clearResults() {
        this.resultsSection.style.display = 'none';
    }

    validateInput(input) {
        const value = this.parseHighPrecisionNumber(input.value);
        
        if (input.value === '') {
            input.style.borderColor = '#e1e5e9';
            return false;
        }
        
        // Check for valid number format (including scientific notation)
        if (isNaN(value) || value < 0 || !this.isValidNumberFormat(input.value)) {
            input.style.borderColor = '#dc3545';
            return false;
        }
        
        input.style.borderColor = '#28a745';
        return true;
    }

    calculateTakeProfit() {
        // Get input values with high precision
        const averagePrice = this.parseHighPrecisionNumber(document.getElementById('averagePrice').value);
        const takeProfitPercent = this.parseHighPrecisionNumber(document.getElementById('takeProfitPercent').value);
        const position = document.querySelector('input[name="position"]:checked').value;

        // Validate inputs
        if (!this.validateInputs(averagePrice, takeProfitPercent)) {
            return;
        }

        // Show loading state
        this.showLoading();

        // Simulate calculation delay for better UX
        setTimeout(() => {
            let takeProfitPrice;
            
            // Calculate take profit based on position type with high precision
            if (position === 'long') {
                // Long position: tp = average price * (1 + take profit% / 100)
                takeProfitPrice = this.multiplyHighPrecision(averagePrice, (1 + takeProfitPercent / 100));
            } else {
                // Short position: tp = average price * (1 - take profit% / 100)
                takeProfitPrice = this.multiplyHighPrecision(averagePrice, (1 - takeProfitPercent / 100));
            }
            
            const profitAmount = Math.abs(takeProfitPrice - averagePrice);

            // Display results
            this.displayResults({
                position,
                averagePrice,
                takeProfitPercent,
                takeProfitPrice,
                profitAmount
            });

            this.hideLoading();
        }, 500);
    }

    // Parse number with high precision support
    parseHighPrecisionNumber(value) {
        const num = parseFloat(value);
        return isNaN(num) ? 0 : num;
    }

    // High precision multiplication to avoid floating point errors
    multiplyHighPrecision(a, b) {
        // Convert to string to count decimal places
        const aStr = a.toString();
        const bStr = b.toString();
        
        const aDecimals = (aStr.split('.')[1] || '').length;
        const bDecimals = (bStr.split('.')[1] || '').length;
        
        // Calculate total decimal places needed
        const totalDecimals = aDecimals + bDecimals;
        
        // Perform multiplication and round to appropriate precision
        const result = a * b;
        
        // Return with proper precision (max 12 decimal places for practical trading)
        return Math.round(result * Math.pow(10, Math.min(totalDecimals, 12))) / Math.pow(10, Math.min(totalDecimals, 12));
    }

    // Validate number format including decimal precision
    isValidNumberFormat(value) {
        // Allow numbers with any decimal places, scientific notation
        const numberRegex = /^-?\d*\.?\d*([eE][-+]?\d+)?$/;
        return numberRegex.test(value) && value !== '' && value !== '.' && value !== '-';
    }

    validateInputs(averagePrice, takeProfitPercent) {
        let isValid = true;
        let errorMessage = '';

        if (isNaN(averagePrice) || averagePrice <= 0) {
            errorMessage = 'Please enter a valid average price greater than 0 (any decimal precision allowed)';
            isValid = false;
        } else if (isNaN(takeProfitPercent) || takeProfitPercent < 0) {
            errorMessage = 'Please enter a valid take profit percentage (0 or greater, any decimal precision allowed)';
            isValid = false;
        } else if (takeProfitPercent > 10000) {
            errorMessage = 'Take profit percentage seems unusually high. Please verify your input.';
            isValid = false;
        }

        if (!isValid) {
            this.showError(errorMessage);
        }

        return isValid;
    }

    displayResults(data) {
        // Update result values with precision formatting
        document.getElementById('resultPositionType').textContent = data.position === 'long' ? '📈 Long Position' : '📉 Short Position';
        document.getElementById('resultAvgPrice').textContent = this.formatCurrency(data.averagePrice);
        document.getElementById('resultTpPercent').textContent = this.formatPercentage(data.takeProfitPercent);
        document.getElementById('resultTpPrice').textContent = this.formatCurrency(data.takeProfitPrice);
        document.getElementById('resultProfitAmount').textContent = this.formatCurrency(data.profitAmount);

        // Color-code the position type
        const positionElement = document.getElementById('resultPositionType');
        if (data.position === 'long') {
            positionElement.style.color = '#28a745'; // Green for long
        } else {
            positionElement.style.color = '#dc3545'; // Red for short
        }

        // Show results section with animation
        this.resultsSection.style.display = 'block';
        this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Add success feedback with precision info
        const precisionInfo = this.getPrecisionInfo(data.takeProfitPrice);
        this.showSuccess(`Take profit calculated successfully for ${data.position} position! ${precisionInfo}`);
    }

    // Get precision information for user feedback
    getPrecisionInfo(price) {
        const decimalPlaces = this.getOptimalDecimalPlaces(price);
        if (decimalPlaces > 4) {
            return `(High precision: ${decimalPlaces} decimal places)`;
        }
        return '';
    }

    formatCurrency(amount) {
        // Determine the number of decimal places based on the value
        const decimalPlaces = this.getOptimalDecimalPlaces(amount);
        
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: Math.min(decimalPlaces, 2),
            maximumFractionDigits: Math.max(decimalPlaces, 8) // Allow up to 8 decimal places for precision
        }).format(amount);
    }

    // Determine optimal decimal places for display
    getOptimalDecimalPlaces(number) {
        if (number === 0) return 2;
        
        const numStr = number.toString();
        
        // If no decimal point, return 2 for standard currency format
        if (!numStr.includes('.')) return 2;
        
        const decimalPart = numStr.split('.')[1];
        
        // For very small numbers, show more precision
        if (number < 0.01) {
            return Math.min(decimalPart.length, 8);
        }
        
        // For numbers less than 1, show up to 6 decimal places
        if (number < 1) {
            return Math.min(decimalPart.length, 6);
        }
        
        // For larger numbers, show up to 4 decimal places
        if (number >= 1) {
            return Math.min(decimalPart.length, 4);
        }
        
        return Math.min(decimalPart.length, 8);
    }

    // Format percentage with appropriate precision
    formatPercentage(percent) {
        const decimalPlaces = this.getOptimalDecimalPlaces(percent);
        
        return new Intl.NumberFormat('en-US', {
            style: 'percent',
            minimumFractionDigits: 0,
            maximumFractionDigits: Math.min(decimalPlaces, 6)
        }).format(percent / 100);
    }

    clearForm() {
        // Reset form
        this.form.reset();
        
        // Reset position to long (default)
        document.getElementById('long').checked = true;
        this.updateFormula();
        
        // Hide results
        this.resultsSection.style.display = 'none';
        
        // Reset input borders
        const inputs = this.form.querySelectorAll('input');
        inputs.forEach(input => {
            input.style.borderColor = '#e1e5e9';
        });

        // Focus on first input
        document.getElementById('averagePrice').focus();

        this.showInfo('Form cleared successfully');
    }

    showLoading() {
        const button = document.querySelector('.calculate-btn');
        button.classList.add('loading');
        button.textContent = 'Calculating...';
        button.disabled = true;
    }

    hideLoading() {
        const button = document.querySelector('.calculate-btn');
        button.classList.remove('loading');
        button.textContent = 'Calculate Take Profit';
        button.disabled = false;
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showInfo(message) {
        this.showNotification(message, 'info');
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            animation: 'slideInRight 0.3s ease'
        });

        // Set background color based on type
        switch (type) {
            case 'error':
                notification.style.backgroundColor = '#dc3545';
                break;
            case 'success':
                notification.style.backgroundColor = '#28a745';
                break;
            case 'info':
                notification.style.backgroundColor = '#17a2b8';
                break;
            default:
                notification.style.backgroundColor = '#6c757d';
        }

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 3000);
    }
}

// Additional utility functions
const Utils = {
    // Format number with commas and preserve decimal precision
    formatNumber(num) {
        const decimalPlaces = this.getDecimalPlaces(num);
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: Math.min(decimalPlaces, 12)
        }).format(num);
    },

    // Get number of decimal places in a number
    getDecimalPlaces(num) {
        if (num === 0) return 0;
        const numStr = num.toString();
        if (!numStr.includes('.')) return 0;
        return numStr.split('.')[1].length;
    },

    // Calculate percentage change with high precision
    calculatePercentageChange(oldValue, newValue) {
        return ((newValue - oldValue) / oldValue) * 100;
    },

    // Round to specific decimal places without floating point errors
    roundToPrecision(num, decimals) {
        return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
    },

    // Validate if a string represents a valid decimal number
    isValidDecimal(str) {
        const regex = /^-?\d*\.?\d*([eE][-+]?\d+)?$/;
        return regex.test(str) && str !== '' && str !== '.' && str !== '-' && !isNaN(parseFloat(str));
    },

    // Convert very small or large numbers to readable format
    formatScientificNotation(num) {
        if (Math.abs(num) >= 1e6 || (Math.abs(num) < 0.0001 && num !== 0)) {
            return num.toExponential(6);
        }
        return num.toString();
    },

    // Validate email format (for future features)
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
};

// CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the calculator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new TakeProfitCalculator();
    console.log('Take Profit Calculator initialized successfully!');
});

// Export for potential future use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TakeProfitCalculator, Utils };
}
