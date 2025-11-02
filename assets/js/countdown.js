/**
 * Countdown Timer
 * Calculates time remaining until December 15, 2025 launch date
 */

class CountdownTimer {
  constructor(targetDate, displayElement) {
    this.targetDate = new Date(targetDate).getTime();
    this.displayElement = displayElement;
    this.interval = null;
    this.onLaunchCallback = null;
  }

  /**
   * Initialize the countdown timer
   */
  init() {
    if (!this.displayElement) {
      console.error('Countdown display element not found');
      return;
    }

    // Update immediately
    this.update();

    // Update every second
    this.interval = setInterval(() => {
      this.update();
    }, 1000);
  }

  /**
   * Update the countdown display
   */
  update() {
    const now = new Date().getTime();
    const timeRemaining = this.targetDate - now;

    if (timeRemaining <= 0) {
      this.handleLaunch();
      return;
    }

    // Calculate time units
    const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);

    // Update display
    this.render({
      days: this.padNumber(days),
      hours: this.padNumber(hours),
      minutes: this.padNumber(minutes),
      seconds: this.padNumber(seconds)
    });
  }

  /**
   * Render the countdown display
   */
  render({ days, hours, minutes, seconds }) {
    // If using the unit-based display structure
    const daysElement = this.displayElement.querySelector('[data-unit="days"] .countdown-value');
    const hoursElement = this.displayElement.querySelector('[data-unit="hours"] .countdown-value');
    const minutesElement = this.displayElement.querySelector('[data-unit="minutes"] .countdown-value');
    const secondsElement = this.displayElement.querySelector('[data-unit="seconds"] .countdown-value');

    if (daysElement) daysElement.textContent = days;
    if (hoursElement) hoursElement.textContent = hours;
    if (minutesElement) minutesElement.textContent = minutes;
    if (secondsElement) secondsElement.textContent = seconds;
  }

  /**
   * Pad number with leading zero if needed
   */
  padNumber(num) {
    return num.toString().padStart(2, '0');
  }

  /**
   * Handle launch - timer has reached zero
   */
  handleLaunch() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }

    // Update display to show launched message
    this.displayElement.innerHTML = `
      <div class="countdown-launched">
        <div class="countdown-value" style="font-size: 3rem; color: var(--color-neon-blue);">
          🚀 LAUNCHED!
        </div>
      </div>
    `;

    // Trigger launch callback if provided
    if (this.onLaunchCallback) {
      this.onLaunchCallback();
    }

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('countdown:launched'));
  }

  /**
   * Set callback for when countdown reaches zero
   */
  onLaunch(callback) {
    this.onLaunchCallback = callback;
  }

  /**
   * Destroy the countdown timer
   */
  destroy() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}

// Initialize countdown when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const countdownElement = document.getElementById('countdown-display');
  if (countdownElement) {
    // Get launch date from centralized config
    const launchDate = window.SiteConfig ? window.SiteConfig.launchDate : 'December 15, 2025 00:00:00';
    const countdownTimer = new CountdownTimer(launchDate, countdownElement);
    countdownTimer.init();

    // Store globally for access in launch state manager (Task #9)
    window.countdownTimer = countdownTimer;
  }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CountdownTimer;
}

