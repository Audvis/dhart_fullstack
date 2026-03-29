'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Card } from '@/src/shared/ui/atoms';
import { Breadcrumbs } from '@/src/shared/ui/molecules';

export default function Contacto() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Gracias por tu mensaje. Te responderemos pronto.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      {/* Header global en layout */}
      {/* Hero Section */}
      <div className="w-full bg-gradient-to-br from-primary/10 to-background-light dark:to-background-dark border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-5xl sm:text-6xl font-black mb-6 tracking-tight">ContÃ¡ctanos</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Â¿Tienes alguna pregunta o comentario? Nos encantarÃ­a escucharte. Estamos aquÃ­ para
            ayudarte.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contacto' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-8">
            {/* Contact Cards */}
            <Card>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl">mail</span>
                </div>
                <div>
                  <h3 className="font-bold mb-2">Email</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    EscrÃ­benos en cualquier momento
                  </p>
                  <a
                    href="mailto:hola@dhart1111.com"
                    className="text-primary font-semibold hover:underline"
                  >
                    hola@dhart1111.com
                  </a>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl">phone</span>
                </div>
                <div>
                  <h3 className="font-bold mb-2">TelÃ©fono</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    LlÃ¡manos de Lun-Vie 9am-6pm
                  </p>
                  <a href="tel:+34912345678" className="text-primary font-semibold hover:underline">
                    +34 912 345 678
                  </a>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    location_on
                  </span>
                </div>
                <div>
                  <h3 className="font-bold mb-2">UbicaciÃ³n</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    VisÃ­tanos en nuestro estudio
                  </p>
                  <p className="text-sm font-medium">
                    Calle del Arte, 123
                    <br />
                    28001 Madrid, EspaÃ±a
                  </p>
                </div>
              </div>
            </Card>

            {/* Social Media */}
            <Card>
              <h3 className="font-bold mb-4">SÃ­guenos</h3>
              <div className="flex gap-3">
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary hover:text-black transition-colors"
                >
                  <span className="text-sm font-bold">IG</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary hover:text-black transition-colors"
                >
                  <span className="text-sm font-bold">FB</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary hover:text-black transition-colors"
                >
                  <span className="text-sm font-bold">TW</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary hover:text-black transition-colors"
                >
                  <span className="text-sm font-bold">PT</span>
                </a>
              </div>
            </Card>

            {/* Office Hours */}
            <Card>
              <h3 className="font-bold mb-4">Horario de AtenciÃ³n</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Lunes - Viernes</span>
                  <span className="font-semibold">9:00 - 18:00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">SÃ¡bado</span>
                  <span className="font-semibold">10:00 - 14:00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Domingo</span>
                  <span className="font-semibold">Cerrado</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="p-8">
              <h2 className="text-3xl font-black mb-6">EnvÃ­anos un Mensaje</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-bold mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Juan PÃ©rez"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-bold mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="juan@ejemplo.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-bold mb-2">
                    Asunto *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">Selecciona un asunto</option>
                    <option value="pedido">Consulta sobre pedido</option>
                    <option value="producto">InformaciÃ³n de producto</option>
                    <option value="colaboracion">Propuesta de colaboraciÃ³n</option>
                    <option value="devolucion">Devoluciones y cambios</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-bold mb-2">
                    Mensaje *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    placeholder="Escribe tu mensaje aquÃ­..."
                  />
                </div>

                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="privacy"
                    required
                    className="mt-1 w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/50"
                  />
                  <label htmlFor="privacy" className="text-sm text-gray-600 dark:text-gray-400">
                    Acepto la{' '}
                    <a href="#" className="text-primary hover:underline">
                      polÃ­tica de privacidad
                    </a>{' '}
                    y el tratamiento de mis datos personales.
                  </label>
                </div>

                <Button type="submit" size="lg" fullWidth>
                  <span className="material-symbols-outlined">send</span>
                  Enviar Mensaje
                </Button>
              </form>
            </Card>

            {/* Map */}
            <Card padding={false} className="mt-8 overflow-hidden h-80">
              <div className="w-full h-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <div className="text-center">
                  <span className="material-symbols-outlined text-6xl text-gray-400 mb-4">map</span>
                  <p className="text-gray-600 dark:text-gray-400">Mapa de ubicaciÃ³n</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                    Calle del Arte, 123 - Madrid
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-black mb-8 text-center">Preguntas Frecuentes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">help</span>
                Â¿CuÃ¡nto tarda el envÃ­o?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Los pedidos se procesan en 24-48 horas y el envÃ­o tarda entre 3-5 dÃ­as laborables.
              </p>
            </Card>

            <Card>
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">help</span>
                Â¿Puedo devolver un producto?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                SÃ­, aceptamos devoluciones dentro de los 30 dÃ­as posteriores a la compra.
              </p>
            </Card>

            <Card>
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">help</span>
                Â¿Ofrecen envÃ­o internacional?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Actualmente enviamos a toda Europa. Contacta con nosotros para otros destinos.
              </p>
            </Card>

            <Card>
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">help</span>
                Â¿Hacen diseÃ±os personalizados?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                SÃ­, ofrecemos servicios de diseÃ±o personalizado. EscrÃ­benos para mÃ¡s
                informaciÃ³n.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
