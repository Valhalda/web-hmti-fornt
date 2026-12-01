import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import "./assets/css/main.css";
import "./assets/css/responsive.css";
import { useAuthStore } from "@/stores/auth.js";

const app = createApp(App);

app.use(createPinia());

const auth = useAuthStore();

if (auth.isAuthenticated) {
  await auth.fetchMe();
}

app.use(router);

app.mount("#app");
