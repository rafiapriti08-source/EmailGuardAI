
# EmailGuard AI

### Think Before You Trust.

## Project Overview

EmailGuard AI is a free, privacy-focused cybersecurity
web application that helps users identify suspicious
email addresses, spam messages and potential scams.

## Problem

People receive fraudulent emails, phishing messages
and fake job offers every day. Identifying these
threats can be difficult.

## Our Solution

EmailGuard AI combines email verification, domain
analysis and machine learning to identify potential
security risks and provide safety recommendations.

## Features

- Email address validation
- DNS and MX record verification
- Disposable email detection
- Potential brand impersonation detection
- AI-powered spam message classification
- Risk scoring from 0 to 100
- Six risk classification categories
- Detailed verification reports
- Responsive website design
- No permanent storage of user submissions

## Technologies Used

- Python
- Flask
- HTML
- CSS
- JavaScript
- Scikit-learn
- Naive Bayes
- TF-IDF
- dnspython
- Email Validator

## AI Model Performance

Dataset: UCI SMS Spam Collection

- Training and testing split: 80/20
- Test messages: 1,032
- Accuracy: Approximately 98%
- Spam precision: 98%
- Spam recall: 88%
- Spam F1-score: 93%

These results apply to the held-out SMS test dataset.
Performance on real-world emails requires further testing.

## Installation

Create and activate a Python virtual environment.

Install dependencies:

    pip install -r requirements.txt

Train the model:

    python train_model.py

Run the application:

    python app.py

Open http://127.0.0.1:5000 in your browser.

## Data Sources

- https://archive.ics.uci.edu/dataset/228/sms+spam+collection
- https://github.com/disposable-email-domains/disposable-email-domains

## Development Cost

$0 - No paid APIs or subscriptions.

## Future Improvements

- Email-specific machine learning datasets
- Phishing URL analysis
- Email header authentication
- Real-time threat intelligence
- Secure public deployment

## Disclaimer

EmailGuard AI is an educational cybersecurity prototype.
Risk assessments do not guarantee sender safety.

## AI Innovation Challenge 2026

Making digital communication safer through innovation.
