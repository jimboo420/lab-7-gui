import { emitter } from './event-emitter.js'

export const DataService = {
  async createRegistration(payload) {
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      
      if (!res.ok) {
        throw new Error('Registration failed')
      }
      
      const data = await res.json()
      emitter.emit('success', data)
    } catch (err) {
      emitter.emit('error', err.message)
    }
  }
}