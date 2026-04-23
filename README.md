# Connect It 

Plataforma empresarial diseñada para la gestión integral de talento, publicación de vacantes, seguimiento de candidatos (ATS) y administración de campañas publicitarias de empleo.

## Tecnologías Utilizadas
* **Framework:** Next.js 14+ (App Router)
* **Librería UI:** React
* **Estilos:** Tailwind CSS
* **Iconografía:** Lucide React
* **Autenticación (Mock):** LocalStorage

## Arquitectura del Proyecto
El proyecto utiliza Grupos de Rutas de Next.js para separar el entorno público del entorno privado sin afectar las URLs:

* `/login` - Layout independiente. Pantalla de acceso corporativo con validación de campos.
* `/(dashboard)` - Layout protegido que contiene el `Sidebar` global.
  * `/` (Panel General) - Métricas resumidas y accesos rápidos.
  * `/mensajes` - Bandeja de entrada simulada para chatear con candidatos.
  * `/vacantes` - Tabla de gestión de vacantes con filtros y estados (Activa, Pausada, Borrador).
  * `/vacantes/[id]` - Vista detallada (Pipeline) de los candidatos postulados a una vacante específica.
  * `/campanas` - Centro de publicidad para simular el impulso económico de las vacantes y ver métricas (CTR, CPA).

## Características Principales
1. **Seguridad y Rutas Protegidas:** Sistema de redirección automática. Si no hay sesión activa, el usuario es enviado a `/login`.
2. **Perfil Dinámico:** Menú lateral con ventana emergente (Modal) multipestaña para gestionar datos personales, corporativos, equipo, facturación y configuración.
3. **Gestión de Estados React:** Uso intensivo de `useState` para simular cambios de estado en vacantes, aperturas de modales y flujos de navegación sin necesidad de un backend activo en esta fase.

## Instrucciones de Instalación para el Grupo
Para correr este proyecto en tu entorno local, sigue estos pasos:

1. **Clonar el repositorio:**
   ```bash
   git clone [URL_DEL_REPOSITORIO]

## Instalar las dependencias:
Abre la terminal en la carpeta del proyecto y ejecuta:
npm install

## Ejecutar el servidor de desarrollo:
npm run dev

## Abrir en el navegador:
Visita http://localhost:3000. Serás redirigido al Login. (Usa cualquier correo con formato válido y una contraseña de más de 6 caracteres para entrar).
