// startar appen

//const { createApp } = Vue;
//const { createRouter, createWebHashHistory } = VueRouter;


const routes = [
    { path: "/", component: HomeView },
    { path: "/book", component: BookView },
    { path: "/bookings", component: BookingsView },
    { path: "/about", component: AboutView }
    //{ path: "/about", component: AboutView }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
});

const app = Vue.createApp({});
app.use(router);
app.mount("#app");