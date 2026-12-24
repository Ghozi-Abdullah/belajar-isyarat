// Membuat jaring tokoh di thread terpisah supaya halaman tidak tersendat saat pertama dibuka.
import { buatJaring } from './orang.js';
self.onmessage = ({ data }) => { for (const n of data) { const m = buatJaring(n); self.postMessage({ n, m }, [m.pos.buffer, m.nor.buffer, m.idx.buffer]); } };
