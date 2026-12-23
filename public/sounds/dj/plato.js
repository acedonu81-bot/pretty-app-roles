// Dos platos en un AudioWorklet: cada uno lee su tema a la velocidad que lleve el
// disco, hacia delante o hacia atrás. Así el scratch suena como en un vinilo.
class Platos extends AudioWorkletProcessor {
  constructor() {
    super();
    this.platos = [0, 1].map(() => ({ datos: null, pos: 0, vel: 0, motor: false, toca: false, pendiente: 0 }));
    this.cruce = 0.5;
    this.cruceSuave = 0.5;
    this.port.onmessage = ({ data: m }) => {
      if (m.tipo === 'cruce') { this.cruce = m.valor; return; }
      const p = this.platos[m.plato];
      if (m.tipo === 'carga') p.datos = m.datos;
      if (m.tipo === 'motor') {
        const otro = this.platos[1 - m.plato];
        // Si el otro ya suena, entra a compás con él (los dos temas van a 125 bpm).
        if (m.on && !p.motor && otro.motor) p.pos = otro.pos;
        p.motor = m.on;
      }
      if (m.tipo === 'toca') { p.toca = m.on; p.pendiente = 0; if (m.on) p.vel = 0; }
      if (m.tipo === 'mueve') p.pendiente += m.muestras;
    };
  }

  process(_, salidas) {
    const canales = salidas[0];
    const salida = canales[0];
    const kMano = 1 / (0.018 * sampleRate);
    const kMotor = 1 / (0.12 * sampleRate);
    for (let i = 0; i < salida.length; i++) {
      this.cruceSuave += (this.cruce - this.cruceSuave) * 0.002;
      let mezcla = 0;
      for (let n = 0; n < 2; n++) {
        const p = this.platos[n];
        if (!p.datos) continue;
        if (p.toca) {
          p.vel = p.pendiente * kMano;
          p.pendiente -= p.vel;
        } else {
          p.vel += ((p.motor ? 1 : 0) - p.vel) * kMotor;
        }
        const largo = p.datos.length;
        p.pos = ((p.pos + p.vel) % largo + largo) % largo;
        const a = Math.floor(p.pos);
        const f = p.pos - a;
        const muestra = p.datos[a] * (1 - f) + p.datos[(a + 1) % largo] * f;
        const volumen = n === 0 ? Math.cos(this.cruceSuave * Math.PI / 2) : Math.sin(this.cruceSuave * Math.PI / 2);
        // Disco quieto = silencio.
        mezcla += muestra * volumen * Math.min(1, Math.abs(p.vel) * 12);
      }
      salida[i] = mezcla;
    }
    for (let c = 1; c < canales.length; c++) canales[c].set(salida);
    return true;
  }
}
registerProcessor('platos', Platos);
