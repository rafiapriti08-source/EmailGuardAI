
import pickle
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

data_folder = Path(__file__).parent / "data"
dataset_path = data_folder / "SMSSpamCollection"

messages = []
labels = []
seen = set()

# Load the real spam dataset
with open(dataset_path, "r", encoding="utf-8") as file:
    for line in file:
        line = line.strip()

        if "\t" in line:
            label, message = line.split("\t", 1)

            # Remove duplicate messages
            key = message.lower().strip()

            if key in seen:
                continue

            seen.add(key)
            messages.append(message)

            if label == "spam":
                labels.append("spam")
            else:
                labels.append("legitimate")

# Split dataset into 80% training and 20% testing
X_train, X_test, y_train, y_test = train_test_split(
    messages,
    labels,
    test_size=0.20,
    random_state=42,
    stratify=labels
)

# Create machine learning model
model = Pipeline([
    ("vectorizer", TfidfVectorizer(
        ngram_range=(1, 2),
        lowercase=True,
        sublinear_tf=True
    )),
    ("classifier", MultinomialNB(alpha=0.1))
])

# Train model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)
accuracy = accuracy_score(y_test, predictions)

print("\nEMAILGUARD AI - MODEL PERFORMANCE")
print("--------------------------------")
print("Total unique messages:", len(messages))
print("Training messages:", len(X_train))
print("Testing messages:", len(X_test))
print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))

# Save trained model
model_path = data_folder / "spam_model.pkl"

with open(model_path, "wb") as file:
    pickle.dump(model, file)

print("Model saved successfully!")
