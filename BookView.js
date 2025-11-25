const BookView = {
    data() {
            return {
                //Array av tillgängliga tjänster för bokning 
                services: ["Däckbyte", "Full service", "Oljebyte", "Bromsjustering"],

                //Globala bokningar från BookingData
                bookingStore: BookingData,

                //lista över full bokade datum
                bookedDates: [], 

                //listar redan bokade tider det valda datumet
                takenTimes: [],
                
                //Objekt som representerar hela bokningen
                bookingData: {
                    service: "",
                    date: "",
                    time: "",
                    name: "",
                    email: "",
                    phone: "",
                    regnr: ""
            }
    };
},

    template: `
        <div>
            <h1>Boka service</h1>

            <!-- Formulär som fångar submit och hindrar sidladdning -->
            <form @submit.prevent="submitBooking">

                        <!-- Välj tjänst -->
                <div>
                    <label>Välj tjänst:</label>
                    <select v-model="bookingData.service" required>
                        <option disabled value="">-- Välj tjänst --</option>

                        <!-- Alternativ skapas från services-arrayen -->
                        <option v-for="s in services" :key="s">{{ s }}</option>
                    </select>
                </div>

                        <!-- Datum, min gör att det inte går att boka bakåt i tiden
                        @change laddar upptagna tider för den valda dagen -->
                <div>
                    <label>Välj datum:</label>
                    <input 
                        type="date" 
                        v-model="bookingData.date"
                        @change="validateWeekday"
                        @change="loadTimesForDate"
                        :min="today"
                        :class="{ 'blocked': isDateBlocked }"
                        required>
                </div>

                <!-- Varningsmeddelande om datumet är helt fullbokat -->
                <p v-if="isDateBlocked" style="color:red;">Detta datum är fullbokat.</p>

                        <!-- Tid, visas som hel timme och upptagna tider bli disablade och går inte att välja -->
                <div v-if="bookingData.date && !isDateBlocked">
                    <label>Välj tid:</label>
                    <select v-model="bookingData.time" required>
                        <option value="" disabled>-- Välj tid --</option>

                        <!-- Generera hela timmar -->
                        <option 
                            v-for="t in allHours" 
                            :key="t" 
                            :disabled="takenTimes.includes(t)"
                        >
                            {{ t }}
                        </option>
                    </select>
                </div>

                        <!-- Kunduppgifter -->
                <div>
                    <label>Namn:</label>
                    <input type="text" v-model="bookingData.name" required><br>

                    <label>E-post:</label>
                    <input type="email" v-model="bookingData.email" required><br>

                    <label>Telefon:</label>
                    <input type="tel" v-model="bookingData.phone" required><br>

                    <label>Registreringsnummer:</label>
                    <input type="text" v-model="bookingData.regnr" required><br>

                    <!-- Skicka bokning -->
                    <button type="submit">Boka</button>
                </div>

            </form>
        </div>
    `,

    computed: {
        //Hämtar dagens datum
        today() {
            return new Date().toISOString().split("T")[0];
        },

        //Skapar en array med tider
        allHours() {
            // Generera timmar från 08:00 till 17:00
            const hours = [];
            for (let h = 8; h <= 17; h++) {
                hours.push(String(h).padStart(2, "0") + ":00");
            }
            return hours;
        },

        //Returnerar true om datumet är helt fullbokat
        isDateBlocked() {
            return this.bookedDates.includes(this.bookingData.date);
        }
    },
         
    methods: {

        //Metod när formuläret skickas
        submitBooking() {
            const newBooking = {
                id: Date.now(),
                service: this.bookingData.service,
                date: this.bookingData.date,
                time: this.bookingData.time,
                name: this.bookingData.name,
                email: this.bookingData.email,
                phone: this.bookingData.phone,
                regNumber: this.bookingData.regnr,
                status: "Kommande",
                actionTaken: ""
            };

            //Lägger till den nya bokningen
            this.bookingStore.bookings.push(newBooking);

            //Meddelande om att bokning är skickad
            alert("Bokning skickad!");

            //Tömmer formuläret efter inskick
            this.bookingData = { service: "", date: "", time: "", name: "", email: "", phone: "", regnr: "" };

            //Uppdatera tider/datum igen
            this.calculateBookedDates();
        },

        validateWeekday() {
            const day = new Date(this.bookingData.date).getDay();
            //0 = söndag, 6 = lördag filtrerar ut dessa
            if (day === 0 || day === 6) {
                alert("Vänligen välj en vardag (måndag-fredag) för bokning.");
                this.bookingData.date = "";
                this.bookingData.date = "";   //Nollställ datumet
                this.takenTimes = [];         //Töm blockeringar
                return;
            }
        },
        //När användaren väljer ett datum uppdateras vilka tider som är tillgängliga
        loadTimesForDate() {
            const selected = this.bookingData.date;

            //Filtrerar ut alla bokade tider för valt datum samt korrigera för avbokade tider
            this.takenTimes = this.bookingStore.bookings
                .filter(b => b.date === selected && b.status !== "avbokad")
                .map(b => b.time);
        },

        
        //Räkna ut vilka datum som är fullbokade
        calculateBookedDates() {
            const grouped = {};
            for (const b of this.bookingStore.bookings) {
                if (b.status === "avbokad") continue; //hoppar över bokningar med status avbokad
                if (!grouped[b.date]) grouped[b.date] = 0;
                grouped[b.date]++;
            }

            //Fullt om >= 10 tider bokade
            this.bookedDates = Object.keys(grouped)
                .filter(date => grouped[date] >= 10);
        }
    },

    mounted() {
        //Vänta tills BookingData har laddat JSON
        const interval = setInterval(() => {
            if (this.bookingStore.isLoaded) {
                clearInterval(interval);
                this.calculateBookedDates();  //beräkna fullbokade datum
                this.loadTimesForDate();      //uppdatera tillgängliga tider
            }
        }, 100);
    }
};