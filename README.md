# Hamilton Mercado Cuellar · Senior Frontend Engineer

[Portfolio en GitHub Pages](https://hamelhmc.github.io/) generado con Astro. La portada reúne la experiencia en eCommerce y banca, proyectos, formación y un CV descargable. Las decisiones visuales se recogen en [DESIGN.md](DESIGN.md).

## Desarrollo

Usa Node.js 22 y pnpm, como en el despliegue de GitHub Pages.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Para revisar el resultado de producción, ejecuta los siguientes comandos desde la raíz del repositorio.

```sh
pnpm build
pnpm preview
```

El comando `pnpm build` ejecuta `astro check`, genera el sitio y valida el resultado. Puedes repetir la validación con `pnpm check:site`. La comprobación de `dist/` incluye título, encabezado principal, URL canónica, perfiles enlazados en JSON-LD, imagen para redes, anclas, PDF, robots.txt y sitemap. Si cambian el dominio, el nombre o el cargo, revisa las expectativas de [check-site.mjs](scripts/check-site.mjs).

## Actualizar el perfil

- [Manfred](https://github.com/hamelhmc/manfred) mantiene el archivo `CV/MAC.json`. [profile.ts](src/data/profile.ts) lo lee durante la compilación. Se necesita conexión a GitHub al desarrollar y generar el sitio. El navegador recibe HTML estático.
- El nombre, el cargo, la ubicación, la experiencia, las tecnologías principales, la formación y los idiomas proceden de ese archivo. Si faltan los datos esenciales, la compilación se interrumpe para evitar publicar un perfil vacío.
- La presentación, el proyecto destacado y el contacto se editan en [los componentes de la página](src/components/organisms/). Revisa esos textos y los enlaces públicos al cambiar el perfil profesional.
- Para cambiar la foto, sustituye `public/assets/images/profile.jpg` por un retrato cuadrado. Astro genera los tamaños para la página y usa la misma foto en `/og-image.png`.
- Actualiza el PDF en `public/assets/HAMILTON_MERCADO_CUELLAR_CV.pdf` para conservar los enlaces ya compartidos. El archivo y el correo de contacto son públicos.

## Publicación

[GitHub Actions](.github/workflows/deploy.yml) genera y publica el sitio al subir cambios a `master` o `main`. Si solo cambia el repositorio de Manfred, vuelve a ejecutar **Deploy to GitHub Pages** en Actions para incorporar los datos nuevos.
