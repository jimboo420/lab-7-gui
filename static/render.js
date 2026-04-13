import { emitter } from './modules/event-emitter.js'

function clearErrors() {
  document.getElementById('dateError').textContent = ''
  document.getElementById('ticketsError').textContent = ''
  document.getElementById('termsError').textContent = ''
}

function showError(elementId, message) {
  document.getElementById(elementId).textContent = message
}

function showResult(message, isSuccess) {
  const resultDiv = document.getElementById('result')
  resultDiv.style.display = 'block'
  resultDiv.className = isSuccess ? 'success' : 'failure'
  resultDiv.textContent = message
}

function validateForm(eventDate, tickets, terms) {
  const errors = {}
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Validate event date - must be future
  if (!eventDate) {
    errors.dateError = 'Event date is required'
  } else {
    const selectedDate = new Date(eventDate)
    selectedDate.setHours(0, 0, 0, 0)
    if (selectedDate <= today) {
      errors.dateError = 'Event date must be in the future'
    }
  }

  // Validate tickets - must be 1-5
  if (!tickets) {
    errors.ticketsError = 'Number of tickets is required'
  } else {
    const numTickets = parseInt(tickets)
    if (isNaN(numTickets) || numTickets < 1 || numTickets > 5) {
      errors.ticketsError = 'Number of tickets must be between 1 and 5'
    }
  }

  // Validate terms - must be checked
  if (!terms) {
    errors.termsError = 'You must accept the terms and conditions'
  }

  return errors
}

function handleSubmit(e) {
  e.preventDefault()
  
  clearErrors()

  const eventDate = document.getElementById('eventDate').value
  const tickets = document.getElementById('tickets').value
  const terms = document.getElementById('terms').checked

  const errors = validateForm(eventDate, tickets, terms)

  if (Object.keys(errors).length > 0) {
    if (errors.dateError) showError('dateError', errors.dateError)
    if (errors.ticketsError) showError('ticketsError', errors.ticketsError)
    if (errors.termsError) showError('termsError', errors.termsError)
    showResult('Please fix the errors above', false)
    return
  }

  const payload = {
    eventDate: eventDate,
    tickets: parseInt(tickets),
    termsAccepted: true
  }

  emitter.emit('submit', payload)
}

export function init() {
  const form = document.getElementById('registrationForm')
  form.addEventListener('submit', handleSubmit)
}