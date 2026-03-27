try:
    import face_recognition
    FACE_REC_AVAILABLE = True
except ImportError:
    FACE_REC_AVAILABLE = False
    print("Warning: face_recognition library not installed. Face auth will return simulated responses.")
import numpy as np
import json

def get_face_encoding(image_file):
    """
    Extract a 128-d face encoding from the given image file.
    Returns JSON string of the array if successful, or None if no face found.
    """
    if not FACE_REC_AVAILABLE:
        print("Mock: Extracting face encoding...")
        return json.dumps(np.random.rand(128).tolist())

    try:
        image = face_recognition.load_image_file(image_file)
        encodings = face_recognition.face_encodings(image)
        if len(encodings) == 0:
            return None
            
        # Take the first face found
        encoding_array = encodings[0].tolist()
        return json.dumps(encoding_array)
    except Exception as e:
        print(f"Error processing face: {e}")
        return None

def match_face(unknown_image_file, known_encodings_dict, tolerance=0.5):
    """
    known_encodings_dict: { student_id: "[json array...]" }
    Returns the student_id of the matching face, or None.
    """
    if not FACE_REC_AVAILABLE:
        print("Mock: Matching face encoding...")
        if known_encodings_dict:
            return list(known_encodings_dict.keys())[0] # Return the first registered student
        return None
        
    try:
        unknown_image = face_recognition.load_image_file(unknown_image_file)
        unknown_encodings = face_recognition.face_encodings(unknown_image)
        if len(unknown_encodings) == 0:
            return None
            
        unknown_encoding = unknown_encodings[0]
        
        for student_id, encoding_json in known_encodings_dict.items():
            if not encoding_json:
                continue
            known_encoding = np.array(json.loads(encoding_json))
            
            matches = face_recognition.compare_faces([known_encoding], unknown_encoding, tolerance=tolerance)
            if matches[0]:
                return student_id
                
        return None
    except Exception as e:
        print(f"Error matching face: {e}")
        return None
