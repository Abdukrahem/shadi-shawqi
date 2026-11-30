import {defineConfig} from 'vite';
export default defineConfig({base:'./',build:{rollupOptions:{output:{manualChunks(id){if(id.endsWith('/src/dishes.json'))return 'menu-data';}}}}});
