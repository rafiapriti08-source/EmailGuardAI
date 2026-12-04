
import re
import dns.resolver
from pathlib import Path
from email_validator import validate_email, EmailNotValidError

DATA_FILE = Path(__file__).parent / "data" / "disposable_domains.txt"

disposable_domains = set()

if DATA_FILE.exists():
    disposable_domains = {
        line.strip().lower()
        for line in DATA_FILE.read_text().splitlines()
        if line.strip() and not line.startswith("#")
    }


def check_email(email):
    score = 0
    checks = []
    unverified = False

    # Check email format
    try:
        valid = validate_email(email, check_deliverability=False)
        email = valid.normalized
        domain = valid.ascii_domain.lower()

        checks.append({
            "status": "success",
            "message": "Valid email format"
        })

    except EmailNotValidError:
        return {
            "email": email,
            "score": None,
            "risk": "Invalid Email",
            "checks": [{
                "status": "danger",
                "message": "Invalid email format"
            }],
            "recommendation": "Enter a valid email address."
        }

    # Check disposable email domains
    if not disposable_domains:
        unverified = True
        checks.append({
            "status": "warning",
            "message": "Disposable email database unavailable"
        })
    elif domain in disposable_domains:
        score += 35
        checks.append({
            "status": "warning",
            "message": "Disposable email domain detected"
        })
    else:
        checks.append({
            "status": "success",
            "message": "Not found in disposable email database"
        })

    # Check DNS and email servers
    resolver = dns.resolver.Resolver()
    resolver.timeout = 3
    resolver.lifetime = 5

    try:
        records = resolver.resolve(domain, "MX")

        if all(str(record.exchange) == "." for record in records):
            score += 50
            checks.append({
                "status": "danger",
                "message": "Domain does not accept email"
            })
        else:
            checks.append({
                "status": "success",
                "message": "Mail server records found"
            })

    except dns.resolver.NXDOMAIN:
        score += 70
        checks.append({
            "status": "danger",
            "message": "Email domain does not exist"
        })

    except dns.resolver.NoAnswer:
        unverified = True
        checks.append({
            "status": "warning",
            "message": "No explicit MX records found"
        })

    except Exception:
        unverified = True
        checks.append({
            "status": "warning",
            "message": "Mail server verification unavailable"
        })

    # Check suspicious domain keywords
    suspicious_words = [
        "verify-account",
        "urgent-payment",
        "claim-prize",
        "free-money",
        "password-reset",
        "secure-login"
    ]

    for word in suspicious_words:
        if word in domain:
            score += 25
            checks.append({
                "status": "warning",
                "message": "Suspicious domain keyword: " + word
            })

    # Check possible brand impersonation
    suspicious_brands = [
        "paypa1",
        "g00gle",
        "micros0ft",
        "amaz0n",
        "app1e"
    ]

    for brand in suspicious_brands:
        if brand in domain:
            score += 40
            checks.append({
                "status": "danger",
                "message": "Possible brand impersonation"
            })

    # Check unusual domain patterns
    if re.search(r"\d{5,}", domain):
        score += 10
        checks.append({
            "status": "warning",
            "message": "Unusual numeric domain pattern"
        })

    score = min(score, 100)

    # Risk classification
    if score >= 75:
        risk = "High Risk"
        recommendation = "Avoid sharing sensitive information."

    elif score >= 50:
        risk = "Suspicious"
        recommendation = "Verify the sender independently."

    elif score >= 25:
        risk = "Moderate Risk"
        recommendation = "Proceed carefully and verify the sender."

    elif unverified:
        risk = "Unverified"
        recommendation = "Some checks could not be completed."

    elif score >= 1:
        risk = "Low Risk"
        recommendation = "Minor warning signs detected. Stay cautious."

    else:
        risk = "No Risk Detected"
        recommendation = "No known warning signs found. Safety is not guaranteed."

    return {
        "email": email,
        "score": score,
        "risk": risk,
        "checks": checks,
        "recommendation": recommendation
    }
