// Startsidans vy

const HomeView = {
    template: `
        <section>
            <h1>Välkommen till KvalitetsDäck & Service</h1>
            <p> Här kan du som personal, boka service, hantera bokningar och se bokningar.</p>
            <router-link to="/book" class="link">Boka ny service</router-link>
            <router-link to="/bookings" class="link">Se bokningar</router-link>
        </section>
    `
};