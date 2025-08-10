<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Trade Take Profit Calculator - Copilot Instructions

This is a frontend-only web application for calculating future trade take profit for both long and short positions using HTML, CSS, and JavaScript.

## Project Structure
- `index.html` - Main HTML file with calculator interface
- `styles.css` - CSS styling with responsive design and animations
- `script.js` - JavaScript logic for calculations and user interactions

## Key Features
- Take profit calculation for both long and short positions
- Long position formula: `tp = average price * (1 + take profit% / 100)`
- Short position formula: `tp = average price * (1 - take profit% / 100)`
- Position toggle with visual indicators (📈 for long, 📉 for short)
- Real-time input validation
- Responsive design for mobile and desktop
- Professional UI with animations
- Error handling and user feedback
- Currency formatting for results

## Code Guidelines
- Use modern JavaScript (ES6+) features
- Follow responsive design principles
- Maintain clean, semantic HTML
- Use CSS Grid/Flexbox for layouts
- Include proper error handling
- Add user-friendly notifications
- Ensure accessibility compliance

## Formula Implementation
The core calculations follow these formulas:
```javascript
// Long position
const takeProfitPrice = averagePrice * (1 + takeProfitPercent / 100);

// Short position
const takeProfitPrice = averagePrice * (1 - takeProfitPercent / 100);
```

This calculates the target price where the trader should take profit based on their average entry price, desired profit percentage, and position type (long or short).
