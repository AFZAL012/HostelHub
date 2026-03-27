from flask_mail import Message
from database.db import mail
from flask import current_app
from threading import Thread

def send_async_email(app, msg):
    with app.app_context():
        try:
            mail.send(msg)
        except Exception as e:
            print(f"Error sending email: {e}")

def send_email(subject, recipients, text_body, html_body=None):
    """
    Sends an email asynchronously using Flask-Mail.
    """
    if not current_app.config.get('MAIL_SERVER'):
        return
        
    if not isinstance(recipients, list):
        recipients = [recipients]
        
    msg = Message(subject,
                  sender=current_app.config.get('MAIL_DEFAULT_SENDER', 'noreply@hostel.com'),
                  recipients=recipients)
    msg.body = text_body
    if html_body:
        msg.html = html_body
        
    # Send asynchronously to avoid blocking the API request
    app = current_app._get_current_object()
    Thread(target=send_async_email, args=(app, msg)).start()
