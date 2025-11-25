// Mina Bokningar

const BookingsView = {
  template: `
    <div>
        <h1>Mina bokningar</h1>

        <!-- Filter -->
        <div class="filters">
            <div class="filter-item">
                <label>Sök på regnummer eller e-post</label>
                <input type="text" v-model="search" placeholder="Ange Reg.nr eller e-post adress">
            </div>

            <div class="filter-item">
                <label>Filtrera på typ av service</label>
                <select v-model="serviceFilter">
                    <option value="">Alla</option>
                    <option>Oljebyte</option>
                    <option>Bromsjustering</option>
                    <option>Full service</option>
                    <option>Däckbyte</option>
                </select> 
            </div>

            <div class="filter-item">
                <label>Filtera på status</label>
                <select v-model="statusFilter">
                    <option value="">Alla</option>
                    <option value="kommande">Kommande</option>
                    <option value="pågående">Pågående</option>
                    <option value="avslutad">Avslutade</option>
                    <option value="avbokad">Avbokade</option>
                </select>                
            </div>

            <div class="filter-item">
                <label>Filtera på datum</label>
                <input type="date" v-model="dateFilter">
            </div>

        </div>

        <!-- Lista med bokningarna -->
        <div>
            <ul class="booking-list">
                    <li
                        v-for="booking in filteredBookings"
                        :key="booking.id"
                        class="booking-item"
                        :data-status="booking.status"
                    >
                    <!-- Boknings info -->
                    <div class="booking-info">
                        <strong>{{ booking.date }} {{ booking.time }}</strong>
                        - {{ booking.serviceType }}
                        - {{ booking.name }} 
                        - {{ booking.regNumber }}
                        - <strong>Status: </strong> {{ booking.status }}
                    </div>

                    <!-- Knappar för åtgärd -->
                    <div class="booking-actions">
                        <button @click="startEdit(booking)">Ändra</button>
                        <button @click="cancel(booking.id)">Avboka</button>
                        <button @click="complete(booking.id)">Markera som avslutad</button>
                    </div>

                    <!-- Utfällbara detaljer för bokningen -->
                    <details class="booking-details">
                        <summary>Visa detaljer</summary>
                        <p>Namn: {{booking.name }}</p>
                        <p>E-post: {{booking.email }}</p>
                        <p>Telefon: {{booking.phone }}</p>
                        <p>Åtgärd: {{booking.actionTaken || 'Åtgärd ej sparad.' }}</p>
                    </details>
                </li>
            </ul>

        <!-- Meddelande om inga bokningar hittas -->
        <div v-if="!filteredBookings.length">
            <p>Inga bokningar att visa.</p>
        </div>

        <!-- Ändring av en bokning -->
        <div v-if="bookingEdit" class="edit-panel">
            <h2>Ändra bokning</h2>
            <form @submit.prevent="saveEdit">

                <div class="form-row">
                    <label>Datum</label>
                    <input v-model="bookingEdit.date" type="date" required>
                </div>

                <div class="form-row">
                    <label>Tid</label>
                    <input v-model="bookingEdit.time" required>
                </div>

                <div class="form-row">
                    <label>Typ av service</label>
                    <select v-model="bookingEdit.serviceType" required>
                    <option>Oljebyte</option>
                    <option>Bromsjustering</option>
                    <option>Full service</option>
                    <option>Däckbyte</option>
                    </select>
                </div>
                
                <div class="form-row">
                    <button type="submit" class="save-btn">Spara ändringar</button>
                    <button type="button" class="cancel-btn" @click="cancelEdit">Avbryt</button>
                </div>
            </form>
      </div>
    </div>
    `,

   data() {
    return {
      // FILTER
      search: "",          // text-sökning 
      serviceFilter: "",   // typ av service
      statusFilter: "",    // status 
      dateFilter: "",      // datumfilter 

      // REDIGERING
      bookingEdit: null    // den bokning som just nu redigeras
    };
  },

  computed: {
    // Läser in laddningsstatus från BookingData
    isLoaded() {
      return BookingData.isLoaded;
    },

    // Läser eventuellt felmeddelande från BookingData
    error() {
      return BookingData.error;
    },

    // Skapar en filtrerad och sorterad lista utifrån bokningarna och alla filter
    filteredBookings() {
      // Börjar med alla bokningar
      let list = BookingData.bookings.slice();

      // text sökning och gör om söksträngen till gemener
      const searchText = this.search.trim().toLowerCase();
      if (searchText) {
        // filtrerar på regnummer eller e-post
        list = list.filter(
          (booking) =>
            booking.regNumber.toLowerCase().includes(searchText) ||
            booking.email.toLowerCase().includes(searchText)
        );
      }

      // Filtrering på typ av service
      if (this.serviceFilter) {
        list = list.filter(
          (booking) => booking.serviceType === this.serviceFilter
        );
      }

      // Filtrering på status
      if (this.statusFilter) {
        list = list.filter(
          (booking) => booking.status === this.statusFilter
        );
      }

      // Filtrering på datum
      if (this.dateFilter) {
        list = list.filter(
          (booking) => booking.date === this.dateFilter
        );
      }

      // Sorterar bokningarna efter datum och tid
      list.sort((a, b) => {
        if (a.date === b.date) {
          return a.time.localeCompare(b.time);
        }
        return a.date.localeCompare(b.date);
      });
      // returnerar den filtrerade och sorterade listan
      return list;
    }
  },

  methods: {
    // Avboka en bokning
    cancel(id) {
      if (confirm("Är du säker på att du vill avboka denna bokning?")) {
        BookingData.cancelBooking(id);
      }
    },

    // Markera en bokning som avslutad
    complete(id) {
      const txt = prompt("Beskriv utförd åtgärd:");
      BookingData.completeBooking(id, txt || "");
    },

    // Starta redigering av en bokning
    startEdit(booking) {
      // Skapar en kopia så vi inte ändrar originalobjektet 
      this.bookingEdit = { ...booking };
    },

    // Spara ändringarna
    saveEdit() {
      BookingData.updateBooking(this.bookingEdit);
      this.bookingEdit = null;
    },

    // Avbryt redigeringen
    cancelEdit() {
      this.bookingEdit = null;
    }
  }
};