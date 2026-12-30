# Hamilton Mercado Cuellar · Senior Frontend Engineer

[Portfolio en GitHub Pages](https://hamelhmc.github.io/) generado con Astro. La portada reúne la experiencia profesional, las habilidades, la formación y el CV. [YourPlace](https://hamelhmc.github.io/proyectos/yourplace/) explica la implementación de la búsqueda, los favoritos y las visitas con enlaces al código. [DESIGN.md](DESIGN.md) recoge las decisiones visuales.

## Desarrollo

Usa Node.js 22.24 y pnpm 12.31.0. El desarrollo local necesita acceso a GitHub para consultar el perfil. También puedes definir `MANFRED_MAC_PATH` con la ruta absoluta de una copia local del MAC fuera del repositorio.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Antes de publicar, genera y revisa el sitio estático.

```sh
pnpm build
pnpm preview
```

La compilación ejecuta las [pruebas del importador](scripts/manfred.test.mjs), el análisis de Astro y las [comprobaciones del sitio generado](scripts/check-site.mjs). Puedes repetir las pruebas por separado con `pnpm test` y `pnpm check:site`. El segundo comando necesita una compilación en `dist/`.

## Actualizar el perfil

[Manfred](https://github.com/hamelhmc/manfred) mantiene `CV/MAC.json`. [profile.ts](src/data/profile.ts) lo lee al compilar. El navegador recibe HTML estático y puede mostrar el contenido aunque Manfred esté caído.

- [manfred.ts](src/data/manfred.ts) selecciona el nombre, el titular, los párrafos de presentación, la ciudad y la región, los puestos, los estudios, los idiomas, las competencias y los enlaces profesionales. El titular de Manfred separa cargo, tecnologías, especialidades y sector mediante barras verticales.
- El proyecto público YourPlace aporta su nombre, fechas, tecnologías y enlace al vídeo. La explicación técnica, la captura y los enlaces al código se mantienen en el portfolio. Al actualizar la implementación, revisa [la página del proyecto](src/pages/proyectos/yourplace.astro).
- Mantén los campos profesionales de Manfred libres de información confidencial. El importador omite preferencias y teléfono. Si detecta ciertos datos sensibles en el texto, falta información esencial o cambia la identidad, se detiene la compilación. Los filtros automáticos no pueden reconocer todos los nombres propios ni los datos internos.
- El correo de contacto queda limitado a la dirección aprobada en el código. Para cambiarlo, actualiza también la prueba en `scripts/check-site.mjs`. La foto cuadrada y el CV se sustituyen en `public/assets/images/profile.jpg` y `public/assets/HAMILTON_MERCADO_CUELLAR_CV.pdf`. Ambos recursos son públicos.

## Publicación y seguimiento

[GitHub Actions](.github/workflows/deploy.yml) publica los cambios de `master`. A diario, a las 05:17 UTC, compara la versión del código y del MAC con la huella de la última publicación. Si coinciden, omite la compilación. Para adelantar una actualización, ejecuta **Deploy to GitHub Pages** sobre `master` desde Actions. Si falla la descarga del perfil o una prueba, se conserva la publicación anterior.

La portada y el proyecto incluyen títulos, descripciones, URL canónicas, imágenes sociales y [datos estructurados](src/data/schema.ts) propios. La página de error queda fuera del [sitemap](https://hamelhmc.github.io/sitemap-index.xml). El PDF sigue accesible por enlace directo y `robots.txt` pide a los rastreadores que eviten descargarlo.

Para comprobar el alcance, revisa la indexación de ambas URL y envía el sitemap en [Google Search Console](https://search.google.com/search-console/) y [Bing Webmaster Tools](https://www.bing.com/webmasters/). Compara las impresiones, las consultas y los clics en España por página y por dispositivo durante períodos equivalentes.
