import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/constants';
import logo from '@/assets/logo.png';

const Footer = () => {
  return (
    <footer className="bg-charcoal border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo & Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Arkhe" className="h-10 w-auto" />
              <div>
                <h3 className="text-lg font-serif font-semibold text-primary">Arkhe</h3>
                <p className="text-xs text-muted-foreground">Consultoria Imobiliária</p>
              </div>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Transformando sonhos em endereços.
            </p>
            <div className="flex gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-secondary hover:bg-primary/20 transition-colors"
                title="Fale conosco pelo WhatsApp"
              >
                <MessageCircle className="h-4 w-4 text-primary" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Início' },
                { to: '/imoveis', label: 'Imóveis' },
                { to: '/sobre', label: 'Sobre Nós' },
                { to: '/login', label: 'Área Admin' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">Tipos de Imóveis</h4>
            <ul className="space-y-3">
              {[
                { label: 'Casas', value: 'casa' },
                { label: 'Apartamentos', value: 'apartamento' },
                { label: 'Terrenos', value: 'terreno' },
                { label: 'Comercial', value: 'comercial' }
              ].map(({ label, value }) => (
                <li key={value}>
                  <Link
                    to={`/imoveis?tipo=${value}`}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-muted-foreground text-sm">
                <Phone className="h-4 w-4 text-primary" />
                (21) 99582-6243
              </li>
              <li className="flex items-center gap-3 text-muted-foreground text-sm">
                <Mail className="h-4 w-4 text-primary" />
                contato@arkhenegocios.com
              </li>
              <li className="flex items-start gap-3 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4 text-primary mt-0.5" />
                <span>Rua da Quitanda, 3, Gr.910<br />Centro - RJ</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground text-sm">
              © 2025 Arkhe Consultoria Imobiliária. Todos os direitos reservados.
            </p>
            <p className="text-muted-foreground text-xs">
              CRECI J 12.750
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
