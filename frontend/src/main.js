import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/main.css'
import './styles/theme.css'

const app = createApp(App)

app.use(router)

app.mount('#app')

import './styles/motion.css'
