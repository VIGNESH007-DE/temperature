// ============================================
// EmailJS Configuration
// ============================================
// To set up EmailJS:
// 1. Create an account at https://www.emailjs.com/
// 2. Create an Email Service (e.g., Gmail)
// 3. Create an Email Template with:
//    - Subject: "High Temperature Alert!"
//    - Template variables: {{to_email}}, {{temperature}}, {{source}}, {{message}}
// 4. Replace the placeholders below with your actual IDs

export const EMAILJS_CONFIG = {
  PUBLIC_KEY: "YOUR_EMAILJS_PUBLIC_KEY",
  SERVICE_ID: "YOUR_EMAILJS_SERVICE_ID",
  TEMPLATE_ID: "YOUR_EMAILJS_TEMPLATE_ID",
};

/** Default email subject for high temperature alerts */
export const ALERT_SUBJECT = "High Temperature Alert!";

/** Generate alert email body */
export function getAlertEmailBody(temperature: number, source: string): string {
  return `Warning! The vehicle temperature has exceeded 24°C. Current temperature: ${temperature}°C.\n\nData Source: ${source}\nTime: ${new Date().toLocaleString()}\n\nPlease take immediate action to ensure vehicle safety.`;
}
