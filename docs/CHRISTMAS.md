========================================================================
NOTA DE MANTENIMIENTO: CÓMO APAGAR O BORRAR LAS LUCES NAVIDEÑAS (ENERO)
========================================================================

OPCIÓN 1: APAGADO RÁPIDO (SIN BORRAR CÓDIGO - 10 SEGUNDOS)
------------------------------------------------------------------------
1. Abrí el archivo:
   brand.config.ts

2. Buscá la línea:
   enableChristmasLights: true

3. Cambiala a:
   enableChristmasLights: false

4. Guardá el archivo y hacé commit/push. Las luces desaparecen de ambas
   pantallas al instante.


OPCIÓN 2: ELIMINACIÓN COMPLETA (LIMPIEZA TOTAL DEL REPOSITORIO)
------------------------------------------------------------------------
1. Borrar físicamente este archivo:
   /ui/christmas-lights-overlay.tsx

2. Buscar en todo el proyecto la etiqueta:
   SEASONAL-XMAS
   (o el nombre del componente: ChristmasLightsOverlay)

3. Eliminar el import y la etiqueta <ChristmasLightsOverlay /> de los
   2 lugares donde fue agregado:
   - Pantalla de Admin / Profesor (layout o contenedor de /admin y /teacher)
   - Pantalla pública de Socios (/check-in)

4. Eliminar la propiedad `enableChristmasLights` en:
   src/config/brand.config.ts

5. Verificar que todo compile limpio corriendo en terminal:
   npm run build
========================================================================