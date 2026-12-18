import { createApp } from "vue";
import App from "./App.vue";


if (import.meta.env.DEV) {
	import('./esp-api-mock')
		.then((file) => {
			file.makeServer()
		});
}

import vuetify from "./plugins/vuetify";

createApp(App).use(vuetify).mount("#app");
