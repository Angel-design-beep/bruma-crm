# Bruma CRM — Cliente 360, Identidad y Calidad de Datos

Aplicación web construida con [Next.js](https://nextjs.org/) y [Supabase](https://supabase.com/) para **Bruma Coffee Roasters**, orientada a consolidar perfiles de clientes multi-fuente, respetar el consentimiento (`consent_marketing`) y medir la calidad de los datos antes de activar campañas.

## Modelo de datos y flujo
* **`contact`**: perfil maestro consolidado del cliente (`contact_id`, nombre, correo normalizado, preferencia de tueste y consentimiento de marketing).
* **`interaction`**: historial de interacciones asociadas al contacto.
* **`contact_source_link`**: relación entre registros de origen y el contacto consolidado.
* **`identity_review_queue`**: cola de revisión para casos de identidad ambiguos o dudosos.
* **`segments` y exportación CSV**: segmentación y descarga CSV filtrada solo por contactos con consentimiento activo.

## Identidad, consentimiento y 6 métricas de calidad
* Se consolidan identidades por claves normalizadas y se envían los casos ambiguos a `identity_review_queue` para evitar fusiones erróneas.
* El campo `consent_marketing` controla qué contactos pueden incluirse en campañas o exportaciones CSV.
* El panel muestra **6 métricas de calidad de datos** para detectar huecos o inconsistencias y aplicar acciones concretas.

## Despliegue y AI Log
* Repositorio en [GitHub](https://github.com/Angel-design-beep/bruma-crm) y despliegue en [Vercel](https://vercel.com/angel-222a/bruma-crm).
* **AI Log**: se utilizó asistencia de IA para acelerar componentes, rutas, scripts y documentación; se revisaron y corrigieron manualmente errores de compilación/tipado en [Next.js](https://nextjs.org/) y la configuración de variables de entorno (`NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`).
