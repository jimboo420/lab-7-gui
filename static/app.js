import { emitter } from './modules/event-emitter.js'
import { DataService } from './modules/data-service.js'
import { state } from './state.js'
import { init } from './render.js'

// function to show result message
function showResult(message, isSuccess) {
  const resultDiv = document.getElementById('result')
  resultDiv.style.display = 'block'
  resultDiv.className = isSuccess ? 'success' : 'failure'
  resultDiv.textContent = message
}

// Listen for form submit
emitter.on('submit', (payload) => {
  DataService.createRegistration(payload)
})

// Listen for successful registration
emitter.on('success', (data) => {
  state.registrations.push(data)
  showResult(`Registration successful! Event: ${data.eventDate}, Tickets: ${data.tickets}`, true)
  document.getElementById('registrationForm').reset()
})

// Listen for errors
emitter.on('error', (message) => {
  showResult(`Error: ${message}`, false)
})

init()