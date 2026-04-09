package services

import (
	"fmt"
	"net/smtp"
	"os"
	"time"

	"eventhub/internal/db"
	"eventhub/internal/models"

	"github.com/google/uuid"
)

// EmailService handles sending email notifications
type EmailService struct {
	from     string
	password string
	host     string
	port     string
}

// NewEmailService creates a new email service instance
func NewEmailService() *EmailService {
	return &EmailService{
		from:     os.Getenv("SMTP_FROM"),
		password: os.Getenv("SMTP_PASSWORD"),
		host:     os.Getenv("SMTP_HOST"),
		port:     os.Getenv("SMTP_PORT"),
	}
}

// EmailData represents the data needed to send an email
type EmailData struct {
	To       string
	Subject  string
	Body     string
	Template string
	Data     interface{}
}

// SendEmail sends an email and logs the attempt
func (s *EmailService) SendEmail(data EmailData) error {
	// Log email attempt
	emailLog := models.EmailLog{
		ID:      uuid.New(),
		To:      data.To,
		Subject: data.Subject,
		Body:    data.Body,
		Status:  "pending",
	}

	_, err := db.DB.Exec(`
        INSERT INTO email_logs (id, to_email, subject, body, status, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)`,
		emailLog.ID, emailLog.To, emailLog.Subject, emailLog.Body, emailLog.Status, time.Now())
	if err != nil {
		return err
	}

	// Send email
	auth := smtp.PlainAuth("", s.from, s.password, s.host)
	to := []string{data.To}
	msg := []byte(fmt.Sprintf("To: %s\r\n"+
		"Subject: %s\r\n"+
		"MIME-Version: 1.0\r\n"+
		"Content-Type: text/html; charset=UTF-8\r\n"+
		"\r\n"+
		"%s\r\n", data.To, data.Subject, data.Body))

	addr := fmt.Sprintf("%s:%s", s.host, s.port)
	err = smtp.SendMail(addr, auth, s.from, to, msg)

	// Update email log
	status := "sent"
	errorMsg := ""
	if err != nil {
		status = "failed"
		errorMsg = err.Error()
	}

	sentAt := time.Now()
	_, updateErr := db.DB.Exec(`
        UPDATE email_logs 
        SET status = $1, error = $2, sent_at = $3 
        WHERE id = $4`,
		status, errorMsg, sentAt, emailLog.ID)
	if updateErr != nil {
		return updateErr
	}

	return err
}

// SendWelcomeEmail sends a welcome email to new users
func (s *EmailService) SendWelcomeEmail(to, name string) error {
	body := fmt.Sprintf(`
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #6366f1 0%%, #ec489a 100%%); color: white; padding: 40px 30px; text-align: center; border-radius: 20px; }
                .content { padding: 30px; background: #f9fafb; border-radius: 20px; margin-top: 20px; }
                .button { display: inline-block; padding: 12px 30px; background: #6366f1; color: white; text-decoration: none; border-radius: 10px; margin-top: 20px; font-weight: 500; }
                .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
                .feature { display: flex; align-items: center; gap: 15px; margin: 20px 0; padding: 15px; background: white; border-radius: 12px; }
                .feature-icon { font-size: 24px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0;">Welcome to EventHub! 🎉</h1>
                </div>
                <div class="content">
                    <h2>Hello %s!</h2>
                    <p>We're thrilled to have you join our community of event enthusiasts.</p>
                    <div class="feature">
                        <div class="feature-icon">📅</div>
                        <div>Discover events happening near you</div>
                    </div>
                    <div class="feature">
                        <div class="feature-icon">🤝</div>
                        <div>Connect with people who share your interests</div>
                    </div>
                    <div class="feature">
                        <div class="feature-icon">✨</div>
                        <div>Create and manage your own events</div>
                    </div>
                    <a href="http://localhost:3000/events" class="button">Explore Events</a>
                </div>
                <div class="footer">
                    <p>© 2024 EventHub. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `, name)

	return s.SendEmail(EmailData{
		To:      to,
		Subject: "Welcome to EventHub! 🎉",
		Body:    body,
	})
}

// SendEventReminder sends a reminder for an upcoming event
func (s *EmailService) SendEventReminder(to, name, eventTitle string, eventDate time.Time) error {
    body := fmt.Sprintf(`
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #6366f1 0%%, #ec489a 100%%); color: white; padding: 30px; text-align: center; border-radius: 20px; }
                .event-details { background: white; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #6366f1; }
                .button { display: inline-block; padding: 12px 30px; background: #6366f1; color: white; text-decoration: none; border-radius: 10px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Event Reminder! ⏰</h1>
                </div>
                <div class="content">
                    <h2>Hello %s!</h2>
                    <p>Don't forget about the upcoming event:</p>
                    <div class="event-details">
                        <h3 style="margin: 0 0 10px 0;">%s</h3>
                        <p><strong>Date:</strong> %s</p>
                        <p><strong>Time:</strong> %s</p>
                    </div>
                    <a href="http://localhost:3000/events" class="button">View Event</a>
                </div>
                <div class="footer">
                    <p>© 2024 EventHub. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `, name, eventTitle, eventDate.Format("Monday, January 2, 2006"), eventDate.Format("3:04 PM"))

	return s.SendEmail(EmailData{
		To:      to,
		Subject: fmt.Sprintf("Reminder: %s is coming up!", eventTitle),
		Body:    body,
	})
}

// SendNewEventNotification notifies followers about a new event
func (s *EmailService) SendNewEventNotification(to, name, organizerName, eventTitle string, eventDate time.Time) error {
    body := fmt.Sprintf(`
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #6366f1 0%%, #ec489a 100%%); color: white; padding: 30px; text-align: center; border-radius: 20px; }
                .event-details { background: white; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #ec489a; }
                .button { display: inline-block; padding: 12px 30px; background: #6366f1; color: white; text-decoration: none; border-radius: 10px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>New Event Alert! 🎉</h1>
                </div>
                <div class="content">
                    <h2>Hello %s!</h2>
                    <p><strong>%s</strong> just created a new event that you might be interested in:</p>
                    <div class="event-details">
                        <h3 style="margin: 0 0 10px 0;">%s</h3>
                        <p><strong>Date:</strong> %s</p>
                        <p><strong>Time:</strong> %s</p>
                    </div>
                    <a href="http://localhost:3000/events" class="button">View Event</a>
                </div>
                <div class="footer">
                    <p>© 2024 EventHub. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `, name, organizerName, eventTitle, eventDate.Format("Monday, January 2, 2006"), eventDate.Format("3:04 PM"))

	return s.SendEmail(EmailData{
		To:      to,
		Subject: fmt.Sprintf("New event: %s by %s", eventTitle, organizerName),
		Body:    body,
	})
}
