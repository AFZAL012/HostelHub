import os
import sys

# Optional: Disable some hugging face warnings and internet check if already cached
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["TRANSFORMERS_NO_ADVISORY_WARNINGS"] = "1"

classifier = None

def get_classifier():
    global classifier
    if classifier is None:
        from transformers import pipeline
        # Use a lighter model to save memory/bandwidth during hackathons, or the default if preferred.
        # "typeform/distilbert-base-uncased-mnli" is fast.
        print("Loading AI Classifier model (this may take a moment on first run)...")
        classifier = pipeline("zero-shot-classification", model="typeform/squash-bert-mnli")
    return classifier

def categorize_complaint(description):
    """
    Given a complaint description, uses a zero-shot classifier to pick the best category.
    Mapped exactly to the database ENUMs.
    """
    allowed_categories = ['plumbing', 'electrical', 'furniture', 'cleanliness', 'security', 'internet']
    
    try:
        clf = get_classifier()
        # Prompting it with the text
        result = clf(description, candidate_labels=allowed_categories)
        
        best_label = result['labels'][0]
        best_score = result['scores'][0]
        
        # If confidence is too low, default to 'other'
        if best_score < 0.2:
            return 'other'
            
        return best_label
    except Exception as e:
        print(f"AI Classification Error: {e}")
        return 'other'
