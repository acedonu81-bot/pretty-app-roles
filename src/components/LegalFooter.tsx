import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, MapPin, Instagram, Linkedin, Facebook } from 'lucide-react';
import LegalModal from './LegalModal';
import ContactModal from './ContactModal';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82c-.9-.95-1.4-2.17-1.4-3.46h-3.14v13.5c0 1.63-1.32 2.95-2.95 2.95a2.95 2.95 0 0 1 0-5.9c.26 0 .51.03.76.1v-3.2a6.15 6.15 0 0 0-.76-.05A6.1 6.1 0 0 0 3 15.86a6.1 6.1 0 0 0 6.1 6.1 6.1 6.1 0 0 0 6.1-6.1V9.4a8.25 8.25 0 0 0 4.8 1.54V7.8a4.85 4.85 0 0 1-3.4-1.98Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://www.instagram.com/xpeaksite?utm_source=xpeak_web&utm_medium=social&utm_campaign=footer', Icon: Instagram },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/xpeak-site-79a8a3436/?utm_source=xpeak_web&utm_medium=social&utm_campaign=footer', Icon: Linkedin },
  { label: 'TikTok', href: 'https://www.tiktok.com/@xpeak30?utm_source=xpeak_web&utm_medium=social&utm_campaign=footer', Icon: TikTokIcon },
  { label: 'Facebook', href: null, Icon: Facebook },
];

