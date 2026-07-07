import { useState } from 'react';

const TicketForm = () => {
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketStatus, setTicketStatus] = useState('');

  const handleTicketSubmit = (event) => {
    event.preventDefault();

    const emailValue = ticketEmail.trim();
    const messageValue = ticketMessage.trim();

    if (!emailValue || !messageValue) {
      setTicketStatus('Please provide both your email and a short description.');
      return;
    }

    setTicketStatus('Thank you! Your ticket has been created and will be reviewed shortly.');
    setTicketEmail('');
    setTicketMessage('');
  };

  return (
    <div>
      <div className="ticket-intro">
        <strong>Support is currently on leave.</strong>
        <p>Submit a ticket and our team will follow up via email.</p>
      </div>

      <form className="ticket-form" onSubmit={handleTicketSubmit} noValidate>
        <label className="field-label">
          Email address
          <input
            type="email"
            value={ticketEmail}
            onChange={(event) => setTicketEmail(event.target.value)}
            placeholder="you@example.com"
            className="field-input"
            required
          />
        </label>

        <label className="field-label">
          Issue description
          <textarea
            value={ticketMessage}
            onChange={(event) => setTicketMessage(event.target.value)}
            placeholder="Describe your request with a few clear sentences..."
            className="field-textarea"
            rows="5"
            required
          />
        </label>

        <button type="submit" className="submit-button">
          Submit Ticket
        </button>

        {ticketStatus && <p className="ticket-status">{ticketStatus}</p>}
      </form>
    </div>
  );
};

export default TicketForm;
