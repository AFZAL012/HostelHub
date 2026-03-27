import os
import qrcode
from PIL import Image
from flask import current_app

def generate_student_qr(student_id, roll_number, name):
    """
    Generates a QR code for a student and returns the relative file path.
    Data format inside QR: "HOSTEL_STUDENT|<id>|<roll>|<name>"
    """
    qr_folder = current_app.config.get('QR_FOLDER', os.path.join(os.path.dirname(os.path.dirname(__file__)), 'qrcodes'))
    os.makedirs(qr_folder, exist_ok=True)
    
    data = f"HOSTEL_STUDENT|{student_id}|{roll_number}|{name}"
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    filename = f"student_{student_id}_{roll_number}.png"
    filepath = os.path.join(qr_folder, filename)
    
    img.save(filepath)
    
    return filename