const LegalFooter = () => {
  const [showLegal, setShowLegal] = useState(false);
  const [showContact, setShowContact] = useState(false);

  return (
    <>
      <footer
        className="w-full px-6 md:px-10 pt-16 pb-8 mt-auto"
        style={{ borderTop: '1px solid rgba(212,175,55,0.12)', background: '#FBF6E8' }}
      >
        <div className="max-w-[1800px] mx-auto">

          {/* Top — logo + columnas */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12" style={{ borderBottom: '1px solid rgba(122,98,22,0.16)' }}>

            {/* Marca */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="text-xl font-black tracking-tight font-display" style={{ color: '#8B6A00' }}>X<span style={{ color: '#111' }}>PEAK</span></span>
              </div>
              <p className="text-xs leading-relaxed max-w-[200px]" style={{ color: '#4b5563' }}>
                Conectamos profesionales de eventos con quienes los necesitan. España.
              </p>
              <p className="text-xs leading-relaxed max-w-[220px] mt-2" style={{ color: '#4b5563' }}>
                XPEAK lo opera Daniel, su fundador.
              </p>
              <a href="mailto:info@xpeak.site" className="inline-block mt-3 text-xs font-bold transition-colors hover:opacity-80"
                style={{ color: '#8B6A00' }}>
                info@xpeak.site
              </a>
              <div className="flex items-center -mx-3 mt-2">
                {SOCIAL_LINKS.map(({ label, href, Icon }) =>
                  href ? (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                      className="p-3 transition-opacity hover:opacity-70" style={{ color: '#4b5563' }}>
                      <Icon className="w-4 h-4" />
                    </a>
                  ) : (
                    <span key={label} aria-label={label} className="p-3" style={{ color: 'rgba(75,85,99,0.35)' }}>
                      <Icon className="w-4 h-4" />
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Contratar: enlaces rastreables a las páginas que queremos como
                sitelinks en Google. El megamenú de la cabecera no está en el
                HTML hasta que se abre, así que sin esto la portada no enlazaba
                a Contratar DJ, bodas ni Precios (29 nov 2026). */}
            <div>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-4" style={{ color: '#4b5563' }}>Contratar</p>
              <ul className="space-y-2.5 text-xs" style={{ color: '#374151' }}>
                <li><Link to="/contratar-dj" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Contratar DJ</Link></li>
                <li><Link to="/boda/contratar-dj" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">DJ para bodas</Link></li>
                <li><Link to="/contratar-dj/madrid" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">DJ en Madrid</Link></li>
                <li><Link to="/contratar-dj/barcelona" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">DJ en Barcelona</Link></li>
                <li><Link to="/cumpleanos" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Todo para un cumpleaños</Link></li>
                <li><Link to="/contratar-fotografo" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Contratar fotógrafo</Link></li>
                <li><Link to="/contratar-camareros" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Contratar camareros</Link></li>
                <li><Link to="/descubrir" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Todas las categorías</Link></li>
              </ul>
            </div>

            {/* Plataforma */}
            <div>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-4" style={{ color: '#4b5563' }}>Plataforma</p>
              <ul className="space-y-2.5 text-xs" style={{ color: '#374151' }}>
                <li><Link to="/precios" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Precios para profesionales</Link></li>
                <li><Link to="/directorio/dj" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Ver profesionales</Link></li>
                <li><Link to="/auth?mode=register&role=profesional" rel="nofollow" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Publicar mi perfil</Link></li>
                <li><Link to="/dashboard" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Mi dashboard</Link></li>
              </ul>
            </div>

            {/* Empresa */}
            <div>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-4" style={{ color: '#4b5563' }}>Empresa</p>
              <ul className="space-y-2.5 text-xs" style={{ color: '#374151' }}>
                <li><Link to="/sobre-nosotros" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Sobre nosotros</Link></li>
                <li><Link to="/como-funciona" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Cómo funciona</Link></li>
                <li>
                  <button onClick={() => setShowContact(true)} className="inline-block py-1 hover:text-[#8B6A00] transition-colors text-left">
                    Contacto
                  </button>
                </li>
                <li>
                  <button onClick={() => setShowLegal(true)} className="inline-block py-1 hover:text-[#8B6A00] transition-colors text-left">
                    Aviso de intermediación
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-4" style={{ color: '#4b5563' }}>Legal</p>
              <ul className="space-y-2.5 text-xs" style={{ color: '#374151' }}>
                <li><Link to="/privacidad" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Política de privacidad</Link></li>
                <li><Link to="/terminos" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Términos y condiciones</Link></li>
                <li><Link to="/cookies" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Política de cookies</Link></li>
                <li><Link to="/aviso-legal" className="inline-block py-1 hover:text-[#8B6A00] transition-colors">Aviso legal</Link></li>
              </ul>
            </div>
          </div>

          {/* Sellos de confianza — solo afirmaciones verificables (HTTPS real,
              región de hosting real de Vercel/Supabase), nada que suene a
              certificación de un tercero que no la ha emitido. */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6 pb-2">
            <span className="flex items-center gap-1.5 text-[0.75rem]" style={{ color: '#4b5563' }}>
              <Lock size={11} /> Conexión segura SSL
            </span>
            <span className="flex items-center gap-1.5 text-[0.75rem]" style={{ color: '#4b5563' }}>
              <MapPin size={11} /> Datos alojados en la UE
            </span>
            <span className="flex items-center gap-1.5 text-[0.75rem]" style={{ color: '#4b5563' }}>
              <ShieldCheck size={11} /> Cumplimiento RGPD
            </span>
          </div>

          {/* Bottom */}
          <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-3" style={{ borderTop: '1px solid rgba(122,98,22,0.16)' }}>
            <p className="text-[0.75rem]" style={{ color: '#374151' }}>
              © {new Date().getFullYear()} XPEAK: España. Todos los derechos reservados.
            </p>
            <p className="text-[0.75rem] text-center max-w-md" style={{ color: '#374151' }}>
              Plataforma de intermediación técnica. Cada usuario actúa bajo su propia responsabilidad legal.
            </p>
          </div>

        </div>
      </footer>

      <LegalModal open={showLegal} onClose={() => setShowLegal(false)} />
      <ContactModal open={showContact} onClose={() => setShowContact(false)} />
    </>
  );
};

export default LegalFooter;
