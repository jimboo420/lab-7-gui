package main

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"
)

type Registration struct {
	ID            int       `json:"id"`
	EventDate     string    `json:"eventDate"`
	Tickets       int       `json:"tickets"`
	TermsAccepted bool      `json:"termsAccepted"`
}

type App struct {
	mu            sync.Mutex
	registrations []Registration
	nextID        int
}

func (app *App) createRegistration(w http.ResponseWriter, r *http.Request) {
	var data struct {
		EventDate     string `json:"eventDate"`
		Tickets       int    `json:"tickets"`
		TermsAccepted bool   `json:"termsAccepted"`
	}

	err := json.NewDecoder(r.Body).Decode(&data)
	if err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	// Validate event date is in the future
	eventDate, err := time.Parse("2006-01-02", data.EventDate)
	if err != nil {
		http.Error(w, "Invalid date format", http.StatusBadRequest)
		return
	}

	today := time.Now().Truncate(24 * time.Hour)
	if eventDate.Before(today) || eventDate.Equal(today) {
		http.Error(w, "Event date must be in the future", http.StatusBadRequest)
		return
	}

	// Validate tickets
	if data.Tickets < 1 || data.Tickets > 5 {
		http.Error(w, "Tickets must be between 1 and 5", http.StatusBadRequest)
		return
	}

	// Validate terms
	if !data.TermsAccepted {
		http.Error(w, "Terms must be accepted", http.StatusBadRequest)
		return
	}

	// Save registration
	app.mu.Lock()
	app.nextID++
	registration := Registration{
		ID:            app.nextID,
		EventDate:     data.EventDate,
		Tickets:       data.Tickets,
		TermsAccepted: true,
	}
	app.registrations = append(app.registrations, registration)
	app.mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(registration)
}

func main() {
	app := &App{
		registrations: []Registration{},
		nextID:        0,
	}

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/registrations", app.createRegistration)
	mux.Handle("/", http.FileServer(http.Dir("./static")))

	log.Println("Server starting on http://localhost:4000")
	log.Fatal(http.ListenAndServe(":4000", mux))
}