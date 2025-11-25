// Ett globalt reaktivt datalager för alla bokningar
const BookingData = Vue.reactive({
    // Alla bokningar lagras här efter att loadBookings() har körts.
    bookings: [],
    // Visar om JSON-filen har lästs in utan problem
    isLoaded: false,
    // Om något går fel sparas felmeddelandet här.
    error: null,

    // Läser in bokningar från bookings.json vid programstart.
    loadBookings() {
        console.log("Läser in bokningar från bookings.json");
        
        fetch("bookings.json")
        .then(response => {
            // Om JSON-filen inte hittas eller inte kan läsas så kastas ett fel.
            if (!response.ok) {
                throw new Error("Kunde inte läsa bookings.json");
            }
            // Annars returnera JSON-datan.
            return response.json();
        })
        .then(data => {
            // Sparar JSON-datan i det reaktiva objektet.
            this.bookings = data;
            // Markerar att inläsningen lyckades.
            this.isLoaded = true;
        })
        .catch(error => {
            // Om något går fel vid fetch, sätt error och logga felet.
            console.error("Fel uppstod vid inläsning av bokningar", error);
            this.error = "Kunde inte ladda bokningar";
        });
    }, 
    
    // Avboka en bokning
    cancelBooking(id) {
        // Letar upp rätt bokning via ID
        const booking = this.bookings.find(x => x.id === id);
        // om bokningen hittas, ändra status till avbokad
        if (booking) {
            booking.status = "avbokad";
        }
    },
    // Markera en bokning som avslutad och spara åtgärden
    completeBooking(id, actionTaken) {
        // hitta bokningen med rätt ID
        const booking = this.bookings.find(x => x.id === id);
        if (booking) {
            // ändrar status till avslutad
            booking.status = "avslutad";
            // sparar åtgärd, om ingen åtgärd sparas en tom sträng
            booking.actionTaken = actionTaken ?? "";
        }
    },
    // Uppdatera bokning efter redigering
    updateBooking(updated) {
        // hitta bokningens index i arrayen
        const index = this.bookings.findIndex(booking => booking.id === updated.id);
        // om bokningen finns, ersätt den med den uppdaterade bokningen
        if (index !== -1) {
            this.bookings[index] = {...updated };
        }
    }

});

// Körs direkt när filen laddas och läser in bokningarna ifrån bookings.json
BookingData.loadBookings();