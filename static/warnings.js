
function detectWarningSigns(message) {
    const text = message.toLowerCase();
    const warnings = [];

    // Banking information
    if (/banking information|bank details|bank account|routing number|credit card|direct deposit/.test(text)) {
        warnings.push(
            "Mentions sensitive banking or financial information."
        );
    }

    // Passwords and personal information
    if (/password|social security|ssn|verification code|login credentials/.test(text)) {
        warnings.push(
            "Mentions sensitive personal or account information."
        );
    }

    // Urgent deadlines
    if (/urgent|immediately|within 24 hours|act now|limited time|right away/.test(text)) {
        warnings.push(
            "Uses urgency or time pressure."
        );
    }

    // Suspicious job offers
    if (/no interview|without an interview|no experience required/.test(text)) {
        warnings.push(
            "Contains potentially suspicious hiring conditions."
        );
    }

    // Payment requests
    if (/processing fee|registration fee|upfront payment|gift card|wire transfer/.test(text)) {
        warnings.push(
            "Mentions fees or potentially suspicious payment methods."
        );
    }

    // Scholarship and financial aid
    if (/guaranteed scholarship|claim your scholarship|unlock your funds/.test(text)) {
        warnings.push(
            "Contains potentially suspicious scholarship or financial aid language."
        );
    }

    // Unexpected rewards
    if (/you have won|claim your prize|claim your reward|free cash/.test(text)) {
        warnings.push(
            "Contains unexpected prize or reward language."
        );
    }

    // Account threats
    if (/account suspended|account blocked|verify your account|account terminated/.test(text)) {
        warnings.push(
            "Contains account verification or suspension language."
        );
    }

    return warnings;
}
